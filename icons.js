const paths = {
  slate:
    '<path d="M3 11h18v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9Zm0 0L2 6l18-4 1 5-18 4ZM6 5l3 4m3-5 3 4"/>',
  film: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4m10 0h4M3 16h4m10 0h4M3 12h18"/>',
  shots:
    '<rect x="7" y="3" width="14" height="14" rx="1"/><path d="m7 14 4-4 3 3 3-4 4 5M3 7v14h14"/><circle cx="11" cy="7" r="1"/>',
  sort: '<path d="M7 20V4m-4 4 4-4 4 4m6-4v16m-4-4 4 4 4-4"/>',
  drive: '<path d="m3 13 3-9h12l3 9H3Zm0 0v6a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-6M7 16.5h.2m3 0h.2"/>',
  reset: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
  wall: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  inbox:
    '<path d="m3 13 3-9h12l3 9v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 13h5l1.5 3h5L16 13h5"/>',
  source:
    '<ellipse cx="12" cy="5" rx="8.5" ry="3"/><path d="M3.5 5v14c0 4 17 4 17 0V5m-17 7c0 4 17 4 17 0"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5 5"/>',
  keyboard:
    '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M5.5 9h.1m3.1 0h.1m3.1 0h.1m3.1 0h.1m3.1 0h.1m-12.9 3h.1m3.1 0h.1m3.1 0h.1m3.1 0h.1m3.1 0h.1M8 15.2h8"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  close: '<path d="m6 6 12 12m0-12L6 18"/>',
  index: '<rect x="2.5" y="3.5" width="19" height="17" rx="1.5"/><path d="M9 4v16m8-11-3 3 3 3"/>',
  layers: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  grid: '<path d="M3 3h18v18H3zm6 0v18m6-18v18M3 9h18M3 15h18"/>',
  edit: '<path d="M4 5v14m16-14v14M1 5h6m10 14h6M8 9h8M8 15h8"/>',
  merge: '<path d="M4 3v3c0 4 8 3 8 9v6m8-18v3c0 4-8 3-8 9m-4 2 4 4 4-4"/>',
  link: '<path d="M14 3h7v7m0-7L10 14m10 0v6H4V4h6"/>',
  radar:
    '<circle cx="12" cy="12" r="9.5"/><path d="M12 12 19 5m-2 7a5 5 0 1 1-5-5"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
  youtube:
    '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/>',
  bilibili:
    '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M7 2l4 4m6-4-4 4M8 11v3m8-3v3"/>',
  local: '<path d="M2 6V4h8l2 3h10v13H2z"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3zm13-1q4 4 0 8m3-11q6 7 0 14"/>',
  play: '<path d="m6 4 13 8-13 8z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M6 5h4v14H6zm8 0h4v14h-4z" fill="currentColor" stroke="none"/>',
  stepBack: '<path d="M5 5v14m14-14L8 12l11 7z"/>',
  stepNext: '<path d="M19 5v14M5 5l11 7-11 7z"/>',
  loop: '<path d="M4 11V8q0-3 3-3h13l-3-3m3 3-3 3m3 5v3q0 3-3 3H4l3 3m-3-3 3-3"/>',
  flip: '<path d="M12 2v3m0 3v3m0 3v3m0 3v2M8 6 2 18h6zM16 6l6 12h-6z"/>',
  frame: '<path d="M8 5h8l1.5 3H21v12H3V8h3.5z"/><circle cx="12" cy="13" r="3.5"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  minus: '<path d="M4 12h16"/>',
};
export const icon = (name) =>
  '<svg aria-hidden="true" class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
  (paths[name] || paths.layers) +
  '</svg>';
