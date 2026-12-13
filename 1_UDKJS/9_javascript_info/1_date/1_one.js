/*
date and time

const date = new Date();
return the current date and time

methods: 

getFullYear() 4-digit year (not getYear)
getMonth() 0-11, 0 for january, 11 for december
getDate() current day of the month 1-31
getDay() 0-6, 0 for sunday, 6 for saturday
getHours()
getMinutes()
getSeconds()
getMilliseconds()
getTime() number of milliseconds since 1970

all these getter methods have setters as well
also, it autocorrect the month and day if they are out of range

let date = new Date('2022-0-32'); day 32 of january will be set to 1st of february
console.log(date); // 2022-01-01T00:00:00.000Z

let date = new Date('2022-0-31');
date.setDate(date.getDate() + 1); // add 1 day

date.setDate(0); // min day is 1, so it set the day to the last day of the previous month


another way to get current date
const now = Date.now(); // number of milliseconds since 1970
it's better as it doesn't create a new object

date to string
date.toString() // 'Mon Jan 01 2022 00:00:00 GMT+0000 (Greenwich Mean Time)'
date.toISOString() // '2022-01-01T00:00:00.000Z'

string to date
date.parse() // parse a date string and return the number of milliseconds since 1970
date.parse('2022-01-01') // 1640995200000

toLocaleString(), toLocaleDateString(), toLocaleTimeString()
are used to format the date (parameters: locale, options)

date.toLocaleString() // '1/1/2022, 12:00:00 AM'
date.toLocaleDateString() // '1/1/2022'
date.toLocaleTimeString() // '12:00:00 AM'

options = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    timeZoneName: 'short'
}

date.toLocaleString('ar-EG', options) // 'الأحد, 1 يناير 2022, 12:00:00 ص' 

*/
