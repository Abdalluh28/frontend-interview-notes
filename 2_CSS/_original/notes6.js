/*
======================================================
                      PSEUDO
======================================================

Pseudo-classes and pseudo-elements allow you to style 
specific states of elements or specific parts of elements 
without adding extra HTML.

------------------------------------------------------
PSEUDO-CLASSES (:) 
------------------------------------------------------
Pseudo-classes define a *state* of an element.

Examples:
  :hover        → mouse over
  :focus        → element is focused (keyboard or click)
  :active       → element is being clicked
  :visited      → visited link
  :first-child  → first child of a parent
  :last-child   → last child of a parent
  :nth-child()  → element based on position
  :checked      → for checkboxes/radios
  :disabled     → disabled form controls

Usage:
  button:hover { background: #ddd; }


------------------------------------------------------
PSEUDO-ELEMENTS (::)
------------------------------------------------------
Pseudo-elements select *part* of an element.

Examples:
  ::before      → insert content before element
  ::after       → insert content after element
  ::first-letter → first letter of element
  ::first-line   → first line of text
  ::selection    → selected text (highlight)

Usage:
  p::before {
    content: "Note: ";
    font-weight: bold;
  }

Notes:
- Must use "content" when using ::before or ::after
- Pseudo-elements do NOT exist in the DOM


------------------------------------------------------
:is() PSEUDO-CLASS
------------------------------------------------------
- Groups selectors into one.
- Helps avoid repetition (DRY principle).

Example:
  p:is(.class1, .class2) {
    color: blue;
  }

Equivalent to:
  p.class1,
  p.class2 {
    color: blue;
  }

Specificity:
- Specificity = the most specific selector inside :is()


------------------------------------------------------
:where() PSEUDO-CLASS
------------------------------------------------------
- Works like :is()
- BUT specificity = *0*, always

Useful for global styling with no specificity conflicts.

Example:
  :where(section p) {
    margin-bottom: 1rem;
  }


------------------------------------------------------
:not() PSEUDO-CLASS
------------------------------------------------------
- Selects all elements that DO NOT match a selector.

Example:
  a:not(.external) {
    color: blue;
  }

Useful for excluding specific items from a shared style.


------------------------------------------------------
:nth-child() PSEUDO-CLASS
------------------------------------------------------
- Selects children based on index (1-indexed).

Examples:
  li:nth-child(2)       → second element
  li:nth-child(even)    → even elements
  li:nth-child(odd)     → odd elements
  li:nth-child(3n + 1)  → 1, 4, 7, 10...

Usage:
  ul li:nth-child(2) {
    font-weight: bold;
  }


------------------------------------------------------
::before & ::after
------------------------------------------------------
Used to inject content before or after an element.

Example:
  p::after {
    content: " ✔";
    color: green;
  }

Common use cases:
- Adding icons
- Creating badges
- Decorative elements
- Custom checkboxes/radios
- Tooltips

*/

/*
======================================================
                      VARIABLES
======================================================

CSS Variables (Custom Properties) allow you to store reusable values 
that can be used throughout your stylesheet.

They make your code:
  - more maintainable
  - easier to update
  - consistent across the whole project


------------------------------------------------------
DECLARING VARIABLES
------------------------------------------------------
Variables are usually defined inside :root so they can be 
used globally.

Example:
  :root {
    --primary: #007bff;
    --secondary: #6c757d;
    --radius: 8px;
    --spacing: 1rem;
  }

Notes:
- Variable names MUST start with `--`
- :root is similar to the <html> element but has higher specificity


------------------------------------------------------
USING VARIABLES
------------------------------------------------------
Use the var() function:

Example:
  body {
    background-color: var(--primary);
    color: var(--secondary);
    padding: var(--spacing);
    border-radius: var(--radius);
  }


------------------------------------------------------
FALLBACK VALUES
------------------------------------------------------
If a variable is not defined, the fallback is used:

Example:
  color: var(--nonexistent, black);


------------------------------------------------------
SCOPED VARIABLES
------------------------------------------------------
Variables can be overridden inside components:

Example:
  .card {
    --primary: #ff6600;  // override 
    background: var(--primary);
  }

Inside .card, --primary = #ff6600
Outside .card, --primary = #007bff


------------------------------------------------------
DYNAMIC THEMING
------------------------------------------------------
Variables are great for themes:

.light-theme {
  --bg: white;
  --text: black;
}

.dark-theme {
  --bg: black;
  --text: white;
}

Usage:
  body {
    background: var(--bg);
    color: var(--text);
  }


------------------------------------------------------
JS INTERACTION (optional knowledge)
------------------------------------------------------
Variables can be changed via JavaScript:

document.documentElement.style
  .setProperty('--primary', '#ff0000');

This allows:
  - theme toggles
  - dynamic components
  - user-customized settings

*/

