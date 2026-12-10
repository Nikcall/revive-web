/** Единый набор линейных иконок 24×24. */

export const ICON_PATHS: Record<string, string> = {
  notebook:
    '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M2 20h20"/>',
  laptop:
    '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M2 20h20"/>',
  macbook:
    '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M2 20h20"/><path d="M12 8v4M10.5 10h3"/>',
  smartphone:
    '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  phone:
    '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  iphone:
    '<rect x="7" y="2" width="10" height="20" rx="2.4"/><path d="M10 5h4"/><path d="M11 18h2"/>',
  pc:
    '<rect x="8" y="2" width="8" height="16" rx="1.2"/><path d="M10 5h4M10 8h4M10 11h2.5"/><circle cx="12" cy="15.2" r="0.8"/><path d="M9 21h6M11 18v3"/>',
  monoblock:
    '<rect x="2" y="3" width="20" height="13" rx="2"/><path d="M12 16v4M8 21h8"/>',
  tablet:
    '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M11 18h2"/>',
  ipad:
    '<rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="5.5" r="0.7"/>',
  imac:
    '<rect x="2" y="3" width="20" height="13" rx="2"/><path d="M12 16v4M8 21h8"/>',
  software:
    '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M8 21h8M12 18v3"/>',
  additional:
    '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M8 8V6.5A4 4 0 0 1 16 6.5V8"/>',
  check:
    '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5 11 15l4.5-5"/>',
  lock:
    '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  pin:
    '<path d="M12 21s7-7.15 7-12a7 7 0 1 0-14 0c0 4.85 7 12 7 12z"/><circle cx="12" cy="9" r="2.2"/>',
  shield:
    '<path d="M12 3l7.5 3v6.2c0 4.7-3.2 8-7.5 9.3C7.2 20.2 4.5 16.9 4.5 12.2V6L12 3z"/>',
  diag:
    '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-3.6-3.6"/><circle cx="11" cy="11" r="2.4"/>',
  price:
    '<path d="M7 3h10v18l-2.5-1.4L12 21l-2.5-1.4L7 21z"/><path d="M10 8h4M10 12h4M10 16h2.5"/>',
  status:
    '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M12 17.5h.01"/><path d="M9.5 8h5M9.5 11h3.5"/>',
  warranty:
    '<path d="M12 3l7.5 3v6.2c0 4.7-3.2 8-7.5 9.3C7.2 20.2 4.5 16.9 4.5 12.2V6L12 3z"/><path d="m9 12 2.1 2.1L15.5 10"/>',
  carePrice:
    '<path d="M5.5 2.5h9l4 4V21h-13z"/><path d="M14.5 2.5v4h4"/><path class="accent" d="M9 15V9h3a2 2 0 0 1 0 4H9m0 2h6m-6 2h4"/>',
  careDiag:
    '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/><path class="accent" d="M5.8 11h2.5l1.5-3 2.1 5 1.4-2h2"/>',
  careStatus:
    '<rect x="3" y="3.5" width="18" height="13" rx="1.5"/><path d="M2 19h20"/><path class="accent" d="M5.5 10.5h2.3l1.8-3 2.5 5.5 1.7-3h4.7"/>',
  careWarranty:
    '<path d="M12 2.5 20 6v6.2c0 4.7-3.2 7.7-8 9.3-4.8-1.6-8-4.6-8-9.3V6z"/><path class="accent" d="m8.5 12.3 2.4 2.4 4.8-5"/>',
  search:
    '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-3.6-3.6"/>',
  tools:
    '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4L16 11l-3-3z"/>',
  file:
    '<path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  chat:
    '<path d="M21 14.5a3.5 3.5 0 0 1-3.5 3.5H9l-4.5 3V7.5A3.5 3.5 0 0 1 8 4h9.5A3.5 3.5 0 0 1 21 7.5z"/>',
  package:
    '<path d="M21 16V8l-9-5-9 5v8l9 5z"/><path d="M3.3 7 12 12l8.7-5M12 12v9"/>',
  bars:
    '<path d="M5 19V10M12 19V5M19 19v-7"/>',
  clock:
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 1.8"/>',
  bell:
    '<path d="M6.2 9.2a5.8 5.8 0 0 1 11.6 0c0 6.6 2.7 8.6 2.7 8.6H3.5s2.7-2 2.7-8.6"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  info:
    '<circle cx="12" cy="12" r="9"/><path d="M12 11.2V17M12 7.4h.01"/>',
  briefcase:
    '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M8 8V6.5A2.5 2.5 0 0 1 10.5 4h3A2.5 2.5 0 0 1 16 6.5V8M3 13h18"/>',
  headset:
    '<path d="M4 12a8 8 0 0 1 16 0"/><rect x="3" y="12" width="4" height="7" rx="1.5"/><rect x="17" y="12" width="4" height="7" rx="1.5"/><path d="M21 16.5v2A2.5 2.5 0 0 1 18.5 21H16"/>',
  cog:
    '<circle cx="12" cy="12" r="3"/><path d="M12 3.2v2.2M12 18.6v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M3.2 12h2.2M18.6 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
  cpu:
    '<rect x="7" y="7" width="10" height="10" rx="1.6"/><path d="M10 3.5v3.5M14 3.5v3.5M10 17v3.5M14 17v3.5M3.5 10h3.5M3.5 14h3.5M17 10h3.5M17 14h3.5"/><rect x="10" y="10" width="4" height="4" rx="0.6"/>',
  users:
    '<circle cx="9" cy="8" r="3"/><path d="M3.2 19c0-3.1 2.5-5 5.8-5s5.8 1.9 5.8 5"/><circle cx="17" cy="9" r="2.3"/><path d="M16.2 14.2c2.4 0 4.6 1.3 4.6 3.8"/>',
  handshake:
    '<path d="M8 13.5 5.2 10.7a1.8 1.8 0 0 1 0-2.5L8 5.4l3.8 3.8"/><path d="M12 11.2 15.2 8l2.6 2.6a1.8 1.8 0 0 1 0 2.5L15 16"/><path d="M9.2 15.2 12 18l4.8-4.8"/>',
}

export function iconSvg(name: string) {
  const inner = ICON_PATHS[name] || ICON_PATHS.notebook
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`
}

