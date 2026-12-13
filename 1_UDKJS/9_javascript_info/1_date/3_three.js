/*
to comapre dates: 
isBefore(date1, date2), isAfter(), isSameDay(), isToday(),
isYesterday(), isTomorrow(), isMonday()
all of these funcitons return true or false

compareAsc(date1, date2), compareDesc(date1, date2)
they return -1, 0, 1 (used for sorting)
sessions.sort((a,b) => compareAsc(a.date, b.date))


to get difference between two dates:
differenceInDays(date1, date2), differenceInMonths(), differenceInWeeks()
all of these functions return a number

note: differenceInDays measures the number of days based on 24-hour passed or not
differenceInDays('2022-01-01T23:58', '2022-01-02T00:00') -> 0 (2 minutes passed)
differenceInCalendarDays() measures the number of days based on the calendar only
differenceInBusinessDays() measures the number of business days

intervals:
to use any interval function, we need to pass an interval object has start and end properties
const interval = {
    start: new Date(''),
    end: new Date('')
}

isWithinInterval(date, interval), areIntervalsOverlapping(interval1, interval2)
eachDayOfInterval(interval)
clamp(date, interval) clamps the date to the interval

real-world example: 
const interval = {
    start: startOfMonth(new Date()),
    end: endOfMonth(new Date())
}
const days = eachDayOfInterval(interval);
days.map(...) // calendar days


relative time:
they solve the problem of "How far is this date from another date?"
2 hours age, 3 days ago, etc

formatDistance(date1, date2, options?)

const date = new Date();
const formattedDate = formatDistance(date, new Date(), {
    addSuffix: true
})
addSuffix is used to add "ago" or "in" (3 day age, in 3 days)

formatDistanceToNow(date, options?) 
to get the relative time to the current date instead of writing it manually

formatRelative(date, baseDate, options?)
possible outputs: today at 3:00 PM, yesterday at 10:15 AM, last Friday at 2:00 PM
*/
