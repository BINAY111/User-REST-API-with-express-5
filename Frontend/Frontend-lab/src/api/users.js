
import { users } from '../data/users.js';

// Fetch all users
export const fetchUsers = async () => {
  return [...users];
};

// Fetch a single user
export const fetchUser = async (id) => {
  const user = users.find(
    (user) => String(user.id) === String(id)
  );

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

// Create a new user
export const createUser = async (body) => {
  const newUser = {
    id: Date.now(),
    name: body.name,
    email: body.email,
    role: 'Student',
  };

  users.push(newUser);

  return newUser;
};
