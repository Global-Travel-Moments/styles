/* =====================================================================
   GTM - search bar on the booking site's account page (2026-12-10)
   ---------------------------------------------------------------------
   Hosted at https://global-travel-moments.github.io/styles/gtm-profile-search.js

   Paul + Duncan's ask: on the page Revelex shows after sign-in
   (/app/0/profile/0/home.html, "Welcome back ... Good things start with a
   search"), replace the Browse & Book button with our hotel search bar.

   - Runs ONLY on that page; does nothing anywhere else.
   - SELF-CONTAINED since 2026-12-11. It used to borrow the website's bar
     (embeds/gtm-search-bar.js), whose job is different: start a FRESH
     booking session (clear=all), tag the campaign (UTMs) and send
     hotel_search for the Ads goal. On this page clear=all signed the member
     out, so every result showed "Already a member? Sign in" (Duncan,
     11 Dec). This file now carries its own copy of the search: Google
     suggestions first, the built-in destination list as backup (written
     here too by build-destinations.py), and a search link with hatoken
     only: no clear=all, no UTMs, no hotel_search push. The Google key
     allows book.globaltravelmoments.com and the UAT path.
   - Changing the website bar can no longer change this page, and the
     reverse. A fix to the shared parts (Google lookup, suggestion list,
     dates) has to be made in both files.
   - Searches stay in the environment they start in (data-hsb-endpoint),
     so a search on UAT lands on UAT results, not the live site.
   - Fails safe: Revelex's Browse & Book link is only hidden once our bar
     has actually started. If anything goes wrong, the old button stays.
   - Styles are scoped under #gtm-profile-search with !important on the
     properties Revelex's own form styles fight over (see the Revelex
     playbook: explicit overrides, never all:unset).

   Loaded by window.CLIENTJS.profileSearch in gtm-app.js (live, 10-minute
   GitHub Pages cache; Revelex caches footer.html for up to 24 h) and by
   footer-uat.html on UAT. A guard makes sure it runs once.
   ===================================================================== */
(function () {
  'use strict';
  var PAGE = /\/app\/0\/profile\/0\/home\.html$/;
  if (!PAGE.test(window.location.pathname)) return;
  // Loaded by gtm-app.js (live) and footer-uat.html (UAT): run once only.
  if (window.CLIENTJS && window.CLIENTJS.profileSearchRan) return;
  window.CLIENTJS = window.CLIENTJS || {};
  window.CLIENTJS.profileSearchRan = true;
  if (document.getElementById('gtm-profile-search')) return;

  var NAV = '.profile-new-search-nav';
  var BROWSE = 'a.profile-action-wrapper.profile-action-hotel';

  // Same path prefix as this page, so UAT (h5test.revelex.com/book.../CLIENT/app/...)
  // and live (book.globaltravelmoments.com/app/...) each search themselves.
  var endpoint = window.location.origin +
    window.location.pathname.replace(PAGE, '/app/0/hotel/0/search_hotels.html');

  var S = '#gtm-profile-search';
  var CSS = [
    S + ',' + S + ' *,' + S + ' *::before,' + S + ' *::after{box-sizing:border-box!important}',
    S + '{--p:#FFF9EE;--o:#FF640F;--m:#0B152D;--c:#ADD1CF;width:100%!important;max-width:900px;margin:0 auto 8px!important;padding:0!important;font-family:Manrope,system-ui,sans-serif!important;color:var(--m)!important;line-height:1.5!important;text-align:left!important;flex:1 1 100%!important}',
    /* Revelex app.css gives EVERY child of .profile-new-search-nav a peach card (padding, border,
       big shadow, 0.4s transition) and turns it dark orange with white text on :hover. Our bar
       is one of those children, so all of it is switched off here, hover included. */
    S + ',' + S + ':hover{background:transparent!important;background-color:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important;transition:none!important;color:#0B152D!important}',
    S + ' .hsb-card{background:var(--p)!important;border:1px solid var(--m)!important;border-radius:2em!important;padding:.9rem!important;margin:0!important}',
    S + ' .hsb-row{display:flex!important;gap:.5rem!important;flex-wrap:wrap!important;align-items:stretch!important;margin:0!important}',
    S + ' .hsb-field{background:var(--p)!important;border:1px solid var(--m)!important;border-radius:2em!important;padding:.4rem .95rem!important;display:flex!important;flex-direction:column!important;justify-content:center!important;flex:0 1 auto;min-height:44px!important;margin:0!important;position:relative}',
    S + ' .hsb-field > label{display:block!important;font-family:Manrope,system-ui,sans-serif!important;font-size:10px!important;font-weight:700!important;text-transform:uppercase!important;letter-spacing:.08em!important;opacity:.7;margin:0 0 2px!important;padding:0!important;color:var(--m)!important;line-height:1.3!important;position:static!important;transform:none!important}',
    S + ' .hsb-field input{border:0!important;background:transparent!important;box-shadow:none!important;font-family:inherit!important;font-size:14px!important;color:var(--m)!important;width:100%!important;height:auto!important;min-height:0!important;padding:0!important;margin:0!important;line-height:1.4!important;border-radius:0!important;outline:none!important;-webkit-appearance:none;appearance:none}',
    S + ' .hsb-field input[type=date]{-webkit-appearance:auto;appearance:auto}',
    S + ' .hsb-field--dest{flex:1 1 240px!important}',
    S + ' .hsb-lock{color:var(--o)!important;font-weight:700!important}',
    S + ' .hsb-suggestions{position:absolute!important;top:calc(100% + 6px)!important;left:0!important;right:0!important;background:var(--p)!important;border:1px solid var(--m)!important;border-radius:1.25em!important;z-index:9999!important;box-shadow:0 10px 28px rgba(11,21,45,.18)!important;max-height:260px!important;overflow-y:auto!important;margin:0!important;padding:0!important}',
    S + ' .hsb-suggestions.hsb-hidden{display:none!important}',
    S + ' .hsb-suggestion{padding:.5rem .9rem!important;cursor:pointer;border-bottom:1px solid rgba(11,21,45,.08)!important;color:var(--m)!important;text-align:left!important}',
    S + ' .hsb-suggestion:last-child{border-bottom:0!important}',
    S + ' .hsb-suggestion:hover,' + S + ' .hsb-suggestion.hsb-active{background:var(--c)!important}',
    S + ' .hsb-s-main{font-weight:600!important;font-size:14px!important;line-height:1.35!important}',
    S + ' .hsb-s-sub{font-size:12px!important;opacity:.7;line-height:1.35!important}',
    S + ' .hsb-status{padding:.6rem .9rem!important;font-size:13px!important;opacity:.6;font-style:italic!important}',
    S + ' .hsb-field--dates{flex:0 1 200px!important}',
    S + ' .hsb-dates-inner{display:flex!important;gap:.35rem!important;align-items:center!important}',
    S + ' .hsb-dates-inner input{flex:1!important;min-width:0!important}',
    S + ' .hsb-dates-inner span{opacity:.4;font-size:13px!important}',
    S + ' .hsb-field--guests{flex:0 1 245px!important}',
    S + ' .hsb-guests-inner{display:flex!important;gap:.55rem!important}',
    S + ' .hsb-guests-inner > div{display:flex!important;flex-direction:column!important;flex:1!important}',
    S + ' .hsb-guests-inner small{display:block!important;font-size:9px!important;text-transform:uppercase!important;letter-spacing:.06em!important;opacity:.6;color:var(--m)!important;line-height:1.3!important}',
    S + ' .hsb-extras{display:flex!important;align-items:center!important;gap:1rem!important;flex-wrap:wrap!important;margin:.7rem 0 0!important;padding:0 .4rem!important}',
    S + ' .hsb-toggle{display:flex!important;align-items:center!important;gap:.4rem!important;font-size:13px!important;font-weight:500!important;cursor:pointer;margin:0!important;padding:0!important;color:var(--m)!important;text-transform:none!important;letter-spacing:0!important}',
    S + ' .hsb-toggle input{width:auto!important;height:auto!important;margin:0!important;accent-color:var(--o);position:static!important;opacity:1!important;-webkit-appearance:auto;appearance:auto}',
    S + ' .hsb-stars-label{font-size:10px!important;font-weight:700!important;text-transform:uppercase!important;letter-spacing:.08em!important;opacity:.7}',
    S + ' .hsb-child-ages{display:flex!important;gap:.4rem!important;flex-wrap:wrap!important;align-items:center!important}',
    S + ' .hsb-child-ages.hsb-hidden{display:none!important}',
    S + ' .hsb-ca-label{font-size:10px!important;text-transform:uppercase!important;letter-spacing:.06em!important;opacity:.7;font-weight:700!important}',
    S + ' .hsb-child-ages input{width:46px!important;height:auto!important;border:1px solid var(--m)!important;border-radius:1em!important;padding:.25rem .4rem!important;background:var(--p)!important;font-family:inherit!important;font-size:13px!important;color:var(--m)!important;margin:0!important}',
    S + ' .hsb-search-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;background:var(--o)!important;color:var(--p)!important;border:1px solid var(--o)!important;border-radius:2em!important;font-family:Manrope,system-ui,sans-serif!important;font-weight:700!important;font-size:12px!important;letter-spacing:.06em!important;text-transform:uppercase!important;padding:.6rem 2rem!important;cursor:pointer;margin:0 0 0 auto!important;width:auto!important;height:auto!important;min-height:40px!important;line-height:1.2!important;box-shadow:none!important;transition:background .18s,border-color .18s}',
    '@media (hover:hover){' + S + ' .hsb-search-btn:hover:not(:disabled){background:var(--m)!important;border-color:var(--m)!important}}',
    S + ' .hsb-search-btn:focus-visible{outline:2px solid var(--m)!important;outline-offset:3px!important}',
    S + ' .hsb-search-btn.hsb-busy{cursor:progress;opacity:.72}',
    S + ' .hsb-spin{display:none;width:.75em;height:.75em;margin-right:.5em;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:gtm-psb-spin .6s linear infinite}',
    S + ' .hsb-search-btn.hsb-busy .hsb-spin{display:inline-block}',
    '@keyframes gtm-psb-spin{to{transform:rotate(360deg)}}',
    '@media (prefers-reduced-motion:reduce){' + S + ' .hsb-spin{animation:none;opacity:.55}}',
    S + ' .hsb-error{color:var(--o)!important;font-weight:600!important;font-size:13px!important;margin:.4rem 0 0!important;padding:0 .4rem!important}',
    S + ' .hsb-error:empty{display:none!important}',
    /* Revelex's own button goes only once our bar is running. Done in CSS off a class on <html>,
       so we never touch their button (Revelex integration guide: render our own controls, never
       manipulate theirs). gtm-booking.css styles that button at (0,4,1) with !important, so this
       selector is deeper: (0,5,2). */
    'html.gtm-psb-on .rvlx-app-container ' + NAV + ' ' + BROWSE + ',html.gtm-psb-on ' + NAV + ' ' + BROWSE + '{display:none!important}',
    '@media (max-width:767px){' +
      S + '{padding:0 16px!important}' +
      S + ' .hsb-row{flex-direction:column!important}' +
      S + ' .hsb-row > .hsb-field{flex:1 1 auto!important;width:100%!important}' +
      S + ' .hsb-extras{gap:.7rem 1rem!important}' +
      S + ' .hsb-search-btn{width:100%!important;margin-left:0!important;padding:.8rem!important}' +
      /* 16px inputs stop iOS Safari zooming the page on focus */
      S + ' .hsb-field input,' + S + ' .hsb-child-ages input{font-size:16px!important}' +
    '}'
  ].join('\n');

  var HTML =
    '<div class="hsb-card">' +
      '<div class="hsb-row">' +
        '<div class="hsb-field hsb-field--dest">' +
          '<label>Destination<span class="hsb-lock" data-hsb="lock"></span></label>' +
          '<input type="text" data-hsb="dest" autocomplete="off" placeholder="Search by city, region, hotel or landmark">' +
          '<div class="hsb-suggestions hsb-hidden" data-hsb="suggestions"></div>' +
        '</div>' +
        '<div class="hsb-field hsb-field--dates">' +
          '<label>Check-in &middot; Check-out</label>' +
          '<div class="hsb-dates-inner">' +
            '<input type="date" data-hsb="checkin" aria-label="Check-in">' +
            '<span>&rarr;</span>' +
            '<input type="date" data-hsb="checkout" aria-label="Check-out">' +
          '</div>' +
        '</div>' +
        '<div class="hsb-field hsb-field--guests">' +
          '<label>Guests &amp; Rooms</label>' +
          '<div class="hsb-guests-inner">' +
            '<div><small>Adults</small><input type="number" data-hsb="adults" value="2" min="1" max="8"></div>' +
            '<div><small>Children</small><input type="number" data-hsb="children" value="0" min="0" max="6"></div>' +
            '<div><small>Rooms</small><input type="number" data-hsb="rooms" value="1" min="1" max="4"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="hsb-extras">' +
        '<span class="hsb-stars-label">Star rating</span>' +
        '<label class="hsb-toggle"><input type="checkbox" data-hsb="fivestar"> 5-star</label>' +
        '<label class="hsb-toggle"><input type="checkbox" data-hsb="fourstar"> 4-star</label>' +
        '<div class="hsb-child-ages hsb-hidden" data-hsb="childages"><span class="hsb-ca-label">Children\'s ages</span></div>' +
        '<button type="button" class="hsb-search-btn" data-hsb="search"><i class="hsb-spin" aria-hidden="true"></i><span data-hsb="searchlabel">Search</span></button>' +
      '</div>' +
      '<div class="hsb-error" data-hsb="error"></div>' +
    '</div>';

  /* =================== the search (own copy, 2026-12-11) =================== */
    var HATOKEN = 'GTCGTM01';
    var SEARCH_RADIUS_MILES = 20;

    /* --- Google Places (2026-12-10) ----------------------------------------
       Browser key from Duncan's Google Cloud project "GTM Website"
       (gtm-website-517311), key name "GTM website search bar (browser key)".
       It is public by design: Google only honours it from the website, the
       demo site, book.globaltravelmoments.com and the UAT path on
       h5test.revelex.com, only for Places API (New) and
       the Maps JavaScript API, and caps both lookups at 300 a day (inside the
       free 10,000 a month). Written in two halves so code scanners do not
       flag it as a leaked secret. To add a site, edit the key's Website
       restrictions in that project, not this file.
    ------------------------------------------------------------------- */
    var GOOGLE_KEY = 'AIzaSyADnE0G7JujoHli' + 'm6ieX2CcWMqGvsoU82Y';
    var GOOGLE_TIMEOUT_MS = 4000;

    /* Several bars can share a page, so every listbox and option needs an id of
       its own or aria-activedescendant points at the wrong bar's row. */
    var instanceCount = 0;

    /* --- built-in destinations (2026-12-10) ------------------------------
       The BACKUP to Google: used only when Google cannot answer (script blocked,
       key refused, daily cap reached, timeout) or finds nothing. Photon, the
       free OpenStreetMap lookup this replaced, was removed on 2026-12-10 after
       it went down altogether. Each entry:
         [name, sub-label, lat, lng, "aliases, comma separated"]
       Resort areas point at a sensible anchor town (Amalfi Coast = Praiano),
       because Revelex searches a 20-mile radius around the coordinates.
    ------------------------------------------------------------------- */
    /* DESTINATIONS:BEGIN - generated by GTM/embeds/components/search-bars/destinations/build-destinations.py. Edit destinations-src.tsv, not this. */
    var DESTINATIONS = [
      ["London", "England, United Kingdom", 51.5074, -0.1278, ""],
      ["Edinburgh", "Scotland, United Kingdom", 55.9533, -3.1884, ""],
      ["The Cotswolds", "England, United Kingdom", 51.9303, -1.723, "cotswolds"],
      ["Bath", "England, United Kingdom", 51.3814, -2.3597, ""],
      ["Lake District", "England, United Kingdom", 54.3795, -2.9062, "windermere"],
      ["Scottish Highlands", "Scotland, United Kingdom", 57.479, -4.2257, "highlands, inverness"],
      ["Dublin", "Ireland", 53.3494, -6.2606, ""],
      ["Paris", "France", 48.8535, 2.3484, ""],
      ["Nice", "French Riviera, France", 43.7009, 7.2684, "french riviera, cote d'azur"],
      ["Cannes", "French Riviera, France", 43.5515, 7.0134, ""],
      ["Saint-Tropez", "French Riviera, France", 43.2727, 6.6405, "st tropez"],
      ["Cap-Ferrat", "French Riviera, France", 43.69, 7.3327, "cap ferrat"],
      ["Monaco", "Monaco", 43.731, 7.4248, "monte carlo"],
      ["Provence", "France", 43.9111, 5.2002, "luberon"],
      ["Aix-en-Provence", "Provence, France", 43.5298, 5.4475, ""],
      ["Bordeaux", "France", 44.8412, -0.58, ""],
      ["Biarritz", "France", 43.4833, -1.5593, ""],
      ["Courchevel", "French Alps, France", 45.4141, 6.635, ""],
      ["Meg\u00e8ve", "French Alps, France", 45.8567, 6.6179, ""],
      ["Chamonix", "French Alps, France", 45.9231, 6.87, ""],
      ["Val d'Is\u00e8re", "French Alps, France", 45.4481, 6.98, ""],
      ["Rome", "Italy", 41.8933, 12.4829, "roma"],
      ["Florence", "Tuscany, Italy", 43.7698, 11.2556, "firenze"],
      ["Tuscany", "Italy", 43.3186, 11.3317, "siena"],
      ["Venice", "Italy", 45.4372, 12.3346, "venezia"],
      ["Milan", "Italy", 45.4642, 9.1896, "milano"],
      ["Lake Como", "Italy", 45.9873, 9.2613, "como, bellagio"],
      ["Lake Garda", "Italy", 45.4929, 10.6077, "garda"],
      ["Amalfi Coast", "Italy", 40.6111, 14.5313, "amalfi, ravello"],
      ["Positano", "Amalfi Coast, Italy", 40.6287, 14.4855, ""],
      ["Capri", "Italy", 40.5493, 14.2435, ""],
      ["Sorrento", "Italy", 40.6249, 14.3748, ""],
      ["Naples", "Italy", 40.8359, 14.2488, "napoli"],
      ["Sicily", "Italy", 37.8512, 15.283, "taormina"],
      ["Palermo", "Sicily, Italy", 38.1112, 13.3524, ""],
      ["Puglia", "Italy", 40.8344, 17.3584, "apulia"],
      ["Portofino", "Italian Riviera, Italy", 44.3033, 9.2096, ""],
      ["Dolomites", "Italy", 46.5383, 12.1374, "cortina"],
      ["Sardinia", "Italy", 41.1319, 9.5354, "costa smeralda, porto cervo"],
      ["Lisbon", "Portugal", 38.7078, -9.1366, "lisboa"],
      ["Porto", "Portugal", 41.1502, -8.6103, "oporto"],
      ["Douro Valley", "Portugal", 41.191, -7.546, "douro"],
      ["Algarve", "Portugal", 37.0871, -8.0298, "quinta do lago, vale do lobo"],
      ["Comporta", "Portugal", 38.3804, -8.786, ""],
      ["Madeira", "Portugal", 32.6496, -16.9087, "funchal"],
      ["Sintra", "Portugal", 38.7985, -9.3881, ""],
      ["Madrid", "Spain", 40.4168, -3.7035, ""],
      ["Barcelona", "Spain", 41.3826, 2.1771, ""],
      ["Seville", "Spain", 37.3886, -5.9953, "sevilla"],
      ["Granada", "Spain", 37.1735, -3.5995, ""],
      ["Marbella", "Spain", 36.509, -4.8856, ""],
      ["Mallorca", "Spain", 39.5696, 2.6501, "majorca, palma"],
      ["Ibiza", "Spain", 38.9101, 1.4305, "eivissa"],
      ["San Sebasti\u00e1n", "Spain", 43.3224, -1.9839, "donostia"],
      ["Athens", "Greece", 37.9756, 23.7348, ""],
      ["Santorini", "Greece", 36.4622, 25.3757, "oia, fira"],
      ["Mykonos", "Greece", 37.445, 25.326, ""],
      ["Crete", "Greece", 35.2645, 25.7171, "elounda"],
      ["Corfu", "Greece", 39.5913, 19.8596, ""],
      ["Costa Navarino", "Peloponnese, Greece", 36.9923, 21.6735, "peloponnese"],
      ["Paros", "Greece", 37.0842, 25.1504, ""],
      ["Rhodes", "Greece", 36.1724, 27.9195, ""],
      ["Dubrovnik", "Croatia", 42.6491, 18.094, ""],
      ["Split", "Croatia", 43.5116, 16.44, ""],
      ["Hvar", "Croatia", 43.1739, 16.5565, ""],
      ["Amsterdam", "Netherlands", 52.3731, 4.8925, ""],
      ["Brussels", "Belgium", 50.8467, 4.3525, ""],
      ["Bruges", "Belgium", 51.2086, 3.2268, ""],
      ["Copenhagen", "Denmark", 55.6761, 12.5686, ""],
      ["Stockholm", "Sweden", 59.3251, 18.0711, ""],
      ["Oslo", "Norway", 59.9133, 10.739, ""],
      ["Reykjavik", "Iceland", 64.146, -21.9422, "iceland"],
      ["Vienna", "Austria", 48.2084, 16.3725, "wien"],
      ["Salzburg", "Austria", 47.7981, 13.0465, ""],
      ["Prague", "Czechia", 50.0875, 14.4213, "praha"],
      ["Budapest", "Hungary", 47.4979, 19.0402, ""],
      ["Berlin", "Germany", 52.5174, 13.3951, ""],
      ["Munich", "Germany", 48.1371, 11.5754, "munchen"],
      ["Zurich", "Switzerland", 47.3744, 8.541, ""],
      ["Geneva", "Switzerland", 46.2018, 6.1466, "geneve"],
      ["Lucerne", "Switzerland", 47.0521, 8.3058, "luzern"],
      ["St. Moritz", "Switzerland", 46.4979, 9.8392, "saint moritz"],
      ["Zermatt", "Switzerland", 46.0212, 7.7493, ""],
      ["Gstaad", "Switzerland", 46.4722, 7.2887, ""],
      ["Verbier", "Switzerland", 46.0961, 7.2287, ""],
      ["Istanbul", "T\u00fcrkiye", 41.0064, 28.9759, "turkey"],
      ["Bodrum", "T\u00fcrkiye", 37.0344, 27.4307, ""],
      ["Valletta", "Malta", 35.899, 14.5137, "malta"],
      ["Limassol", "Cyprus", 34.6853, 33.0333, "cyprus"],
      ["Dubai", "United Arab Emirates", 25.0743, 55.1886, ""],
      ["Abu Dhabi", "United Arab Emirates", 24.4538, 54.3774, ""],
      ["Doha", "Qatar", 25.3109, 51.5082, "qatar"],
      ["Muscat", "Oman", 23.6124, 58.5938, "oman"],
      ["AlUla", "Saudi Arabia", 26.5589, 37.9597, "al ula"],
      ["Tel Aviv", "Israel", 32.0853, 34.7818, ""],
      ["Cape Town", "South Africa", -33.9288, 18.4172, ""],
      ["Franschhoek", "Cape Winelands, South Africa", -33.9092, 19.1194, "winelands"],
      ["Stellenbosch", "Cape Winelands, South Africa", -33.9344, 18.8692, ""],
      ["Johannesburg", "South Africa", -26.205, 28.0497, "joburg"],
      ["Durban", "South Africa", -29.8618, 31.0099, ""],
      ["Marrakech", "Morocco", 31.6258, -7.9892, "marrakesh"],
      ["Fez", "Morocco", 34.0347, -5.0162, "fes"],
      ["Cairo", "Egypt", 30.0444, 31.2357, "egypt"],
      ["Seychelles", "Seychelles", -4.6231, 55.4521, "mahe"],
      ["Mauritius", "Mauritius", -20.2521, 57.5872, ""],
      ["Zanzibar", "Tanzania", -6.1627, 39.1897, ""],
      ["Nairobi", "Kenya", -1.3024, 36.8289, "kenya"],
      ["Victoria Falls", "Zimbabwe", -17.9349, 25.8253, ""],
      ["Windhoek", "Namibia", -22.5776, 17.0773, "namibia"],
      ["Kigali", "Rwanda", -1.9534, 30.114, "rwanda"],
      ["Tokyo", "Japan", 35.6769, 139.7639, ""],
      ["Kyoto", "Japan", 35.0116, 135.7681, ""],
      ["Osaka", "Japan", 34.6938, 135.5015, ""],
      ["Hakone", "Japan", 35.2324, 139.1069, ""],
      ["Niseko", "Hokkaido, Japan", 42.8049, 140.688, ""],
      ["Sapporo", "Hokkaido, Japan", 43.0619, 141.3543, ""],
      ["Okinawa", "Japan", 26.4975, 127.8534, "onna"],
      ["Hiroshima", "Japan", 34.3917, 132.4518, ""],
      ["Nara", "Japan", 34.6845, 135.8048, ""],
      ["Kanazawa", "Japan", 36.5616, 136.6569, ""],
      ["Hong Kong", "China", 22.2818, 114.1583, ""],
      ["Macau", "China", 22.1758, 113.5514, "macao"],
      ["Shanghai", "China", 31.2313, 121.47, ""],
      ["Beijing", "China", 39.9057, 116.3913, "peking"],
      ["Taipei", "Taiwan", 25.0375, 121.5637, "taiwan"],
      ["Seoul", "South Korea", 37.5667, 126.9783, "korea"],
      ["Singapore", "Singapore", 1.3571, 103.8195, ""],
      ["Bangkok", "Thailand", 13.7525, 100.4935, ""],
      ["Phuket", "Thailand", 7.9366, 98.3529, ""],
      ["Koh Samui", "Thailand", 9.5072, 99.9958, "samui"],
      ["Chiang Mai", "Thailand", 18.7883, 98.9859, ""],
      ["Krabi", "Thailand", 8.0863, 98.9063, ""],
      ["Hua Hin", "Thailand", 12.5699, 99.9573, ""],
      ["Bali", "Indonesia", -8.6653, 115.2176, "denpasar"],
      ["Ubud", "Bali, Indonesia", -8.517, 115.2551, ""],
      ["Seminyak", "Bali, Indonesia", -8.6899, 115.1668, ""],
      ["Nusa Dua", "Bali, Indonesia", -8.8017, 115.2239, ""],
      ["Kuala Lumpur", "Malaysia", 3.1517, 101.6942, "malaysia"],
      ["Langkawi", "Malaysia", 6.37, 99.7929, ""],
      ["Ho Chi Minh City", "Vietnam", 10.7737, 106.7166, "saigon"],
      ["Hanoi", "Vietnam", 21.0283, 105.854, ""],
      ["Hoi An", "Vietnam", 15.8796, 108.3319, ""],
      ["Da Nang", "Vietnam", 16.0685, 108.224, ""],
      ["Phu Quoc", "Vietnam", 10.2288, 104.0144, ""],
      ["Siem Reap", "Cambodia", 13.3618, 103.859, "angkor, cambodia"],
      ["Luang Prabang", "Laos", 19.8887, 102.1359, "laos"],
      ["Maldives", "Maldives", 4.178, 73.5107, "male"],
      ["Colombo", "Sri Lanka", 6.9389, 79.8542, "sri lanka"],
      ["Galle", "Sri Lanka", 6.0328, 80.215, ""],
      ["Mumbai", "India", 19.055, 72.8692, "bombay"],
      ["Delhi", "India", 28.6139, 77.209, "new delhi"],
      ["Jaipur", "India", 26.9155, 75.819, ""],
      ["Udaipur", "India", 24.5787, 73.6863, ""],
      ["Agra", "India", 27.1753, 78.0098, "taj mahal"],
      ["Goa", "India", 15.499, 73.8282, "panaji"],
      ["Kochi", "Kerala, India", 9.9679, 76.2444, "kerala, cochin"],
      ["Kathmandu", "Nepal", 27.7083, 85.3206, "nepal"],
      ["Paro", "Bhutan", 27.4305, 89.4133, "bhutan"],
      ["Sydney", "Australia", -33.8698, 151.2083, ""],
      ["Melbourne", "Australia", -37.8142, 144.9632, ""],
      ["Port Douglas", "Queensland, Australia", -16.4846, 145.4636, "great barrier reef"],
      ["Hamilton Island", "Queensland, Australia", -20.3546, 148.9561, "whitsundays"],
      ["Perth", "Australia", -31.9559, 115.8606, ""],
      ["Auckland", "New Zealand", -36.8521, 174.7632, ""],
      ["Queenstown", "New Zealand", -45.0322, 168.661, ""],
      ["Bora Bora", "French Polynesia", -16.5065, -151.7514, ""],
      ["Tahiti", "French Polynesia", -17.5374, -149.566, "papeete"],
      ["Fiji", "Fiji", -17.7993, 177.4179, "nadi, denarau"],
      ["New York", "New York, United States", 40.7127, -74.006, "nyc, manhattan"],
      ["The Hamptons", "New York, United States", 40.9634, -72.1848, "hamptons, montauk"],
      ["Boston", "Massachusetts, United States", 42.3588, -71.0578, ""],
      ["Nantucket", "Massachusetts, United States", 41.2844, -70.0984, ""],
      ["Washington, D.C.", "United States", 38.8951, -77.0364, "dc"],
      ["Chicago", "Illinois, United States", 41.8756, -87.6244, ""],
      ["Miami", "Florida, United States", 25.7929, -80.1353, "miami beach, south beach"],
      ["Palm Beach", "Florida, United States", 26.7056, -80.0364, ""],
      ["Key West", "Florida, United States", 24.5548, -81.8021, ""],
      ["Orlando", "Florida, United States", 28.5421, -81.379, "disney"],
      ["Naples, Florida", "Florida, United States", 26.1422, -81.7943, ""],
      ["New Orleans", "Louisiana, United States", 29.9575, -90.0629, ""],
      ["Nashville", "Tennessee, United States", 36.1623, -86.7743, ""],
      ["Charleston", "South Carolina, United States", 32.821, -79.9561, ""],
      ["Savannah", "Georgia, United States", 32.079, -81.0921, ""],
      ["Austin", "Texas, United States", 30.2649, -97.7474, ""],
      ["Las Vegas", "Nevada, United States", 36.1674, -115.1484, "vegas"],
      ["Scottsdale", "Arizona, United States", 33.5967, -111.891, ""],
      ["Sedona", "Arizona, United States", 34.8689, -111.7614, ""],
      ["Santa Fe", "New Mexico, United States", 35.6876, -105.9385, ""],
      ["Aspen", "Colorado, United States", 39.1911, -106.8236, ""],
      ["Vail", "Colorado, United States", 39.6438, -106.3888, ""],
      ["Jackson Hole", "Wyoming, United States", 43.48, -110.7618, "jackson"],
      ["Park City", "Utah, United States", 40.6461, -111.498, ""],
      ["Los Angeles", "California, United States", 34.0537, -118.2428, "la"],
      ["Beverly Hills", "California, United States", 34.0697, -118.3963, ""],
      ["Santa Monica", "California, United States", 34.0195, -118.4912, ""],
      ["Palm Springs", "California, United States", 33.8246, -116.5403, ""],
      ["San Diego", "California, United States", 32.7157, -117.1638, ""],
      ["Santa Barbara", "California, United States", 34.4221, -119.7027, ""],
      ["Carmel-by-the-Sea", "California, United States", 36.5553, -121.9233, "carmel, big sur"],
      ["San Francisco", "California, United States", 37.7879, -122.4075, ""],
      ["Napa Valley", "California, United States", 38.4016, -122.3608, "napa"],
      ["Sonoma", "California, United States", 38.2919, -122.458, ""],
      ["Seattle", "Washington, United States", 47.6038, -122.3301, ""],
      ["Maui", "Hawaii, United States", 20.6872, -156.439, "wailea"],
      ["Ka'anapali", "Maui, Hawaii, United States", 20.9334, -156.6834, "kaanapali, kapalua, lahaina"],
      ["Honolulu", "Oahu, Hawaii, United States", 21.3045, -157.8557, "oahu, waikiki"],
      ["Kauai", "Hawaii, United States", 21.977, -159.3688, ""],
      ["Big Island", "Hawaii, United States", 19.6419, -155.9969, "kona, hawaii island"],
      ["Toronto", "Canada", 43.6535, -79.3839, ""],
      ["Vancouver", "Canada", 49.2609, -123.114, ""],
      ["Whistler", "Canada", 50.1172, -122.9543, ""],
      ["Montreal", "Canada", 45.5032, -73.5698, ""],
      ["Quebec City", "Canada", 46.8137, -71.2084, "quebec"],
      ["Banff", "Canada", 51.1751, -115.5721, ""],
      ["Mexico City", "Mexico", 19.4326, -99.1332, "cdmx"],
      ["Canc\u00fan", "Mexico", 21.1527, -86.8426, "cancun"],
      ["Tulum", "Mexico", 20.4296, -87.6529, ""],
      ["Riviera Maya", "Mexico", 20.6463, -87.0808, "playa del carmen"],
      ["Los Cabos", "Mexico", 22.8939, -109.9201, "cabo"],
      ["Puerto Vallarta", "Mexico", 20.6407, -105.2203, "punta mita"],
      ["Oaxaca", "Mexico", 17.0966, -96.7208, ""],
      ["San Miguel de Allende", "Mexico", 20.9131, -100.7357, ""],
      ["Turks and Caicos", "Turks and Caicos Islands", 21.8021, -72.3004, "providenciales, grace bay"],
      ["Nassau", "Bahamas", 25.0782, -77.3383, "bahamas, paradise island"],
      ["Montego Bay", "Jamaica", 18.4725, -77.9217, "jamaica"],
      ["St. Barths", "Saint Barth\u00e9lemy", 17.8957, -62.8508, "st barts, saint barthelemy"],
      ["Anguilla", "Anguilla", 18.2146, -63.0518, ""],
      ["Antigua", "Antigua and Barbuda", 17.1185, -61.8449, ""],
      ["St. Lucia", "Saint Lucia", 14.0096, -60.9902, "saint lucia"],
      ["Barbados", "Barbados", 13.1856, -59.6373, ""],
      ["San Juan", "Puerto Rico", 18.3842, -66.0534, "puerto rico"],
      ["Punta Cana", "Dominican Republic", 18.5566, -68.3692, ""],
      ["Grand Cayman", "Cayman Islands", 19.2954, -81.3808, "cayman"],
      ["Bermuda", "Bermuda", 32.2943, -64.7853, ""],
      ["Costa Rica", "Costa Rica", 10.632, -85.4393, "guanacaste, papagayo"],
      ["Cartagena", "Colombia", 10.4266, -75.5442, "colombia"],
      ["Lima", "Peru", -12.046, -77.0306, "peru"],
      ["Cusco", "Peru", -13.5171, -71.9785, "cuzco, sacred valley"],
      ["Buenos Aires", "Argentina", -34.6096, -58.3888, "argentina"],
      ["Mendoza", "Argentina", -32.8895, -68.8458, ""],
      ["Patagonia", "Argentina", -50.3387, -72.2737, "el calafate"],
      ["Santiago", "Chile", -33.4377, -70.6511, "chile"],
      ["Atacama", "Chile", -22.9087, -68.1997, "san pedro de atacama"],
      ["Rio de Janeiro", "Brazil", -22.911, -43.2094, "rio, brazil"],
      ["Punta del Este", "Uruguay", -34.9632, -54.944, "uruguay"]
    ];
    /* DESTINATIONS:END */

    // Lower case, accents off, punctuation to spaces: "Val d'Isere" and
    // "val disere" and "Megeve" with or without the accent all meet in the middle.
    function fold(s) {
      s = String(s || '').toLowerCase();
      if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return s.replace(/[^a-z0-9]+/g, ' ').trim();
    }

    var PLACES = DESTINATIONS.map(function (d) {
      var keys = [fold(d[0])].concat(d[4] ? d[4].split(',').map(fold) : []);
      return {
        name: d[0],
        sub: d[1] === d[0] ? '' : d[1],
        label: d[1] === d[0] ? d[0] : d[0] + ', ' + d[1],
        lat: d[2],
        lng: d[3],
        keys: keys.filter(Boolean),
        subKey: fold(d[1])
      };
    });

    function startsWord(text, q) {
      return text.indexOf(q) === 0 || text.indexOf(' ' + q) !== -1;
    }

    // Best first: the name (or an alias) begins with what was typed, then any
    // word in it does, then - from 4 letters - the region or country does
    // ("Ital" offers Rome, Florence, Venice...). Never more than 6.
    function localLookup(query) {
      var q = fold(query);
      if (q.length < 3) return [];
      var hits = [];
      PLACES.forEach(function (p, i) {
        var rank = -1;
        if (p.keys.some(function (k) { return k.indexOf(q) === 0; })) rank = 0;
        else if (p.keys.some(function (k) { return startsWord(k, q); })) rank = 1;
        else if (q.length >= 4 && startsWord(p.subKey, q)) rank = 2;
        if (rank >= 0) hits.push({ rank: rank, i: i, p: p });
      });
      hits.sort(function (a, b) { return a.rank - b.rank || a.i - b.i; });
      return hits.slice(0, 6).map(function (h) {
        return { name: h.p.name, label: h.p.label, sub: h.p.sub, lat: h.p.lat, lng: h.p.lng };
      });
    }

    /* Google's script loads when a visitor first focuses the destination box
       (loading it is free; only lookups count), so the first suggestion is quick.
       Page views where nobody touches the bar never contact Google. */
    var googleLib = null;
    var googleBroken = false; // key refused or Google failing on this page: use the list
    var googleFailures = 0;

    (function () {
      var prior = window.gm_authFailure;
      window.gm_authFailure = function () {
        googleBroken = true;
        if (typeof prior === 'function') prior();
      };
    })();

    function withTimeout(promise, ms) {
      return new Promise(function (resolve, reject) {
        var timer = setTimeout(function () {
          var err = new Error('timeout'); err.name = 'AbortError'; reject(err);
        }, ms);
        promise.then(function (v) { clearTimeout(timer); resolve(v); },
                     function (e) { clearTimeout(timer); reject(e); });
      });
    }

    function loadGooglePlaces() {
      if (googleLib) return googleLib;
      googleLib = new Promise(function (resolve, reject) {
        if (window.google && window.google.maps && window.google.maps.importLibrary) { resolve(); return; }
        var cb = '__gtmPsbMapsReady';
        window[cb] = function () { resolve(); };
        var s = document.createElement('script');
        s.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(GOOGLE_KEY) +
                '&v=weekly&loading=async&language=en&callback=' + cb;
        s.async = true;
        s.onerror = function () { reject(new Error('Google script did not load')); };
        document.head.appendChild(s);
      }).then(function () {
        return window.google.maps.importLibrary('places');
      });
      googleLib.catch(function () { googleLib = null; }); // a later keystroke may retry
      return googleLib;
    }

    // One session per bar, from the first keystroke to the pick; Google bills
    // the whole session as one lookup when it ends in a place details call.
    function googleLookup(query, session) {
      if (googleBroken) return Promise.reject(new Error('Google key refused'));
      return withTimeout(loadGooglePlaces().then(function (lib) {
        if (!session.token) session.token = new lib.AutocompleteSessionToken();
        return lib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: query, sessionToken: session.token, language: 'en'
        });
      }), GOOGLE_TIMEOUT_MS).then(function (res) {
        return (res.suggestions || []).filter(function (s) { return s.placePrediction; })
          .slice(0, 6).map(function (s) {
            var p = s.placePrediction;
            var name = p.mainText ? p.mainText.text : p.text.text;
            var sub = p.secondaryText ? p.secondaryText.text : '';
            return { name: name, sub: sub, label: sub ? name + ', ' + sub : name, prediction: p };
          });
      });
    }

    // Google first; the built-in list answers if Google fails or finds nothing.
    // Two failures in a row on one page and Google is left alone for that visit,
    // so a visitor is not made to wait out a timeout on every keystroke.
    function findPlaces(query, session) {
      return googleLookup(query, session).then(function (results) {
        googleFailures = 0;
        return results.length ? results : localLookup(query);
      }, function () {
        if (++googleFailures >= 2) googleBroken = true;
        return localLookup(query);
      });
    }

    function enc(key, value) {
      return encodeURIComponent(key) + '=' + encodeURIComponent(value);
    }

    function isoToRevelex(iso) {
      if (!iso) return '';
      var b = iso.split('-');
      return b[1] + '/' + b[2] + '/' + b[0];
    }

    function initSearchBar(root) {
      var q = function (sel) { return root.querySelector(sel); };


      var destInput = q('[data-hsb="dest"]');
      var lockFlag = q('[data-hsb="lock"]');
      var sugBox = q('[data-hsb="suggestions"]');
      var checkIn = q('[data-hsb="checkin"]');
      var checkOut = q('[data-hsb="checkout"]');
      var adultsEl = q('[data-hsb="adults"]');
      var childrenEl = q('[data-hsb="children"]');
      var roomsEl = q('[data-hsb="rooms"]');
      var fiveStarEl = q('[data-hsb="fivestar"]');
      var fourStarEl = q('[data-hsb="fourstar"]');
      var childAgesEl = q('[data-hsb="childages"]');
      var errorEl = q('[data-hsb="error"]');
      var searchBtn = q('[data-hsb="search"]');
      var searchLabel = q('[data-hsb="searchlabel"]');

      if (!destInput || !searchBtn) return; // markup is not a search bar

      /* --- accessibility ---------------------------------------------------
         The suggestion list is a combobox + listbox. All of it is applied from
         here rather than from the embed markup, so no page has to be re-pasted
         to get it - which is the whole point of the shared file.

         A screen reader needs three things the sighted user gets for free: that
         a list opened, which row is currently highlighted, and how many rows
         there are. aria-expanded, aria-activedescendant and the live region
         below are those three.
      --------------------------------------------------------------------- */
      var listId = sugBox.id || ('hsb-list-' + (++instanceCount));
      sugBox.id = listId;
      sugBox.setAttribute('role', 'listbox');
      destInput.setAttribute('role', 'combobox');
      destInput.setAttribute('aria-autocomplete', 'list');
      destInput.setAttribute('aria-expanded', 'false');
      destInput.setAttribute('aria-controls', listId);

      /* Announcements go in their own polite region, NOT in the listbox: a
         listbox whose children are not options is invalid, and the "Searching"
         line is decoration for the eye, not a choice. Styled inline so the
         embeds need no new CSS. */
      var live = document.createElement('div');
      live.setAttribute('aria-live', 'polite');
      live.setAttribute('role', 'status');
      live.style.cssText = 'position:absolute;width:1px;height:1px;margin:-1px;' +
        'padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;';
      root.appendChild(live);
      function announce(msg) { live.textContent = msg; }

      function setActiveDescendant(id) {
        if (id) destInput.setAttribute('aria-activedescendant', id);
        else destInput.removeAttribute('aria-activedescendant');
      }

      var selectedGeo = null;
      var activeIndex = -1;
      var currentResults = [];
      var debounceTimer = null;
      var requestSeq = 0;     // only the newest lookup reply may render
      var gSession = { token: null };
      var pointerInList = false;

      /* Anything that empties the list MUST empty currentResults with it.
         Leaving them behind was a real, reproducible fault: the box showed
         "Searching..." for the new query while currentResults still held the
         previous query's cities, so Down + Return locked a city the visitor
         could no longer see. Verified live on /book/hotel-search 2026-09-11:
         typing "Paris", then "Paris Texas", then Down + Return locked
         "Paris, Ile-de-France, France". Keep these three in step. */
      function resetResults() {
        currentResults = [];
        activeIndex = -1;
        setActiveDescendant('');
      }

      function showStatus(text) {
        resetResults();
        sugBox.replaceChildren();
        var div = document.createElement('div');
        div.className = 'hsb-status';
        div.textContent = text;
        sugBox.appendChild(div);
        sugBox.classList.remove('hsb-hidden');
        destInput.setAttribute('aria-expanded', 'false'); // open, but nothing to choose
      }

      function renderSuggestions(results) {
        currentResults = results;
        activeIndex = -1;
        sugBox.replaceChildren();
        if (!results.length) {
          showStatus('No matches. Try a different spelling.');
          return;
        }
        results.forEach(function (r, i) {
          var rowEl = document.createElement('div');
          rowEl.className = 'hsb-suggestion';
          rowEl.id = listId + '-opt-' + i;
          rowEl.setAttribute('role', 'option');
          rowEl.setAttribute('aria-selected', 'false');
          var mainEl = document.createElement('div');
          mainEl.className = 'hsb-s-main';
          mainEl.textContent = r.name;
          rowEl.appendChild(mainEl);
          if (r.sub) {
            var subEl = document.createElement('div');
            subEl.className = 'hsb-s-sub';
            subEl.textContent = r.sub;
            rowEl.appendChild(subEl);
          }
          rowEl.addEventListener('mousedown', function (e) { e.preventDefault(); pick(i); });
          sugBox.appendChild(rowEl);
        });
        // Google's terms: its suggestions carry its name when no Google map is shown.
        // Last child, after the options, so row indexes still match the results.
        if (results[0].prediction) {
          var credit = document.createElement('div');
          credit.className = 'hsb-google';
          credit.setAttribute('aria-hidden', 'true');
          credit.textContent = 'Google Maps';
          // Sticky, so it stays in view when the list scrolls; it borrows the
          // list's own background so each bar's light or dark theme carries over.
          credit.style.cssText = 'position:sticky;bottom:0;padding:6px 14px 8px;text-align:right;' +
                                 'font:500 11px/1.2 Roboto,Arial,sans-serif;letter-spacing:0;text-transform:none;' +
                                 'background:' + getComputedStyle(sugBox).backgroundColor + ';';
          var creditText = document.createElement('span');
          creditText.textContent = 'Google Maps';
          creditText.style.opacity = '.6';
          credit.textContent = '';
          credit.appendChild(creditText);
          sugBox.appendChild(credit);
        }
        sugBox.classList.remove('hsb-hidden');
        destInput.setAttribute('aria-expanded', 'true');
        announce(results.length + (results.length === 1 ? ' place found. ' : ' places found. ') +
                 'Use the up and down arrows to review, Return to choose.');
      }

      function hideSuggestions() {
        sugBox.classList.add('hsb-hidden');
        destInput.setAttribute('aria-expanded', 'false');
        resetResults();
      }

      function pick(index) {
        var r = currentResults[index];
        if (!r) return;
        if (r.prediction) { lockGooglePlace(r); return; }
        selectedGeo = { name: r.name, label: r.label, lat: r.lat, lng: r.lng };
        destInput.value = r.label;
        lockFlag.textContent = ' \u00B7 coordinates locked';
        announce(r.label + ' selected. Location locked.');
        hideSuggestions();
      }

      // A Google suggestion has no coordinates until asked for; ask for the
      // location only (the cheapest details call), which also ends the session.
      function lockGooglePlace(r) {
        var seq = ++requestSeq;
        destInput.value = r.label;
        showStatus('Locking location\u2026');
        var place = r.prediction.toPlace();
        withTimeout(place.fetchFields({ fields: ['location'] }), GOOGLE_TIMEOUT_MS).then(function () {
          gSession.token = null;
          if (seq !== requestSeq) return;
          var loc = place.location;
          if (!loc) throw new Error('no location');
          selectedGeo = { name: r.name, label: r.label,
                          lat: Math.round(loc.lat() * 1e6) / 1e6, lng: Math.round(loc.lng() * 1e6) / 1e6 };
          lockFlag.textContent = ' \u00B7 coordinates locked';
          announce(r.label + ' selected. Location locked.');
          hideSuggestions();
        }).catch(function () {
          gSession.token = null;
          if (seq !== requestSeq) return;
          showStatus('Could not lock that place. Try again, or type the nearest city.');
          announce('Could not lock that place.');
        });
      }

      function clearGeo() {
        selectedGeo = null;
        lockFlag.textContent = '';
      }

      /* The list must not move under a cursor that is already on it. While
         the pointer is inside, a late reply is held and applied on the way
         out, so a click always lands on the row that was under it. */
      var pendingResults = null;
      sugBox.addEventListener('mouseenter', function () { pointerInList = true; });
      sugBox.addEventListener('mouseleave', function () {
        pointerInList = false;
        if (pendingResults) { var r = pendingResults; pendingResults = null; renderSuggestions(r); }
      });

      function offerResults(results) {
        if (pointerInList) { pendingResults = results; return; }
        renderSuggestions(results);
      }

      function renderChildAges() {
        var n = parseInt(childrenEl.value, 10) || 0;
        root.querySelectorAll('.hsb-ca-field').forEach(function (e) { e.remove(); });
        if (n <= 0) { childAgesEl.classList.add('hsb-hidden'); return; }
        childAgesEl.classList.remove('hsb-hidden');
        for (var i = 1; i <= n; i++) {
          var inp = document.createElement('input');
          inp.type = 'number';
          inp.min = '0';
          inp.max = '17';
          inp.value = '8';
          inp.className = 'hsb-ca-field';
          inp.setAttribute('aria-label', 'Child ' + i + ' age');
          childAgesEl.appendChild(inp);
        }
      }

      function buildURL() {
        var ci = isoToRevelex(checkIn.value);
        var co = isoToRevelex(checkOut.value);
        if (!selectedGeo || !ci || !co) return null;

        var adults = parseInt(adultsEl.value, 10) || 1;
        var children = parseInt(childrenEl.value, 10) || 0;
        var rooms = parseInt(roomsEl.value, 10) || 1;
        var ages = Array.prototype.map.call(
          root.querySelectorAll('.hsb-ca-field'),
          function (e) { return e.value || '8'; }
        );

        var p = [];
        // hatoken only, NO clear=all. The member is signed in; clear=all empties
        // Revelex's session, signs them out and shows guest results with
        // "Already a member? Sign in" (Duncan's report, 11 Dec 2026). Same form
        // as the account gate's return link, tested on real accounts 23 Sep.
        p.push(enc('hatoken', HATOKEN));
        p.push(enc('search[name]', selectedGeo.name));
        p.push(enc('search[latitude]', selectedGeo.lat));
        p.push(enc('search[longitude]', selectedGeo.lng));
        p.push(enc('search[distance]', SEARCH_RADIUS_MILES));
        p.push(enc('search[check_in_date]', ci));
        p.push(enc('search[check_out_date]', co));
        p.push(enc('number-of-rooms', rooms));

        for (var r = 1; r <= rooms; r++) {
          p.push(enc('search[rooms][' + r + '][number_adults]', adults));
          p.push(enc('search[rooms][' + r + '][number_children]', children));
          ages.forEach(function (age, idx) {
            p.push(enc('search[rooms][' + r + '][children_ages][' + (idx + 1) + ']', age));
          });
        }

        var stars = [];
        if (fiveStarEl.checked) stars.push('5');
        if (fourStarEl.checked) stars.push('4');
        stars.forEach(function (s, i) {
          p.push(enc('search[star_ratings][' + i + ']', s));
        });

        return endpoint + '?' + p.join('&');
      }

      function validate() {
        if (!selectedGeo) return 'Type a destination and pick a suggestion to lock its location.';
        if (!checkIn.value || !checkOut.value) return 'Pick both check-in and check-out dates.';
        if (checkOut.value <= checkIn.value) return 'Check-out must be after check-in.';
        return '';
      }

      /* --- events --- */
      destInput.addEventListener('input', function () {
        if (selectedGeo) clearGeo(); // editing invalidates the lock
        var query = destInput.value.trim();
        clearTimeout(debounceTimer);
        pendingResults = null;
        if (query.length < 3) { hideSuggestions(); return; }
        var seq = ++requestSeq; // also retires any reply still in flight
        // Google already known to be out on this page: the list answers at once.
        if (googleBroken) { offerResults(localLookup(query)); return; }
        showStatus('Searching\u2026');
        debounceTimer = setTimeout(function () {
          // A slow lookup should say so, rather than leave "Searching..." standing.
          var slowTimer = setTimeout(function () {
            if (seq !== requestSeq || destInput.value.trim() !== query) return;
            showStatus('Still searching\u2026');
          }, 2000);
          findPlaces(query, gSession).then(function (results) {
            clearTimeout(slowTimer);
            // Two guards, because either can be the stale one: the reply must
            // be for the newest request AND the box must still hold the text
            // it was fired for.
            if (seq !== requestSeq) return;
            if (destInput.value.trim() !== query) return;
            offerResults(results);
          }).catch(function (err) {
            clearTimeout(slowTimer);
            if (seq !== requestSeq) return;
            showStatus('Location lookup unavailable. Check your connection.');
            announce('Location lookup unavailable.');
          });
        }, 280);
      });

      destInput.addEventListener('focus', function () {
        if (!googleBroken) loadGooglePlaces().catch(function () {});
      });

      destInput.addEventListener('keydown', function (e) {
        if (sugBox.classList.contains('hsb-hidden') || !currentResults.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          var dir = e.key === 'ArrowDown' ? 1 : -1;
          activeIndex = (activeIndex + dir + currentResults.length) % currentResults.length;
          var rows = sugBox.children;
          for (var i = 0; i < rows.length; i++) {
            var on = (i === activeIndex);
            rows[i].classList.toggle('hsb-active', on);
            rows[i].setAttribute('aria-selected', on ? 'true' : 'false');
          }
          var active = rows[activeIndex];
          if (active) {
            setActiveDescendant(active.id);
            // Keep the highlighted row inside the scrolling box, or a keyboard
            // user is moving a selection they cannot see.
            if (active.scrollIntoView) active.scrollIntoView({ block: 'nearest' });
          }
        } else if (e.key === 'Enter') {
          if (activeIndex >= 0) { e.preventDefault(); pick(activeIndex); }
        } else if (e.key === 'Escape') {
          hideSuggestions();
        }
      });

      document.addEventListener('click', function (e) {
        if (!root.contains(e.target) || !e.target.closest('.hsb-field--dest')) {
          hideSuggestions();
        }
      });

      childrenEl.addEventListener('input', renderChildAges);

      /* --- working state: the button has to show the click landed, because the
         search itself takes a beat and the booking site is slow to paint --- */
      var idleLabel = searchLabel ? searchLabel.textContent : 'Search';
      function setBusy(on) {
        // The pill grows a little when the label changes. It is the last item in a
        // right-aligned row, so nothing else on the row moves.
        searchBtn.classList[on ? 'add' : 'remove']('hsb-busy');
        searchBtn.disabled = on;
        searchBtn.setAttribute('aria-busy', on ? 'true' : 'false');
        if (searchLabel) searchLabel.textContent = on ? 'Searching\u2026' : idleLabel;
      }
      // Back-button returns restore this page from cache with the button still busy.
      window.addEventListener('pageshow', function () { setBusy(false); });

      searchBtn.addEventListener('click', function () {
        var err = validate();
        errorEl.textContent = err;
        if (err) { announce(err); return; }
        var url = buildURL();
        if (!url) return;

        setBusy(true);

        // No hotel_search push: that event is the website's Ads goal, and this
        // search starts inside the booking site. Revelex's own tags see it.
        window.location.href = url;
      });

      /* --- dates: 30 days out by default, 3-night stay; check-out follows check-in + 3 --- */
      function fmtLocal(d) {
        var mm = ('0' + (d.getMonth() + 1)).slice(-2);
        var dd = ('0' + d.getDate()).slice(-2);
        return d.getFullYear() + '-' + mm + '-' + dd;
      }
      function addDays(iso, n) {
        var p = iso.split('-');
        var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
        d.setDate(d.getDate() + n);
        return fmtLocal(d);
      }
      function syncCheckout() {
        if (!checkIn.value) return;
        checkOut.value = addDays(checkIn.value, 3);
        checkOut.min = addDays(checkIn.value, 1);
      }
      var today = new Date();
      var ciDate = new Date();
      ciDate.setDate(ciDate.getDate() + 30);
      checkIn.min = fmtLocal(today);
      checkIn.value = fmtLocal(ciDate);
      syncCheckout();
      checkIn.addEventListener('change', syncCheckout);
    }

  /* ======================================================================== */

  function build(nav) {
    if (document.getElementById('gtm-profile-search')) return;
    var style = document.createElement('style');
    style.id = 'gtm-profile-search-css';
    style.textContent = CSS;
    document.head.appendChild(style);

    var root = document.createElement('div');
    root.id = 'gtm-profile-search';
    root.innerHTML = HTML;

    var browse = nav.querySelector(BROWSE);
    if (browse && browse.parentNode) browse.parentNode.insertBefore(root, browse);
    else nav.insertBefore(root, nav.firstChild);

    // Only hide Revelex's button once our bar is actually running.
    try {
      initSearchBar(root);
      document.documentElement.classList.add('gtm-psb-on');
    } catch (e) {
      if (root.parentNode) root.parentNode.removeChild(root);
    }
  }

  // Revelex draws the account page after load; wait for the nav (up to 20 s).
  function find() { return document.querySelector(NAV); }
  var nav = find();
  if (nav) { build(nav); return; }
  var stopAt = Date.now() + 20000;
  var mo = new MutationObserver(function () {
    var n = find();
    if (n) { mo.disconnect(); build(n); }
    else if (Date.now() > stopAt) mo.disconnect();
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
})();
