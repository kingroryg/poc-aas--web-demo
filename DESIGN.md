---
name: Proof-of-Control
description: An illustrated reference manual for checking an AI agent’s actions.
colors:
  forest: "#003d21"
  green: "#065930"
  pale: "#dfefdf"
  warning: "#ba1a24"
  paper: "#f1fbf3"
  ink: "#09150d"
  line: "#306343"
  hair: "#aac5ae"
  inverse: "white"
typography:
  display:
    fontFamily: "Book, Georgia, serif"
    fontSize: "clamp(52px, 5.34vw, 90px)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-.033em"
  headline:
    fontFamily: "Book, Georgia, serif"
    fontSize: "clamp(48px, 4.65vw, 78px)"
    fontWeight: 500
    lineHeight: 1.03
    letterSpacing: "-.04em"
  title:
    fontFamily: "Book, Georgia, serif"
    fontSize: "clamp(22px, 1.83vw, 30px)"
    fontWeight: 400
    lineHeight: 1.18
    letterSpacing: "-.012em"
  body:
    fontFamily: "Book, Georgia, serif"
    fontSize: "clamp(21px, 1.72vw, 29px)"
    fontWeight: 400
    lineHeight: 1.29
    letterSpacing: "-.009em"
  action:
    fontFamily: "Book, Georgia, serif"
    fontSize: "clamp(18px, 1.55vw, 26px)"
    fontWeight: 400
    lineHeight: 1.1
  navigation:
    fontFamily: "Book, Georgia, serif"
    fontSize: "clamp(17px, 1.45vw, 23px)"
    fontWeight: 400
    lineHeight: 1.2
  label:
    fontFamily: "Mono, monospace"
    fontSize: "clamp(13px, 1.01vw, 17px)"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: ".09em"
  code:
    fontFamily: "Mono, monospace"
    fontSize: "clamp(14px, 1.14vw, 19px)"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  control: "5px"
  action: "7px"
spacing:
  mobile-gap: "12px"
  chapter-gap: "24px"
  gutter: "clamp(1.25rem, 4vw, 5rem)"
components:
  button-primary:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.inverse}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: ".18em 1.2em 0"
  button-primary-hover:
    backgroundColor: "{colors.green}"
  button-secondary:
    textColor: "{colors.forest}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: ".18em 1.2em 0"
  button-secondary-hover:
    backgroundColor: "{colors.pale}"
  button-text:
    textColor: "{colors.green}"
  search:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: ".64em .75em .55em"
  navigation:
    typography: "{typography.navigation}"
    textColor: "{colors.ink}"
    padding: "6px 0"
  tier:
    typography: "{typography.code}"
    textColor: "{colors.green}"
    padding: "4px"
  tier-qualified:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.paper}"
  figure-step:
    typography: "{typography.label}"
    textColor: "{colors.ink}"
  question:
    typography: "{typography.title}"
    textColor: "{colors.ink}"
    padding: "1em 0"
---

# Design System: Proof-of-Control

## Overview

**Creative North Star: "The Illustrated Reference Manual"**

Forest-green engravings and book type share a sheet of pale mint paper. A reader can follow the prose at a glance, then pause over a drawing to see how the parts fit together.

Fine rules separate chapters. Small, precise labels make it easy to match a detail in an illustration to a field in a record.

**Key Characteristics:**

- Serif questions with a shift into italic
- Exploded technical drawings with hatched shadows
- Numbered chapters and monospaced evidence

## Colors

### Primary

Forest fills the main action and selected controls. Green marks links, hover and keyboard focus. Pale mint washes over interactive rows.

### Secondary

**The Altered Record Rule.** Show the gateway’s denial with a red × beside DENIED. The seal belongs to the signature. Keep it green for intact records, including a blocked action. Use a red × seal for invalid signatures. Cross out the changed decision on the record copy.

### Neutral

Near-black ink carries the text on mint paper. Dark green rules divide chapters, lighter hairlines separate entries, and white lettering sits on filled actions.

## Typography

Newsreader (Book, with Georgia fallback) carries questions, chapter headings, prose and controls. Balance the display lines and set the emphasized phrase in a lighter italic (440). Keep section paragraphs within 31em.

**The Caption Rule.** Use IBM Plex Mono (Mono, with monospace fallback) for identifiers, labels and evidence. Track uppercase plate labels widely, then return to sentence case and normal spacing for record values.

## Layout

Center the page within 1540px. Set chapter headings in the left 31% and content to the right. At 1040px the heading column grows to 32%. At 900px headings move above the content and navigation folds into a menu.

Keep the illustrated sequence horizontal, with extra width for the recorder (440 / 540 / 440). Bring the printed receipt forward after the check. The protocol summary takes at most two lines.

## Elevation & Depth

**The Engraving Rule.** Keep the interface flat. Show depth inside drawings with overlapping planes, stipple, diagonal hatching and drawn cast shadows. Controls have no box shadows.

## Shapes

Square edges frame rows and tier labels. Round the corners of fields slightly, and give larger actions a softer corner. A section number interrupts each chapter rule.

## Components

- **Actions.** Pair a solid primary link with a forest outline. Inline arrows point up and right for external destinations, right for internal pages and down for the protocol summary.
- **Navigation and fields.** Underline the current desktop link. Use green italic in the open mobile menu. Offset the green focus outline (2px) by 5px, or 3px around the whole search field.
- **Illustrations.** Start with a denied delete. Send the gateway event to the flight recorder, then alter a copy. Hold DENIED for 1.5 seconds, cross it out and reveal ALLOWED over one second, then hold for two seconds. Keep the changed copy between the original decision and the invalid signature through printing and the reading pause. Clear both papers before switching the gateway. Follow with an unchanged read and its valid signature, then repeat. Keep each receipt still for four seconds. Enlarge the paper on small screens. Pause offscreen or on request. Keep the three labels static. Show the altered record result for reduced motion.
- **Timeline.** Use the four engraved illustrations and dashed arrows in reading order. At 900px and below, turn the row into a vertical sequence. Keep all captions visible.
- **Perspectives.** Slide each portrait, name and statement together. Keep the controls and directory still. Allow at least nine seconds to read, extending the hold for longer statements. Pause offscreen and start paused with instant slide changes for reduced motion.
- **Footer.** Leave 32–48px below the project logo. Place the linked Advanced AI Society and LF Decentralized Trust wordmarks side by side under “Supported by”. Stack them at 900px and below. Keep their aspect ratios and use the same width for both.
- **Reference rows.** Fill Tier 3 and Tier 4 labels. Opening a question turns its heading green and changes its plus to a minus.

## Do's and Don'ts

### Do

- **Do** draw the parts that explain the check and show their alignment.
- **Do** pair changes in color with a visible mark or a written result.

### Don't

- **Don't** give prose the density of a console.
- **Don't** wrap each chapter in a raised card.
