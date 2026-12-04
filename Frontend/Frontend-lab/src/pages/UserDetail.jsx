
import { Link, useParams } from 'react-router-dom';
import { useUser } from '../hooks/useUsers.js';

export default function UserDetail() {
  const { id } = useParams();

  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useUser(id);

  // Loading state
  if (isPending) {
    return <p role="status">Loading user details...</p>;
  }

  // Error state
  if (isError) {
    return (
      <div>
        <p role="alert">Failed: {error.message}</p>

        <button onClick={() => refetch()}>
          Retry
        </button>

        <Link to="/users">Back to Users</Link>
      </div>
    );
  }

  // Handle API response
  const user = data.data ?? data;

  // User not found
  if (!user || !user.id) {
    return (
      <div>
        <h1>User Not Found</h1>
        <Link to="/users">Back to Users</Link>
      </div>
    );
  }

  return (
    <div>
      {isFetching && <small>Refreshing...</small>}

      <h1>User Details</h1>

      <p>ID: {user.id}</p>
      <p>Name: {user.name}</p>
      <p>Email: {user.email}</p>
      <p>Role: {user.role}</p>

      <Link to="/users">Back to Users</Link>
    </div>
  );
}
