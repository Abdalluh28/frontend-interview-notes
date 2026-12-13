// Run with: node 4_four.js
// Array methods (notes from javascript.info)
// The interview angle: which methods MUTATE, what each RETURNS,
// and the sort/NaN/empty-reduce traps.

/* ============================================================
   1. MUTATE vs NEW ARRAY  <- the most asked part (React state!)

   MUTATE the original:  push pop shift unshift splice sort reverse fill
   RETURN a new array:   slice concat map filter flat
                         toSorted toReversed toSpliced with (ES2023)

   In React state you must NOT mutate: use [...arr].sort() or
   arr.toSorted(), never arr.sort() on state.

   Return values:
   push/unshift -> new LENGTH          pop/shift -> the REMOVED element
   splice       -> ARRAY of removed    sort/reverse -> the SAME array
   ============================================================ */

console.log("--- 1. mutate vs new ---");
{
    const arr = [1, 2, 3];
    console.log(arr.push(4, 5)); // 5  (new length, not the array)
    console.log(arr.pop());      // 5
    console.log(arr.shift());    // 1
    console.log(arr.unshift(0)); // 4
    console.log(arr);            // [ 0, 2, 3, 4 ]

    const removed = arr.splice(1, 2, "a", "b", "c"); // start index, deleteCount, ...items to add instead
    console.log(removed, arr); // [ 2, 3 ] [ 0, 'a', 'b', 'c', 4 ]

    const nums = [3, 1, 2];
    const sorted = nums.sort();
    console.log(sorted === nums); // true -> sort returns the SAME array

    const orig = [3, 1, 2];
    console.log(orig.toSorted(), orig); // [ 1, 2, 3 ] [ 3, 1, 2 ]
    console.log(orig.with(0, 99), orig); // [ 99, 1, 2 ] [ 3, 1, 2 ]
}

/* ============================================================
   2. sort() DEFAULT IS STRING ORDER

   Without a compare function, items are converted to STRINGS and
   compared by UTF-16 code units. So 10 comes before 2.
   Compare fn returns: negative -> a first, positive -> b first, 0 -> keep.
   numbers asc: (a, b) => a - b     strings: (a, b) => a.localeCompare(b)
   objects:     (a, b) => a.price - b.price
   ============================================================ */

console.log("--- 2. sort ---");
{
    console.log([1, 10, 2, 21].sort());                // [ 1, 10, 2, 21 ]
    console.log([1, 10, 2, 21].sort((a, b) => a - b)); // [ 1, 2, 10, 21 ]
    console.log([1, 10, 2, 21].sort((a, b) => b - a)); // [ 21, 10, 2, 1 ]
    console.log(["b", "a", "C"].sort());               // [ 'C', 'a', 'b' ]  uppercase first
    console.log(["b", "a", "C"].sort((a, b) => a.localeCompare(b))); // [ 'a', 'b', 'C' ]
}

/* ============================================================
   3. SEARCHING

   indexOf / lastIndexOf -> index or -1, uses ===
   includes              -> boolean, uses SameValueZero
   find / findIndex      -> first match by a callback (undefined / -1)
   findLast / findLastIndex -> same, from the end
   some / every          -> boolean, STOP early

   WATCH OUT: indexOf can't find NaN (NaN !== NaN), includes can.
   WATCH OUT: every on an EMPTY array is true, some is false.
   ============================================================ */

console.log("--- 3. searching ---");
{
    const arr = [1, NaN, 3];
    console.log(arr.indexOf(NaN), arr.includes(NaN)); // -1 true

    const users = [{ id: 1 }, { id: 2 }];
    console.log(users.find((u) => u.id === 2));      // { id: 2 }
    console.log(users.find((u) => u.id === 9));      // undefined
    console.log(users.findIndex((u) => u.id === 9)); // -1

    console.log([].every((x) => x > 100), [].some((x) => x > 100)); // true false
}

/* ============================================================
   4. map / filter / forEach / reduce

   map     -> new array, SAME length
   filter  -> new array, items where callback is truthy ([] if none)
   forEach -> returns undefined, only side effects, can't break
   reduce  -> one value; without initialValue starts from arr[0]

   WATCH OUT: reduce on an EMPTY array with no initialValue ->
   TypeError: Reduce of empty array with no initial value.
   Always pass an initialValue in interviews.
   WATCH OUT: ["1","2","3"].map(parseInt) -> [ 1, NaN, NaN ]
   map passes (item, index), so parseInt("2", 1) is NaN.
   ============================================================ */

console.log("--- 4. map / filter / forEach / reduce ---");
{
    const arr = [1, 2, 3, 4];
    console.log(arr.map((x) => x * 2));        // [ 2, 4, 6, 8 ]
    console.log(arr.filter((x) => x > 10));    // []
    console.log(arr.forEach((x) => x));        // undefined
    console.log(arr.reduce((acc, x) => acc + x, 0)); // 10

    try {
        [].reduce((a, b) => a + b);
    } catch (e) {
        console.log(e.name, "-", e.message); // TypeError - Reduce of empty array with no initial value
    }
    console.log(["1", "2", "3"].map(parseInt)); // [ 1, NaN, NaN ]

    // group by with reduce (common interview task)
    const items = [{ cat: "fruit", n: "apple" }, { cat: "veg", n: "kale" }, { cat: "fruit", n: "fig" }];
    const grouped = items.reduce((acc, it) => {
        (acc[it.cat] ??= []).push(it.n);
        return acc;
    }, {});
    console.log(grouped); // { fruit: [ 'apple', 'fig' ], veg: [ 'kale' ] }
}

/* ============================================================
   5. OTHERS

   slice(start, end)  -> shallow copy, end NOT included, negatives OK
   concat(...)        -> new array; array args are flattened 1 level
   join(sep) / str.split(sep)  (default join separator is ",")
   Array.isArray(x)   -> the right way (typeof [] is 'object')
   Array.from(iterable or {length}, mapFn)

   WATCH OUT: delete arr[1] leaves a HOLE, length stays the same.
   Use splice / filter instead.
   [SKIP] reduceRight, lastIndexOf, copyWithin
   ============================================================ */

console.log("--- 5. others ---");
{
    const arr = [1, 2, 3, 4, 5];
    console.log(arr.slice(1, 3), arr.slice(-2)); // [ 2, 3 ] [ 4, 5 ]
    console.log([1, 2].concat([3, 4], 5, [[6]])); // [ 1, 2, 3, 4, 5, [ 6 ] ]
    console.log([1, 2, 3].join(), [1, 2, 3].join(" - ")); // 1,2,3 1 - 2 - 3
    console.log(typeof [], Array.isArray([])); // object true
    console.log(Array.from({ length: 3 }, (_, i) => i * 10)); // [ 0, 10, 20 ]
    console.log(Array.from(new Set([1, 1, 2]))); // [ 1, 2 ]  dedupe

    const holes = [1, 2, 3];
    delete holes[1];
    console.log(holes, holes.length); // [ 1, <1 empty item>, 3 ] 3
}
