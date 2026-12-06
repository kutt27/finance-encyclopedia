Here is the design system the deck uses, taken from the slide code. The sizes are for a 1920×1080 canvas, so scale them down for a website.

## Colours

| Role | Hex |
|---|---|
| Ink (dark background, and text on paper) | `#0C0C0C` |
| Paper (light background, and text on ink) | `#ECE8DD` |
| Acid lime (accent background, accent text on ink) | `#C8F31D` |
| Muted text on ink | `#8E8B82` |
| Muted text on paper | `#6B675D` |
| Muted text on lime | `#3B4410` |
| Divider line on ink | `#2E2E2A` |
| Divider line on paper | `#BDB8AA` |
| Secondary line on lime (second statement) | `#F7F8E8` |

The deck has three slide types:
- **Ink slides:** `#0C0C0C` background with `#ECE8DD` text and lime as the accent.
- **Paper slides:** `#ECE8DD` background with `#0C0C0C` text and no accent colour.
- **Lime slides:** `#C8F31D` background with `#0C0C0C` text, used for the big statements.

Slides alternate between the three types.

## Font families

- **Main font:** `'Google Sans', 'Google Sans Flex', Arial, sans-serif`
- **Labels and code:** `'Google Sans Code', monospace`

Load both from Google Fonts. For a website, Google Sans may not be available there, so keep Google Sans Flex and Arial in the fallback stack.

## Text styles

| Purpose | Font | Size | Weight | Other |
|---|---|---|---|---|
| Giant statement ("Nobody.") | Main | 300px | 700 | line-height 0.95, letter-spacing -10px |
| Main headline (hook) | Main | 112px | 700 | line-height 1.02, letter-spacing -3px |
| Large headline (palantir, sample engagement) | Main | 88–96px | 700 | line-height 1.05, letter-spacing -2px |
| Section heading | Main | 56px | 700 | line-height 1.1, letter-spacing -1px |
| Row title (in lists) | Main | 56px | 700 | none |
| Body statement | Main | 44px | 500 | line-height 1.3 |
| Row description | Main | 30px | 400 | line-height 1.3, muted colour |
| Small mono label (top-left page tag, footnotes) | Code | 24px | 400 | muted colour |
| Row number label | Code | 26px | 400 | muted colour |
| Accent mono tag (above headlines) | Code | 28px | 400 | accent colour (lime on ink) |

## Layout rules

- **Slide padding:** 128px on all sides.
- **Alignment:** content is bottom-aligned and left-aligned, with a 36px gap between blocks.
- **List rows:** a 1px top border in the divider colour, 16px top padding and 12px bottom padding. Inside a row, the mono label is 300px wide, the title is 560px wide and the description fills the rest, all aligned to the text baseline with a 40px gap.
- **Page tag:** `FDE / 07` is pinned at the top-left, 64px from the top and 128px from the left.
- **Shapes:** no cards, shadows, rounded corners or icons. The only visual elements are text, thin rules and the lime salary bars (56px tall).

Rough website scale: divide the sizes by about 2 to 3. The 112px headline becomes about 48–64px on desktop, 56px headings become 32–40px, and 30px row text becomes 16–18px.
