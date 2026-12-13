/* bookings

in the bookings table, we have cabinId and guestId
so when fetching bookings, we should fetch cabins and guests at the same time
by using the select function of supabase
select("*, cabins(*), guests(*)") this will return all cabins and guests info for each booking


for filter the bookings, we will filter them in the server not like the cabins(in the client) 
so when the filter variable changes, we want to refetch the data from the server
we will do so by adding this variable to the query key of the useQuery hook


for the pagination, we can get the number of bookings from the server
by using the count function of supabase in the select function
select("*", { count: "exact" })
this will return the number of bookings in a variable called count

and to get the bookings for the current page, we can use the range function of supabase
query.range(from, to)
we calculate the from and to values based on the current page and the number of bookings per page
and pass them to the range function

also for something constant like the PAGE_SIZE, we should put it in the constants file
so we can modify it in one place

after applying the pagination, 
we find that we need to wait for the data to load with every page change (if not in the cache)
here what prefetching comes into play


useBookings.js
what is prefetching?
prefetching is all about fetching some data that we know might become necessary
before we actually need to render it

we implement this by using the queryClient from useQueryClient hook
and calling the prefetchQuery function with the queryKey and the queryFn


*/

/*
useBooking.js
react query by default try to fetch the data 3 times if it is failed 
so we can change this by setting the retry to false in useQuery hook

useCheckin.js
we can invalidate the cache by passing {active: true} to the invalidateQueries function
instead of passing the queryKey. (they are the same, just for knowledge)

*/