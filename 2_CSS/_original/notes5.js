/*
======================================================
                        GRID
======================================================

CSS Grid is a two-dimensional layout system for 
rows and columns. It makes complex layouts easier 
than floats or Flexbox for 2D arrangements.

------------------------------------------------------
CREATE A GRID CONTAINER
------------------------------------------------------
display: grid;          // makes the parent a grid container
display: inline-grid;   // behaves like inline element

grid-auto-flow:
  - row (default)    → items fill rows first
  - column           → items fill columns first
  - dense            → fills gaps in grid

------------------------------------------------------
DEFINE COLUMNS AND ROWS
------------------------------------------------------
grid-template-columns:
  1fr 1fr 1fr         // 3 equal columns (fr = fraction of space)
  repeat(3, 1fr)      // shorthand

grid-template-rows:
  100px 200px auto    // define specific row heights

grid-auto-rows:
  100px               // height of automatically created rows
  minmax(100px, auto) // min = 100px, max = auto

------------------------------------------------------
GAPS BETWEEN CELLS
------------------------------------------------------
grid-column-gap: 20px; // space between columns
grid-row-gap: 20px;    // space between rows
gap: 2rem;             // shorthand for both

------------------------------------------------------
ALIGNMENT
------------------------------------------------------
justify-content → aligns grid on horizontal (main) axis
align-content   → aligns grid on vertical (cross) axis

align-items     → aligns items in a row vertically
justify-items   → aligns items in a column horizontally

place-items: center center; // shorthand for align-items + justify-items

------------------------------------------------------
PLACEMENT OF GRID ITEMS
------------------------------------------------------
grid-column-start: 2;
grid-column-end: 4;
grid-column: 2 / 4;   // shorthand

grid-row-start: 2;
grid-row-end: 4;
grid-row: 2 / 4;      // shorthand

grid-area: 1 / 2 / 3 / 4; // shorthand: row-start / column-start / row-end / column-end

------------------------------------------------------
NOTES
------------------------------------------------------
- fr units divide available space proportionally
- auto-fill & auto-fit are useful with repeat() for responsive grids
- Grid is best for 2D layouts (rows + columns)
- Flexbox is better for 1D layouts (row or column only)
*/

/*
======================================================
                         IMAGES
======================================================

Images in HTML:

img {
  width: 100%;     // makes images responsive
  height: auto;    // maintains aspect ratio
  display: block;  // prevents inline spacing issues (recommended)
}

<img> is an inline element by default, 
but it’s often turned into display: block for layouts.

------------------------------------------------------
BACKGROUND IMAGES
------------------------------------------------------
background-image: url("image.jpg");

background-size:
  - cover     → fills container, may crop
  - contain   → fits inside container, may leave space
  - 50%       → scales image to 50% of the element size
object-fit is like background-size, but for <img> tag

background-repeat:
  - repeat        (default)
  - repeat-x
  - repeat-y
  - no-repeat

background-position:
  - top left
  - top center
  - top right
  - center center
  - 50% 50%
  - 10px 20px

------------------------------------------------------
MULTIPLE BACKGROUNDS
------------------------------------------------------
background-image: 
  url("image.jpg"),
  radial-gradient(circle, #ff0000, #00ff00);

Layers are drawn **from back to front** (last image is on top).

background: 
  no-repeat 
  center / cover 
  url("image.jpg"); 
// full shorthand (repeat, position, size, image)

------------------------------------------------------
OVERLAYS (COLOR ON TOP OF IMAGES)
------------------------------------------------------
// Method 1: Using a wrapper div (most common)
.wrapper {
  background: rgba(0, 0, 0, 0.5); // dark overlay
}

// Method 2: Using gradients
background-image:
  linear-gradient(to right, rgba(0,0,0,0.5), rgba(0,0,0,0.5)),
  url("image.jpg");

------------------------------------------------------
BACKGROUND CLIP
------------------------------------------------------
background-clip: text;
- Makes the background visible only inside the text.
- Requires: color: transparent;

Example:
.text-bg {
  background-image: url("image.jpg");
  background-clip: text;
  -webkit-background-clip: text; // required for Chrome/Safari
  color: transparent;
}

------------------------------------------------------
NOTES
------------------------------------------------------
- Use object-fit with <img> for cropping inside containers:
  object-fit: cover;  → similar to background-size: cover
  object-fit: contain;

- For responsive hero sections, background images are preferred.

*/

/*
======================================================
                    MEDIA QUERIES
======================================================

Media queries allow you to apply CSS rules 
based on device characteristics such as screen size, 
orientation, and aspect ratio.

They are essential for responsive design.

------------------------------------------------------
BASIC SYNTAX
------------------------------------------------------
@media screen and (condition) {
  selector {
    property: value;
  }
}

Example:
@media screen and (min-width: 600px) {
  .container {
    width: 600px;
  }
}

------------------------------------------------------
COMMON CONDITIONS
------------------------------------------------------

1. min-width
    Applied when screen width is >= value
    Example:
    @media (min-width: 768px) { ... }

2. max-width
    Applied when screen width is <= value
    Example:
    @media (max-width: 600px) { ... }

3. min-height / max-height
    Useful for landscape layouts or fullscreen components
    @media (max-height: 500px) { ... }

4. orientation
    Checks whether the device is in landscape or portrait
    @media (orientation: landscape) { ... }

5. aspect-ratio
    Matches screens based on width/height ratio
    Example:
    @media (min-aspect-ratio: 16/9) { ... }

------------------------------------------------------
EXAMPLES
------------------------------------------------------

// Changes background color on small screens
@media screen and (max-width: 600px) {
  .container {
    background-color: red;
  }
}

// Tablet and up
@media (min-width: 768px) {
  .sidebar {
    display: block;
  }
}

// Hide elements on very small phones
@media (max-width: 400px) {
  .nav-links {
    display: none;
  }
}

------------------------------------------------------
BEST PRACTICES
------------------------------------------------------
- Use min-width breakpoints (mobile-first approach)
- Avoid too many breakpoints
- Use consistent breakpoints (e.g., 480px, 768px, 1024px)
- Combine media queries with flexible units (%, em, rem, vw)

------------------------------------------------------
FREQUENT BREAKPOINTS (COMMON)
------------------------------------------------------
- 480px: small phones
- 600px: large phones
- 768px: tablets (portrait)
- 992px: tablets (landscape)
- 1200px: desktops
- 1440px: large desktops

*/
