/*
======================================================
                  WHAT IS CSS?
======================================================

CSS = Cascading Style Sheets
→ A stylesheet language used to control the presentation (layout, colors, spacing, fonts)
  of HTML documents.

Types of CSS:
1. Inline CSS    → written inside an element’s style="" attribute
2. Internal CSS  → written inside <style> in the HTML <head>
3. External CSS  → written in a separate .css file and linked with <link>

*/

/*

======================================================
                  CSS SELECTORS
======================================================

1. Universal Selector (*)
    * { color: blue; }
    → Applies to ALL elements.


2. Type Selector (element selector)
    p { font-size: 16px; }
    → Targets all <p> elements.


3. Class Selector (.className)
    .highlight { background: yellow; }
    → Targets all elements with class="highlight"
    → Has higher specificity than type selectors.


4. ID Selector (#idName)
    #header { font-weight: bold; }
    → Targets the element with id="header"
    → Very high specificity (avoid overusing IDs in CSS).


5. Attribute Selector ([attribute=value])
    a[target="_blank"] { color: red; }
    → Targets elements matching the given attribute.


6. Descendant Selector (ancestor descendant)
    div p { margin-bottom: 10px; }
    → Targets <p> inside <div> (any level deep).


7. Child Selector (parent > child)
    div > p { margin-bottom: 10px; }
    → Targets only direct children.


8. Adjacent Sibling Selector (element + element)
    p + p { margin-top: 20px; }
    → Targets element immediately after another element.


9. General Sibling Selector (element ~ element)
    h2 ~ p { color: green; }
    → Targets all later siblings (not just the next one).


10. Pseudo-class Selector (element:pseudo-class)
    a:hover { text-decoration: underline; }
    → Represents a specific state of an element.


11. Pseudo-element Selector (element::pseudo-element)
    p::first-letter { font-size: 200%; }
    → Styles a part of an element (first letter, first line, before, after).


12. Grouping Selector (selector1, selector2, ...)
    h1, h2, h3 { margin-bottom: 15px; }
    → Apply same style to multiple selectors.

*/

/*

======================================================
                  COLORS IN CSS
======================================================

1. Named Colors
   red, blue, green, white, black, etc.

2. Hexadecimal (#RRGGBB)
   #FF0000 (red), #00FF00 (green), #0000FF (blue)

3. RGB
   rgb(255, 0, 0)

4. RGBA (with transparency)
   rgba(255, 0, 0, 0.5)

5. HSL (hue, saturation, lightness)
   hsl(0, 100%, 50%) → red


*/

/*

======================================================
                  UNITS & SIZES
======================================================

1. Absolute Units (fixed, not responsive)
   px → common in web design (the only absolute unit commonly used in web design)
   in → inches
   cm → centimeters
   mm → millimeters
   pt → points
   pc → picas
   (Only px is used regularly in practice)

------------------------------------------------------

2. Relative Units (responsive)
   em   → relative to parent font-size  
   rem  → relative to root (html) font-size  
   vw   → 1% of viewport width  
   vh   → 1% of viewport height  
   vmin → the smaller of vw or vh  
   vmax → the larger of vw or vh  
   ch   → width of the “0” character in the current font

em vs rem:
- em depends on parent element
- rem depends on root element
- Use em for component sizing
- Use rem for global, consistent typography

------------------------------------------------------

Viewport units (vw, vh):
- Good for responsive layouts
- vw may cause horizontal overflow because 100vw includes scrollbar width
  → width: calc(100vw - 16px)
  → or use width: 100% to avoid issue

------------------------------------------------------

3. Percentage (%)
- Relative to parent element
- Used for widths, heights (sometimes), margins, padding, etc.

*/
