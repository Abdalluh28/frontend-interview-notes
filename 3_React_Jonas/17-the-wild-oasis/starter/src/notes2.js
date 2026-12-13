/* supabase

Supabase is a backend as a service (BaaS) platform 
that allows developers to quickly build applications with a PostgreSQL database

automatically creates a database and API so we can easily request and receive data from the server.



in this project, we will need 5 tables: bookings, cabins, guests, settings, and users.

the bookings table will store information about the bookings made by users.
means, which user booked which cabin, so it is obviously a many-to-many relationship.
with a foreign key to the users table and a foreign key to the cabins table.
we aleardy know this from sql.


we can change the row level security (RLS) policies (for now)  
by editing the policies in the authentication section -> Policies tab.

and we can access the APIs from the supabase dashboard -> API docs
there, we can see the APIs for each table like get, post, put, delete, etc.



to connect to supabase from the react app, we need to install the supabase-js package.
then copy the code from API docs 
paste it in a file called supabase.js in the services folder (recommended for better organization).


with activation for row-level security (RLS) policies,
any one have the supabase key can do only whatever we allow in the policies.
till now, we have only one policy that allows the user to select all rows from the bookings table.



we can upload images to the storage section in the supabase dashboard.
by creating a new bucket.


*/


/* React query


React query is a library that allows us to fetch data from the server in a more efficient way.
handles the server state, which is the data that comes from the server like users, cabins, etc.


props: 
1. the data is cached, so we don't need to fetch it again if it is already in the cache.
2. it handles the loading and error states for us.
3. it enables us to refetch the data when the component mounts or when the user clicks
the refetch button.
4. provides a way to prefetch the data when the user navigates to the page. (like the pagination)



to use react query, we need to install the react-query package. (npm install @tanstack/react-query)
then we need to wrap the App component with the QueryClientProvider component
and pass the queryClient instance to it as the client.
queryClient = new QueryClient();
<QueryClientProvider client={queryClient}> <App /> </QueryClientProvider>


we can pass some options to the queryClient component (queryClient = new QueryClient({}))
like staleTime which is the time in milliseconds that the data will be cached.
after this time, the data will be refetched again.

if we set it to 0, it will consider this data as stale always
and will refetch it every time we go to another tab


it also have a devtools that we can use to debug the queries like what in Redux 
but here it is a package not a browser extension.
npm i @tanstack/react-query-devtools then use it as a component inside the QueryClientProvider
<ReactQueryDevtools initialIsOpen={false} />
*/


/*
changes from v4 on v5: isLoading is now isPending, cahceTime is now gcTime
this is for the course only, as joans used v4 in the course.


to get the data from the server, we need to use the useQuery hook. (CabinTable.jsx)
it has an object of 2 parameters: queryKey and queryFn.

queryKey is an array of strings that is used to uniquly identify the query (for devtools and caching).
so when we use the same queryKey, it will return the cached data if it exists.

queryFn is a function that is used to fetch the data from the server.
it returns an object with many properties like data, error, isPending, refetch, status, etc.


to edit or delete any row we need to allow this in the policies.

to delete a row, we use the useMutation hook. (CabinRow.jsx)
it has an object of 2 parameters: mutationFn and onSuccess.
mutationFn is a function that is used to post/delete/put/etc the row from the server.
onSuccess is a callback function that is called when the mutation is successful.
it can be used to refetch the data or show a success message.

useMutation returns an object with many properties like the mutate function, isPending, error, etc.
we can use the mutate function to call the mutation function and pass the id of the row to delete.
onClick = {() => mutate(id)} 
this will call the mutation function and delete the row from the server.

after that, we can use the onSuccess function to refetch the data or show a success message.
on the onSuccess function, we can use the queryClient to refetch the data.
using queryClient.invalidateQueries and pass the queryKey of the query we want to refetch.

we have access to the queryClient using the useQueryClient hook.


useMutation also has another parameter called onError function 
that will be called if the mutation fails.
*/
