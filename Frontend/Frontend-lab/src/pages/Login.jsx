import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");

  function handleLogin(e) {
    e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      alert("Please enter a valid email address.");
      return;
    }

    login(email.trim());
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Login</h1>

      <form onSubmit={handleLogin} className="space-y-4">
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-74 max-w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg placeholder:text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
        />
      <br />  <button
          type="submit"
          className="rounded bg-primary px-4 py-2 text-primary-contrast"
        >
          Login
        </button>
      </form>
    </div>
  );
}
