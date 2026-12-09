# The Hotel Desk page: phone layout handover

Page: `https://global-travel-moments-demo.webflow.io/the-hotel-desk` (Webflow, demo site, slug `the-hotel-desk`).
Design reference: the "The Hotel Desk page · Phone 390" artboard on the design canvas, bottom row, with two notes beside it.
Scope: phone breakpoints only (767px and below, plus a few values at 479px and below). Desktop and tablet stay exactly as they are.

## The problem being fixed

On the phone every arch on the page shrinks to a small thumbnail floated beside its headline (hero, Member benefits, A note from Duncan), and the featured stays become a slider with the second card cut off. The photography that carries the desktop page is lost.

## The rule

On the phone the arch keeps its shape but becomes a **window**: full width inside the 20px gutters, short (280 to 320px), semicircle top intact, 28px bottom corners. It always sits directly after the headline and before the copy, so each section reads: eyebrow, headline, window, copy. Where a card follows (the hero search card) it bites 64px into the window's bottom edge. Featured stays become a plain two-up grid of small arches, side by side, no stagger, no slider.

## Classes involved (all exist already, no new elements except where noted)

| Section | Container | Arch / image | Copy |
|---|---|---|---|
| Hero | `.ghero-b` > `.ghero-b-grid` | `.ghero-b-arch` > `.ghero-b-arch-img`, `.ghero-tag` | `.ghero-b-copy` (`.ghero-title-xl`, `.ghero-sub`), search in `.ghero-b-slot` > `.gtm-hsb.is-hero` |
| Featured stays | `.gpage-stays` > `.gpage-stays-grid` | `.gpage-stay` > `.gpage-stay-arch` > `img`, `.ghero-tag` | `.gpage-stay-name` |
| Member benefits | `.gpage-perks` > `.gpage-perks-grid` | `.gpage-perks-arch` > `img`, `.ghero-tag` | `.gpage-perks-copy` (`.gpage-h2`, `.gpage-lede`, `.gpage-perk-list`, button) |
| A note from Duncan | `.gpage-note` > `.gpage-note-grid` | `.gpage-note-arch` > `img`, `.ghero-tag` | `.gpage-note-body` (`.gpage-h2`, paragraphs, `.gpage-note-close`, `.gpage-sign`, button) |

Three steps, FAQ, press strip, newsletter and footer: no change.

## Step 1: test as page custom code first

Paste this into the page's custom code (inside `<style>`), publish to the demo site, check on a real phone. Once it is right, move the values onto the classes in the Designer at the phone breakpoints and remove the block. Never style a shared base class; everything here is on the page's own `ghero-` and `gpage-` classes.

```css
@media (max-width: 767px) {

  /* HERO: copy, window, search card overlapping the window */
  .ghero-b-grid { grid-template-rows: auto auto auto; row-gap: 0; padding: 150px 20px 150px; }
  .ghero-b-copy { grid-area: 1 / 1 / 2 / 2; margin-bottom: 24px; }
  .ghero-b-arch { grid-area: 2 / 1 / 3 / 2; height: 320px; border-radius: 175px 175px 28px 28px; position: relative; z-index: 0; overflow: hidden; }
  .ghero-b-arch-img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 45%; }
  .ghero-b-arch .ghero-tag { top: 190px; bottom: auto; }
  .ghero-b-slot { grid-area: 3 / 1 / 4 / 2; margin: -64px 0 0; position: relative; z-index: 1; }
  .ghero-b-slot .gtm-hsb { background: #FFF9EE; border: 1.5px solid #ADD1CF; box-shadow: 0 18px 40px rgba(11, 21, 45, .14); }

  /* FEATURED STAYS: two-up grid, side by side, no slider */
  .gpage-stays-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 16px; overflow: visible; transform: none; width: auto; }
  .gpage-stay { width: auto; max-width: none; margin: 0; flex: none; }
  .gpage-stay-arch { height: 220px; border-radius: 84px 84px 20px 20px; }
  .gpage-stay-arch .ghero-tag { left: 10px; bottom: 12px; padding: 5px 10px 5px 8px; font-size: 11px; }
  .gpage-stay-name { font-size: 22px; }
  /* hide whatever the slider adds: arrows, dots, track wrappers; adjust selectors to the real ones */
  .gpage-stays-nav, .gpage-stays-dots, .gpage-stays-arrow { display: none; }

  /* MEMBER BENEFITS and NOTE: headline, window, copy */
  .gpage-perks-grid, .gpage-note-grid { display: grid; grid-template-columns: 1fr; row-gap: 20px; }
  .gpage-perks-arch, .gpage-note-arch { width: 100%; max-width: none; height: 300px; margin: 0; border-radius: 175px 175px 28px 28px; overflow: hidden; position: relative; }
  .gpage-note-arch { height: 280px; }
  .gpage-perks-arch img, .gpage-note-arch img { width: 100%; height: 100%; object-fit: cover; }
  .gpage-perks-arch .ghero-tag, .gpage-note-arch .ghero-tag { top: auto; bottom: 14px; left: 14px; }
}

@media (max-width: 479px) {
  .ghero-title-xl { font-size: 50px; }
  .gpage-h2 { font-size: 40px; }
}
```

## Step 2: the one structural change (benefits and note sections)

In both sections the arch div is a sibling of the copy block (`.gpage-perks-arch` next to `.gpage-perks-copy`; `.gpage-note-body` next to `.gpage-note-arch`), so CSS alone cannot put it between the `h2` and the lede on the phone. Two options, pick one:

1. **Grid rows (no DOM change, preferred).** Make the copy block `display: contents` on the phone so its children join the parent grid, then place by row: `.gpage-h2` row 1, the arch row 2, everything else row 3 onwards. In Webflow this is a per-breakpoint `display: contents` on `.gpage-perks-copy` / `.gpage-note-body` plus grid placement on the children. Check that `display: contents` does not break the copy block's own padding or button alignment on the phone.
2. **Move the element.** In the Navigator, move the arch div inside the copy block between the `h2` and the lede, then on desktop give the copy block a two-column grid and place the arch in the side column spanning all rows. Touches desktop, so verify desktop and tablet afterwards.

## Step 3: slider removal

Check what the stays slider actually is on the live page (Webflow Slider component, a Swiper embed, or CSS scroll-snap). The CSS above assumes a CSS or JS track on `.gpage-stays-grid`; if it is a Webflow Slider component, the clean fix is to show the grid element and hide the slider element at the phone breakpoint rather than fight the slider's inline styles.

## QA checklist

- 390x844 and 375x667: the fold shows headline plus the top of the hero arch; the search card arrives on the first scroll and visibly overlaps the arch.
- Hero: Seychelles tag sits on the arch above the overlap, never behind the card.
- Stays: six cards, two per row, three rows, names and "Check dates" aligned, no horizontal scroll anywhere (`document.documentElement.scrollWidth === innerWidth`).
- Benefits and note: order is eyebrow, headline, window, copy; tags at the bottom-left of the window; no thumbnail beside the headline remains.
- Tablet (768 to 991) and desktop unchanged: compare against a screenshot taken before the change.
- Facebook and Instagram in-app browsers (most paid traffic): open the page from a post on a phone and scroll the whole thing.
- Remove the page custom code once the Designer classes carry the values.

## Rules that apply

- British English, no em dashes anywhere in copy.
- Combo or page-specific classes only; never style a shared Webflow base class.
- Nothing goes live on the production site without Paul's explicit yes; test on the demo site first.
