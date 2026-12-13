/*
date-fns
it's a library for working with dates

most of its functions are pure and imutable (no side effects, doesn't change the original date)

formatting:
format(date, formatString, options?)

const date = new Date();
const formattedDate = format(date, 'yyyy-MM-dd'); // '2022-01-01'

most common tokens:

yyyy: 4-digit year
yy: 2-digit year
M: Month
MM: Month with leading zero
MMM: Short month name (Jul)
MMMM: Long month name (July)
dd: 2-digit day
d: day
HH: 24-hour clock 00-23
hh: 12-hour clock 01-12 (using a for AM/PM)
mm: 2-digit minute
ss: 2-digit second
format(date, 'hh:mm a') -> "02:35 PM"

EEE: Short weekday name (Tue)
EEEE: Long weekday name (Tuesday)

examples: 

const date = new Date();
format(date, 'EEEE, yyyy-MM-dd'); // 'Tuesday, 2022-01-01'
format(date, 'EEEE, MMMM d, yyyy, HH:mm'); // 'Tuesday, January 1, 2022, 14:35'

to use words in the format function, wrap them in single quotes ''
format(date, "'today is' EEEE"); // 'today is Tuesday'


options:
locale: language and culture, format(date, 'MMMM', {locale: 'ar-EG'}) -> 'يوليو'
timeZone: timezone for the date
*/

/*
parse:

the format method works on dates, convert the date object to a string
but, the backend usually send the result as string
so, we need to convert this string to date object first, that's what parse does

there are 2 ways to do it:
parseISO: parse a string in ISO 8601 format
parse: parse a string in any format

ISO 8601 is an international standard for representing dates
parseISO works for database, APIs, GraphQL, etc.

parse is used when we get a string from the user
parse(dateString, formatString, referenceDate)

imagine we get a string: 04/05/2026
is it 4 May 2026 or 5 April 2026?
so we need to pass the format string

referenceDate is used to complete the missing parts of the date

parse('04/05/2026', 'MM/dd/yyyy', new Date()) -> 2026-04-05T00:00:00.000Z
parse('04/05/2026', 'dd/MM/yyyy', new Date()) -> 2026-05-04T00:00:00.000Z

we can use isValid(date) to check if the parsed date is valid

*/
/*
data manipulation:
any date manipulation returns a new date object

add():
we can add days, months, years, hours, minutes, or seconds

today = new Date();
future = add(today, {
    years: 1,    
    days: 1
})

there are also: addDays(), addMonths(), addYears(), etc
which are most common than general add()

same for sub(), and set()

startOfDay() returns the start of the day: 2022-01-01T00:00:00.000Z
endOfDay(), startOfMonth(), endOfMonth(), startOfYear(), endOfYear()

nextMonday(date), previousMonday(date), nextTuesday(date), etc

*/
