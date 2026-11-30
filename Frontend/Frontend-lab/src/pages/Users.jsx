import { Link } from 'react-router-dom';
import { users } from '../data/users.js';
import Card from '../components/ui/Card.jsx';

export default function Users() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Users List</h1>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {users.map((user) => (
          <li key={user.id}>
            <Card className="space-y-3">
              <h2 className="text-xl font-semibold">{user.name}</h2>
              <p className="text-muted">{user.email}</p>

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