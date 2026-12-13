const data = [
  {
    id: 1,
    title: "The Lord of the Rings",
    publicationDate: "1954-07-29",
    author: "J. R. R. Tolkien",
    genres: [
      "fantasy",
      "high-fantasy",
      "adventure",
      "fiction",
      "novels",
      "literature",
    ],
    hasMovieAdaptation: true,
    pages: 1216,
    translations: {
      spanish: "El señor de los anillos",
      chinese: "魔戒",
      french: "Le Seigneur des anneaux",
    },
    reviews: {
      goodreads: {
        rating: 4.52,
        ratingsCount: 630994,
        reviewsCount: 13417,
      },
      librarything: {
        rating: 4.53,
        ratingsCount: 47166,
        reviewsCount: 452,
      },
    },
  },
  {
    id: 2,
    title: "The Cyberiad",
    publicationDate: "1965-01-01",
    author: "Stanislaw Lem",
    genres: [
      "science fiction",
      "humor",
      "speculative fiction",
      "short stories",
      "fantasy",
    ],
    hasMovieAdaptation: false,
    pages: 295,
    translations: {},
    reviews: {
      goodreads: {
        rating: 4.16,
        ratingsCount: 11663,
        reviewsCount: 812,
      },
      librarything: {
        rating: 4.13,
        ratingsCount: 2434,
        reviewsCount: 0,
      },
    },
  },
  {
    id: 3,
    title: "Dune",
    publicationDate: "1965-01-01",
    author: "Frank Herbert",
    genres: ["science fiction", "novel", "adventure"],
    hasMovieAdaptation: true,
    pages: 658,
    translations: {
      spanish: "",
    },
    reviews: {
      goodreads: {
        rating: 4.25,
        ratingsCount: 1142893,
        reviewsCount: 49701,
      },
    },
  },
  {
    id: 4,
    title: "Harry Potter and the Philosopher's Stone",
    publicationDate: "1997-06-26",
    author: "J. K. Rowling",
    genres: ["fantasy", "adventure"],
    hasMovieAdaptation: true,
    pages: 223,
    translations: {
      spanish: "Harry Potter y la piedra filosofal",
      korean: "해리 포터와 마법사의 돌",
      bengali: "হ্যারি পটার এন্ড দ্য ফিলোসফার্স স্টোন",
      portuguese: "Harry Potter e a Pedra Filosofal",
    },
    reviews: {
      goodreads: {
        rating: 4.47,
        ratingsCount: 8910059,
        reviewsCount: 140625,
      },
      librarything: {
        rating: 4.29,
        ratingsCount: 120941,
        reviewsCount: 1960,
      },
    },
  },
  {
    id: 5,
    title: "A Game of Thrones",
    publicationDate: "1996-08-01",
    author: "George R. R. Martin",
    genres: ["fantasy", "high-fantasy", "novel", "fantasy fiction"],
    hasMovieAdaptation: true,
    pages: 835,
    translations: {
      korean: "왕좌의 게임",
      polish: "Gra o tron",
      portuguese: "A Guerra dos Tronos",
      spanish: "Juego de tronos",
    },
    reviews: {
      goodreads: {
        rating: 4.44,
        ratingsCount: 2295233,
        reviewsCount: 59058,
      },
      librarything: {
        rating: 4.36,
        ratingsCount: 38358,
        reviewsCount: 1095,
      },
    },
  },
];


function getBooks() {
  return data;
}

function getBook(id) {
  return data.find((d) => d.id === id);
}

const books = getBooks();
const book = getBook(1);

/* Destructuring: 

const {title, author, genres} = book

console.log(title, author)

const [primaryGenre, secondaryGenre] = genres
console.log(primaryGenre, secondaryGenre)

*/

/* rest operator:

const {title, author, genres, ...rest} = book

console.log(rest)

*/

/* spread operator:

const newGenres = ["epic fantasy", ...genres]
console.log(newGenres)  

const updatedBook = {
  ...book,
  moviePublicationDate: "2001-12-19",
  pages: 1216,
}
console.log(updatedBook)

*/

/* template literals: ``

const summary = `${title}, written by ${author}, is a ${genres.join(
  ", "
)} book with ${rest.pages} pages. It was published on ${rest.publicationDate.split('-')[0]}.`;
summary
*/


/* falsey values: 0, '', undefined, null
  
  console.log(0 && "Some string") // 0
  console.log(1 && "Some string") // Some string

  console.log(0 || "Some string") // Some string
  console.log(1 || "Some string") // 1

  nullish coalescing operator (??):
    will return the right side if the left side is null or undefined
    console.log(0 ?? "Some string") // 0
    console.log(null ?? "Some string") // Some string
*/

/* 
const book = getBook(3);

function getReviewCount(book) {

  // first check if librarything exists, then check if reviewsCount exists, if not return 0
  const librarything = book.reviews.librarything?.reviewsCount ?? 0; 

  const goodreads = book.reviews.goodreads?.reviewsCount ?? 0;

  return librarything + goodreads;
  
}

console.log(getReviewCount(book))

*/


/* map, filter, reduce 

these are higher order functions that take a function as an argument
do not mutate the original array, instead return a new array

const titles = books.map( book => book.title)

const fantasyBooks = books.filter( book => book.genres.includes('fantasy'))

const totalPages = books.reduce((acc, book) => acc + book.pages, 0)


sort function mutates the original array 

const arr = [3, 7, 1, 9, 6]
const sorted = arr.sort((a, b) => a - b)

sorted; // [1, 3, 6, 7, 9]
arr;    // [1, 3, 6, 7, 9]


to prevent origianl array from being sorted, use slice() to sort a copy of the array 
  const sorted = arr.slice().sort((a, b) => a - b)
*/


/* promises: 

fetch('https://jsonplaceholder.typicode.com/todos/1')
.then(res => res.json())
.then(data => console.log(data))

console.log('Ali') // this will run before the fetch request is completed


async function getPosts() {
  const res = await fetch('https://jsonplaceholder.typicode.com/posts')
  const data = await res.json()

  console.log(data)

  console.log('Ali') // this will run after the fetch request is completed
}

getPosts()
console.log('Abdo') // this will run before the fetch request is completed

the return from async functions is a promise not the actual data
*/


/*splice, slice, split

splice: mutates the original array, removes elements from the array
const arr = [1, 2, 3, 4, 5]
arr.splice(1, 2) // removes 2 elements from index 1
arr.splice(1, 2, 6, 7) // removes 2 elements from index 1 and inserts 6 and 7


slice: does not mutate the original array, returns a new array
const arr = [1, 2, 3, 4, 5]
const sliced = arr.slice(1, 3) // returns a new array with elements from index 1 to 3 (3 not included)


split: splits a string into an array of substrings
const str = 'hello world'
const splitted = str.split(' ') // returns ['hello', 'world']


*/