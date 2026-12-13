/*
======================================================
                       COLUMNS
======================================================

CSS Multi-Column Layout (columns) allows text/content 
to flow into multiple vertical columns — similar to 
newspapers or magazines.

------------------------------------------------------
BASIC PROPERTIES
------------------------------------------------------

.container {
  column-count: 2;       // Number of columns
  column-width: 200px;   // Minimum width per column
  columns: 2 200px;      // Shorthand: column-count + column-width

  column-gap: 2em;       // Space between columns
  column-rule: 1px solid red; // Line between columns
}

------------------------------------------------------
HOW IT WORKS
------------------------------------------------------
- The browser will try to keep each column at least 
  `column-width` wide.
- If there's enough space, it will create `column-count` columns.
- Content automatically flows from left to right.

------------------------------------------------------
USE CASES
------------------------------------------------------
- Articles
- Blog posts
- Text-heavy content
- Magazine-style layouts

(Columns are NOT good for complex layouts → use Flex/Grid instead.)

------------------------------------------------------
AVOIDING TEXT BREAKING / WRAPPING
------------------------------------------------------
white-space: nowrap;  
  → Prevents text from wrapping to the next line.
  
Example:
<span class="nowrap">the author</span>
.nowrap { white-space: nowrap; }
Now "the author" will always stay together.

------------------------------------------------------
NOTES
------------------------------------------------------
- Multi-column layout is mostly for text, not full components.
- Elements inside columns flow vertically, not horizontally.
- Height changes depending on content length.
- Avoid using columns for major page layouts — Flexbox/Grid are better.

*/

/*
======================================================
                       POSITIONING
======================================================

position:
  - static   → default, element follows normal document flow
  - relative → positioned relative to itself (its original position)
  - absolute → positioned relative to the nearest *positioned* ancestor
               (ancestor with position: relative/absolute/fixed)
               If none, it uses the viewport (root)
  - fixed    → relative to the viewport; stays fixed when scrolling
  - sticky   → toggles between relative & fixed based on scroll position

------------------------------------------------------
STATIC
------------------------------------------------------
position: static;
- Default, no offset (top/left/etc.) works
- Element stays in normal flow

------------------------------------------------------
RELATIVE
------------------------------------------------------
position: relative;
- Does NOT leave the normal flow
- Offsets (top/left/etc.) shift the box visually
- Often used as a *positioning context* for absolutely positioned children

------------------------------------------------------
ABSOLUTE
------------------------------------------------------
position: absolute;
- Removed from normal flow
- Positioned relative to the nearest ancestor with 
  position: relative/absolute/fixed/sticky
- If no positioned ancestor → relative to the viewport/document root

------------------------------------------------------
FIXED
------------------------------------------------------
position: fixed;
- Stays fixed relative to the viewport
- Does NOT move when scrolling
- Good for navbars, back-to-top buttons, floating elements

------------------------------------------------------
STICKY
------------------------------------------------------
position: sticky;
top: 0;  // required
- Acts as relative until scrolled past a threshold
- Then "sticks" to the specified offset (like top: 0)
- Used for sticky headers/sections

------------------------------------------------------
Z-INDEX
------------------------------------------------------
z-index: 1;
z-index: 2;
- Controls stacking order
- Only works on positioned elements (not static)

------------------------------------------------------
HIDDEN BUT ACCESSIBLE ELEMENT TRICK
------------------------------------------------------
To visually hide an element (but keep it accessible to screen readers):
position: absolute;
top: -9999px;
left: -9999px;

(Modern alternative → use: clip-path or visually-hidden class)

------------------------------------------------------
SMOOTH SCROLLING
------------------------------------------------------
To enable smooth scrolling for anchor links:
html {
  scroll-behavior: smooth;
}

*/

/*
======================================================
                       FLEXBOX
======================================================

Flexbox is a one-dimensional layout system for arranging 
elements in a row or column. It makes alignment, spacing, 
and distribution easier compared to floats or inline-blocks.

------------------------------------------------------
FLEX CONTAINER PROPERTIES
------------------------------------------------------

display: flex;           // makes the parent a flex container
display: inline-flex;    // flex container behaves like inline element

1. flex-direction:
  - row      → horizontal (default)
  - row-reverse
  - column   → vertical
  - column-reverse

2. flex-wrap:
  - nowrap   → single line (default)
  - wrap     → allow multiple lines
  - wrap-reverse

3. justify-content: (main axis alignment)
  - flex-start  → items start from beginning
  - flex-end    → items aligned to end
  - center      → items centered
  - space-between → equal space between items
  - space-around  → equal space around items
  - space-evenly  → equal space between + edges

4. align-items: (cross axis alignment for all items)
  - stretch (default)
  - flex-start
  - flex-end
  - center
  - baseline

5. align-content: (cross axis alignment for multi-line flex)
  - stretch (default)
  - flex-start
  - flex-end
  - center
  - space-between
  - space-around

------------------------------------------------------
FLEX ITEM PROPERTIES
------------------------------------------------------

1. align-self: (override align-items for single item)
  - auto (default, inherits from align-items)
  - flex-start
  - flex-end
  - center
  - stretch
  - baseline

2. flex-grow: (ability to grow relative to other items)
  - 0 (default)
  - 1, 2, ... (proportionally grows)

3. flex-shrink: (ability to shrink relative to other items)
  - 1 (default)
  - 0 disables shrinking

4. flex-basis: (initial main size before growing/shrinking)
  - auto (default)
  - length (px, em, rem, %)
  - percentage (% of container)

5. order: (change visual order)
  - 0 (default)
  - any integer

------------------------------------------------------
SHORTHAND:
flex: <flex-grow> <flex-shrink> <flex-basis>;

Example:
  flex: 1 0 200px;   // grow=1, shrink=0, base=200px

------------------------------------------------------
NOTES:
- Main axis = direction defined by flex-direction
- Cross axis = perpendicular to main axis
- Flexbox works best for small layouts, navbars, cards, and component alignment
- For complex 2D layouts, use CSS Grid
*/
