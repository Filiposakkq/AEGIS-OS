'use strict';
const $ = s => document.querySelector(s),
  desk = $('#desktop');
// Phone layout: windows open full-screen, one at a time (see css/style.css, body.mobile).
const phoneMQ = matchMedia('(max-width:700px)'),
  isPhone = () => phoneMQ.matches,
  tapOpens = () => isPhone() || matchMedia('(pointer:coarse)').matches;
function applyPhone() {
  document.body.classList.toggle('mobile', isPhone());
}
applyPhone();
phoneMQ.addEventListener?.('change', applyPhone);
const A = {
  site: 'img/vanta3-orbital.jpg',
  site2: 'img/vanta3-apron.jpg',
  thermal: 'img/ironveil-thermal.jpg',
  thermal2: 'img/ironveil-thermal-2.jpg',
  ocean: 'img/nightglass-rov.jpg',
  ocean2: 'img/nightglass-rov-2.jpg',
  server: 'img/k17-compute-hall.jpg',
  server2: 'img/k17-compute-hall-2.jpg',
  uap: 'img/track07-ir.jpg',
  uap2: 'img/track07-ir-2.jpg',
  gateway: 'img/gateway-optical.jpg',
  gateway2: 'img/gateway-optical-2.jpg',
  polar: 'img/north-relay.jpg',
  signal: 'img/signal-spectrum.jpg',
  wallpaper: 'img/wallpaper.jpg'
};
// pic(key): an A key above, or a file name in img/ (e.g. "eq-nightjar" -> img/eq-nightjar.jpg)
const pic = k => A[k] || (/^[\w-]+$/.test(k || '') ? 'img/' + k + '.jpg' : '');
// external asset package
const esc = s =>
  String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const iconArt = {
  induct:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="6" y="4" width="20" height="25" rx="1.5" fill="#1b1a18" stroke="#c9c2b6"/><path d="M10 10h12M10 14h12M10 18h8" stroke="#8f887e"/><path d="M10 24l2.5 2.5L18 21" fill="none" stroke="#57c878" stroke-width="1.8"/><rect x="12" y="2" width="8" height="4" rx="1" fill="#ff6d1f"/></svg>',
  ach: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="22" rx="1.5" fill="#141a22" stroke="#8aa4c8"/><path d="M3 11h26M12 5v22M18 5v22M24 5v22" stroke="#8aa4c8" stroke-width=".8"/><path d="M13.5 15l3 3M16.5 15l-3 3" stroke="#ef5a5f" stroke-width="1.5"/><path d="M19.5 22l1.5 1.5 2.5-3" fill="none" stroke="#57c878" stroke-width="1.5"/><path d="M25 15h3" stroke="#ff6d1f" stroke-width="1.6"/></svg>',
  cmd: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="5" y="9" width="22" height="17" rx="2" fill="#101820" stroke="#ff6d1f" stroke-width="1.6"/><path d="M10 9V7a6 6 0 0112 0v2" fill="none" stroke="#f2f2f1" stroke-width="1.6"/><circle cx="16" cy="16" r="2.4" fill="#ff6d1f"/><path d="M16 18v4" stroke="#ff6d1f" stroke-width="1.8" stroke-linecap="round"/></svg>',
  kes: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="14" width="28" height="16" fill="#0c1a26"/><path d="M2 14q3.5-2 7 0t7 0 7 0 7 0" fill="none" stroke="#6ea0ff" stroke-width="1.4"/><path d="M6 10h16l-3 4H9z" fill="#f2f2f1"/><path d="M20 10l2-5" stroke="#f2f2f1" stroke-width="1.2"/><path d="M21 6q2 9-1 18" fill="none" stroke="#ff6d1f" stroke-width="1" stroke-dasharray="1.5 1"/><rect x="17" y="23" width="6" height="3.5" rx=".8" fill="#ff6d1f"/></svg>',
  sync: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#101820" stroke="#6ea0ff" stroke-width="1.6"/><path d="M16 8v8l6 4" fill="none" stroke="#f2f2f1" stroke-width="1.8" stroke-linecap="round"/><path d="M27 9l1-5M27 9l-5-1" stroke="#ff6d1f" stroke-width="1.6" stroke-linecap="round"/></svg>',
  typelab:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="4" y="14" width="24" height="12" rx="2" fill="#2a2724" stroke="#a9a5a0"/><path d="M8 4h16v10H8z" fill="#ece5d3" stroke="#68635e"/><path d="M11 8h10M11 11h7" stroke="#68635e"/><path d="M8 18h2M12 18h2M16 18h2M20 18h2M10 22h12" stroke="#ece5d3" stroke-width="1.6"/><circle cx="25" cy="7" r="4" fill="none" stroke="#ff6d1f" stroke-width="1.6"/></svg>',
  shreds:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M6 4h20v6H6z" fill="#ece5d3" stroke="#68635e"/><path d="M7 10v18M11 10v15M15 10v17M19 10v14M23 10v16" stroke="#ece5d3" stroke-width="2.4"/><path d="M4 9h24" stroke="#ff6d1f" stroke-width="1.6"/></svg>',
  fiche:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="6" width="26" height="18" rx="1.5" fill="#1d2a1e" stroke="#8fd19e"/><path d="M6 10h5M6 13h5M14 10h5M14 13h5M22 10h4M6 18h5M14 18h5M22 18h4" stroke="#8fd19e"/><circle cx="22" cy="20" r="5" fill="none" stroke="#ff6d1f" stroke-width="1.6"/></svg>',
  sl4: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="21" rx="2" fill="#120a08" stroke="#e66565" stroke-width="1.3"/><path d="M7 11l4 3-4 3" fill="none" stroke="#ff6d1f" stroke-width="1.6"/><path d="M13 19h7" stroke="#ff6d1f" stroke-width="1.6"/><text x="17" y="14" font-size="6" font-family="monospace" fill="#e66565">4-11</text><path d="M10 29h12" stroke="#68635e" stroke-width="1.6"/></svg>',
  redact:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M7 3h14l5 5v21H7z" fill="#ece5d3" stroke="#68635e"/><rect x="10" y="9" width="12" height="2.6" fill="#151414"/><path d="M10 14.5h5" stroke="#a19d97" stroke-width="1.2"/><rect x="16" y="13.3" width="7" height="2.6" fill="#151414"/><path d="M10 19.5h12" stroke="#a19d97" stroke-width="1.2"/><rect x="10" y="23" width="9" height="2.6" fill="#151414"/><path d="M22 20l4-4 2 2-4 4z" fill="#ff6d1f"/></svg>',
  badge:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="22" rx="2" fill="#1c1b1a" stroke="#ff6d1f" stroke-width="1.3"/><path d="M3 15h9v12M12 15V5M20 5v9h9M20 14v13" stroke="#68635e" stroke-width="1.2" fill="none"/><circle cx="12" cy="20" r="1.8" fill="#57c878"/><circle cx="20" cy="9" r="1.8" fill="#57c878"/><circle cx="24.5" cy="21" r="2.4" fill="#ff6d1f"/><path d="M24.5 17.5v-2M24.5 26.5v-2" stroke="#ff6d1f" stroke-width="1.2"/></svg>',
  reel: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="7" width="28" height="19" rx="2" fill="#32302f" stroke="#ff6d1f" stroke-width="1.3"/><circle cx="10" cy="15" r="5" fill="#1c1b1a" stroke="#e1e0de"/><circle cx="22" cy="15" r="5" fill="#1c1b1a" stroke="#e1e0de"/><circle cx="10" cy="15" r="1.4" fill="#e1e0de"/><circle cx="22" cy="15" r="1.4" fill="#e1e0de"/><path d="M10 20h12" stroke="#a19d97"/><rect x="7" y="22" width="18" height="2.4" fill="#f2d94e"/></svg>',
  poly: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="22" rx="2" fill="#ece5d3" stroke="#68635e"/><path d="M5 11h4l2-3 2 5 2-2h12" fill="none" stroke="#32302f" stroke-width="1.3"/><path d="M5 17h6l1-1 1 1h3l2-6 2 10 2-4h5" fill="none" stroke="#e0703c" stroke-width="1.5"/><path d="M5 23h22" stroke="#32302f" stroke-width="1.1" stroke-dasharray="2 1.5"/></svg>',
  seal: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M7 3h14l5 5v21H7z" fill="#ece5d3" stroke="#68635e"/><path d="M10 9h10M10 12h12M10 15h9" stroke="#a19d97" stroke-width="1.2"/><circle cx="20" cy="22" r="5.5" fill="#ff6d1f"/><circle cx="20" cy="22" r="3.6" fill="none" stroke="#32302f" stroke-width="1"/><path d="M18.4 22l1.2 1.2 2.4-2.6" stroke="#32302f" stroke-width="1.3" fill="none"/></svg>',
  phone:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="4" y="9" width="24" height="17" rx="2" fill="#32302f" stroke="#ff6d1f" stroke-width="1.3"/><path d="M7 10c0-4 4-6 9-6s9 2 9 6v2h-5v-2c0-1-2-2-4-2s-4 1-4 2v2H7z" fill="#e1e0de" stroke="#68635e"/><rect x="8" y="15" width="9" height="4" fill="#57c878"/><g fill="#e1e0de"><rect x="19" y="14" width="2.5" height="2.5"/><rect x="23" y="14" width="2.5" height="2.5"/><rect x="19" y="18" width="2.5" height="2.5"/><rect x="23" y="18" width="2.5" height="2.5"/><rect x="8" y="21" width="2.5" height="2.5"/><rect x="12" y="21" width="2.5" height="2.5"/></g><circle cx="24" cy="23" r="1.4" fill="#f2d94e"/></svg>',
  printer:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="9" y="3" width="14" height="8" fill="#ece5d3" stroke="#68635e"/><rect x="4" y="10" width="24" height="12" rx="2" fill="#32302f" stroke="#ff6d1f" stroke-width="1.3"/><rect x="9" y="18" width="14" height="11" fill="#ece5d3" stroke="#68635e"/><rect x="9" y="18" width="14" height="2.5" fill="#f2d94e"/><path d="M11 24h10M11 26.5h7" stroke="#a19d97" stroke-width="1.1"/><circle cx="24.5" cy="13.5" r="1.3" fill="#57c878"/><path d="M26 27c1-2 3-2 3-5" stroke="#e0703c" stroke-width="1.4" fill="none"/></svg>',
  shield:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 3l11 4v8c0 7-5 12-11 14C10 27 5 22 5 15V7z" fill="#32302f" stroke="#ff6d1f" stroke-width="1.5"/><path d="M16 7l7 2.6V15c0 4.6-3 8-7 9.6-4-1.6-7-5-7-9.6V9.6z" fill="#f2d94e"/><path d="M12 15.5l3 3 5.5-6" fill="none" stroke="#151414" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  book: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M5 6h9a3 3 0 0 1 2 1 3 3 0 0 1 2-1h9v20h-9a2 2 0 0 0-2 1 2 2 0 0 0-2-1H5z" fill="#e1e0de" stroke="#68635e"/><path d="M16 7v20" stroke="#68635e"/><path d="M8 11h5M8 14h5M8 17h4M19 11h5M19 14h5M19 17h3" stroke="#a19d97" stroke-width="1.2"/><rect x="20" y="4" width="4" height="9" fill="#f2d94e"/><path d="M20 13l2-2 2 2" fill="#151414"/></svg>',
  cable:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M6 5h15l5 5v17H6z" fill="#e9e4d4" stroke="#8c8675"/><path d="M21 5v5h5" fill="#cfc8b3" stroke="#8c8675"/><rect x="6" y="5" width="15" height="3" fill="#c8102e"/><path d="M9 13h13M9 16h13M9 19h10M9 22h12" stroke="#5b5648" stroke-width="1.3"/></svg>',
  people:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="4" y="6" width="24" height="20" rx="2" fill="#1c1b1a" stroke="#ff6d1f"/><circle cx="12" cy="14" r="3.2" fill="#ff6d1f"/><path d="M7 22c.6-3 2.6-4.5 5-4.5s4.4 1.5 5 4.5" fill="#ff6d1f"/><path d="M19 13h6M19 17h6M19 21h4" stroke="#d7c18a" stroke-width="1.6"/></svg>',
  log: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="6" y="4" width="20" height="24" rx="2" fill="#1c1b1a" stroke="#ff6d1f"/><path d="M10 10h12M10 14h12M10 18h8" stroke="#ff6d1f" stroke-width="1.6"/><circle cx="21" cy="22" r="4.5" fill="#1c1b1a" stroke="#e2b56a" stroke-width="1.6"/><path d="M24.3 25.3L27 28" stroke="#e2b56a" stroke-width="1.8"/></svg>',
  pulse:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="19" rx="2" fill="#1c1b1a" stroke="#ff6d1f"/><path d="M6 16h5l2-5 3 9 3-12 2 8h5" fill="none" stroke="#8dffb8" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 28h8M16 24v4" stroke="#ff6d1f" stroke-width="1.6"/><circle cx="25" cy="9" r="1.7" fill="#e66565"/></svg>',
  folder:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#d5b66e" d="M3 8a2 2 0 0 1 2-2h8l3 3h11a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path fill="#f0d99c" d="M3 12h26l-3 13H5z"/></svg>',
  pc: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="4" width="26" height="19" rx="2" fill="#ff6d1e"/><rect x="5" y="6" width="22" height="15" fill="#252322"/><path d="M16 23v4m-6 1h12" stroke="#d0cecb" stroke-width="2" stroke-linecap="round"/></svg>',
  mail: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="4" y="8" width="24" height="17" rx="2" fill="#e1e0de" stroke="#68635e"/><path d="M5 10l11 8 11-8" fill="none" stroke="#68635e" stroke-width="2"/><circle cx="26" cy="8" r="4" fill="#e2bb70"/></svg>',
  net: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="none" stroke="#ff6f22" stroke-width="2"><path d="M16 8v7M8 23l8-8 8 8M8 23h16"/></g><g fill="#e1e0de" stroke="#68635e"><circle cx="16" cy="6" r="4"/><circle cx="7" cy="25" r="4"/><circle cx="25" cy="25" r="4"/></g></svg>',
  vault:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="4" y="5" width="24" height="22" rx="2" fill="#8d8680"/><rect x="7" y="8" width="18" height="16" rx="1" fill="#252322"/><circle cx="16" cy="16" r="5" fill="none" stroke="#d7c18a" stroke-width="2"/><path d="M16 11v10m-5-5h10" stroke="#d7c18a" stroke-width="1.5"/></svg>',
  camera:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#a7a39d" d="M4 10h6l2-3h8l2 3h6v16H4z"/><circle cx="16" cy="18" r="7" fill="#222120" stroke="#dddcda" stroke-width="2"/><circle cx="16" cy="18" r="3" fill="#ff630f"/></svg>',
  sat: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="#ff6b1c" stroke="#dedcda" stroke-width="1"><path d="M13 11l8-8 8 8-8 8z"/><path d="M2 5l8-3 3 8-8 3zM19 22l8-3 3 8-8 3z"/></g><path d="M12 20l8-8m-9 13l-4 4m15-19l4-4" stroke="#d4c08e" stroke-width="2"/></svg>',
  terminal:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="4" width="26" height="24" rx="2" fill="#a4a09b"/><rect x="5" y="6" width="22" height="18" fill="#161515"/><path d="M9 12l4 3-4 3m7 0h7" stroke="#ff6f22" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  logo: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 2L29 28H3z" fill="#b2afaa" stroke="#e6e5e4" stroke-width="1.5"/><path d="M16 9l-5 13h10z" fill="#222120"/><path d="M16 13v8" stroke="#d8c28d" stroke-width="2"/></svg>',
  bin: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#adaaa5" d="M7 9h18l-2 19H9z"/><path d="M5 6h22M12 6V3h8v3m-8 7v10m8-10v10" stroke="#e3e2e0" stroke-width="2" fill="none"/></svg>',
  archive:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="5" y="3" width="22" height="26" rx="1.5" fill="#8d8680"/><g fill="#252322"><rect x="8" y="6" width="16" height="6"/><rect x="8" y="14" width="16" height="6"/><rect x="8" y="22" width="16" height="5"/></g><g fill="#d7c18a"><rect x="13" y="8" width="6" height="1.6"/><rect x="13" y="16" width="6" height="1.6"/><rect x="13" y="23.5" width="6" height="1.6"/></g></svg>',
  db: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="#ff6d1e" stroke="#252322"><path d="M6 8v16c0 2.2 4.5 4 10 4s10-1.8 10-4V8"/><ellipse cx="16" cy="8" rx="10" ry="4"/></g><path d="M6 14c0 2.2 4.5 4 10 4s10-1.8 10-4M6 20c0 2.2 4.5 4 10 4s10-1.8 10-4" fill="none" stroke="#252322"/><circle cx="23" cy="23" r="5" fill="#e66565"/><path d="M23 20.5v3m0 1.6v.1" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
  photo:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="6" width="26" height="20" rx="1.5" fill="#e1e0de"/><rect x="5" y="8" width="22" height="16" fill="#32312f"/><path d="M5 22l7-8 5 6 3-3 7 7H5z" fill="#8d8680"/><circle cx="21" cy="12" r="2.3" fill="#d7c18a"/><path d="M3 10V6h4M29 10V6h-4M3 22v4h4M29 22v4h-4" fill="none" stroke="#e2bb70" stroke-width="1.4"/></svg>',
  wave: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="22" rx="2" fill="#1c1b1a" stroke="#706b66"/><path d="M5 16h4l2-6 3 12 3-15 3 16 2-7h5" fill="none" stroke="#ff6b1b" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  radar:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#1d1c1b" stroke="#57c878"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="#3f8f5c"/><circle cx="16" cy="16" r="4" fill="none" stroke="#3f8f5c"/><path d="M16 16L26 9A13 13 0 0 1 29 16z" fill="#57c87855"/><path d="M16 16L26 9" stroke="#8dffb8" stroke-width="1.5"/><circle cx="21" cy="20" r="1.6" fill="#d7c18a"/></svg>',
  rack: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="7" y="3" width="18" height="26" rx="1.5" fill="#4f4c49" stroke="#ff6d1e"/><g fill="#252322"><rect x="9" y="6" width="14" height="4"/><rect x="9" y="12" width="14" height="4"/><rect x="9" y="18" width="14" height="4"/></g><g fill="#ff6f21"><circle cx="20.5" cy="8" r=".9"/><circle cx="20.5" cy="14" r=".9"/></g><circle cx="20.5" cy="20" r=".9" fill="#57c878"/><path d="M9 26h5" stroke="#d24b4b" stroke-width="1.5"/><path d="M17 26h5" stroke="#ff6f21" stroke-width="1.5"/></svg>',
  tasks:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="22" rx="2" fill="#e1e0de" stroke="#68635e"/><rect x="5" y="9" width="22" height="16" fill="#252322"/><g fill="#ff6d1f"><rect x="7" y="18" width="3" height="5"/><rect x="12" y="14" width="3" height="9"/><rect x="17" y="16" width="3" height="7"/><rect x="22" y="11" width="3" height="12"/></g><circle cx="6" cy="7" r="1" fill="#e66565"/></svg>',
  cog: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="4" y="5" width="24" height="22" rx="3" fill="#2d2b2a" stroke="#ff6d1e"/><path d="M9 11h14M9 16h14M9 21h14" stroke="#6f6a65" stroke-width="2" stroke-linecap="round"/><circle cx="13" cy="11" r="2.4" fill="#d7c18a"/><circle cx="20" cy="16" r="2.4" fill="#ff6d1f"/><circle cx="11" cy="21" r="2.4" fill="#d7c18a"/></svg>',
  bell: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 4a8 8 0 0 0-8 8v6l-3 4h22l-3-4v-6a8 8 0 0 0-8-8z" fill="#e1e0de" stroke="#68635e"/><path d="M12.5 25a3.5 3.5 0 0 0 7 0" fill="#d7c18a"/><circle cx="24" cy="8" r="4" fill="#e66565"/></svg>',
  search:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="13.5" cy="13.5" r="8.5" fill="#252322" stroke="#ff6d1e" stroke-width="2.5"/><path d="M20 20l8 8" stroke="#d7c18a" stroke-width="3.5" stroke-linecap="round"/></svg>',
  compare:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="7" width="17" height="13" rx="1" fill="#585552" stroke="#ff6d1e"/><rect x="12" y="12" width="17" height="13" rx="1" fill="#252322" stroke="#d7c18a"/><path d="M16 21l4-5 3 3 2-2 3 4" fill="none" stroke="#d7c18a" stroke-width="1.5"/></svg>',
  board:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="21" rx="1.5" fill="#7a5b3a" stroke="#b08a5c"/><rect x="6" y="8" width="7" height="6" fill="#e4dccb"/><rect x="19" y="9" width="7" height="6" fill="#e4dccb"/><rect x="12" y="17" width="7" height="6" fill="#e4dccb"/><path d="M9 11l13 1-7 8z" fill="none" stroke="#d24b4b" stroke-width="1.2"/><g fill="#d24b4b"><circle cx="9" cy="9" r="1.4"/><circle cx="22" cy="10" r="1.4"/><circle cx="15" cy="18" r="1.4"/></g></svg>',
  case: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#c9b27a" d="M4 7a2 2 0 0 1 2-2h7l2 3h11a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><rect x="8" y="12" width="16" height="11" fill="#f1ead8"/><path d="M10 15h9M10 18h12M10 21h7" stroke="#6f6a5c" stroke-width="1.2"/><circle cx="24" cy="22" r="4.5" fill="#4b4846" stroke="#d7c18a"/><path d="M22 22l1.5 1.5L26 20.5" fill="none" stroke="#d7c18a" stroke-width="1.4"/></svg>',
  map: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#ff6d1e" d="M3 7l8-3 10 3 8-3v21l-8 3-10-3-8 3z"/><path d="M11 4v21m10-18v21" stroke="#252322" stroke-width="1.5"/><circle cx="16" cy="14" r="3" fill="#d7c18a"/></svg>',
  tech: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="9" fill="none" stroke="#ff6d1e" stroke-width="5" stroke-dasharray="4 3"/><circle cx="16" cy="16" r="5" fill="#252322" stroke="#d7c18a" stroke-width="2"/></svg>',
  locked:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="5" y="14" width="22" height="15" rx="2" fill="#9c8154"/><path d="M10 14V9a6 6 0 0 1 12 0v5" fill="none" stroke="#e0d1a7" stroke-width="3"/><circle cx="16" cy="21" r="2" fill="#21201e"/></svg>'
};
const img = k =>
  `<img alt="" draggable="false" src="data:image/svg+xml,${encodeURIComponent(iconArt[k] || iconArt.logo)}">`;

for (const f of data) {
  if (Array.isArray(f.related)) {
    crossLinks[f.id] = Array.from(new Set([...(crossLinks[f.id] || []), ...f.related]));
    for (const r of f.related) crossLinks[r] = Array.from(new Set([...(crossLinks[r] || []), f.id]));
  }
}

let isolated = false,
  z = 20,
  offset = 0,
  selected = null,
  active = null,
  windows = new Map(),
  showingDesktop = false;
const folders = [
  'Operations',
  'Intel_Reports',
  'Black_Projects',
  'Recovered_Tech',
  'Anomalies',
  'Conspiracy_Tracking',
  'UAP_UAPTF',
  'Biological_Programs',
  'Psychological_Operations',
  'Site_Imagery',
  'Infrastructure',
  'Signal_Intercept',
  'Field_Operations',
  'Personnel',
  'Logistics',
  'Audit_Logs',
  'Incident_Reports',
  'Medical_Research',
  'Procurement',
  'Satellite_Imagery',
  'Archive_Records',
  'Technical_Programs'
];
const apps = {
  explorer: ['File Explorer', 'folder'],
  archive: ['Archive Registry', 'archive'],
  hardware: ['System Information', 'pc'],
  network: ['Agency Net', 'net'],
  vault: ['Encrypted Data Vault', 'vault'],
  rumors: ['Conspiracy_Tracking.db', 'db'],
  feed: ['Surveillance Monitor', 'camera'],
  satellite: ['Satellite Tasking', 'sat'],
  terminal: ['Secure Terminal', 'terminal'],
  ai: ['AEGIS-9 AI Analyst', 'logo'],
  comms: ['Secure Communications', 'mail'],
  imagery: ['Reconnaissance Imagery', 'photo'],
  mission: ['Mission Control', 'radar'],
  server: ['Infrastructure Monitor', 'rack'],
  signals: ['Signal Intercept', 'wave'],
  taskman: ['Task Manager', 'tasks'],
  recycle: ['Sanitized Recycle Bin', 'bin'],
  internal: ['Internal — Eyes Only', 'locked'],
  map: ['Global Ops Map', 'map'],
  tech: ['Technical Programs', 'tech'],
  casefile: ['Case File', 'case'],
  settings: ['Settings', 'cog'],
  notifications: ['Notifications', 'bell'],
  search: ['Search', 'search'],
  compare: ['Image Compare', 'compare'],
  board: ['Evidence Board', 'board'],
  watch: ['Watchfloor', 'pulse'],
  brief: ['Daily Brief & Cables', 'cable'],
  people: ['Personnel Directory', 'people'],
  accesslog: ['Access Log', 'log'],
  guide: ['Operator Handbook', 'book'],
  security: ['Security Office', 'shield'],
  phone: ['Secure Phone', 'phone'],
  printer: ['Print & Burn', 'printer'],
  doors: ['Badge & Door Log', 'badge'],
  tapes: ['Annex Tape Deck', 'reel'],
  polygraph: ['Polygraph Suite', 'poly'],
  closure: ['Case Closure', 'seal'],
  sl4: ['k17-sl4-11', 'sl4'],
  redact: ['Redaction Desk', 'redact'],
  shreds: ['Shred Bag 1991', 'shreds'],
  fiche: ['Microfiche Reader', 'fiche'],
  sync: ['Time Sync', 'sync'],
  typelab: ['Type Lab', 'typelab'],
  ach: ['Hypothesis Matrix', 'ach'],
  induct: ['Induction', 'induct'],
  radar: ['Air Watch', 'radar'],
  site: ['Site Control', 'rack'],
  out: ['Outstations', 'sat'],
  cmd: ['Site Command', 'cmd'],
  kes: ['Survey Control', 'kes']
};

// Short labels for the phone home screen
const shortName = {
  explorer: 'Files',
  archive: 'Archive',
  tech: 'Tech',
  map: 'Ops Map',
  feed: 'Cameras',
  imagery: 'Imagery',
  terminal: 'Terminal',
  hardware: 'System',
  vault: 'Vault',
  network: 'Agency Net',
  watch: 'Watch',
  brief: 'Brief',
  people: 'People',
  accesslog: 'Access Log',
  mission: 'Mission',
  recycle: 'Recycle Bin',
  comms: 'Messages',
  ai: 'AEGIS-9',
  rumors: 'Rumors',
  signals: 'Signals',
  satellite: 'Satellites',
  server: 'Infra',
  taskman: 'Tasks',
  casefile: 'Case File',
  settings: 'Settings',
  compare: 'Compare',
  board: 'Board',
  guide: 'Handbook',
  security: 'Security',
  phone: 'Phone',
  printer: 'Print',
  doors: 'Doors',
  tapes: 'Tapes',
  polygraph: 'Polygraph',
  closure: 'Closure',
  sl4: '4-11',
  redact: 'Redact',
  shreds: 'Shreds',
  fiche: 'Fiche',
  sync: 'Time',
  typelab: 'Type Lab',
  ach: 'ACH',
  induct: 'Induction',
  radar: 'Air',
  site: 'Site',
  out: 'Outst.',
  cmd: 'Command',
  kes: 'Survey'
};
// Apps grouped by what they are for: the desktop app rail, the phone home screen and the start menu use the same groups.
const PHONE_DOCK = ['comms', 'terminal', 'archive', 'ai']; // on the phone dock, so not repeated on the home screen
const appGroups = [
  ['INTELLIGENCE', ['brief', 'archive', 'explorer', 'imagery', 'signals', 'tapes', 'fiche', 'tech', 'rumors']],
  ['OPERATIONS', ['mission', 'watch', 'feed', 'satellite', 'map', 'doors', 'sync', 'network', 'comms', 'phone']],
  ['STATIONS', ['radar', 'site', 'out', 'cmd', 'kes']],
  [
    'CASEWORK',
    [
      'casefile',
      'security',
      'vault',
      'board',
      'ach',
      'compare',
      'people',
      'accesslog',
      'printer',
      'redact',
      'shreds',
      'typelab',
      'polygraph',
      'closure'
    ]
  ],
  ['SYSTEM', ['induct', 'terminal', 'sl4', 'ai', 'guide', 'hardware', 'server', 'taskman', 'recycle', 'settings']]
];
$('#icons').innerHTML =
  `<div class="rail-top"><b>APPLICATIONS</b><button id="railToggle" title="Collapse the app rail" aria-label="Collapse the app rail">«</button></div>` +
  appGroups
    .map(([g, ids], gi) => {
      const vis = ids.filter(x => !PHONE_DOCK.includes(x));
      return (
        `<button class="rail-h" data-group="${g}" aria-expanded="true" title="Fold or unfold ${g.toLowerCase()}">${g}</button>` +
        ids
          .map((id, i) => {
            const [name, icon] = apps[id];
            return `<button class="shortcut${vis.length % 3 === 1 && id === vis[0] ? ' wide' : ''}" style="--i:${gi * 8 + i}" data-g="${g}" data-shortcut="${id}" title="${name}">${img(icon)}<span>${name}</span><small class="short">${shortName[id] || name}</small><em class="rail-meta" data-meta="${id}"></em></button>`;
          })
          .join('')
      );
    })
    .join('');
// tap a group heading to fold it away; remembered on this browser
const railFolds = new Set(JSON.parse(localStorage.getItem('aegis-rail-folds') || '[]'));
function railFoldStyle() {
  let st = document.getElementById('railFoldStyle');
  if (!st) document.head.append((st = Object.assign(document.createElement('style'), { id: 'railFoldStyle' })));
  st.textContent = [...railFolds].map(g => `.icons [data-g="${g}"]{display:none!important}`).join('');
  document.querySelectorAll('.rail-h').forEach(h => h.setAttribute('aria-expanded', !railFolds.has(h.dataset.group)));
}
railFoldStyle();
$('#icons').addEventListener('click', e => {
  const h = e.target.closest('.rail-h');
  if (!h) return;
  railFolds[railFolds.has(h.dataset.group) ? 'delete' : 'add'](h.dataset.group);
  localStorage.setItem('aegis-rail-folds', JSON.stringify([...railFolds]));
  railFoldStyle();
});
$('#startitems').innerHTML = appGroups
  .map(
    ([g, ids]) =>
      `<div class="sm-group"><h4>${g}</h4>${ids.map(id => `<button data-open="${id}">${img(apps[id][1])}${apps[id][0]}</button>`).join('')}</div>`
  )
  .join('');
let loads = [3, 7, 18, 12];
function renderSys() {
  let rows = [
    ['CPU', '2× AMD EPYC 9965 / 384C', loads[0]],
    ['GPU', '8× NVIDIA B200 / 1.44 TB HBM3e', loads[1]],
    ['RAM', '6.0 TB DDR5 ECC RDIMM', loads[2]],
    ['STORAGE', '4.8 PB NVMe / remote RAID', loads[3]],
    ['NET', isolated ? 'OFFLINE / AIR-GAPPED' : 'Dual 800 Gb/s fabric', isolated ? 'OFF' : 'ONLINE'],
    ['AI CORE', 'AEGIS-9 (Local / Isolated)', 'IDLE'],
    ['TEMP', '27.4°C / Liquid cooled', 'OK']
  ];
  $('#sys').innerHTML = rows
    .map(
      ([k, v, n]) =>
        `<div class="sys"><span>${k}</span><span class="load"><i style="width:${typeof n === 'number' ? n : 0}%"></i><b>${v}</b></span><span class="val ${typeof n === 'number' ? '' : n === 'OFF' ? 'red' : 'green'}">${n}${typeof n === 'number' ? '%' : ''}</span></div>`
    )
    .join('');
  $('#vpn').textContent = isolated ? '◆ AIR-GAPPED' : '◆ VPN: ON (Black)';
  $('#vpn').className = isolated ? 'red vpn' : 'green vpn';
}
function renderMessages() {
  $('#messagesWidget').innerHTML = inbox()
    .slice(0, 3)
    .map(
      m =>
        `<button data-message="${esc(m.key)}"><span>${isRead(m.key) ? '□' : '✉'}</span><span>[${esc(m.desk)}]</span><span>${esc(m.subject)}</span><span class="muted">${esc(m.time)}</span></button>`
    )
    .join('');
}
renderSys();
renderMessages();
setInterval(() => {
  loads[0] = Math.max(1, Math.min(16, loads[0] + Math.round(Math.random() * 4 - 2)));
  loads[1] = Math.max(2, Math.min(25, loads[1] + Math.round(Math.random() * 4 - 2)));
  renderSys();
  const c = $('#hist').getContext('2d');
  c.clearRect(0, 0, 56, 24);
  for (let i = 0; i < 14; i++) {
    c.fillStyle = i % 4 === 0 ? '#9c7d50' : '#496f58';
    let h = 3 + Math.random() * 18;
    c.fillRect(i * 4, 24 - h, 3, h);
  }
}, 1800);
let audioOn = false,
  audioCtx = null;
function ping(freq = 660, dur = 0.045, vol = 0.012) {
  if (!audioOn) return;
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  let o = audioCtx.createOscillator(),
    g = audioCtx.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  g.gain.value = vol;
  o.connect(g);
  g.connect(audioCtx.destination);
  o.start();
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
  o.stop(audioCtx.currentTime + dur);
}
// where an alert takes you when tapped: an app id, or a record id; worked out from its title and text
const ALERT_GO = [
  [/NEW MESSAGE|SECURE COMMS|\[REVIEW\]|\[OPS\]/, 'comms'],
  [/^CABLE/, 'brief'],
  [/SECURITY|READ-IN|CLEARANCE|SPOT CHECK|DEVICE CONTROL/, 'security'],
  [/SITE CONTROL|SITE POWER|DOOR/, 'site'],
  [/AIR WATCH/, 'radar'],
  [/OUTSTATIONS/, 'out'],
  [/SITE COMMAND/, 'cmd'],
  [/SURVEY CONTROL/, 'kes'],
  [/COASTAL MET|^ALARM/, 'watch'],
  [/CASE RANK/, 'casefile'],
  [/FOR YOUR DESK|DUTY GRADE/, 'mission'],
  [/CASE CLOSURE/, 'closure'],
  [/PRINTER/, 'printer'],
  [/POLYGRAPH/, 'polygraph'],
  [/TYPE LAB/, 'typelab'],
  [/EVIDENCE BOARD/, 'board'],
  [/LANTERN/, 'tapes'],
  [/ARCHIVE CUSTODY/, 'archive'],
  [/SECURE PHONE|SECURE LINE/, 'phone'],
  [/TRAINING|INDUCTION/, 'induct']
];
function alertGo(title, msg) {
  if (/APP ISSUED|NEW ON YOUR DESKTOP/.test(title)) {
    const hit = Object.entries(apps).find(([, [n]]) => msg.startsWith(n));
    if (hit) return hit[0];
  }
  const mentor =
    typeof QUALS !== 'undefined' && Object.values(QUALS).find(d => title.startsWith(d.mentorName.split(',')[0]));
  if (mentor) return mentor.app;
  const g = ALERT_GO.find(([re]) => re.test(title));
  if (g) return g[1];
  const id = (msg.match(/(?<![\w-])([A-Z]{2,3}-\d{3}|0x0[0-3])(?![\w-])/) || [])[1];
  return id && findFile(id) ? 'file:' + id : '';
}
function alertOpen(go) {
  if (!go) return;
  if (go.startsWith('file:')) openFile(go.slice(5));
  else openApp(go);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  if (!b) return;
  alertOpen(b.dataset.go);
  b.classList.contains('mini-alert') && b.remove();
});
function pushAlert(title, msg) {
  const f = $('#alertfeed');
  if (!f) return;
  const n = document.createElement('div'),
    go = alertGo(title, msg);
  n.className = 'mini-alert' + (go ? ' go' : '');
  if (go) (Object.assign(n.dataset, { go }), (n.title = 'Open'));
  n.innerHTML = `<b>${esc(title)}</b><div>${esc(msg)}</div><small>${time()}${go ? ' · tap to open' : ''}</small>`;
  f.append(n);
  while (f.children.length > 2) f.firstElementChild.remove();
  setTimeout(() => n.remove(), 5200);
  ping(740, 0.05, 0.015);
}
const time = () => new Date().toISOString().slice(11, 19) + ' Z';
const localTime = (d = new Date()) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
const localZone = (() => {
  try {
    return new Intl.DateTimeFormat([], { timeZoneName: 'short' })
      .formatToParts(new Date())
      .find(p => p.type === 'timeZoneName').value;
  } catch (e) {
    return 'LOCAL';
  }
})();
function updateClock() {
  $('#topClock').textContent = time();
  const c = $('#clock');
  c.innerHTML = `${localTime()} <small>${esc(localZone)}</small>`;
  c.title = 'Your local time. Directorate systems use Z (UTC): ' + time();
  for (const id of ['phoneTime', 'phTime', 'lkTime']) $('#' + id).textContent = localTime();
}
updateClock();
setInterval(updateClock, 1000);
setTimeout(() => {
  $('#lockscreen').style.display = 'grid';
  $('#loginPass')?.focus();
}, 500);
function toast(s) {
  const t = $('#toast');
  t.textContent = s;
  t.style.display = 'block';
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (t.style.display = 'none'), 3000);
}
function focus(w) {
  if (!w) return;
  focus.t = performance.now();
  for (const x of windows.values()) x.classList.remove('active');
  w.classList.remove('min');
  w.classList.add('active');
  w.style.zIndex = ++z;
  active = w.dataset.id;
  renderTasks();
}
// Tidy: the open windows side by side (up to four, newest first) beside the app list; older ones are minimised
function tidyWindows() {
  const open = [...windows.values()]
      .filter(w => !w.classList.contains('min'))
      .sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0)),
    show = open.slice(0, 4),
    x0 = $('.icons')?.getBoundingClientRect().width || 0,
    W = desk.clientWidth - x0,
    H = desk.clientHeight - 6,
    cols = Math.min(show.length, Math.max(1, Math.floor(W / 480))),
    rows = Math.ceil(show.length / cols);
  open.slice(4).forEach(w => (w.classList.add('min'), w.classList.remove('active')));
  show.forEach((w, i) => {
    w.classList.remove('max');
    Object.assign(w.style, {
      left: x0 + (i % cols) * (W / cols) + 'px',
      top: Math.floor(i / cols) * (H / rows) + 'px',
      width: W / cols - 4 + 'px',
      height: H / rows - 4 + 'px'
    });
  });
  renderTasks();
}
// a Go button that sends you to the next step hides the other windows, so the app it opens is not buried
function focusOnly(id) {
  if (document.body.classList.contains('mobile')) return;
  for (const [k, w] of windows) if (k !== id.split(':')[0]) (w.classList.add('min'), w.classList.remove('active'));
  renderTasks();
}
function renderTasks() {
  $('#running').innerHTML = [...windows]
    .map(
      ([id, w]) =>
        `<button data-task="${esc(id)}" class="${w.classList.contains('min') ? 'min' : id === active ? 'on' : ''}" title="${esc(w.dataset.title)}">${img(w.dataset.icon)}<span>${esc(w.dataset.title)}</span></button>`
    )
    .join('');
}
function makeWindow(id, title, icon, content, opts = {}) {
  if (windows.has(id)) {
    focus(windows.get(id));
    return windows.get(id);
  }
  const w = document.createElement('section');
  w.className = 'window';
  w.dataset.id = id;
  w.dataset.title = title;
  w.dataset.icon = icon;
  let dw = desk.clientWidth,
    dh = desk.clientHeight;
  let width = Math.min(opts.width || 650, dw - 14),
    height = Math.min(opts.height || 440, dh - 14);
  let left = Math.max(5, Math.min(dw - width - 5, opts.x ?? Math.floor(dw * 0.19) + offset * 22)),
    top = Math.max(5, Math.min(dh - height - 5, opts.y ?? 42 + offset * 19));
  offset = (offset + 1) % 7;
  Object.assign(w.style, { width: width + 'px', height: height + 'px', left: left + 'px', top: top + 'px' });
  w.innerHTML = `<div class="titlebar"><button class="back" data-control="close" aria-label="Back">‹ Back</button><div class="title">${img(icon)}<span>${esc(title)}</span></div><div class="controls"><button data-control="min" aria-label="Minimize">−</button><button data-control="max" aria-label="Maximize">□</button><button data-control="close" class="close" aria-label="Close">×</button></div></div><div class="body">${content}</div>${winFoot(id, title, opts.mark)}`;
  w.classList.add('opening'); // the phone slide-in plays once, not every time the window comes back to the front
  setTimeout(() => w.classList.remove('opening'), 400);
  desk.append(w);
  windows.set(id, w);
  focus(w);
  if (typeof afterRender === 'function') afterRender(w);
  return w;
}
function closeWindow(w) {
  windows.delete(w.dataset.id);
  if (calmMotion()) w.remove();
  else {
    w.classList.add('closing');
    setTimeout(() => w.remove(), 170);
  }
  active = null;
  const remaining = [...windows.values()]
    .filter(x => !x.classList.contains('min'))
    .sort((a, b) => +b.style.zIndex - +a.style.zIndex);
  if (remaining.length) focus(remaining[0]);
  else renderTasks();
}
function findFile(id) {
  const s = sealedRec(id);
  if (s) return isOpen(s.id) ? s : undefined;
  return data.find(x => x.id === id);
}
function openFile(id) {
  const f = findFile(id);
  if (!f) {
    toast('ACCESS DENIED / RECORD NOT INDEXED');
    return;
  }
  const gallery = f.photos || (f.photo ? [f.photo] : []);
  const imgHtml = gallery.length
    ? `<div class="doc-gallery">${gallery.map((k, i) => photoHtml(f, k, i)).join('')}</div>${figCaps(f, gallery)}`
    : '';
  const linked = (crossLinks[f.id] || f.related || []).filter(r => findFile(r));
  const relatedHtml = linked.length
    ? `<h3>Cross-reference register</h3><div class="related-records">${linked
        .map(r => {
          const x = findFile(r);
          return x
            ? `<button data-file="${esc(r)}"><span class="related-id">${esc(r)}</span><span>${esc(x.title)}</span><small>${esc(x.folder.replaceAll('_', ' '))}</small><em class="rel-why">${esc(linkWhy(f, x))}</em></button>`
            : '';
        })
        .join('')}</div>`
    : '';
  const sealedFile = !!sealedRec(f.id),
    early = EARLY[f.id] && stage() < EARLY[f.id].at ? EARLY[f.id] : {}; // before the story explains it
  const filed =
    f.id === '0x00'
      ? f.date + ' / ' + new Date(Date.now() - 660000).toISOString().slice(11, 19) + ' Z'
      : f.dynamic
        ? f.date + ' / ' + time()
        : f.date;
  const specs = f.specs
    ? `<h3>Specifications</h3><table class="spec-table">${f.specs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>`
    : '';
  const audio = f.audio
    ? `<div class="audio-attach"><button class="action" data-action="play-audio" data-id="${esc(f.id)}">▶ Play audio attachment</button><span>${esc(f.audio.label || 'Recording')}</span>${f.audio.text ? `<small>Transcript: “${esc(f.audio.text)}”</small>` : ''}</div>`
    : '';
  const m = marking(f),
    [type, office] = docType(f),
    locked = m.comps.filter(c => !isReadIn(c)),
    pp = `<span class="portion">${m.portion}</span> `,
    ps = '<span class="portion">(S//NF)</span> ';
  const fd = f.date || '2031-01-28',
    // 25 years from filing; a record still held past that is exempt (25X1), not overdue
    declass = +fd.slice(0, 4) + 25 > 2031 ? +fd.slice(0, 4) + 25 + fd.slice(5, 7) + fd.slice(8, 10) : '25X1',
    status = f.status === 'SEALED' && isOpen(f.id) ? 'RESTORED' : f.status;
  const banner = `<div class="cls-banner cls-${m.css}">${esc(m.banner)}</div>`;
  const n = (
    k => () =>
      ++k
  )(0);
  const contents = `<div class="toolbar doc-tools"><button data-action="decrypt"${locked.length ? ` data-locked="${esc(locked.join(', '))}"` : ''}>${locked.length ? '🔒 Annex withheld' : 'Decrypt annex'}</button><button data-print="${esc(f.id)}" title="Print on ${printRules.printer}">Print</button><button data-uv="${esc(f.id)}" title="Look at the paper under ultraviolet light">UV lamp</button>${progress.pins.some(p => p.id === f.id) ? '<button disabled>Pinned ✓</button>' : `<button data-xa="pin" data-id="${esc(f.id)}">Pin to board</button>`}<span class="muted">${esc(type.toUpperCase())} / ${esc(f.id)}</span></div>
 <div class="rec-outer"><div class="rec-wrap"><article class="doc${f.dynamic ? ' live' : ''} ${eraOf(f)}">${banner}
 <div class="doc-head"><div class="doc-org"><img src="img/aegis-logo.png" alt=""><div><b>AEGIS DIRECTORATE</b><small>${esc(office.toUpperCase())} · SITE K-17</small></div></div><div class="doc-ref"><b>${esc(f.id)}</b><small>${esc(f.file)}</small></div></div>
 <h1>${esc(f.title.toUpperCase())}</h1><div class="doc-subject">${esc(f.subject)}</div>${sealedFile ? '' : keyFacts(f, early.body || f.body)}
 <table class="doc-meta2"><tr><th>Document</th><td>${esc(type)}</td><th>Status</th><td><b class="st st-${esc(status.toLowerCase().split(/\W/)[0])}">${esc(status)}</b></td></tr><tr><th>Office</th><td>${esc(office)}</td><th>Filed</th><td>${esc(filed)}</td></tr><tr><th>Compartments</th><td>${m.comps.length ? m.comps.map(c => `<span class="comp${isReadIn(c) ? '' : ' no'}">${esc(c)}</span>`).join(' ') : 'None'}</td><th>Size</th><td>${esc(f.size)}</td></tr></table>
 ${imgHtml}${audio}
 <h3>${n()}. Overview</h3><div class="${f.dynamic ? 'transcript' : ''}">${pp}${linkIds(sealedFile ? sealedBody(f) : eraOf(f) === 'era-type' ? typo(early.body || f.body) : early.body || f.body)}</div>${specs}
 <h3>${n()}. Evidence index</h3><p>${ps}${linkIds(f.evidence)}</p>
 <h3>${n()}. Analyst assessment</h3><p>${pp}${linkIds(early.assessment || f.assessment)}</p>
 ${f.lore ? `<h3>${n()}. Analyst marginalia</h3><p>${pp}${stage() < (LORE_AT[f.id] || 0) ? '<i class="muted">Withheld by the Independent Review until the audit reaches this point.</i>' : linkIds(f.lore)}</p>` : ''}${relatedHtml}
 <h3>Restricted source extract</h3>${locked.length ? `<p class="withheld">WITHHELD / ${esc(locked.join(', '))} / READ-IN REQUIRED ${locked.map(c => `<button class="rec-link" data-getread="${esc(c)}" data-rec="${esc(f.id)}">Get read into ${esc(c)} ›</button>`).join(' ')}</p>` : ''}${[75, 53, 62].map((w, i) => `<span class="blackout" style="width:${w}%"><i>${esc((uvMarks[f.id] || [])[i] || '')}</i></span>`).join('<br>')}<div class="annex hidden"><b>SEALED ANNEX / LOCAL DECRYPTION</b><p>${pp}${linkIds(f.annex || '')}</p></div>
 <div class="cls-auth">Classified by: H. Arendt, Independent Review<br>Derived from: AEGIS Security Classification Guide 4<br>Declassify on: ${declass}</div>${banner}</article>
 <details class="rec-context"${isPhone() ? '' : ' open'}><summary>About this record</summary>${contextHtml(f, m)}</details></div></div>`;
  const fw = makeWindow('file:' + f.id, f.file, 'folder', contents, {
    width: 960,
    height: 680,
    mark: [m.css, m.banner]
  });
  const tt = fw && fw.querySelector('.titlebar .title');
  if (tt && !tt.querySelector('.tb-cls'))
    tt.insertAdjacentHTML('beforeend', `<i class="tb-cls cls-${m.css}">${esc(m.portion.slice(1, -1))}</i>`);
  storyEvent('open:' + f.id);
}
// Photo viewer captions, keyed by image file name. A third entry adds an "Enhance" button that reveals it.
const photoMeta = {
  'vanta3-orbital': ['OUTPOST VANTA-3 / OPTICAL MAST', 'Optical mast view of the runway and west apron'],
  'vanta3-apron': ['OUTPOST VANTA-3 / OPTICAL MAST, FRAME 2', 'West service road and hangars from the optical mast'],
  'vanta3-sat': ['VANTA-3 / ORBITAL PASS', 'Overhead view of the runway, hangars and west service road'],
  'vanta3-sat-night': ['VANTA-3 / NIGHT PASS', 'Runway lights and one lamp on the Hangar 2 taxiway'],
  'vanta3-sat-2': ['VANTA-3 / REPEAT PASS', 'Vehicle tracks on the west service road near the hangar'],
  'north-relay-sat': ['NORTH RELAY / WINTER PASS', 'Relay mast, dishes and equipment shed from above'],
  'nightglass-surface': ['NIGHTGLASS / SURFACE MOSAIC', 'Survey vessel, wake and buoy in the North Atlantic'],
  'sample-13b': ['SAMPLE 13B / MATERIALS LAB', 'Grid-like reflection on the curved composite fragment'],
  'ironveil-thermal': ['IRON VEIL / THERMAL', 'Infrared pass / Hangar 2 heat signature'],
  'ironveil-thermal-2': ['IRON VEIL / THERMAL / FRAME 2', 'Infrared pass / apron movement'],
  'nightglass-rov': ['NIGHTGLASS / ROV STILL', 'Deep-sea vehicle image / submerged structure'],
  'nightglass-rov-2': [
    'NIGHTGLASS / ROV DIVE 02',
    'Second pass / module C hull, painted lettering under silt',
    'HULL PLATE, MODULE C (ENHANCED): “N G S   L A N T E R N”'
  ],
  'k17-compute-hall': ['K-17 / COMPUTE HALL', 'Facility still / liquid-cooled compute corridor'],
  'k17-compute-hall-2': ['K-17 / HALL C / ROW C', 'Service panel marked SL4 at the end of rack row C'],
  'track07-ir': ['TRACK 07 / INFRARED', 'Long-range thermal acquisition / unresolved target'],
  'track07-ir-2': ['TRACK 07 / INFRARED / FRAME 2', 'Duplicate frame, indexed before the original'],
  'gateway-optical': ['GATEWAY / OPTICAL CONTACT', 'Low-resolution optical contact / Test Sector 09'],
  'gateway-optical-2': ['GATEWAY / OPTICAL CONTACT / FRAME 2', 'Low-resolution optical contact / Test Sector 09'],
  'north-relay': ['NORTH RELAY / EXTERIOR', 'Remote high-latitude communications station'],
  'signal-spectrum': ['SIGNAL INTELLIGENCE / SPECTRAL CAPTURE', 'Narrowband carrier / waterfall analysis'],
  wallpaper: ['SITE K-17 / EXTERIOR', 'Archive node, northern coastline'],
  'world-map': ['AEGIS THEATRE MAP', 'Schematic, not to scale']
};
function openPhoto(key) {
  const src = pic(key);
  if (!src) return;
  const name = src.replace(/^img\//, '').replace(/\.\w+$/, '');
  const eq = equipment.find(e => e.photos && e.photos[0] === name);
  const m =
    photoMeta[name] ||
    (eq
      ? [eq.id + ' / ' + eq.title.toUpperCase(), eq.cat + ' / ' + eq.subject]
      : [name.toUpperCase(), 'Archive still']);
  const html = `<div class="photo-view"><div class="photo-toolbar"><span>${esc(m[0])}</span><span>${m[2] ? '<button class="action" data-action="enhance">Enhance</button> ' : ''}<button class="action" data-wpin="photo:${esc(name)}">Pin to board</button> LOCAL IMAGE ARCHIVE / ${time()}</span></div><img src="${src}" alt="${esc(m[1])}"><div class="photo-caption"><b>${esc(m[0])}</b><span class="enhance-out">${esc(m[1])}</span><span>AEGIS DIRECTORATE // ARCHIVE IMAGERY</span></div></div>`;
  const w = makeWindow('photo:' + name, m[0], 'camera', html, { width: 790, height: 555 });
  if (m[2]) w.dataset.enhance = m[2];
}
function explorer(folder = 'Secure Drive (S:)') {
  const w = makeWindow('explorer', 'File Explorer', 'folder', '', { width: 860, height: 570 });
  w.dataset.title = 'File Explorer / ' + folder.replaceAll('_', ' ');
  w.querySelector('.title span').textContent = w.dataset.title;
  renderTasks();
  const body = w.querySelector('.body');
  let list =
    folder === 'Secure Drive (S:)'
      ? []
      : data.filter(f => f.folder === folder).sort((a, b) => a.id.localeCompare(b.id));
  if (folder === 'Internal') list = openSealed();
  const rootRows =
    folder === 'Secure Drive (S:)'
      ? [...folders, 'Internal']
          .map(n => {
            const count = n === 'Internal' ? stage() : data.filter(f => f.folder === n).length;
            return `<tr data-file="${n === 'Internal' ? (stage() ? 'explorer:Internal' : 'internal') : 'explorer:' + n}" data-row="${n.toLowerCase()}"><td class="preview">${n === 'Internal' ? img('locked') : img('folder')}</td><td><div class="file-name">${esc(n.replaceAll('_', ' '))}</div></td><td>2031-01-28</td><td>Directory</td><td>${count} records</td></tr>`;
          })
          .join('')
      : '';
  const fileRows = list
    .map(f => {
      const key = (f.photos && f.photos[0]) || f.photo || '';
      const thumb = pic(key);
      return `<tr class="${progress.seen.includes(f.id) ? 'seen' : ''}" data-file="${esc(f.id)}" data-row="${esc((f.file + ' ' + f.title + ' ' + f.id).toLowerCase())}"><td class="preview">${thumb ? `<img class="thumb-mini" src="${thumb}" alt="" loading="lazy">` : img('folder')}</td><td><div class="file-name">${esc(f.file)}</div><small class="file-sub">${esc(f.title)}</small></td><td>${esc(f.date)}</td><td>${clsTag(f)} ${esc(docType(f)[0])}</td><td>${esc(f.size)}</td></tr>`;
    })
    .join('');
  body.innerHTML = `<div class="explorer"><div class="toolbar"><button data-open="explorer" title="Up to S:">↑ S:</button><div class="address">S:\\AEGIS\\${folder === 'Secure Drive (S:)' ? '' : esc(folder.replaceAll('_', '\\'))}</div><input class="filefilter" placeholder="Search files in this folder"></div><div class="split"><nav class="tree"><button data-open="explorer">▾ Secure Drive (S:)</button>${folders.map(n => `<button class="${n === folder ? 'active' : ''}" data-open="explorer:${n}">　▸ ${esc(n.replaceAll('_', ' '))} <small>${data.filter(f => f.folder === n).length}</small></button>`).join('')}<button data-open="internal">　▸ Internal — Eyes Only</button></nav><div class="filepane"><table class="table"><thead><tr><th class="thumbcol">Preview</th><th>Name</th><th>Date modified</th><th>Type</th><th>Size</th></tr></thead><tbody>${folder === 'Secure Drive (S:)' ? rootRows : fileRows}</tbody></table>${folder !== 'Secure Drive (S:)' && !list.length ? '<p class="pad muted">No records in this directory.</p>' : ''}</div></div><div class="statusbar">${folder === 'Secure Drive (S:)' ? `${folders.length} directories · ${data.length} case records` : `${list.length} records in ${esc(folder.replaceAll('_', ' '))}`}　|　S: encrypted　|　${tapOpens() ? 'Tap' : 'Double-click'} a record to open</div></div>`;
  body
    .querySelector('.filefilter')
    .addEventListener('input', e =>
      body
        .querySelectorAll('tr[data-row]')
        .forEach(r => (r.hidden = !r.dataset.row.includes(e.target.value.toLowerCase())))
    );
  if (typeof afterRender === 'function') afterRender(w);
}
const spec = rows => rows.map(([k, v]) => `<div class="spec"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('');
const header = (l, t) => `<div class="label">${l}</div><h2>${t}</h2>`;
// every app's window body: a first-visit 'what is this' card and a Stuck? hint button (js/guide.js), then the app itself
const content = id => (typeof appIntro === 'function' ? appIntro(id) + stuckBar(id) : '') + appBody(id);
function appBody(id) {
  switch (id) {
    case 'security':
      return securityApp();
    case 'phone':
      return phoneApp();
    case 'printer':
      return printerApp();
    case 'doors':
      return doorsApp();
    case 'radar':
      return radarApp();
    case 'site':
      return siteApp();
    case 'kes':
      return kesApp();
    case 'cmd':
      return cmdApp();
    case 'out':
      return outApp();
    case 'tapes':
      return tapesApp();
    case 'polygraph':
      return polygraphApp();
    case 'closure':
      return closureApp();
    case 'sl4':
      return sl4App();
    case 'redact':
      return redactApp();
    case 'shreds':
      return shredsApp();
    case 'fiche':
      return ficheApp();
    case 'sync':
      return syncApp();
    case 'typelab':
      return typelabApp();
    case 'ach':
      return achApp();
    case 'induct':
      return inductApp();
    case 'guide':
      return guideApp();
    case 'settings':
      return settingsApp();
    case 'notifications':
      return notesApp();
    case 'search':
      return searchApp();
    case 'casefile':
      return caseApp();
    case 'compare':
      return compareApp();
    case 'board':
      return boardApp();
    case 'archive':
      return archiveApp();
    case 'hardware':
      return hardwareApp();
    case 'network':
      return networkApp();
    case 'vault':
      return vaultApp();
    case 'rumors':
      return rumorsApp();
    case 'feed':
      return feedApp();
    case 'watch':
      return watchApp();
    case 'people':
      return peopleApp();
    case 'brief':
      return briefApp();
    case 'accesslog':
      return accessLogApp();
    case 'satellite':
      return satelliteApp();
    case 'comms':
      return commsApp();
    case 'taskman':
      return taskmanApp();
    case 'recycle':
      return recycleApp();
    case 'imagery':
      return imageryApp();
    case 'mission':
      return missionApp();
    case 'server':
      return serverApp();
    case 'signals':
      return signalsApp();
    case 'internal':
      return internalApp();
    case 'map':
      return mapApp();
    case 'tech':
      return techApp();
    case 'terminal':
      return terminalApp();
    case 'ai':
      return aiApp();
  }
}
function wireArchive(w) {
  const body = w.querySelector('.body');
  const q = body.querySelector('#archiveQuery'),
    folder = body.querySelector('#archiveFolder'),
    cls = body.querySelector('#archiveClass'),
    status = body.querySelector('#archiveStatus'),
    count = body.querySelector('#archiveCount');
  if (!q || !folder || !cls || !status) return;
  const apply = () => {
    const term = q.value.trim().toLowerCase();
    let shown = 0;
    body.querySelectorAll('#archiveRows tr').forEach(row => {
      const ok =
        (!term || row.dataset.search.includes(term)) &&
        (!folder.value || row.dataset.folder === folder.value) &&
        (!cls.value || row.dataset.class === cls.value) &&
        (!status.value || row.dataset.status === status.value);
      row.hidden = !ok;
      if (ok) shown++;
    });
    count.textContent = `Showing ${shown} of ${data.length} records`;
  };
  [q, folder, cls, status].forEach(el => el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', apply));
}
function openApp(id) {
  hideMenus();
  if (id === 'explorer') return explorer();
  if (id.startsWith('explorer:')) return explorer(id.slice(9));
  // app:<tab> opens an app on that tab (the acts point at the field trip, the relay and the Case tab)
  const [base, tab] = id.split(':'),
    setTab = { out: t => (outTab = t), board: t => (wallTab = t) }[base];
  if (tab && setTab) {
    setTab(tab);
    const r = openApp(base);
    refreshApp(base);
    return r;
  }
  if (!apps[id]) return;
  if (!progress.apps.includes(id)) {
    progress.apps.push(id); // unopened apps carry a dot in the rail and on the home screen (railMeta)
    save();
  }
  let [title, icon] = apps[id];
  let opts = {};
  if (id === 'rumors') opts = { width: 500, height: 485, x: Math.floor(desk.clientWidth * 0.55), y: 53 };
  if (id === 'ai')
    opts = { width: 540, height: 330, x: Math.floor(desk.clientWidth * 0.43), y: Math.floor(desk.clientHeight * 0.48) };
  if (id === 'terminal') opts = { width: 620, height: 385 };
  if (id === 'feed') opts = { width: 880, height: 650 };
  if (id === 'explorer') opts = { width: 860, height: 570 };
  if (id === 'imagery') opts = { width: 820, height: 620 };
  if (id === 'server') opts = { width: 700, height: 560 };
  if (id === 'signals') opts = { width: 700, height: 540 };
  if (id === 'tech') opts = { width: 860, height: 620 };
  if (id === 'archive') opts = { width: 1120, height: 700 };
  if (id === 'compare') opts = { width: 900, height: 680 };
  if (id === 'board') opts = { width: 1180, height: 720 };
  if (id === 'casefile') opts = { width: 640, height: 620 };
  if (id === 'settings') opts = { width: 660, height: 640 };
  if (id === 'watch') opts = { width: 940, height: 700 };
  if (id === 'people') opts = { width: 900, height: 660 };
  if (id === 'brief') opts = { width: 880, height: 660 };
  if (id === 'accesslog') opts = { width: 900, height: 620 };
  if (id === 'notifications') opts = { width: 440, height: 560, x: desk.clientWidth - 450, y: 8 };
  if (id === 'search') opts = { width: 660, height: 560 };
  if (id === 'guide') opts = { width: 980, height: 680 };
  if (id === 'security') opts = { width: 920, height: 680 };
  if (id === 'phone') opts = { width: 760, height: 620 };
  if (id === 'printer') opts = { width: 880, height: 640 };
  if (id === 'map') opts = { width: 1180, height: 700 };
  if (id === 'doors') opts = { width: 1120, height: 700 };
  if (id === 'radar') opts = { width: 1180, height: 760 };
  if (id === 'site') opts = { width: 980, height: 720 };
  if (id === 'out' || id === 'cmd' || id === 'kes') opts = { width: 1100, height: 740 };
  if (id === 'tapes') opts = { width: 960, height: 640 };
  if (id === 'polygraph') opts = { width: 760, height: 620 };
  if (id === 'closure' || id === 'mission') opts = { width: 820, height: 700 };
  if (id === 'sl4') opts = { width: 640, height: 400 };
  if (id === 'redact') opts = { width: 820, height: 620 };
  if (id === 'shreds') opts = { width: 760, height: 560 };
  if (id === 'fiche') opts = { width: 900, height: 640 };
  if (id === 'sync') opts = { width: 760, height: 520 };
  if (id === 'typelab') opts = { width: 980, height: 700 };
  if (id === 'ach') opts = { width: 980, height: 680 };
  if (id === 'induct') opts = { width: 720, height: 700 };
  let w = makeWindow(id, title, icon, content(id), opts);
  if (id === 'archive') wireArchive(w);
  if (id === 'terminal') w.querySelector('input').focus();
  return w;
}
function openMessage(k) {
  markRead(k);
  renderMessages();
  refreshApp('comms');
  const m = inbox().find(x => x.key === k);
  if (!m) return;
  makeWindow(
    'msg:' + k,
    m.subject,
    'net',
    `<div class="pad">${header('SECURE MESSAGE / ' + (m.desk === 'op-47-8' || m.desk === '03' ? 'UNAUTHENTICATED' : 'AUTHENTICATED'), esc(m.subject))}<p class="muted">[${esc(m.desk)}] / ${esc(m.time)}</p><p class="${m.desk === 'op-47-8' || m.desk === '03' ? 'janus-msg' : ''}${m.pre ? ' pre' : ''}">${esc(m.body)}</p>${m.file ? `<button class="action" data-file="${esc(m.file)}">Open attachment</button>` : ''}</div>`,
    { width: 475, height: 280 }
  );
}
function runFile(id) {
  if (id.startsWith('explorer:') || id === 'internal') openApp(id);
  else openFile(id);
}
function setIsolation(v) {
  isolated = v;
  renderSys();
  refreshApp('network');
  toast(v ? 'AIR-GAP ENABLED' : 'SECURE LINK RESTORED');
}
function aiAnswer(q) {
  q = q.toLowerCase();
  const st = stage();
  if (/hidden|missing|audit|0x0|sealed|clue|hint|stuck|next/.test(q) || (st === 0 && /janus|clock/.test(q))) {
    return nextHint();
  }
  if (st && /janus|clock|silent|4-11|47-8|housekeeper/.test(q))
    return st >= 3
      ? 'AEGIS-9: JANUS does not forecast. It writes down input 212, channel 03, and stamps each line with the time channel 03 gives. I cannot tell you what sends channel 03.'
      : 'AEGIS-9: Root audit 0x00 attributes the 660-second offset to the archive time service, which takes its time from the legacy JANUS instance in Sublevel 4, room 4-11. I cannot reach that room. I note that my own clock reads the same as the archive clock.';
  if (st >= 2 && /channel|03|undertow|awake|lantern|hale/.test(q))
    return 'AEGIS-9: Channel 03 is a 4.218 kHz carrier from beneath the 1984 station. It has been on the air since at least 1989. I would prefer not to listen to it.';
  if (/signal|anom|nightglass|uap/.test(q))
    return 'AEGIS-9: Most odd reports here have a clock problem in common. A bad calibration or a drifting clock explains most of them. A signal nobody can name is still just a signal.';
  if (/rumor|conspir|moon|cern|haarp/.test(q))
    return 'AEGIS-9: The Rumors app keeps what people claim apart from what someone actually saw. None of the wilder claims is backed by a record here.';
  if (/hardware|system|spec|gpu/.test(q))
    return 'AEGIS-9: K-17 links a dual-EPYC 384-core CPU node to an eight-B200 accelerator system and a distributed NVMe storage fabric. Live load figures come from the local monitor bus.';
  if (/aegis/.test(q))
    return 'AEGIS-9: AEGIS stands for Advanced Early-warning & Global Intelligence Service. The Directorate is its operating arm. I am its ninth analyst build.';
  const eq = equipment.find(e => q.includes(e.title.split(' ')[0].toLowerCase()) || q.includes(e.id.toLowerCase()));
  if (eq) return 'AEGIS-9: ' + eq.title + '. ' + eq.body + '\nRelated file: ' + eq.id + ' / ' + eq.file;
  const p = data.find(
    f =>
      f.folder === 'Personnel' &&
      f.title.includes(' — ') &&
      f.title
        .split(' — ')[0]
        .toLowerCase()
        .split(/[ .]+/)
        .some(n => n.length > 3 && q.includes(n))
  );
  if (p) return 'AEGIS-9: ' + p.title + '. ' + p.body + '\nRelated file: ' + p.id + ' / ' + p.file;
  const f = data.find(f => q.includes(f.title.toLowerCase().replace('project ', '')));
  return f
    ? 'AEGIS-9: ' +
        (EARLY[f.id] && stage() < EARLY[f.id].at ? EARLY[f.id].assessment : f.assessment) +
        '\nRelated file: ' +
        f.id +
        ' / ' +
        f.file
    : 'AEGIS-9: No exact local match. Try a project name, a staff surname, equipment, anomalies, rumors, or ask what to do next.';
}
function term(w, cmd) {
  const p = w.querySelector('pre');
  const write = s => {
    p.textContent += s + '\n';
    p.scrollTop = p.scrollHeight;
  };
  write('operator@K17:~$ ' + cmd);
  const [c, ...args] = cmd.trim().split(/\s+/),
    a = args.join(' ');
  switch (c.toLowerCase()) {
    case 'passes':
      write(passText());
      break;
    case 'log':
      write(accessLogText(12));
      break;
    case 'who':
      {
        const q = (args.join(' ') || '').toLowerCase();
        const p = people.find(x =>
          !x.stage || stage() >= x.stage ? (x.name + ' ' + x.id + ' ' + x.desk).toLowerCase().includes(q) && q : false
        );
        if (p) {
          write(`${p.name} / ${p.role}\nDESK ${p.desk} / ${p.site} / ${p.clearance}`);
          openPerson(p.id);
        } else write('No match in the directory. Usage: who <name>');
      }
      break;
    case 'help':
      write(
        'help | status | ls [folder] | open <id> | audit | unlock <id> [passphrase] | approve [name] | answer <n>\nisolate on/off | whoami | date | clock | listen | passes | log | who <name> | progress | pin <id> | guide | security | reset | clear | exit\nNew here? Type guide for the Operator Handbook (markings, clearances, abbreviations).'
      );
      break;
    case 'security':
      write('Opening the Security Office.');
      openApp('security');
      break;
    case 'guide':
    case 'handbook':
      write('Opening the Operator Handbook.');
      openGuide(a.toLowerCase());
      break;
    case 'status':
      write(
        'NODE K-17: NOMINAL\nCPU ' +
          loads[0] +
          '% / GPU ' +
          loads[1] +
          '% / RAM ' +
          loads[2] +
          '%\nVAULT: ENCRYPTED / NETWORK: ' +
          (isolated ? 'AIR-GAPPED' : 'SECURE ONLINE') +
          '\nSEALED RECORDS RESTORED: ' +
          stage() +
          ' / ' +
          sealed.length
      );
      break;
    case 'ls': {
      const l = a ? data.filter(f => f.folder.toLowerCase().includes(a.toLowerCase())) : data;
      const open = openSealed();
      write(
        l.map(f => f.id.padEnd(10) + f.file).join('\n') +
          (open.length ? '\n' + open.map(f => f.id.padEnd(10) + f.file).join('\n') : '') +
          (sealed.length > open.length ? `\n[${sealed.length - open.length} sealed index record(s)]` : '')
      );
      break;
    }
    case 'open':
      if (!a) {
        write('Usage: open <id>');
        break;
      }
      if (/^0x/i.test(a) && !isOpen(a.toLowerCase())) {
        write(`${a.toLowerCase()} is still sealed. Restore it first: unlock ${a.toLowerCase()} <passphrase>.`);
        break;
      }
      openFile(/^0x/i.test(a) ? a.toLowerCase() : a.toUpperCase());
      break;
    case 'audit': {
      const lines = sealed.map(x =>
        isOpen(x.id)
          ? `${x.id}  RESTORED  ${x.file}`
          : !x.after || isOpen(x.after)
            ? `${x.id}  SEALED    ${x.key ? 'passphrase required' : 'orphaned / no passphrase'}`
            : `${x.id}  SEALED    chained to ${x.after}`
      );
      write(
        'INDEX AUDIT / ROOT VAULT\n' +
          lines.join('\n') +
          '\nCLOCK OFFSET: 660s\nUse unlock <reference> [passphrase] to restore a sealed local record.'
      );
      break;
    }
    case 'unlock':
      if (!args[0]) {
        write('Usage: unlock <id> [passphrase]');
        break;
      }
      write(unlockSealed(args[0], args.slice(1).join(' ')));
      break;
    case 'approve':
      write(tpiApprove(args.join(' ')));
      break;
    case 'answer':
      write(tpiAnswer(args[0]));
      break;
    case 'progress':
      write(
        `CASE RANK: ${ranks[progress.rank].name} / SCORE ${score()}\nRECORDS READ: ${progress.seen.filter(isRecord).length} / ${data.length + sealed.length}\nSEALED RECORDS: ${stage()} / ${sealed.length}\nIMAGE FINDINGS: ${progress.finds.length} / ${comparePairs.length}\nBOARD THEORIES: ${progress.theories.length} / ${theories.length}`
      );
      break;
    case 'pin':
      if (!a) {
        write('Usage: pin <id>');
        break;
      }
      pinRecord(a);
      write('Evidence Board updated.');
      break;
    case 'listen':
      write(
        isOpen('0x02')
          ? 'Channel 03 is routed to the Signal Intercept console. Opening it.'
          : 'No listening channel is routed to this terminal.'
      );
      if (isOpen('0x02')) openApp('signals');
      break;
    case 'isolate':
      if (a === 'on' || a === 'off') {
        setIsolation(a === 'on');
        write(
          'Network environment updated.' +
            (a === 'on' && stage() ? '\nNOTE: k17-sl4-11 still reachable on its own relay path.' : '')
        );
      } else write('Usage: isolate on | off');
      break;
    case 'whoami':
      write(
        `A-7742-06 / ${(opName() || 'unassigned').toUpperCase()} / ACCESS LEVEL 5\nCLEARANCE: TOP SECRET // SCI / NOFORN\nREAD-INS: ` +
          readInRules().join(', ') +
          (stage() ? '\nROLE: REFERENCE SESSION / ROOT AUDIT 0x00' : '')
      );
      break;
    case 'date':
      write('2031-01-28 / ' + time() + ' (archive clock)');
      break;
    case 'clock': {
      const n = Date.now(),
        t = x => new Date(x).toISOString().slice(11, 19) + ' Z';
      write(
        'PRIMARY (national standard)  ' +
          t(n) +
          '\nARCHIVE TIME SERVICE         ' +
          t(n + 660000) +
          '\nOFFSET                       +660 s\nSOURCE                       ' +
          (stage() >= 3
            ? 'NG-CH03 via JANUS (legacy) / k17-sl4-11'
            : stage()
              ? 'JANUS (legacy) / k17-sl4-11'
              : '[not in approved design]')
      );
      break;
    }
    case 'reset':
      if (a === 'confirm') {
        write('Progress erased. Restarting session…');
        setTimeout(resetProgress, 600);
      } else write('This erases saved progress (unlocked records, messages).\nType: reset confirm');
      break;
    case 'clear':
      p.textContent = '';
      break;
    case 'exit':
      closeWindow(w);
      break;
    default:
      write('Command not recognized. Type help.');
  }
}
function hideMenus() {
  $('#startmenu').style.display = 'none';
  $('#context').style.display = 'none';
  $('#quick').classList.remove('open');
}
function openContext(x, y, shortcut) {
  let m = $('#context');
  m.innerHTML = shortcut
    ? `<button data-open="${shortcut}">Open</button><button data-action="refresh-desktop">Refresh</button><button data-open="hardware">Properties</button><button data-open="taskman" class="sep">Task Manager</button>`
    : `<button data-action="refresh-desktop">Refresh desktop</button><button data-open="hardware">System properties</button><button data-open="terminal">Open terminal</button><button data-open="taskman">Task Manager</button><button data-action="fullscreen">Fullscreen</button>`;
  m.style.display = 'block';
  const z = document.documentElement.currentCSSZoom || 1;
  m.style.left = Math.min(x, innerWidth / z - m.offsetWidth - 5) + 'px';
  m.style.top = Math.min(y, innerHeight / z - m.offsetHeight - 45) + 'px';
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'),
    w = e.target.closest('.window');
  if (e.target.closest('#startmenu,#context,#quick,#phoneBar,#phSearch')) {
  } else if (!e.target.closest('#start')) hideMenus();
  // not when the click itself just brought another window up (an Open button inside this one)
  if (w && !w.classList.contains('active') && performance.now() - (focus.t || 0) > 50) focus(w);
  if (!b) {
    let row = e.target.closest('tr[data-file]');
    if (row) {
      row.parentElement.querySelectorAll('.selected').forEach(x => x.classList.remove('selected'));
      row.classList.add('selected');
      selected = row.dataset.file;
      if (tapOpens()) runFile(selected);
    }
    let ph = e.target.closest('img[data-photo]');
    if (ph) {
      openPhoto(ph.dataset.photo);
      return;
    }
    let r = e.target.closest('[data-rumor]');
    if (r) {
      let a = rumorList()[+r.dataset.rumor];
      $('#rumorDetail').innerHTML =
        `<b>${esc(a[0])}</b><p>${esc(a[2])}</p>${a[3] ? `<button class="action" data-file="${a[3]}">View associated dossier</button>` : ''}`;
    }
    return;
  }
  if (b.dataset.photo) {
    openPhoto(b.dataset.photo);
    return;
  }
  if (b.dataset.shortcut) {
    desk.querySelectorAll('.shortcut').forEach(x => x.classList.remove('selected'));
    b.classList.add('selected');
    selected = b.dataset.shortcut;
    if (tapOpens() || b.closest('.icons')) openApp(selected);
    return;
  }
  if (b.dataset.open) {
    if ('focus' in b.dataset) focusOnly(b.dataset.open);
    openApp(b.dataset.open);
    return;
  }
  if (b.dataset.file) {
    runFile(b.dataset.file);
    return;
  }
  if (b.dataset.message !== undefined) {
    openMessage(b.dataset.message);
    return;
  }
  if (b.dataset.tech !== undefined) {
    const w2 = windows.get('tech');
    if (w2) ((w2.querySelector('.body').innerHTML = techApp(b.dataset.tech)), (w2._html = null));
    return;
  }
  if (b.dataset.place) {
    const w2 = windows.get('map');
    if (w2) ((w2.querySelector('.body').innerHTML = mapApp(b.dataset.place)), (w2._html = null));
    return;
  }
  if (b.dataset.task) {
    let x = windows.get(b.dataset.task);
    if (x && !x.classList.contains('min') && active === b.dataset.task) {
      x.classList.add('min');
      active = null;
      renderTasks();
    } else focus(x);
    return;
  }
  if (b.dataset.control && w) {
    switch (b.dataset.control) {
      case 'close':
        closeWindow(w);
        break;
      case 'min':
        w.classList.add('min');
        active = null;
        renderTasks();
        break;
      case 'max':
        w.classList.toggle('max');
        break;
    }
    return;
  }
  if (b.dataset.ai) {
    typeOut($('#ailog'), '> ' + b.textContent + '\n\n' + aiAnswer(b.dataset.ai));
    return;
  }
  if (b.dataset.camera) {
    selectFeed(b.dataset.camera, true);
    ping(520, 0.03, 0.01);
    return;
  }
  if (b.dataset.action) {
    switch (b.dataset.action) {
      case 'decrypt':
        if (b.dataset.locked) {
          toast('ACCESS DENIED / NOT READ INTO ' + b.dataset.locked + '. See the Security Office.');
          break;
        }
        w.querySelector('.annex').classList.remove('hidden');
        b.textContent = 'Annex decrypted ✓';
        b.disabled = true;
        break;
      case 'isolate':
        setIsolation(!isolated);
        break;
      case 'feed-refresh':
        selectFeed($('#sensorImage')?.dataset.camera || 'site', true);
        toast('STILL IMAGE RELOADED');
        break;
      case 'residue':
        $('#residue').classList.remove('hidden');
        break;
      case 'cooling-test': {
        let x = w.querySelector('#coolingStatus');
        if (x)
          x.innerHTML =
            '<span class="green">DIAGNOSTIC COMPLETE:</span> Supply 18.2°C / return 23.6°C / flow stable / no faults.';
        b.textContent = 'Diagnostic complete ✓';
        b.disabled = true;
        toast('COOLANT LOOP NOMINAL');
        break;
      }
      case 'signal-capture': {
        let x = w.querySelector('#signalStatus');
        if (x)
          x.innerHTML =
            '<span class="green">SAMPLE CAPTURED:</span> Waveform stored as NG-03. Correlation with the 660-second offset remains under review.';
        b.textContent = 'Sample captured ✓';
        b.disabled = true;
        toast('SIGNAL CAPTURED');
        break;
      }
      case 'play-audio': {
        const f = findFile(b.dataset.id);
        if (f && f.audio) {
          if (f.audio.type === 'voice') {
            if (!snd.voice(f.audio.text)) toast('VOICE OUTPUT UNAVAILABLE / SEE TRANSCRIPT');
          } else snd.play(f.audio.type);
        }
        break;
      }
      case 'listen-ch03':
        listenCh03(b);
        break;
      case 'enhance': {
        const o = w.querySelector('.enhance-out');
        if (o && w.dataset.enhance) {
          o.textContent = w.dataset.enhance;
          o.classList.add('green');
        }
        b.disabled = true;
        b.textContent = 'Enhanced';
        break;
      }
      case 'refresh-desktop':
        renderSys();
        renderMessages();
        toast('DESKTOP REFRESHED');
        hideMenus();
        break;
      case 'fullscreen':
        fullscreen();
        hideMenus();
        break;
      case 'pulse-alert':
        pushAlert('SECURITY CHANNEL', 'Integrity check passed / no active breach indicators.');
        hideMenus();
        break;
    }
    return;
  }
  switch (b.id) {
    case 'start':
      $('#startmenu').style.display = $('#startmenu').style.display === 'block' ? 'none' : 'block';
      break;
    case 'tidyWin':
      tidyWindows();
      break;
    case 'showDesktop':
      showingDesktop = !showingDesktop;
      for (let x of windows.values()) x.classList.toggle('min', showingDesktop);
      active = null;
      renderTasks();
      break;
    case 'full':
      fullscreen();
      break;
    case 'sound':
      audioOn = !audioOn;
      b.textContent = audioOn ? '♫' : '♩';
      b.title = audioOn ? 'Ambient sound on' : 'Ambient sound off';
      snd.ambient(audioOn);
      ping(660, 0.05, 0.02);
      break;
    case 'lockTop':
    case 'lockMenu':
      hideMenus();
      $('#lockscreen').style.display = 'grid';
      $('#loginPass')?.focus();
      break;
    case 'unlockScreen':
      $('#lockscreen').style.display = 'none';
      setTimeout(() => ($('#loginPass').value = '')); // after every unlock listener has read it
      ping(880, 0.06, 0.02);
      break;
  }
});
document.addEventListener('dblclick', e => {
  let b = e.target.closest('[data-shortcut]');
  if (b) {
    openApp(b.dataset.shortcut);
    return;
  }
  let r = e.target.closest('tr[data-file]');
  if (r) {
    runFile(r.dataset.file);
    return;
  }
  let h = e.target.closest('.titlebar');
  if (h && !e.target.closest('button')) h.closest('.window').classList.toggle('max');
});
desk.addEventListener('contextmenu', e => {
  if (e.target.closest('.window')) return;
  e.preventDefault();
  const z = document.documentElement.currentCSSZoom || 1;
  openContext(e.clientX / z, e.clientY / z, e.target.closest('[data-shortcut]')?.dataset.shortcut);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    hideMenus();
    if (isPhone() && active && windows.get(active)) closeWindow(windows.get(active));
  }
  if (e.key === 'Enter' && document.activeElement && document.activeElement.id === 'loginPass') {
    e.preventDefault();
    $('#unlockScreen').click();
    return;
  }
  if (e.key === 'Enter' && selected && !['INPUT', 'BUTTON', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    if (selected.startsWith('explorer:') || apps[selected]) openApp(selected);
    else runFile(selected);
  }
  if (e.key === 'Enter' && document.activeElement?.dataset.shortcut) {
    e.preventDefault();
    openApp(document.activeElement.dataset.shortcut);
  }
});
document.querySelectorAll('#search,#startSearch').forEach(el =>
  el.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    let q = e.target.value.trim();
    if (!q) return;
    e.target.value = '';
    const exact = findFile(/^0x/i.test(q) ? q.toLowerCase() : q.toUpperCase());
    if (exact) {
      hideMenus();
      openFile(exact.id);
    } else runSearch(q);
  })
);
document.addEventListener('submit', e => {
  let w = e.target.closest('.window');
  if (!w) return;
  e.preventDefault();
  let input = e.target.querySelector('input');
  let q = input.value.trim();
  if (!q) return;
  input.value = '';
  if (w.dataset.id === 'terminal') term(w, q);
  else if (w.dataset.id === 'ai') typeOut($('#ailog'), '> ' + q + '\n\n' + aiAnswer(q));
});
let drag = null;
desk.addEventListener('pointerdown', e => {
  let w = e.target.closest('.window');
  if (!w) return;
  focus(w);
  let h = e.target.closest('.titlebar');
  if (!h || e.target.closest('button') || w.classList.contains('max') || isPhone()) return;
  drag = { w, x: e.clientX, y: e.clientY, l: w.offsetLeft, t: w.offsetTop, z: w.currentCSSZoom || 1 };
  h.setPointerCapture(e.pointerId);
});
desk.addEventListener('pointermove', e => {
  if (!drag) return;
  let { w, x, y, l, t } = drag;
  w.style.left = Math.max(0, Math.min(desk.clientWidth - w.offsetWidth, l + (e.clientX - x) / drag.z)) + 'px';
  w.style.top = Math.max(0, Math.min(desk.clientHeight - 38, t + (e.clientY - y) / drag.z)) + 'px';
});
desk.addEventListener('pointerup', () => (drag = null));
desk.addEventListener('pointercancel', () => (drag = null));
window.addEventListener('resize', () => {
  for (const w of windows.values()) {
    if (w.classList.contains('max')) continue;
    w.style.width = Math.min(w.offsetWidth, desk.clientWidth - 8) + 'px';
    w.style.height = Math.min(w.offsetHeight, desk.clientHeight - 8) + 'px';
    w.style.left = Math.max(0, Math.min(w.offsetLeft, desk.clientWidth - w.offsetWidth)) + 'px';
    w.style.top = Math.max(0, Math.min(w.offsetTop, desk.clientHeight - w.offsetHeight)) + 'px';
  }
});
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen().catch(() => toast('Fullscreen is unavailable in this browser.'));
}

const feedCycle = ['site', 'thermal', 'ocean', 'uap', 'polar', 'server'];
const camSrc = k => A[k];
const feedNames = {
  site: 'OUTPOST VANTA-3 / OPTICAL',
  thermal: 'IRON VEIL / THERMAL',
  ocean: 'NIGHTGLASS / ROV',
  uap: 'TRACK 07 / IR',
  polar: 'NORTH RELAY / EXTERIOR',
  server: 'K-17 / COMPUTE HALL'
};
let feedIndex = 0;
function selectFeed(key, manual = false) {
  const hero = $('#sensorImage');
  if (!feedNames[key]) return;
  if (hero) {
    const request = +(hero.dataset.switchRequest || 0) + 1;
    hero.dataset.switchRequest = String(request);
    hero.style.opacity = '0';
    setTimeout(() => {
      if (hero.dataset.switchRequest !== String(request)) return;
      hero.src = camSrc(key);
      hero.dataset.camera = key;
      hero.style.opacity = '1';
    }, 180);
    if (manual) hero.dataset.manualUntil = String(Date.now() + 15000);
  }
  const label = $('#sensorLabel');
  if (label) label.textContent = feedNames[key];
  const stamp = $('#sensorTime');
  if (stamp) stamp.textContent = time();
  feedIndex = Math.max(0, feedCycle.indexOf(key));
}
setInterval(() => {
  document.querySelectorAll('#sensorTime,.live-ts').forEach(el => (el.textContent = time()));
}, 1000);
storyStart();
const boot = document.createElement('div'),
  bootLog = [
    ['OK', 'Firmware signature', 'SB-K17-2030.4'],
    ['OK', 'Measured boot (TPM)', 'PCR 0-7 match'],
    ['OK', 'Disk S:', 'XTS-AES-256 unlocked'],
    ['OK', 'Network', 'BLACK / K-17 enclave'],
    ['OK', 'Removable media', 'ports disabled by policy'],
    ['OK', 'Audit service', 'forwarding to SECURITY OFFICE'],
    ['OK', 'Archive index', `${data.length} records / ${sealed.length - stage()} sealed`],
    stage() ? ['!!', 'Time source', 'JANUS legacy, 660 s ahead'] : ['OK', 'Time source', 'national standard'],
    ...(stage() >= 4 ? [['!!', 'Input 03', 'CONNECTED']] : [])
  ],
  bootStep = calmMotion() ? 0 : 110;
boot.id = 'orionBoot';
boot.innerHTML = `<div class="boot-card"><div class="boot-logo">◬</div><div class="boot-title">AEGIS DIRECTORATE</div><div class="boot-copy">AEGIS OS 9.9 · ${isPhone() ? 'SECURE HANDSET' : 'K17-WS-0614'} · TEMPEST ZONE 2</div><div class="boot-log"></div><div class="bootbar"><i style="animation-duration:${(bootLog.length * bootStep) / 1000 + 0.2}s"></i></div><div class="boot-status">SECURE ${isPhone() ? 'HANDSET' : 'WORKSTATION'} STARTING...</div></div>`;
document.body.append(boot);
bootLog.forEach(([st, k, v], i) =>
  setTimeout(
    () =>
      boot
        .querySelector('.boot-log')
        .insertAdjacentHTML(
          'beforeend',
          `<div class="${st === 'OK' ? '' : 'warn'}"><b>[${st === 'OK' ? ' OK ' : ' !! '}]</b> ${k}<span>${v}</span></div>`
        ),
    i * bootStep
  )
);
boot.addEventListener('click', () => boot.remove());
setTimeout(() => boot.classList.add('boot-out'), bootLog.length * bootStep + 450);
setTimeout(() => boot.remove(), bootLog.length * bootStep + 950);

// ---------- Phone: secure handset (status bar, dock, home bar, quick settings, PIN pad) ----------
$('#dock').innerHTML = PHONE_DOCK.map(
  id => `<button data-open="${id}" aria-label="${apps[id][0]}">${img(apps[id][1])}</button>`
).join('');
function renderQuick() {
  $('#quick').innerHTML =
    `<div class="qs-head"><b>OPERATOR A-7742-06</b><span>LEVEL 5 · NODE K-17 · NET ${isolated ? 'AIR-GAPPED' : 'BLACK'}</span></div>
 <div class="qs-grid"><button id="qsSound" class="${audioOn ? 'on' : ''}"><i>♩</i>Ambient</button><button data-action="isolate" class="${isolated ? 'on' : ''}"><i>⛓</i>Air-gap</button><button data-action="fullscreen"><i>⛶</i>Full screen</button><button id="qsLock"><i>⏻</i>Lock</button><button data-power="logoff"><i>⇥</i>Log off</button><button data-power="shutdown"><i>⏼</i>Shut down</button><button data-open="notifications"><i>🔔</i>Alerts</button><button data-open="settings"><i>⚙</i>Settings</button></div>
 <div class="qs-rows"><div><span>Encryption</span><b class="green">AES-256 / ACTIVE</b></div><div><span>Time source</span><b${stage() ? ' class="red"' : ''}>${stage() ? 'JANUS (legacy) · +660 s' : 'National standard'}</b></div><div><span>Sealed records</span><b>${stage()} / ${sealed.length} restored</b></div></div>`;
}
function goHome() {
  for (const x of windows.values()) (x.classList.add('min'), x.classList.remove('active'));
  active = null;
  renderTasks();
  hideMenus();
}
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'phoneBar') {
    const q = $('#quick'),
      open = !q.classList.contains('open');
    hideMenus();
    if (open) {
      renderQuick();
      q.classList.add('open');
    }
    return;
  }
  if (b.id === 'phSearch') {
    $('#startmenu').style.display = 'block';
    $('#startSearch').focus();
    return;
  }
  if (b.id === 'homeBar') {
    goHome();
    return;
  }
  if (b.id === 'qsSound') {
    audioOn = !audioOn;
    $('#sound').textContent = audioOn ? '♫' : '♩';
    snd.ambient(audioOn);
  }
  if (b.id === 'qsLock') {
    hideMenus();
    $('#lockscreen').style.display = 'grid';
    return;
  }
  if (b.closest('#quick')) setTimeout(renderQuick);
  if (b.dataset.key) {
    const p = $('#loginPass');
    p.value = b.dataset.key === 'del' ? p.value.slice(0, -1) : (p.value + b.dataset.key).slice(0, 4);
    if (p.value.length === 4)
      setTimeout(() => {
        $('#unlockScreen').click();
        p.value = '';
      }, 180);
  }
});
// No on-screen keyboard over the PIN pad on phones
function phoneInput() {
  const p = $('#loginPass');
  p.inputMode = isPhone() ? 'none' : 'text';
  p.placeholder = isPhone() ? '····' : 'Enter access phrase';
}
phoneInput();
phoneMQ.addEventListener?.('change', phoneInput);
