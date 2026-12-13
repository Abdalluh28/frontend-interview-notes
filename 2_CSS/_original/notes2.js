/* 
========================
  CSS BOX MODEL SUMMARY
========================

Box Model = content + padding + border + margin

content → the actual text/image inside the element  
padding → space *inside* the element, between content and border  
border → the line surrounding the element  
margin → space *outside* the element, separating it from others  


========================
  BOX-SIZING
========================

box-sizing: content-box;   (default)
  → width/height apply ONLY to the content

box-sizing: border-box;
  → width/height include content + padding + border
  → Makes layouts easier and prevents element overflow


========================
  MARGIN & PADDING SHORTHAND
========================

margin / padding:
- 10px            → all sides
- 10px 20px       → top/bottom, left/right
- 10px 20px 30px  → top, left/right, bottom
- 10px 20px 30px 40px → top, right, bottom, left

Auto margin:
margin: 0 auto;
  → centers block elements horizontally (must have fixed width)


========================
  BORDER
========================

border: size style color;
example: border: 2px solid red;

You can also control each side:
border-top, border-right, etc.


========================
  OUTLINE
========================

outline: 2px solid red;
outline-offset: 4px;

Differences vs. border:
- outline sits OUTSIDE the border  
- outline does NOT affect element size (doesn't added to box model)
- outline cannot have individual sides (always all around)


========================
  BORDER-RADIUS
========================

Makes corners rounded.

border-radius:
- 10px                → all corners
- 10px 20px           → top-left & bottom-right, top-right & bottom-left
- 10px 20px 30px      → TL, TR & BL, BR
- 10px 20px 30px 40px → TL, TR, BR, BL (clockwise)

Special shapes:
circle → border-radius: 50%;
pill button → border-radius: 9999px;


Overflow
overflow: visible; - default, content spills out 
overflow: hidden;  - content is clipped, not scrollable 
overflow: scroll;  - scrollbars always appear 
overflow: auto;    - scrollbars appear only if needed 


Useful when content exceeds the element’s size.

Works with width, height, and box-sizing.
*/


/*
======================================================
                   TYPOGRAPHY
======================================================

By default, <input> and <button> do NOT inherit font styles.
To make them match your design:
  input, button { font: inherit; }
(This inherits font-size, font-family, font-weight, line-height, etc.)


======================================================
                TEXT DECORATION
======================================================

text-decoration:
  - none
  - underline
  - overline
  - line-through

You can also combine them:
  text-decoration: underline dotted red;


======================================================
                TEXT TRANSFORM
======================================================

text-transform:
  - capitalize   → First letter of each word
  - uppercase    → ALL letters uppercase
  - lowercase    → all letters lowercase


======================================================
                TEXT ALIGNMENT
======================================================

text-align:
  - left
  - center
  - right
  - justify   → stretches text to align both left & right edges


======================================================
                TEXT INDENT
======================================================

text-indent: 2em;
→ Adds indentation to the first line of a paragraph


======================================================
                LINE HEIGHT
======================================================

line-height: 1.5;
→ 1.5 × the font size (recommended for readability)

You can also use:
- unitless number (best practice)
- px, em, rem (less flexible)


======================================================
                LETTER & WORD SPACING
======================================================

letter-spacing: 2px;
→ Space between individual letters

word-spacing: 2px;
→ Space between words


======================================================
                FONT WEIGHT
======================================================

font-weight:
  - normal  (400)
  - bold    (700)
  - lighter
  - bolder
  - numeric values: 100 → 900


======================================================
                FONT STYLE
======================================================

font-style:
  - normal
  - italic    → preferred if the font has a real italic version
  - oblique   → slanted but not true italic


======================================================
                FONT FAMILY
======================================================

font-family:
  - serif       → Times New Roman–style, has strokes
  - sans-serif  → Clean, modern, no strokes
  - monospace   → Same width for every character

Example with fallback:
  font-family: "Open Sans", sans-serif;


======================================================
                FONT SIZE
======================================================

Common units:
  - px   → exact, used for fine control
  - em   → relative to parent’s font-size
  - rem  → relative to root html font-size (best for consistency)

Recommended:
  html { font-size: 16px; }
  body { font-size: 1rem; }

*/
