import { useSelector } from 'react-redux';
import CreateUser from '../features/user/CreateUser.jsx';
import Button from './Button.jsx';

function Home() {

  const userName = useSelector(state => state.user.username);

  return (
    <div className='flex flex-col items-center justify-center  bg-gray-100'>
      <h1 className='text-4xl font-bold text-center mb-8'>
        The best pizza.
        <br />
        Straight out of the oven, straight to you.
      </h1>
      {userName ? (
        <Button to={'/menu'}>
          Continue ordering {userName}
        </Button>
      ) : (
        <div className='bg-white shadow-md rounded-lg p-6 max-w-md w-full'>
          <CreateUser />
        </div>
      )
      }
    </div >
  );
}

export default Home;
