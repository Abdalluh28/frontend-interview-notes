/*Tailwind CSS

tailwind CSS is a utility-first CSS framework that provides low-level utility classes
to build modern user interfaces.

utility-first CSS means that we can use small, reusable classes to style our components
instead of writing custom CSS for each component.

// install tailwind CSS using vite plugin from the documentation

we can style the text using: 
text-red-500, text-2xl, text-center, font-bold, font-semibold, uppercase, etc.

letter spacing using: tracking-widest, tracking-tight, etc.

we can style the background using: bg-gray-200, bg-red-500, etc.

we can style the padding and margin using: p-4, m-2, mt-4, mb-2, etc.

we can style the borders using: border border-gray-300, border-2, etc.

we can style the spacing using: space-x-4, space-y-2, etc.

about the responsive design:
tailwind CSS is mobile-first design, so when writing md:mt-4, 
it means that the margin-top will be 4 on medium screens and above,
and it will be 0 on small screens.

we can use flex box using: flex, flex-col, flex-row, items-center, justify-between, etc.

we can use grid layout using: grid, grid-cols-2, grid-cols-3, etc.
grid h-screen grid-rows-[auto,1fr,auto] // this means that the grid will have 3 rows,
// the first and the third row will be auto height, the second row will take the remaining height,

max-w-xl, max-w-2xl, etc. are used to set the maximum width of the container.

we can use the hover state using: hover:bg-gray-300, hover:text-gray-800, etc.
and add transition effects using: transition-colors, duration-300, etc.

in inputs we should use the focus state using: focus:outline-none, focus:ring 
to remove the default outline and add a ring around the input when it is focused.
we can also use placeholder: to style the placeholder of an input

in radio and checkbox inputs, we can use the accent color to change the color of the checked state,
using: accent-blue-500, accent-red-500, etc.


we can use apply to apply multiple classes to an element: (in index.css)
@layer components {
    .input {
        @apply border border-gray-300 rounded-lg px-4 py-2 w-full;
    }
}
but this technique is not recommended, because it is more like the old way of writing CSS.

so we can make custom components like Button.jsx, Input.jsx, etc. and use them in our app.

we can style the loading state using these classes:
inset-0 bg-slate-200/5 backdrop-blur-sm flex items-center justify-center z-50
to make the loader cover the whole screen with a blurred background and centered content.


we can configure the height screen to fit all devices dynamicly using: 
extend: {
    height: {
        'screen': '100dvh',
    },
}
in tailwind.config.js file, dvh not vh 
*/