/* =====================================================================
   GTM - search bar on the booking site's account page (2026-12-10)
   ---------------------------------------------------------------------
   Hosted at https://global-travel-moments.github.io/styles/gtm-profile-search.js

   Paul + Duncan's ask: on the page Revelex shows after sign-in
   (/app/0/profile/0/home.html, "Welcome back ... Good things start with a
   search"), replace the Browse & Book button with our hotel search bar.

   - Runs ONLY on that page; does nothing anywhere else.
   - Uses the shared search bar logic (embeds/gtm-search-bar.js): Google
     suggestions first, the built-in destination list as backup. The
     Google key allows book.globaltravelmoments.com and the UAT path.
   - NO UTMs: this is already the booking site, and campaign tags on an
     internal link would overwrite how the visitor really arrived.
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

  var SEARCH_JS = 'https://global-travel-moments.github.io/styles/embeds/gtm-search-bar.js';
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

  function loadSearchScript(done) {
    if (window.gtmSearchBarBoot) { window.gtmSearchBarBoot(); done(); return; }
    var s = document.createElement('script');
    s.src = SEARCH_JS;
    s.async = true;
    s.onload = function () { if (window.gtmSearchBarBoot) window.gtmSearchBarBoot(); done(); };
    s.onerror = function () { done(); };
    document.head.appendChild(s);
  }

  function build(nav) {
    if (document.getElementById('gtm-profile-search')) return;
    var style = document.createElement('style');
    style.id = 'gtm-profile-search-css';
    style.textContent = CSS;
    document.head.appendChild(style);

    var root = document.createElement('div');
    root.id = 'gtm-profile-search';
    root.setAttribute('data-hsb-root', '');
    root.setAttribute('data-hsb-target', 'self');
    root.setAttribute('data-hsb-endpoint', endpoint);
    root.innerHTML = HTML;

    var browse = nav.querySelector(BROWSE);
    if (browse && browse.parentNode) browse.parentNode.insertBefore(root, browse);
    else nav.insertBefore(root, nav.firstChild);

    loadSearchScript(function () {
      // Only hide Revelex's button once our bar is actually running.
      if (root.getAttribute('data-hsb-ready')) document.documentElement.classList.add('gtm-psb-on');
      else root.parentNode && root.parentNode.removeChild(root);
    });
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
