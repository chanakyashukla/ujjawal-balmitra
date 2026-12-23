/* ============================================================
   Ujjawal बालमित्र - चित्र (SVG icons), सपने, और पाठ्य सामग्री
   सभी चित्र SVG में हैं - कोई भारी इमेज फ़ाइल नहीं।
   ============================================================ */
(function (global) {
  'use strict';

  /* ---------- छोटे 2D चित्र (SVG) ---------- */
  function svg(inner, opts) {
    opts = opts || {};
    return '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" ' +
      'aria-hidden="true" focusable="false"' + (opts.cls ? ' class="' + opts.cls + '"' : '') +
      ' style="display:block">' + inner + '</svg>';
  }

  var S = {};
  S.monitor = svg('<rect x="6" y="10" width="52" height="34" rx="4" fill="#2BA6DE"/><rect x="11" y="15" width="42" height="24" rx="2" fill="#D8F1FF"/><rect x="26" y="44" width="12" height="7" fill="#1B7FB8"/><rect x="18" y="51" width="28" height="5" rx="2.5" fill="#1B7FB8"/><circle cx="32" cy="27" r="6" fill="#FFD24C"/>');
  S.keyboard = svg('<rect x="4" y="18" width="56" height="30" rx="5" fill="#4A5568"/><rect x="9" y="23" width="46" height="20" rx="3" fill="#F7FAFC"/><g fill="#A0AEC0"><rect x="12" y="26" width="6" height="5" rx="1"/><rect x="21" y="26" width="6" height="5" rx="1"/><rect x="30" y="26" width="6" height="5" rx="1"/><rect x="39" y="26" width="6" height="5" rx="1"/><rect x="48" y="26" width="4" height="5" rx="1"/><rect x="12" y="34" width="8" height="5" rx="1"/><rect x="23" y="34" width="6" height="5" rx="1"/><rect x="32" y="34" width="6" height="5" rx="1"/><rect x="41" y="34" width="11" height="5" rx="1"/></g>');
  S.mouse = svg('<rect x="20" y="8" width="24" height="42" rx="12" fill="#EDF2F7"/><rect x="20" y="8" width="24" height="18" rx="12" fill="#CBD5E0"/><rect x="30" y="12" width="4" height="10" rx="2" fill="#4A5568"/><path d="M32 50v6" stroke="#4A5568" stroke-width="3" fill="none"/>');
  S.system = svg('<rect x="16" y="6" width="32" height="52" rx="4" fill="#2D3748"/><rect x="21" y="12" width="22" height="8" rx="2" fill="#718096"/><rect x="21" y="24" width="22" height="5" rx="2" fill="#718096"/><rect x="21" y="33" width="22" height="5" rx="2" fill="#718096"/><circle cx="32" cy="48" r="5" fill="#43B77A"/>');
  S.folder = svg('<path d="M6 16h18l4 6h30v28a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="#FFB443"/><path d="M6 24h52v26a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="#FFD24C"/>');
  S.file = svg('<path d="M14 6h24l12 12v40H14z" fill="#fff" stroke="#CBD5E0" stroke-width="2"/><path d="M38 6v12h12" fill="#E2E8F0"/><g stroke="#90A4AE" stroke-width="3"><path d="M22 30h20M22 38h20M22 46h12"/></g>');
  S.app = svg('<rect x="8" y="8" width="48" height="48" rx="12" fill="#8B5CF6"/><circle cx="23" cy="24" r="5" fill="#fff"/><circle cx="41" cy="24" r="5" fill="#fff"/><circle cx="23" cy="41" r="5" fill="#fff"/><circle cx="41" cy="41" r="5" fill="#fff"/>');
  S.power = svg('<circle cx="32" cy="34" r="20" fill="#EDF2F7"/><path d="M32 12v20" stroke="#E53E3E" stroke-width="6" stroke-linecap="round"/><path d="M20 22a16 16 0 1 0 24 0" stroke="#E53E3E" stroke-width="6" fill="none" stroke-linecap="round"/>');
  S.plug = svg('<rect x="22" y="8" width="8" height="14" rx="3" fill="#4A5568"/><rect x="34" y="8" width="8" height="14" rx="3" fill="#4A5568"/><rect x="16" y="22" width="32" height="14" rx="5" fill="#718096"/><path d="M32 36v10" stroke="#718096" stroke-width="5"/><circle cx="32" cy="52" r="6" fill="#43B77A"/>');
  S.battery = svg('<rect x="8" y="20" width="42" height="24" rx="5" fill="#EDF2F7" stroke="#4A5568" stroke-width="3"/><rect x="51" y="28" width="6" height="8" rx="2" fill="#4A5568"/><rect x="12" y="24" width="26" height="16" rx="3" fill="#43B77A"/><path d="M28 26l-6 8h6l-2 8 8-10h-6z" fill="#fff"/>');
  S.volume = svg('<path d="M10 26h10l12-10v32L20 38H10z" fill="#2BA6DE"/><path d="M38 24a12 12 0 0 1 0 16M46 18a22 22 0 0 1 0 28" stroke="#2BA6DE" stroke-width="4" fill="none" stroke-linecap="round"/>');
  S.camera = svg('<rect x="6" y="18" width="52" height="34" rx="6" fill="#2D3748"/><rect x="22" y="12" width="20" height="8" rx="3" fill="#2D3748"/><circle cx="32" cy="35" r="11" fill="#4A5568"/><circle cx="32" cy="35" r="6" fill="#7FD3FF"/><circle cx="49" cy="26" r="3" fill="#FFD24C"/>');
  S.phone = svg('<rect x="18" y="6" width="28" height="52" rx="6" fill="#2D3748"/><rect x="22" y="12" width="20" height="38" rx="2" fill="#D8F1FF"/><circle cx="32" cy="54" r="3" fill="#718096"/><path d="M27 20h10M27 28h10M27 36h6" stroke="#2BA6DE" stroke-width="3"/>');
  S.message = svg('<path d="M8 14h48v28H30L18 52V42H8z" fill="#43B77A"/><g fill="#fff"><circle cx="22" cy="28" r="3"/><circle cx="32" cy="28" r="3"/><circle cx="42" cy="28" r="3"/></g>');
  S.browser = svg('<circle cx="32" cy="32" r="24" fill="#2BA6DE"/><g stroke="#fff" stroke-width="3" fill="none"><ellipse cx="32" cy="32" rx="10" ry="24"/><path d="M9 24h46M9 40h46"/></g>');
  S.screen = svg('<rect x="16" y="4" width="32" height="56" rx="7" fill="#2D3748"/><rect x="20" y="12" width="24" height="38" rx="2" fill="#E9F7FF"/><circle cx="32" cy="55" r="3" fill="#718096"/><rect x="24" y="18" width="16" height="4" rx="2" fill="#2BA6DE"/><rect x="24" y="26" width="16" height="4" rx="2" fill="#FF8A3D"/>');
  S.lock = svg('<rect x="14" y="28" width="36" height="28" rx="5" fill="#FFD24C"/><path d="M22 28v-6a10 10 0 0 1 20 0v6" stroke="#4A5568" stroke-width="5" fill="none"/><circle cx="32" cy="40" r="4" fill="#4A5568"/><path d="M32 42v6" stroke="#4A5568" stroke-width="4"/>');
  S.key = svg('<circle cx="20" cy="24" r="11" fill="none" stroke="#FFB443" stroke-width="6"/><path d="M28 31l18 18M40 43l6-6M44 47l6-6" stroke="#FFB443" stroke-width="6" stroke-linecap="round"/>');
  S.otp = svg('<rect x="8" y="16" width="48" height="32" rx="5" fill="#fff" stroke="#E53E3E" stroke-width="3"/><path d="M8 20l24 16 24-16" stroke="#E53E3E" stroke-width="3" fill="none"/><text x="32" y="42" font-size="11" text-anchor="middle" fill="#E53E3E" font-family="sans-serif">OTP</text>');
  S.link = svg('<rect x="10" y="26" width="24" height="12" rx="6" fill="none" stroke="#E53E3E" stroke-width="5"/><rect x="30" y="26" width="24" height="12" rx="6" fill="none" stroke="#E53E3E" stroke-width="5"/><path d="M24 32h16" stroke="#E53E3E" stroke-width="5"/>');
  S.download = svg('<path d="M32 8v30M20 28l12 12 12-12" stroke="#2BA6DE" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M10 46v8a2 2 0 0 0 2 2h40a2 2 0 0 0 2-2v-8" stroke="#2BA6DE" stroke-width="5" fill="none"/>');
  S.photo = svg('<rect x="6" y="12" width="52" height="40" rx="5" fill="#D8F1FF"/><circle cx="22" cy="26" r="6" fill="#FFD24C"/><path d="M10 48l14-16 10 12 8-8 12 12z" fill="#43B77A"/>');
  S.stranger = svg('<circle cx="32" cy="20" r="11" fill="#A0AEC0"/><path d="M12 58a20 20 0 0 1 40 0z" fill="#A0AEC0"/><text x="32" y="26" font-size="18" text-anchor="middle" fill="#fff" font-family="sans-serif">?</text>');
  S.warning = svg('<path d="M32 8l24 44H8z" fill="#FFD24C"/><rect x="29" y="24" width="6" height="16" rx="3" fill="#2D3748"/><circle cx="32" cy="46" r="3.5" fill="#2D3748"/>');
  S.shield = svg('<path d="M32 6l22 8v18c0 14-9 22-22 26-13-4-22-12-22-26V14z" fill="#43B77A"/><path d="M22 32l7 7 14-14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>');
  S.adult = svg('<circle cx="22" cy="18" r="9" fill="#FF8A3D"/><path d="M8 58a14 14 0 0 1 28 0z" fill="#FF8A3D"/><circle cx="45" cy="30" r="7" fill="#2BA6DE"/><path d="M34 58a11 11 0 0 1 22 0z" fill="#2BA6DE"/>');
  S.help = svg('<circle cx="32" cy="32" r="24" fill="#8B5CF6"/><text x="32" y="43" font-size="30" text-anchor="middle" fill="#fff" font-family="sans-serif">?</text>');
  S.heart = svg('<path d="M32 54S8 40 8 24a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 16-24 30-24 30z" fill="#FF6B81"/>');
  S.book = svg('<path d="M8 12h20a6 6 0 0 1 6 6v34a6 6 0 0 0-6-6H8z" fill="#2BA6DE"/><path d="M56 12H36a6 6 0 0 0-6 6v34a6 6 0 0 1 6-6h20z" fill="#4A90D9"/><path d="M32 18v34" stroke="#fff" stroke-width="3"/>');
  S.pencil = svg('<path d="M12 52l4-12L44 12l8 8-28 28z" fill="#FFB443"/><path d="M8 56l4-12 8 8z" fill="#2D3748"/><path d="M42 14l8 8" stroke="#FFD24C" stroke-width="4"/>');
  S.flask = svg('<path d="M26 8h12v16l12 24a6 6 0 0 1-5 9H19a6 6 0 0 1-5-9l12-24z" fill="#D8F1FF"/><path d="M20 40h24l4 8a4 4 0 0 1-4 6H20a4 4 0 0 1-4-6z" fill="#43B77A"/><path d="M23 8h18" stroke="#4A5568" stroke-width="4"/>');
  S.palette = svg('<path d="M32 8a24 24 0 0 0 0 48c5 0 6-4 4-7-2-4 0-7 5-7h7a10 10 0 0 0 10-10C58 20 46 8 32 8z" fill="#FFB443"/><circle cx="22" cy="22" r="4" fill="#E53E3E"/><circle cx="38" cy="18" r="4" fill="#2BA6DE"/><circle cx="18" cy="36" r="4" fill="#43B77A"/><circle cx="32" cy="32" r="4" fill="#8B5CF6"/>');
  S.gear = svg('<circle cx="32" cy="32" r="12" fill="#718096"/><circle cx="32" cy="32" r="5" fill="#EDF2F7"/><g fill="#718096"><rect x="28" y="4" width="8" height="12" rx="2"/><rect x="28" y="48" width="8" height="12" rx="2"/><rect x="4" y="28" width="12" height="8" rx="2"/><rect x="48" y="28" width="12" height="8" rx="2"/><rect x="10" y="10" width="8" height="12" rx="2" transform="rotate(-45 14 16)"/><rect x="46" y="10" width="8" height="12" rx="2" transform="rotate(45 50 16)"/><rect x="10" y="42" width="8" height="12" rx="2" transform="rotate(45 14 48)"/><rect x="46" y="42" width="8" height="12" rx="2" transform="rotate(-45 50 48)"/></g>');
  S.ball = svg('<circle cx="32" cy="32" r="24" fill="#fff" stroke="#2D3748" stroke-width="3"/><path d="M32 14l8 6-3 10h-10l-3-10z" fill="#2D3748"/><path d="M12 32l8 8 2 12M52 32l-8 8-2 12M20 20l-8 2M44 20l8 2" stroke="#2D3748" stroke-width="3" fill="none"/>');
  S.shop = svg('<rect x="10" y="26" width="44" height="30" fill="#FFD24C"/><path d="M8 26l6-12h36l6 12z" fill="#FF8A3D"/><rect x="26" y="36" width="12" height="20" fill="#2D3748"/><rect x="14" y="32" width="8" height="8" fill="#fff"/>');
  S.rocket = svg('<path d="M32 6c8 8 12 18 12 28l-6 8H26l-6-8c0-10 4-20 12-28z" fill="#E53E3E"/><circle cx="32" cy="26" r="6" fill="#D8F1FF"/><path d="M20 38l-8 6 4 10 8-6M44 38l8 6-4 10-8-6" fill="#FF8A3D"/><path d="M28 46h8l-4 12z" fill="#FFD24C"/>');
  S.check = svg('<circle cx="32" cy="32" r="24" fill="#43B77A"/><path d="M20 33l8 8 16-18" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>');
  S.cross = svg('<circle cx="32" cy="32" r="24" fill="#E53E3E"/><path d="M23 23l18 18M41 23L23 41" stroke="#fff" stroke-width="6" stroke-linecap="round"/>');
  S.home = svg('<path d="M32 8L8 28h8v26h32V28h8z" fill="#FF8A3D"/><rect x="26" y="36" width="12" height="18" fill="#fff"/><rect x="16" y="32" width="8" height="8" fill="#D8F1FF"/><rect x="40" y="32" width="8" height="8" fill="#D8F1FF"/>');
  S.medal = svg('<path d="M22 8h20l-6 20H28z" fill="#2BA6DE"/><circle cx="32" cy="40" r="16" fill="#FFD24C"/><circle cx="32" cy="40" r="10" fill="#FFB443"/><path d="M32 33l2.5 5 5.5.8-4 4 1 5.5-5-2.6-5 2.6 1-5.5-4-4 5.5-.8z" fill="#fff"/>');
  S.clock = svg('<circle cx="32" cy="32" r="24" fill="#fff" stroke="#2BA6DE" stroke-width="5"/><path d="M32 18v14l10 6" stroke="#2D3748" stroke-width="5" fill="none" stroke-linecap="round"/>');
  S.gift = svg('<rect x="8" y="26" width="48" height="30" rx="3" fill="#FF8A3D"/><rect x="28" y="26" width="8" height="30" fill="#FFD24C"/><rect x="6" y="18" width="52" height="12" rx="3" fill="#FFB443"/><path d="M32 18c-8-2-12-10-6-12s6 8 6 12c0-4 0-10 6-12s-2 10-6 12z" fill="#E53E3E"/>');
  S.bulb = svg('<path d="M32 8a16 16 0 0 1 10 28v6H22v-6A16 16 0 0 1 32 8z" fill="#FFD24C"/><rect x="24" y="44" width="16" height="6" rx="2" fill="#A0AEC0"/><rect x="26" y="52" width="12" height="5" rx="2" fill="#718096"/>');
  S.chat = svg('<path d="M6 12h36v22H22l-10 10V34H6z" fill="#8B5CF6"/><path d="M26 30h32v20h-6v8l-10-8H26z" fill="#B794F4"/>');
  S.wifi = svg('<path d="M8 26a34 34 0 0 1 48 0" stroke="#2BA6DE" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M18 36a20 20 0 0 1 28 0" stroke="#2BA6DE" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="32" cy="48" r="5" fill="#2BA6DE"/>');
  S.tablet = svg('<rect x="12" y="6" width="40" height="52" rx="6" fill="#2D3748"/><rect x="17" y="13" width="30" height="38" rx="2" fill="#D8F1FF"/><circle cx="32" cy="55" r="2.5" fill="#718096"/>');
  S.hand = svg('<path d="M24 54V26a4 4 0 0 1 8 0v-6a4 4 0 0 1 8 0v6a4 4 0 0 1 8 0v20a10 10 0 0 1-10 10h-8a10 10 0 0 1-6-2l-8-8a4 4 0 0 1 6-6z" fill="#FFC48A"/><path d="M24 30l-6 6" stroke="#FF8A3D" stroke-width="3"/>');
  S.cursor = svg('<path d="M16 10l32 18-14 4 8 16-6 3-8-16-9 9z" fill="#2D3748" stroke="#fff" stroke-width="2"/>');
  S.click = svg('<circle cx="32" cy="32" r="12" fill="none" stroke="#FF8A3D" stroke-width="4"/><circle cx="32" cy="32" r="22" fill="none" stroke="#FFB443" stroke-width="3" opacity=".6"/><path d="M18 12l16 9-7 2 4 8-4 2-4-8-6 5z" fill="#2D3748"/>');
  S.drag = svg('<rect x="12" y="22" width="20" height="20" rx="3" fill="#2BA6DE"/><rect x="34" y="22" width="20" height="20" rx="3" fill="none" stroke="#43B77A" stroke-width="3" stroke-dasharray="4 3"/><path d="M32 32h12M40 27l6 5-6 5" stroke="#FF8A3D" stroke-width="4" fill="none"/>');
  S.target = svg('<circle cx="32" cy="32" r="22" fill="#fff" stroke="#E53E3E" stroke-width="4"/><circle cx="32" cy="32" r="13" fill="#fff" stroke="#E53E3E" stroke-width="4"/><circle cx="32" cy="32" r="5" fill="#E53E3E"/>');
  S.sound = svg('<path d="M12 26h8l10-9v30l-10-9h-8z" fill="#8B5CF6"/><path d="M38 24a12 12 0 0 1 0 16" stroke="#8B5CF6" stroke-width="4" fill="none"/><path d="M40 18v12h6l4-6z" fill="#8B5CF6"/>');
  S.letter = svg('<rect x="8" y="12" width="48" height="40" rx="6" fill="#D8F1FF"/><text x="32" y="42" font-size="26" text-anchor="middle" fill="#2BA6DE" font-family="sans-serif">Aa</text>');
  S.number = svg('<rect x="8" y="12" width="48" height="40" rx="6" fill="#FFF3D6"/><text x="32" y="41" font-size="22" text-anchor="middle" fill="#FF8A3D" font-family="sans-serif">123</text>');
  S.eye = svg('<path d="M6 32c8-12 18-18 26-18s18 6 26 18c-8 12-18 18-26 18S14 44 6 32z" fill="#fff" stroke="#4A5568" stroke-width="3"/><circle cx="32" cy="32" r="9" fill="#2D3748"/><circle cx="35" cy="29" r="3" fill="#fff"/>');
  S.trophy = svg('<path d="M20 10h24v14a12 12 0 0 1-24 0z" fill="#FFD24C"/><path d="M20 14h-8v6a8 8 0 0 0 8 8M44 14h8v6a8 8 0 0 1-8 8" stroke="#FFB443" stroke-width="4" fill="none"/><rect x="28" y="36" width="8" height="10" fill="#FFB443"/><rect x="20" y="46" width="24" height="8" rx="2" fill="#FF8A3D"/>');
  S.lab = svg('<rect x="6" y="20" width="52" height="34" rx="4" fill="#2BA6DE"/><rect x="12" y="28" width="18" height="14" rx="2" fill="#D8F1FF"/><rect x="34" y="28" width="18" height="14" rx="2" fill="#D8F1FF"/><path d="M14 20l6-10h24l6 10z" fill="#4A90D9"/><rect x="28" y="46" width="8" height="8" fill="#fff"/>');
  S.money = svg('<circle cx="32" cy="32" r="22" fill="#43B77A"/><text x="32" y="41" font-size="24" text-anchor="middle" fill="#fff" font-family="sans-serif">₹</text>');
  S.people = svg('<circle cx="20" cy="22" r="8" fill="#FF8A3D"/><circle cx="44" cy="22" r="8" fill="#2BA6DE"/><path d="M6 56a14 14 0 0 1 28 0zM30 56a14 14 0 0 1 28 0z" fill="#FFC48A"/><path d="M30 56a14 14 0 0 1 28 0z" fill="#9AD4F5"/>');
  S.speech = svg('<path d="M8 12h48v28H28L16 52V40H8z" fill="#fff" stroke="#8B5CF6" stroke-width="3"/><text x="32" y="32" font-size="16" text-anchor="middle" fill="#8B5CF6" font-family="sans-serif">...</text>');
  S.edit = svg('<path d="M12 52l3-10L42 15l7 7-27 27z" fill="#FFB443"/><path d="M8 56l4-9 5 5z" fill="#2D3748"/>');
  S.bin = svg('<rect x="16" y="18" width="32" height="38" rx="4" fill="#A0AEC0"/><rect x="12" y="12" width="40" height="8" rx="3" fill="#718096"/><rect x="27" y="8" width="10" height="6" rx="2" fill="#718096"/><path d="M24 26v22M32 26v22M40 26v22" stroke="#fff" stroke-width="3"/>');
  S.save = svg('<path d="M10 10h34l10 10v34H10z" fill="#2BA6DE"/><rect x="20" y="10" width="18" height="14" fill="#D8F1FF"/><rect x="18" y="32" width="28" height="18" fill="#fff"/>');
  S.search = svg('<circle cx="27" cy="27" r="16" fill="none" stroke="#4A5568" stroke-width="6"/><path d="M39 39l14 14" stroke="#4A5568" stroke-width="7" stroke-linecap="round"/>');
  S.back = svg('<circle cx="32" cy="32" r="24" fill="#2BA6DE"/><path d="M38 20L24 32l14 12" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>');
  S.next = svg('<circle cx="32" cy="32" r="24" fill="#43B77A"/><path d="M26 20l14 12-14 12" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>');

  /* शुभंकर Ujjawal - दोस्ताना 2D कार्टून */
  S.mascot = svg(
    '<ellipse cx="32" cy="58" rx="18" ry="4" fill="#000" opacity=".08"/>' +
    '<path d="M18 56c0-10 6-16 14-16s14 6 14 16z" fill="#FF8A3D"/>' +
    '<rect x="27" y="34" width="10" height="8" fill="#FFB08A"/>' +
    '<circle cx="32" cy="24" r="15" fill="#FFCFA8"/>' +
    '<path d="M17 22c0-10 7-15 15-15s15 5 15 15c-3-5-8-6-15-6s-12 1-15 6z" fill="#2D3748"/>' +
    '<circle cx="26" cy="24" r="3.2" fill="#2D3748"/>' +
    '<circle cx="38" cy="24" r="3.2" fill="#2D3748"/>' +
    '<circle cx="27.2" cy="22.8" r="1.1" fill="#fff"/>' +
    '<circle cx="39.2" cy="22.8" r="1.1" fill="#fff"/>' +
    '<path d="M27 31c2 2.5 8 2.5 10 0" stroke="#2D3748" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    '<circle cx="21" cy="29" r="3" fill="#FF9C9C" opacity=".8"/>' +
    '<circle cx="43" cy="29" r="3" fill="#FF9C9C" opacity=".8"/>' +
    '<path d="M46 40c6-2 9-6 10-11" stroke="#FFB08A" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<circle cx="57" cy="27" r="5" fill="#FFB08A"/>'
  );
  S.mascotWave = svg(
    '<ellipse cx="32" cy="58" rx="18" ry="4" fill="#000" opacity=".08"/>' +
    '<path d="M18 56c0-10 6-16 14-16s14 6 14 16z" fill="#2BA6DE"/>' +
    '<rect x="27" y="34" width="10" height="8" fill="#FFB08A"/>' +
    '<circle cx="32" cy="24" r="15" fill="#FFCFA8"/>' +
    '<path d="M17 22c0-10 7-15 15-15s15 5 15 15c-3-5-8-6-15-6s-12 1-15 6z" fill="#2D3748"/>' +
    '<circle cx="26" cy="24" r="3.2" fill="#2D3748"/><circle cx="38" cy="24" r="3.2" fill="#2D3748"/>' +
    '<circle cx="27.2" cy="22.8" r="1.1" fill="#fff"/><circle cx="39.2" cy="22.8" r="1.1" fill="#fff"/>' +
    '<path d="M27 31c2 2.5 8 2.5 10 0" stroke="#2D3748" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    '<circle cx="21" cy="29" r="3" fill="#FF9C9C" opacity=".8"/><circle cx="43" cy="29" r="3" fill="#FF9C9C" opacity=".8"/>' +
    '<path d="M46 38c5-4 8-10 8-16" stroke="#FFB08A" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<circle cx="54" cy="20" r="5.5" fill="#FFB08A"/>'
  );

  /* ---------- सपने (Dreams) ---------- */
  var DREAMS = [
    { id: 'doctor', label: 'डॉक्टर', icon: 'heart' },
    { id: 'teacher', label: 'शिक्षक', icon: 'book' },
    { id: 'scientist', label: 'वैज्ञानिक', icon: 'flask' },
    { id: 'artist', label: 'कलाकार', icon: 'palette' },
    { id: 'engineer', label: 'इंजीनियर', icon: 'gear' },
    { id: 'sportsperson', label: 'खिलाड़ी', icon: 'ball' },
    { id: 'entrepreneur', label: 'व्यवसायी', icon: 'shop' },
    { id: 'other', label: 'कुछ और', icon: 'rocket' }
  ];

  /* ---------- सीखने के माइलस्टोन (कोई रैंकिंग नहीं) ---------- */
  var MILESTONES = {
    mouse: { id: 'mouse', label: 'Mouse Explorer', text: 'आपने माउस चलाना सीख लिया!' },
    keyboard: { id: 'keyboard', label: 'Keyboard Explorer', text: 'आपने कीबोर्ड पर लिखना सीख लिया!' },
    computer: { id: 'computer', label: 'Computer Explorer', text: 'आपने कंप्यूटर की दुनिया पूरी की!' },
    mobile: { id: 'mobile', label: 'Mobile Explorer', text: 'आपने मोबाइल को समझदारी से उपयोग करना सीखा!' },
    safety: { id: 'safety', label: 'Digital Safety Learner', text: 'आपने डिजिटल सुरक्षा की समझ पा ली!' }
  };

  /* ---------- पाठ्य सामग्री ---------- */
  var MODULES = [
    {
      id: 'computer',
      title: 'कंप्यूटर की दुनिया',
      short: 'कंप्यूटर बेसिक्स',
      tagline: 'मॉनिटर, कीबोर्ड, माउस और सिस्टम यूनिट को पहचानो और चलाना सीखो।',
      icon: 'monitor',
      color: '#2BA6DE',
      steps: [
        {
          type: 'meet', title: 'Ujjawal से मिलो', icon: 'mascotWave',
          text: 'नमस्ते! मैं Ujjawal हूँ। मैं आपका डिजिटल दोस्त हूँ। आज हम कंप्यूटर की दुनिया में घूमेंगे। घबराने की ज़रूरत नहीं — मैं हर कदम पर आपके साथ हूँ।',
          points: ['हम चित्रों से सीखेंगे', 'छोटे-छोटे खेल खेलेंगे', 'एक असली काम खुद करेंगे']
        },
        {
          type: 'story', title: 'छोटी कहानी', icon: 'book',
          heading: 'माया और कंप्यूटर',
          panels: [
            { icon: 'lab', text: 'माया पहली बार कंप्यूटर लैब में आई। सामने एक बड़ा सा डिब्बा रखा था।' },
            { icon: 'monitor', text: 'टीचर ने कहा — "यह मॉनिटर है। यही हमें सब कुछ दिखाता है।"' },
            { icon: 'keyboard', text: 'सामने बहुत सारे बटन थे। यह कीबोर्ड है — इस पर हम लिखते हैं।' },
            { icon: 'mouse', text: 'एक छोटा सा यंत्र था — माउस। माया ने उसे धीरे से खिसकाया और स्क्रीन पर तीर चलने लगा।' },
            { icon: 'click', text: 'माया ने एक बार दबाया — चित्र चुन गया। दो बार दबाया — चित्र खुल गया!' },
            { icon: 'mascot', text: 'Ujjawal बोला — "देखा? कंप्यूटर डरावना नहीं है, यह तो हमारा दोस्त है।"' }
          ]
        },
        {
          type: 'learn', title: 'चित्रों से सीखो', icon: 'bulb',
          cards: [
            { icon: 'monitor', label: 'मॉनिटर', text: 'यह स्क्रीन है। इस पर हमें चित्र, अक्षर और खेल दिखते हैं।' },
            { icon: 'keyboard', label: 'कीबोर्ड', text: 'इसके बटन दबाकर हम लिखते हैं — अक्षर, अंक और अपना नाम।' },
            { icon: 'mouse', label: 'माउस', text: 'इसे खिसकाने से स्क्रीन पर तीर चलता है। यह हमारा हाथ है।' },
            { icon: 'system', label: 'सिस्टम यूनिट', text: 'यह कंप्यूटर का दिमाग है। इसी में सारा काम होता है।' },
            { icon: 'click', label: 'क्लिक और डबल क्लिक', text: 'एक बार दबाना = चुनना। दो बार जल्दी दबाना = खोलना।' },
            { icon: 'drag', label: 'खींचकर ले जाना', text: 'चीज़ को पकड़कर दूसरी जगह छोड़ना — Drag and Drop।' },
            { icon: 'app', label: 'कंप्यूटर के उपयोग', text: 'पेंटिंग, गणित, कहानी लिखना, गाने सुनना और सीखना।' },
            { icon: 'power', label: 'सुरक्षित चालू और बंद', text: 'पहले मॉनिटर, फिर सिस्टम यूनिट चालू करें। बंद करते समय सही तरीका अपनाएँ।' }
          ]
        },
        {
          type: 'activity', title: 'Mouse Explorer', icon: 'mouse',
          activity: {
            id: 'mouse-explorer', milestone: 'mouse', title: 'Mouse Explorer', icon: 'mouse',
            intro: 'माउस को धीरे-धीरे खिसकाओ और सही चीज़ पर क्लिक करो।',
            tasks: [
              {
                type: 'click', prompt: 'माउस खिसकाओ और मॉनिटर पर क्लिक करो।',
                objects: [
                  { icon: 'keyboard', label: 'कीबोर्ड', x: 12, y: 45 },
                  { icon: 'monitor', label: 'मॉनिटर', x: 40, y: 20, correct: true },
                  { icon: 'folder', label: 'फ़ोल्डर', x: 70, y: 50 }
                ],
                hint: 'मॉनिटर वह बड़ी स्क्रीन है जिस पर चित्र दिखते हैं।',
                success: 'बहुत बढ़िया! आपने सही चीज़ पर क्लिक किया।'
              },
              {
                type: 'dblclick', prompt: 'पेंटिंग खोलने के लिए चित्र पर दो बार जल्दी-जल्दी क्लिक करो (Double Click)।',
                object: { icon: 'palette', label: 'पेंटिंग' },
                hint: 'जल्दी-जल्दी दो बार क्लिक करना ही Double Click है।',
                success: 'वाह! पेंटिंग खुल गई। यही Double Click है।'
              },
              {
                type: 'dragdrop', prompt: 'फ़ाइल को पकड़कर फ़ोल्डर में खींचकर छोड़ो।',
                items: [{ id: 'f1', icon: 'file', label: 'मेरी ड्रॉइंग' }],
                slots: [{ id: 's1', icon: 'folder', label: 'फ़ोल्डर', accept: 'f1' }],
                hint: 'चित्र पर माउस दबाए रखो, खींचो और फ़ोल्डर पर छोड़ दो।',
                success: 'शानदार! यही Drag and Drop है।'
              }
            ]
          }
        },
        {
          type: 'activity', title: 'Keyboard Explorer', icon: 'keyboard',
          activity: {
            id: 'keyboard-explorer', milestone: 'keyboard', title: 'Keyboard Explorer', icon: 'keyboard',
            intro: 'कीबोर्ड पर अक्षर और अंक ढूँढो, फिर लिखना सीखो।',
            tasks: [
              {
                type: 'keyboard-find', prompt: 'कीबोर्ड पर अक्षर A दबाओ।',
                answer: 'A', kind: 'letter',
                hint: 'A सबसे पहला अक्षर है, कीबोर्ड के बाईं ओर ऊपर।',
                success: 'सही! यह अक्षर A है।'
              },
              {
                type: 'keyboard-find', prompt: 'अब अंक 5 दबाओ।',
                answer: '5', kind: 'number',
                hint: 'अंक कीबोर्ड की सबसे ऊपर वाली पंक्ति में होते हैं।',
                success: 'बिल्कुल सही! यह अंक 5 है।'
              },
              {
                type: 'keyboard-type', prompt: 'शब्द CAT लिखो।', word: 'CAT',
                hint: 'C दबाओ, फिर A, फिर T।',
                success: 'शानदार! आपने शब्द लिख दिया।'
              }
            ]
          }
        },
        {
          type: 'activity', title: 'Computer Parts Explorer', icon: 'system',
          activity: {
            id: 'computer-parts', milestone: null, title: 'Computer Parts Explorer', icon: 'system',
            intro: 'हर हिस्से को उसकी सही जगह पर रखो।',
            tasks: [
              {
                type: 'match', prompt: 'नाम को सही चित्र से मिलाओ।',
                pairs: [
                  { left: { label: 'स्क्रीन दिखाता है' }, right: { icon: 'monitor', label: 'मॉनिटर' } },
                  { left: { label: 'लिखने के लिए' }, right: { icon: 'keyboard', label: 'कीबोर्ड' } },
                  { left: { label: 'तीर चलाता है' }, right: { icon: 'mouse', label: 'माउस' } }
                ],
                hint: 'हर काम के लिए अलग हिस्सा होता है।',
                success: 'बहुत अच्छे! आपने सभी हिस्से पहचान लिए।'
              },
              {
                type: 'pick', prompt: 'कंप्यूटर का दिमाग कौन-सा हिस्सा है?',
                options: [
                  { icon: 'monitor', label: 'मॉनिटर', text: 'सिर्फ़ दिखाता है' },
                  { icon: 'system', label: 'सिस्टम यूनिट', text: 'सारा काम करता है', correct: true },
                  { icon: 'keyboard', label: 'कीबोर्ड', text: 'लिखने के लिए' }
                ],
                hint: 'जिसमें सारा काम होता है, वही दिमाग है।',
                success: 'सही उत्तर! सिस्टम यूनिट ही कंप्यूटर का दिमाग है।'
              }
            ]
          }
        },
        {
          type: 'practical', title: 'अब तुम करके दिखाओ', icon: 'hand',
          activity: {
            id: 'computer-practical', milestone: null, title: 'व्यावहारिक कार्य', icon: 'hand',
            intro: 'यह असली काम है — ध्यान से करो।',
            tasks: [
              {
                type: 'keyboard-type', prompt: 'अपना नाम लिखो।', word: null, anyText: true, minLength: 2,
                hint: 'कीबोर्ड पर अपना नाम टाइप करो।',
                success: 'बहुत बढ़िया! आपने अपना नाम लिखा।'
              },
              {
                type: 'pick', prompt: 'कंप्यूटर बंद करते समय सबसे सही काम क्या है?',
                options: [
                  { icon: 'warning', label: 'तार खींच दो', text: 'अचानक बिजली बंद' },
                  { icon: 'power', label: 'सही तरीके से शट डाउन करो', text: 'Start मेन्यू से बंद करें', correct: true },
                  { icon: 'screen', label: 'सिर्फ़ मॉनिटर बंद', text: 'कंप्यूटर चालू रहता है' }
                ],
                hint: 'कंप्यूटर को धीरे-धीरे आराम देना चाहिए।',
                success: 'बिल्कुल सही! इसी तरह कंप्यूटर की देखभाल करते हैं।'
              }
            ]
          }
        },
        {
          type: 'done', title: 'बधाई हो!', icon: 'medal', milestone: 'computer',
          text: 'आपने कंप्यूटर की दुनिया पूरी कर ली। अब आप मॉनिटर, कीबोर्ड, माउस और सिस्टम यूनिट को पहचानते हैं और कंप्यूटर चला सकते हैं।'
        }
      ]
    },

    {
      id: 'mobile',
      title: 'मोबाइल मेरा साथी',
      short: 'मोबाइल हैंडलिंग',
      tagline: 'मोबाइल के हर हिस्से और उसके सही उपयोग को समझो।',
      icon: 'phone',
      color: '#8B5CF6',
      steps: [
        {
          type: 'meet', title: 'Ujjawal से मिलो', icon: 'mascotWave',
          text: 'नमस्ते दोस्तों! आज हम मोबाइल फ़ोन को समझेंगे। मोबाइल एक अच्छा साथी है — बशर्ते हम उसे समझदारी से उपयोग करें।',
          points: ['मोबाइल के हिस्से पहचानेंगे', 'कॉल, मैसेज और कैमरा सीखेंगे', 'स्क्रीन-टाइम का संतुलन समझेंगे']
        },
        {
          type: 'story', title: 'छोटी कहानी', icon: 'book',
          heading: 'रोहन का नया फ़ोन',
          panels: [
            { icon: 'phone', text: 'रोहन को पहली बार मोबाइल फ़ोन मिला। वह बहुत खुश था।' },
            { icon: 'battery', text: 'पापा बोले — "पहले बैटरी समझो। जब कम हो तो चार्जर लगाओ।"' },
            { icon: 'volume', text: 'मम्मी ने बताया — "आवाज़ धीमी रखो, ताकि दूसरों को परेशानी न हो।"' },
            { icon: 'message', text: 'रोहन ने दादी को मैसेज भेजा और बात की।' },
            { icon: 'clock', text: 'फिर वह घंटों खेलता रहा और उसकी आँखें थक गईं।' },
            { icon: 'mascot', text: 'Ujjawal बोला — "मोबाइल दोस्त है, पर उसका समय तय करना हमारा काम है।"' }
          ]
        },
        {
          type: 'learn', title: 'चित्रों से सीखो', icon: 'bulb',
          cards: [
            { icon: 'screen', label: 'स्क्रीन', text: 'यहाँ सब कुछ दिखता है — चित्र, संदेश और खेल।' },
            { icon: 'volume', label: 'वॉल्यूम बटन', text: 'आवाज़ कम या ज़्यादा करने के लिए।' },
            { icon: 'plug', label: 'चार्जर और बैटरी', text: 'बैटरी कम हो तो चार्ज करें। चार्जर को गीले हाथ से न छुएँ।' },
            { icon: 'phone', label: 'कॉल आइकन', text: 'हरे फ़ोन वाला चिह्न = कॉल करना।' },
            { icon: 'message', label: 'मैसेज आइकन', text: 'बुलबुले वाला चिह्न = संदेश भेजना।' },
            { icon: 'camera', label: 'कैमरा आइकन', text: 'कैमरे से फ़ोटो खींचते हैं। फ़ोटो उसी की लें जिसकी अनुमति हो।' },
            { icon: 'browser', label: 'इंटरनेट ब्राउज़िंग', text: 'जानकारी ढूँढने के लिए। अनजान वेबसाइट न खोलें।' },
            { icon: 'app', label: 'शैक्षिक ऐप', text: 'पढ़ाई, गणित और भाषा सीखने वाले ऐप उपयोगी हैं।' },
            { icon: 'clock', label: 'स्क्रीन-टाइम संतुलन', text: 'कुछ देर मोबाइल, फिर खेल, पढ़ाई और आराम।' },
            { icon: 'lock', label: 'निजी जानकारी', text: 'नाम, पता, स्कूल या फ़ोन नंबर किसी अनजान को न बताएँ।' }
          ]
        },
        {
          type: 'activity', title: 'Icon Explorer', icon: 'phone',
          activity: {
            id: 'mobile-icons', milestone: null, title: 'Icon Explorer', icon: 'phone',
            intro: 'मोबाइल के चिह्नों (icons) को पहचानो।',
            tasks: [
              {
                type: 'pick', prompt: 'किस चिह्न से हम कॉल करते हैं?',
                options: [
                  { icon: 'message', label: 'बुलबुला', text: 'संदेश के लिए' },
                  { icon: 'phone', label: 'फ़ोन', text: 'कॉल के लिए', correct: true },
                  { icon: 'camera', label: 'कैमरा', text: 'फ़ोटो के लिए' }
                ],
                hint: 'जिस पर फ़ोन बना है, वही कॉल करता है।',
                success: 'सही! फ़ोन वाला चिह्न कॉल के लिए होता है।'
              },
              {
                type: 'match', prompt: 'काम को सही चिह्न से मिलाओ।',
                pairs: [
                  { left: { label: 'फ़ोटो खींचना' }, right: { icon: 'camera', label: 'कैमरा' } },
                  { left: { label: 'संदेज भेजना' }, right: { icon: 'message', label: 'मैसेज' } },
                  { left: { label: 'आवाज़ कम करना' }, right: { icon: 'volume', label: 'वॉल्यूम' } }
                ],
                hint: 'हर चिह्न एक काम बताता है।',
                success: 'बहुत बढ़िया! आपने सभी चिह्न पहचान लिए।'
              }
            ]
          }
        },
        {
          type: 'activity', title: 'सही चुनो', icon: 'check',
          activity: {
            id: 'mobile-useful', milestone: null, title: 'सही चुनो', icon: 'check',
            intro: 'मोबाइल पर कौन-सा काम उपयोगी है, देखो।',
            tasks: [
              {
                type: 'multi', prompt: 'मोबाइल पर कौन-से काम उपयोगी हैं? सभी सही चुनो।',
                options: [
                  { icon: 'book', label: 'पढ़ाई का ऐप', correct: true },
                  { icon: 'camera', label: 'परिवार की फ़ोटो', correct: true },
                  { icon: 'warning', label: 'अनजान से बात', text: 'खतरनाक हो सकता है' },
                  { icon: 'clock', label: 'घंटों गेम खेलना', text: 'आँखें थकती हैं' }
                ],
                hint: 'जो काम सीखने और परिवार के लिए हो, वही उपयोगी है।',
                success: 'बहुत अच्छे! आपने उपयोगी काम चुन लिए।'
              },
              {
                type: 'classify', prompt: 'यह ज़िम्मेदार आदत है या गलत आदत?',
                item: { icon: 'clock', label: '20 मिनट खेलकर आँखें आराम देना' },
                options: [
                  { label: 'ज़िम्मेदार आदत', correct: true },
                  { label: 'गलत आदत' }
                ],
                hint: 'संतुलन रखना ही अच्छी आदत है।',
                success: 'सही! संतुलन बनाकर रखना ज़िम्मेदारी है।'
              },
              {
                type: 'pick', prompt: 'बैटरी बहुत कम है। आप क्या करेंगे?',
                options: [
                  { icon: 'plug', label: 'चार्जर लगाकर चार्ज करें', text: 'सही तरीका', correct: true },
                  { icon: 'warning', label: 'खेलते रहें', text: 'फ़ोन बंद हो सकता है' },
                  { icon: 'screen', label: 'स्क्रीन चमका दें', text: 'बैटरी और कम होगी' }
                ],
                hint: 'कम बैटरी में सबसे पहले क्या करना चाहिए?',
                success: 'बिल्कुल सही! समय पर चार्ज करना अच्छी आदत है।'
              }
            ]
          }
        },
        {
          type: 'practical', title: 'अब तुम करके दिखाओ', icon: 'hand',
          activity: {
            id: 'mobile-practical', milestone: null, title: 'व्यावहारिक कार्य', icon: 'hand',
            intro: 'असली ज़िंदगी में यही करना है।',
            tasks: [
              {
                type: 'pick', prompt: 'कोई अनजान व्यक्ति ऑनलाइन आपकी फ़ोटो माँगे तो क्या करेंगे?',
                options: [
                  { icon: 'adult', label: 'घर के बड़ों को बताएँ', text: 'सबसे सुरक्षित', correct: true },
                  { icon: 'photo', label: 'फ़ोटो भेज दें', text: 'खतरनाक' },
                  { icon: 'chat', label: 'छिपकर बात करें', text: 'गलत' }
                ],
                hint: 'जब कुछ गड़बड़ लगे, तो बड़ों को बताना सबसे अच्छा है।',
                success: 'शानदार! बड़ों को बताना ही सबसे सुरक्षित कदम है।'
              },
              {
                type: 'pick', prompt: 'कैमरे से फ़ोटो लेने से पहले क्या करेंगे?',
                options: [
                  { icon: 'speech', label: 'अनुमति लें', text: '"क्या मैं फ़ोटो लूँ?"', correct: true },
                  { icon: 'camera', label: 'चुपचाप खींच लें', text: 'सही नहीं' },
                  { icon: 'share', label: 'सबको भेज दें', text: 'गोपनीयता खतरे में' }
                ],
                hint: 'दूसरों की फ़ोटो से पहले उनकी अनुमति ज़रूरी है।',
                success: 'बहुत अच्छे! अनुमति लेना सम्मान की बात है।'
              }
            ]
          }
        },
        {
          type: 'done', title: 'बधाई हो!', icon: 'medal', milestone: 'mobile',
          text: 'आपने "मोबाइल मेरा साथी" पूरा कर लिया। अब आप मोबाइल को ज़िम्मेदारी से उपयोग करना जानते हैं।'
        }
      ]
    },

    {
      id: 'safety',
      title: 'डिजिटल सुरक्षा की समझ',
      short: 'डिजिटल सेफ़्टी',
      tagline: 'पासवर्ड, OTP, लिंक और अनजान लोगों से बचना सीखो।',
      icon: 'shield',
      color: '#43B77A',
      steps: [
        {
          type: 'meet', title: 'Ujjawal से मिलो', icon: 'mascotWave',
          text: 'नमस्ते दोस्तों! आज हम सीखेंगे कि ऑनलाइन सुरक्षित कैसे रहें। यह डरावनी बात नहीं है — बस कुछ आसान सावधानियाँ हैं।',
          points: ['पासवर्ड और OTP निजी रखेंगे', 'संदिग्ध संदेश पहचानेंगे', 'मुश्किल में किससे मदद लेनी है, जानेंगे']
        },
        {
          type: 'story', title: 'छोटी कहानी', icon: 'book',
          heading: 'एक अनजान संदेश',
          panels: [
            { icon: 'message', text: 'सीमा के फ़ोन पर एक संदेश आया — "आपने इनाम जीता है! अभी लिंक दबाओ।"' },
            { icon: 'link', text: 'सीमा ने लिंक दबाना चाहा, फिर रुक गई। उसे Ujjawal की बात याद आई।' },
            { icon: 'otp', text: 'उसी समय एक और संदेश आया — "अपना OTP बताओ।"' },
            { icon: 'adult', text: 'सीमा तुरंत अपनी दीदी के पास गई और सब बताया।' },
            { icon: 'shield', text: 'दीदी ने कहा — "इनाम का लिंक और OTP माँगना धोखा है।"' },
            { icon: 'mascot', text: 'Ujjawal बोला — "सावधान रहना ही असली ताकत है।"' }
          ]
        },
        {
          type: 'learn', title: 'चित्रों से सीखो', icon: 'bulb',
          cards: [
            { icon: 'key', label: 'पासवर्ड निजी रखो', text: 'पासवर्ड किसी को न बताएँ — दोस्त को भी नहीं।' },
            { icon: 'otp', label: 'OTP कभी न बताएँ', text: 'OTP सिर्फ़ आपके लिए होता है। यह माँगने वाला धोखेबाज़ है।' },
            { icon: 'link', label: 'संदिग्ध लिंक से बचो', text: '"इनाम मिला" या "अभी दबाओ" जैसे लिंक न खोलें।' },
            { icon: 'download', label: 'अनजान फ़ाइल न लें', text: 'अनजान फ़ाइल या ऐप डाउनलोड करना खतरनाक हो सकता है।' },
            { icon: 'photo', label: 'फ़ोटो और निजी जानकारी', text: 'फ़ोटो, पता और स्कूल की जानकारी सार्वजनिक न करें।' },
            { icon: 'stranger', label: 'अनजान लोग', text: 'ऑनलाइन मिले अनजान व्यक्ति से बात न करें।' },
            { icon: 'warning', label: 'अनुचित संदेश', text: 'जो संदेश डराए, शर्मिंदा करे या गंदी बात करे — तुरंत बताएँ।' },
            { icon: 'people', label: 'साइबर बुलिंग', text: 'बार-बार परेशान करना गलत है। इसमें आपकी गलती नहीं है।' },
            { icon: 'adult', label: 'भरोसेमंद वयस्क', text: 'कुछ भी गड़बड़ लगे तो माता-पिता, शिक्षक या बड़े भाई-बहन को बताएँ।' }
          ]
        },
        {
          type: 'activity', title: 'सुरक्षित या असुरक्षित?', icon: 'shield',
          activity: {
            id: 'safe-classify', milestone: null, title: 'सुरक्षित या असुरक्षित?', icon: 'shield',
            intro: 'हर स्थिति को देखकर सही चुनाव करो।',
            tasks: [
              {
                type: 'classify', prompt: 'कोई कहे — "मुझे अपना पासवर्ड बता दो, मैं तुम्हारा दोस्त हूँ।"',
                item: { icon: 'key', label: 'पासवर्ड माँगना' },
                options: [{ label: 'सुरक्षित' }, { label: 'असुरक्षित', correct: true }],
                hint: 'पासवर्ड किसी को भी नहीं बताते।',
                success: 'सही! पासवर्ड हमेशा निजी रखते हैं।'
              },
              {
                type: 'classify', prompt: 'मैसेज आया — "बधाई! आपने ₹5000 का इनाम जीता है, लिंक दबाओ।"',
                item: { icon: 'link', label: 'इनाम का लिंक' },
                options: [{ label: 'सुरक्षित' }, { label: 'असुरक्षित', correct: true }],
                hint: 'बिना मेहनत के इनाम — यह धोखा हो सकता है।',
                success: 'बिल्कुल सही! ऐसे लिंक नहीं दबाते।'
              },
              {
                type: 'classify', prompt: 'पढ़ाई के लिए शिक्षक ने भेजा गया ऐप, जो स्कूल ने बताया है।',
                item: { icon: 'book', label: 'शिक्षक का ऐप' },
                options: [{ label: 'सुरक्षित', correct: true }, { label: 'असुरक्षित' }],
                hint: 'जो बड़ों ने बताया हो, वह ठीक है।',
                success: 'सही! शिक्षक और माता-पिता की बताई चीज़ें सुरक्षित हैं।'
              }
            ]
          }
        },
        {
          type: 'activity', title: 'संदिग्ध संदेश पहचानो', icon: 'warning',
          activity: {
            id: 'suspicious', milestone: null, title: 'संदिग्ध संदेश पहचानो', icon: 'warning',
            intro: 'कौन-सा संदेश संदिग्ध (संदेह वाला) है? पहचानो।',
            tasks: [
              {
                type: 'pick', prompt: 'कौन-सा संदेश संदिग्ध है?',
                options: [
                  { icon: 'people', label: '"कल स्कूल में मिलते हैं"', text: 'दोस्त का संदेश' },
                  { icon: 'otp', label: '"अपना OTP 4521 बता दो"', text: 'OTP माँग रहा है', correct: true },
                  { icon: 'book', label: '"होमवर्क याद है?"', text: 'सामान्य बात' }
                ],
                hint: 'OTP या पासवर्ड माँगने वाला संदेश हमेशा संदिग्ध होता है।',
                success: 'बहुत अच्छे! OTP माँगना धोखा है।'
              },
              {
                type: 'pick', prompt: 'किस संदेश पर क्लिक नहीं करना चाहिए?',
                options: [
                  { icon: 'gift', label: '"मुफ़्त गिफ़्ट — अभी क्लिक करो!"', text: 'जल्दबाज़ी वाला लिंक', correct: true },
                  { icon: 'message', label: '"मम्मी: खाना खा लिया?"', text: 'घर का संदेश' },
                  { icon: 'people', label: '"कल की क्लास 10 बजे"', text: 'शिक्षक का संदेश' }
                ],
                hint: 'जो जल्दी करने को कहे और इनाम दिखाए, वह संदिग्ध है।',
                success: 'सही! जल्दबाज़ी वाले लिंक से हमेशा बचना चाहिए।'
              }
            ]
          }
        },
        {
          type: 'practical', title: 'अब तुम करके दिखाओ', icon: 'hand',
          activity: {
            id: 'safety-practical', milestone: null, title: 'व्यावहारिक कार्य', icon: 'hand',
            intro: 'सही कदम चुनो — यही असली ज़िंदगी में काम आएगा।',
            tasks: [
              {
                type: 'pick', prompt: 'किसी ने ऑनलाइन आपको परेशान किया। आप क्या करेंगे?',
                options: [
                  { icon: 'adult', label: 'भरोसेमंद वयस्क को बताएँ', text: 'सबसे सही कदम', correct: true },
                  { icon: 'chat', label: 'चुप रहें', text: 'मुश्किल बढ़ सकती है' },
                  { icon: 'cross', label: 'भी गाली लिखें', text: 'और झगड़ा बढ़ेगा' }
                ],
                hint: 'चुप रहना समाधान नहीं है।',
                success: 'बिल्कुल सही! बड़ों को बताना ही सबसे अच्छा कदम है।'
              },
              {
                type: 'pick', prompt: 'एक अनजान व्यक्ति बार-बार संदेश भेज रहा है। क्या करेंगे?',
                options: [
                  { icon: 'lock', label: 'जवाब न दें और ब्लॉक करें, फिर बताएँ', text: 'सुरक्षित तरीका', correct: true },
                  { icon: 'chat', label: 'बात करते रहें', text: 'खतरनाक' },
                  { icon: 'photo', label: 'अपनी फ़ोटो भेज दें', text: 'बिल्कुल नहीं' }
                ],
                hint: 'अनजान लोगों से दूरी ही सुरक्षा है।',
                success: 'शानदार! यही सबसे सुरक्षित तरीका है।'
              },
              {
                type: 'pick', prompt: 'आपको एक ऐसा संदेश मिला जिसने आपको बहुत दुखी किया। क्या करेंगे?',
                options: [
                  { icon: 'adult', label: 'माता-पिता या शिक्षक को दिखाएँ', text: 'मदद लेना ताकत है', correct: true },
                  { icon: 'warning', label: 'सब कुछ खुद संभालें', text: 'ज़रूरत नहीं' },
                  { icon: 'screen', label: 'मोबाइल फेंक दें', text: 'समाधान नहीं' }
                ],
                hint: 'आप अकेले नहीं हैं।',
                success: 'बहुत अच्छे! मदद माँगना सबसे समझदारी भरा कदम है।'
              }
            ]
          }
        },
        {
          type: 'done', title: 'बधाई हो!', icon: 'medal', milestone: 'safety',
          text: 'आपने "डिजिटल सुरक्षा की समझ" पूरी कर ली। अब आप जानते हैं कि ऑनलाइन सुरक्षित कैसे रहें और मुश्किल में किससे मदद लेनी है।'
        }
      ]
    }
  ];

  global.UjContent = {
    icons: S,
    icon: function (name) { return S[name] || S.help; },
    dreams: DREAMS,
    milestones: MILESTONES,
    modules: MODULES,
    moduleById: function (id) {
      for (var i = 0; i < MODULES.length; i++) if (MODULES[i].id === id) return MODULES[i];
      return null;
    }
  };
})(window);
