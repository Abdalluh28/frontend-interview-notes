/*
======================================================
                      LINKS
======================================================

Links can be styled using pseudo-classes:

a:link     → default state (unvisited link)
a:visited  → link the user has already clicked
a:hover    → when mouse is over the link
a:focus    → when selected using keyboard (Tab)
a:active   → when the link is being clicked (pressed)


Specificity note:
- Pseudo-classes (like :hover, :active) have higher specificity
  than normal element selectors (e.g., a {})

Best practice order (LVFHA):
  a:link
  a:visited
  a:focus
  a:hover
  a:active
This prevents visual glitches.


======================================================
                      LISTS
======================================================

1. Ordered Lists (<ol>)
list-style-type:
  - decimal
  - lower-alpha, upper-alpha
  - lower-roman, upper-roman
  - etc.

2. Unordered Lists (<ul>)
list-style-type:
  - disc
  - circle
  - square
  - none  (no bullet)

list-style-position:
  - outside (default)
  - inside   → bullet becomes part of the text block

list-style-image:
  list-style-image: url("bullet.png");

Shorthand:
  list-style: disc url("icon.png") inside;


======================================================
                  LIST ITEM STYLING
======================================================

li:nth-child(even) {
  color: red;
}
→ Applies to every even <li> (1-indexed)


======================================================
                  MARKER STYLING
======================================================

Use ::marker to style the bullet/number:

::marker {
  color: red;
  content: "❤️ ";   /* Only text & emojis allowed, no HTML
}

Examples:
  ul li::marker { font-size: 1.2em; }
  ol li::marker { font-weight: bold; }

*/

/*
======================================================
                      DISPLAY
======================================================

The display property defines how an element is rendered on the page.

Common values:
  - display: block;
  - display: inline;
  - display: inline-block;
  - display: none;


======================================================
            BLOCK-LEVEL ELEMENTS
======================================================

Examples: <div>, <p>, <h1>, <section>, <ul>, <li>, etc.

Characteristics:
  ✓ Take full available width
  ✓ Start on a new line
  ✓ You can set width, height, margin, padding
  ✓ Respect vertical margins (top/bottom)

Useful when building structure/layout.


======================================================
              INLINE ELEMENTS
======================================================

Examples: <span>, <a>, <strong>, <em>, <img>*

(* Note: <img> is inline but behaves like inline-block)

Characteristics:
  ✓ Do NOT start on a new line
  ✓ Only take as much width as needed
  ✓ Cannot set width or height
  ✓ Top/bottom margin does NOT apply

Used for styling text within lines.


======================================================
              INLINE-BLOCK ELEMENTS
======================================================

Characteristics:
  ✓ Behave like inline elements (stay on the same line)
  ✓ BUT allow width and height
  ✓ Support all margins and padding

Common use cases:
  - Buttons
  - Navigation menus
  - Small cards aligned horizontally


======================================================
                DISPLAY: NONE
======================================================

display: none;
  → Completely removes the element from the layout
  → No space is reserved for it

(Compare with visibility: hidden; which hides the element
 but still keeps its space in the layout)


======================================================
*/


/*
======================================================
                        FLOATS
======================================================

The float property was originally created to wrap text around images.
Later it was used for layout—but today flexbox and grid are preferred.

float:
  - left
  - right
  - none    (default)


======================================================
                HOW FLOAT WORKS
======================================================

When an element is floated:
  ✓ It is taken out of the normal document flow
  ✓ Text and inline elements wrap around it
  ✓ The float stays aligned to the left or right edge of its container

Used for:
  - Image wrapping
  - Very simple side-by-side layouts (old method)


======================================================
                    CLEAR FLOATS
======================================================

Elements that come *after* floats may wrap around them.
To prevent this, use clear:

clear:
  - left
  - right
  - both   ← most common

Example:
  .clearfix {
    clear: both;
  }


======================================================
          PROBLEMS WITH FLOAT IN CONTAINERS
======================================================

A container with only floated children collapses
because floats do not expand the parent's height.

Solutions:
  1) overflow: auto;   (or hidden)
  2) classic clearfix method
  3) display: flow-root;   ← modern and clean solution


Classic clearfix:
  .clearfix::after {
    content: "";
    display: block;
    clear: both;
  }

Modern fix:
  .container {
    display: flow-root;
  }


======================================================
                MODERN ALTERNATIVES
======================================================

Today, floats are *not* used for layout.
Use:
  - display: flex;
  - display: grid;

Floats remain useful mainly for:
  ✓ Images with text wrapping
  ✓ Small, simple float-based effects


======================================================
*/
