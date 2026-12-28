"""Run on the production Docker host with python3 deploy-web008.py --deploy."""
import json
import os
import signal
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

REV = "88cd5a21f8490c4054ba4d54910f960ed8d07727"
NAME = "revive-web-production"
OLD = "revive-web:web-007-20261228"
NEW = "revive-web:web-008-20261228"
BACKUP = NAME + "-before-web008"
ROOT = Path("/home/revive")
FILES = ["images/media/" + n + ".jpg" for n in
         "board-repair computer diagnostics laptop macbook maintenance monoblock software".split()]
FILES += ["images/cases/iphone13-after.webp", "images/workshop/about-smartphone-20261007.jpg",
          "images/workshop/phone.jpg"]


def run(*args):
    return subprocess.check_output(args, text=True).strip()


def inspect(name):
    return json.loads(run("docker", "container", "inspect", name))[0]


def require(condition, message):
    if not condition:
        raise RuntimeError(message)


def probe(port, source):
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    def get(path):
        url = "http://127.0.0.1:%s/%s" % (port, path)
        with opener.open(urllib.request.Request(url, headers={"Host": "revive.su"}), timeout=5) as r:
            require(r.status == 200 and r.url == url, path)
            return r.read()
    for attempt in range(20):
        try:
            require(b"<h1" in get("remont-kompyuterov"), "Missing service page")
            break
        except OSError:
            if attempt == 19:
                raise
            time.sleep(1)
    for path in FILES:
        require(get(path) == (source / "public" / path).read_bytes(), "Mismatch: " + path)
    print("OK", port, "service page + 11 images", flush=True)


def switch(old_id, candidate, source):
    require(inspect(NAME)["Id"] == old_id, "Production changed during build")
    run("docker", "rename", old_id, BACKUP)
    try:
        run("docker", "stop", old_id)
        run("docker", "rename", candidate, NAME)
        run("docker", "start", candidate)
        probe(3010, source)
        require(inspect(candidate)["State"]["Running"], "New container stopped")
    except BaseException:
        print("Restoring WEB-007", flush=True)
        run("docker", "rm", "-f", candidate)
        run("docker", "rename", old_id, NAME)
        run("docker", "start", old_id)
        require(inspect(old_id)["State"]["Running"], "Check WEB-007 immediately")
        print("WEB-007 restored", flush=True)
        raise


def deploy():
    old = inspect(NAME)
    cfg, host = old["Config"], old["HostConfig"]
    require(cfg["Image"] == OLD and old["State"]["Running"], "Expected running WEB-007")
    require(host["NetworkMode"] == "host" and not old["Mounts"] and not host["AutoRemove"],
            "Check network, mounts and AutoRemove manually")
    require(not any(host.get(k) for k in ("ExtraHosts", "CapAdd", "SecurityOpt", "Privileged",
            "Dns", "Devices", "Memory", "NanoCpus", "ReadonlyRootfs", "PortBindings")),
            "Custom Docker settings detected")
    require(not any(line[2:].startswith("/app/") and line.startswith(("A ", "D ")) for line in run("docker", "diff", old["Id"]).splitlines()), "Container has application data changes, check before replacing")
    require(cfg["Cmd"] == ["node", ".output/server/index.mjs"] and
            cfg["Entrypoint"] == ["docker-entrypoint.sh"] and cfg["User"] == "revive",
            "Check custom command or user")
    policy = host["RestartPolicy"]["Name"]
    require(policy in ("unless-stopped", "always", "no"), "Custom restart policy")
    require(BACKUP not in run("docker", "ps", "-a", "--format", "{{.Names}}").splitlines(),
            "Backup already exists")
    env = dict(s.split("=", 1) for s in cfg["Env"])
    require(env.get("NITRO_PORT", env.get("PORT")) == "3010", "Unexpected port")
    uploads = env.get("UPLOADS_DIR", "/app/.output/public/uploads").rstrip("/")
    changes = run("docker", "diff", old["Id"]).splitlines()
    require(uploads.startswith("/") and not any(line[2:].startswith(uploads + "/") for line in changes),
            "Uploads present in container layer: migrate before replacing")
    for key in ("NODE_VERSION", "YARN_VERSION", "PATH"):
        env.pop(key, None)
    require(not any("\n" in v or "\r" in v for v in env.values()), "Multiline container environment")
    os.umask(0o077)
    work = Path(tempfile.mkdtemp(prefix="release-20261228-web008-", dir=ROOT))
    print("Work directory", work, flush=True)
    src = work / "source"
    run("git", "init", "-q", str(src))
    run("git", "-C", str(src), "fetch", "--depth=1", "https://github.com/Nikcall/revive-web.git", REV)
    run("git", "-C", str(src), "checkout", "-q", "--detach", REV)
    require(run("git", "-C", str(src), "rev-parse", "HEAD") == REV, "Wrong revision")
    subprocess.run(["docker", "build", "--build-arg", "NUXT_PUBLIC_SITE_URL=https://revive.su",
                    "-t", NEW, "."], cwd=src, check=True)
    image = run("docker", "image", "inspect", "--format", "{{.Id}}", NEW)
    with tempfile.NamedTemporaryFile(mode="w", dir=work) as f:
        for key, value in env.items():
            f.write(key + "=" + value + "\n")
        f.flush()
        args = ["docker", "create", "--network", "host", "--env-file", f.name]
        trial = run(*args, "-e", "HOST=127.0.0.1", "-e", "NITRO_HOST=127.0.0.1",
                    "-e", "PORT=13018", "-e", "NITRO_PORT=13018", image)
        try:
            run("docker", "start", trial)
            probe(13018, src)
            require(inspect(trial)["State"]["Running"], "Candidate stopped")
        finally:
            run("docker", "rm", "-f", trial)
        candidate = run(*args, "--restart", policy, NEW)
    require(inspect(candidate)["Image"] == image, "Image tag changed")
    switch(old["Id"], candidate, src)
    print("WEB-008 OK", REV, "backup:", BACKUP)


if __name__ == "__main__":
    require(sys.argv[1:] == ["--deploy"], "Use --deploy to publish WEB-008")
    def interrupt(*_):
        raise KeyboardInterrupt
    for sig in (signal.SIGTERM, signal.SIGHUP):
        signal.signal(sig, interrupt)
    deploy()
