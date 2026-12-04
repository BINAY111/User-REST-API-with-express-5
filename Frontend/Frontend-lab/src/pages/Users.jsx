
import { useState } from 'react';
import { Link } from 'react-router-dom';

import Card from '../components/ui/Card.jsx';
import { useUsers } from '../hooks/useUsers.js';
import { useCreateUser } from '../hooks/useCreateUser.js';

export default function Users() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const {
    data,
    isPending,
    isError,
    error,
    refetch,
  } = useUsers();

  const createUserMutation = useCreateUser();

  const users = Array.isArray(data)
    ? data
    : data?.data ?? [];

  async function handleSubmit(e) {
    e.preventDefault();

    createUserMutation.mutate(
      {
        name: name.trim(),
        email: email.trim(),
      },
      {
        onSuccess: () => {
          setName('');
          setEmail('');
        },
      }
    );
  }

  if (isPending) {
    return <p>Loading users...</p>;
  }

  if (isError) {
    return (
      <div className="space-y-3">
        <p className="text-red-500">
          {error.message}
        </p>

        <button onClick={() => refetch()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <h1 className="text-3xl font-bold">
        Users List
      </h1>

      {/* Add User Form */}
      <Card className="space-y-4">
        <h2 className="text-xl font-semibold">
          Add User
        </h2>

        <form onSubmit={handleSubmit} className="space-y-3">

          <input
            type="text"
            placeholder="Enter name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full rounded-lg border border-line bg-surface px-3 py-2"
          />

          <input
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-lg border border-line bg-surface px-3 py-2"
          />

          <button
            type="submit"
            disabled={createUserMutation.isPending}
            className="rounded bg-primary px-4 py-2 text-primary-contrast disabled:opacity-50"
          >
            {createUserMutation.isPending
              ? 'Adding...'
              : 'Add User'}
          </button>

          {createUserMutation.isError && (
            <p className="text-sm text-red-500">
              {createUserMutation.error.message}
            </p>
          )}

        </form>
      </Card>

      {/* Users List */}
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

        {users.map((user) => (
          <li key={user.id}>
            <Card className="space-y-3">

              <h2 className="text-xl font-semibold">
                {user.name}
              </h2>

              <p className="text-muted">
                {user.email}
              </p>

              <Link
                to={`/users/${user.id}`}
                className="inline-block text-primary underline"
              >
                View Details
              </Link>

            </Card>
          </li>
        ))}

      </ul>

    </div>
  );
}
