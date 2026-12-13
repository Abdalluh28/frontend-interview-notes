/*
======================================================
                    FUNCTIONS
======================================================

------------------------------------------------------
min()
------------------------------------------------------
Returns the *smaller* of two values.

Used to prevent a layout from growing too large.
Common pattern: one fixed value + one fluid value.

Example:
  width: min(600px, 100vw);
Meaning:
  - On small screens → 100vw is smaller → full width.
  - On large screens → 600px is smaller → max width = 600px.

Great for:
  - limiting container width
  - responsive images
  - preventing huge layouts on large screens


------------------------------------------------------
max()
------------------------------------------------------
Returns the *larger* of the values.

Used to ensure a minimum size on small screens.

Example:
  width: max(300px, 50%);
Meaning:
  - If 50% < 300px → width = 300px (minimum size)
  - If 50% > 300px → width = 50% (fluid size)

Great for:
  - preventing elements from becoming too small
  - minimum readable text size
  - buttons and forms on mobile


------------------------------------------------------
clamp(min, preferred, max)
------------------------------------------------------
Locks a value between a minimum and maximum, while
allowing the middle (preferred) value to scale.

Example:
  font-size: clamp(16px, 2vw, 24px);
Meaning:
  - minimum font-size = 16px
  - maximum font-size = 24px
  - between them → scales smoothly with viewport width

Great for:
  - responsive typography
  - fluid padding/margins
  - smooth resizing without media queries


------------------------------------------------------
filter()
------------------------------------------------------
Applies visual effects to elements (blur, brightness,
grayscale, shadow, etc).

Example:
  filter: blur(5px);

Common filters:
  blur(), brightness(), contrast(),
  grayscale(), sepia(), drop-shadow()

Great for:
  - blurred backgrounds
  - hover effects
  - image manipulation
  - depth + UI polish


------------------------------------------------------
attr()
------------------------------------------------------
Retrieves the value of an HTML attribute and inserts
it into generated content (via ::before / ::after).

HTML:
  <p data-label="Hello!"></p>

CSS:
  p::before {
    content: attr(data-label);
  }

Great for:
  - tooltips
  - badges / notification counters
  - auto-generated labels
  - using custom data without JavaScript

Note:
  Works mainly inside "content:" — cannot yet be used
  for most other CSS properties.
*/


/*
======================================================
                    ANIMATIONS
======================================================

------------------------------------------------------
TRANSFORM
------------------------------------------------------
Used to move, scale, rotate, or skew elements.

Common functions:
  translateX(50px)     → moves element 50px to the right
  translateY(-20px)    → moves element 20px upward
  translate(x, y)      → moves element on both axes
  scale(1.5)           → scales element to 150% of its size
  rotate(45deg)        → rotates element 45° clockwise
  skew(20deg, 10deg)   → skews element on X and Y axes

Notes:
  - transforms do NOT affect surrounding layout
  - they act on the *element’s own coordinate system*
  - often used for animations, transitions, and UI movement effects


------------------------------------------------------
TRANSITION
------------------------------------------------------
Creates smooth changes when a property updates.

Syntax:
  transition: property duration timing-function delay;

Example:
  transition: background-color 0.3s ease-in-out;

Shorthand breakdown:
  transition-property: background-color;
  transition-duration: 0.3s;
  transition-timing-function: ease-in-out;
  transition-delay: 0s;

Common timing functions:
  ease
  ease-in
  ease-out
  ease-in-out
  linear

Notes:
  - triggered by state change (hover, focus, JS, etc.)
  - cannot animate properties that “jump” (e.g., display: none)


------------------------------------------------------
ANIMATION
------------------------------------------------------
Used for multi-step or repeated animations. More powerful
than transitions.

Shorthand:
  animation: name duration timing-function delay iteration-count direction fill-mode;

Example:
  animation-name: slideIn;
  animation-duration: 1s;
  animation-timing-function: ease-out;
  animation-delay: 0s;
  animation-iteration-count: 1;
  animation-direction: normal;
  animation-fill-mode: forwards;

@keyframes slideIn {
  from { transform: translateX(-100%); }
  to   { transform: translateX(0); }
}

Meaning:
  → Element slides in from the left over 1 second.

Animation properties:
  iteration-count: 
    - 1, 2, 5, infinite
  direction:
    - normal, reverse, alternate, alternate-reverse
  fill-mode:
    - none          → element resets after animation
    - forwards      → keeps final state
    - backwards     → applies initial state during delay
    - both

------------------------------------------------------
KEYFRAMES
------------------------------------------------------
Defines animation stages.

We can use:
  from / to
    - simple start & end states

  %
    - for intermediate states (25%, 50%, 75%, etc.)

Example:
  @keyframes bounce {
    0%   { transform: translateY(0);   }
    50%  { transform: translateY(-40px); }
    100% { transform: translateY(0);   }
  }

Notes:
  - allows complex movement patterns
  - can combine multiple transforms inside keyframes

*/
