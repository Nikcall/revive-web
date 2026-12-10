#!/usr/bin/env bash
set -euo pipefail

# Replace only the two WAV files used by REVIVE's existing Asterisk greeting.
if (( EUID != 0 )); then
  echo 'Run this script with sudo.' >&2
  exit 1
fi

source_wav=/home/revive/revive-greeting-20261007-asterisk.wav
moh_wav=/var/lib/asterisk/moh/revive-welcome/revive-welcome.wav
playback_wav=/var/lib/asterisk/sounds/custom/revive-welcome.wav
moh_config=/etc/asterisk/musiconhold.conf

for file in "$source_wav" "$moh_wav" "$playback_wav" "$moh_config"; do
  if [[ ! -s "$file" ]]; then
    echo "Missing or empty: $file" >&2
    exit 1
  fi
done

if ! grep -Fqx '[revive-welcome]' "$moh_config" ||
   ! grep -Fqx 'directory=/var/lib/asterisk/moh/revive-welcome' "$moh_config"; then
  echo 'The revive-welcome MOH configuration differs from the checked setup; no files changed.' >&2
  exit 1
fi

if [[ "$(soxi -r "$source_wav")" != 8000 ||
      "$(soxi -c "$source_wav")" != 1 ||
      "$(soxi -b "$source_wav")" != 16 ]]; then
  echo 'New WAV must be 8 kHz, mono, 16-bit PCM; no files changed.' >&2
  exit 1
fi

backup_dir=$(mktemp -d /var/backups/revive-greeting-XXXXXXXX)
chmod 700 "$backup_dir"
cp -a -- "$moh_wav" "$backup_dir/moh-revive-welcome.wav"
cp -a -- "$playback_wav" "$backup_dir/playback-revive-welcome.wav"

# Temporary names intentionally do not end in .wav so the MOH scan cannot
# accidentally play an extra file while installation is in progress.
moh_tmp="${moh_wav}.new.$$"
playback_tmp="${playback_wav}.new.$$"
trap 'rm -f -- "$moh_tmp" "$playback_tmp"' EXIT

cp -- "$source_wav" "$moh_tmp"
cp -- "$source_wav" "$playback_tmp"
chown --reference="$moh_wav" "$moh_tmp"
chmod --reference="$moh_wav" "$moh_tmp"
chown --reference="$playback_wav" "$playback_tmp"
chmod --reference="$playback_wav" "$playback_tmp"

restore_originals() {
  cp -a -- "$backup_dir/moh-revive-welcome.wav" "$moh_wav"
  cp -a -- "$backup_dir/playback-revive-welcome.wav" "$playback_wav"
  asterisk -rx 'moh reload' || true
  echo "Original greeting restored from $backup_dir" >&2
}

if ! mv -f -- "$moh_tmp" "$moh_wav" ||
   ! mv -f -- "$playback_tmp" "$playback_wav" ||
   ! cmp -s -- "$source_wav" "$moh_wav" ||
   ! cmp -s -- "$source_wav" "$playback_wav"; then
  restore_originals
  exit 1
fi

reload_output=$(asterisk -rx 'moh reload') || {
  restore_originals
  exit 1
}
if [[ "$reload_output" == *'No such command'* ]]; then
  restore_originals
  echo "$reload_output" >&2
  exit 1
fi

echo "$reload_output"
echo 'Installed WAV checksums (all three must match):'
sha256sum -- "$source_wav" "$moh_wav" "$playback_wav"
echo "Original files backed up in: $backup_dir"
echo 'Greeting replaced. Asterisk was not restarted.'
