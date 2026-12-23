---
name: Proof-of-Control
description: An illustrated reference manual for checking an AI agent’s actions.
colors:
  paper: "#F0EDEA"
  ink: "#0A0A0A"
  link: "#3D3A36"
  line: "#5C5852"
  shade: "#8F8A83"
  hair: "#C9C4BD"
  pale: "#E7E3DF"
  signal: "#CFFF04"
  soft: "#E2F77F"
  error: "#B3261E"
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
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: ".18em 1.2em 0"
  button-primary-hover:
    backgroundColor: "{colors.link}"
  button-secondary:
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: ".18em 1.2em 0"
  button-secondary-hover:
    backgroundColor: "{colors.pale}"
  button-text:
    textColor: "{colors.link}"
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
    textColor: "{colors.link}"
    padding: "4px"
  tier-qualified:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ink}"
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

Black engravings and book type share warm off-white paper. A reader can follow the prose at a glance, then pause over a drawing to see how the parts fit together.

Fine rules separate chapters. Small, precise labels make it easy to match a detail in an illustration to a field in a record.

**Key Characteristics:**

- Serif questions with a shift into italic
- Exploded technical drawings with hatched shadows
- Numbered chapters and monospaced evidence

## Colors

### Primary

Use near-black for the main action and charcoal for links and keyboard focus. Neon yellow highlights evidence in the drawings, valid receipts, qualifying tiers and the active navigation underline. Use light yellow for text selection and highlighted rows.

### Secondary

**The Altered Record Rule.** Show the gateway’s denial with a red × beside DENIED. The seal belongs to the signature. Use a black check on a neon yellow receipt for an intact record. Use a red × on an off-white receipt for an invalid signature. Cross out the changed decision on the record copy.

### Neutral

Set text in near-black on warm off-white. Use warm grey rules between chapters and lighter hairlines between entries. Reserve mid-grey shading for illustrations.

## Typography

Set the Proof-of-Control wordmark in Jost SemiBold (600) with −0.015em tracking. Use the same bracketed yellow dot for the header, footer and favicon. Keep the instruments free of logos.

Newsreader (Book, with Georgia fallback) carries questions, chapter headings, prose and controls. Balance the display lines and set the emphasized phrase in a lighter italic (440). Keep section paragraphs within 31em.

**The Caption Rule.** Use IBM Plex Mono (Mono, with monospace fallback) for identifiers, labels and evidence. Track uppercase plate labels widely, then return to sentence case and normal spacing for record values.

## Layout

Center the page within 1540px. Set chapter headings in the left 31% and content to the right. At 1040px the heading column grows to 32%. At 900px headings move above the content and navigation folds into a menu.

Keep the illustrated sequence horizontal, with extra width for the recorder (440 / 540 / 440). Bring the printed receipt forward after the check. Allow two lines for the protocol summary on desktop and up to three on phones.

## Elevation & Depth

**The Engraving Rule.** Keep the interface flat. Show depth inside drawings with overlapping planes, stipple, diagonal hatching and drawn cast shadows. Controls have no box shadows.

## Shapes

Square edges frame rows and tier labels. Round the corners of fields slightly, and give larger actions a softer corner. A section number interrupts each chapter rule.

## Components

- **Actions.** Pair a near-black primary link with an outlined secondary link. Inline arrows point up and right for external destinations, right for internal pages and down for the protocol summary.
- **Navigation and fields.** Underline the current desktop link in neon yellow. Use charcoal italic in the open mobile menu. Offset the charcoal focus outline (2px) by 5px, or 3px around the whole search field.
- **Illustrations.** Start with a denied delete. Send the gateway event to the flight recorder, then alter a copy. Hold DENIED for 1.5 seconds, cross it out and reveal ALLOWED over one second, then hold for two seconds. Keep the changed copy between the original decision and the invalid signature through printing and the reading pause. Clear both papers before switching the gateway. Follow with an unchanged read and its valid signature, then repeat. Keep each receipt still for four seconds. Enlarge the paper on small screens. Pause offscreen or on request. Keep the three labels static. Show the altered record result for reduced motion.
- **Timeline.** Use the four engraved illustrations and dashed arrows in reading order. At 900px and below, turn the row into a vertical sequence. Keep all captions visible.
- **Perspectives.** Slide each portrait, name and statement together. Keep the controls and directory still. Allow at least nine seconds to read, extending the hold for longer statements. Pause offscreen and start paused with instant slide changes for reduced motion.
- **Footer.** Leave 32–48px below the project logo. Label Advanced AI Society “Maintained by” and LF Decentralized Trust “Hosted as a lab at”. Place each label above its linked wordmark. Keep the wordmarks equal in width with their original proportions, side by side on desktop and stacked at 900px and below. List Slack above GitHub.
- **Reference rows.** Group the four Verifiability Tiers under “Human verification” and “Machine verification”. Mark the start of the second group with a black rule and “Proof-of-Control starts here”. Link each row to the four tiers in Chapter 8. Keep each full label on one line. Place it above its description at 620px and below. Give Verifiability Tiers 3 and 4 a neon yellow fill and black border. Opening a question turns its heading charcoal and changes its plus to a minus.

## Do's and Don'ts

### Do

- **Do** draw the parts that explain the check and show their alignment.
- **Do** pair changes in color with a visible mark or a written result.

### Don't

- **Don't** give prose the density of a console.
- **Don't** wrap each chapter in a raised card.
