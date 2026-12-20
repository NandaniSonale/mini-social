import { useState } from "react";
import { api } from "../api";

export default function Login({ onLogin, onSignup, onBrowseFeed }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      localStorage.setItem("token", data.token);
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card card">
        <div className="brand-icon large">M</div>
        <h1>Welcome back</h1>
        <p>Log in to share and connect.</p>
        <form onSubmit={submit}>
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          {error && <div className="error">{error}</div>}
          <button className="primary full" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
        </form>
        <button className="text-button" onClick={onSignup}>New here? Create an account</button>
        <button className="text-button" onClick={onBrowseFeed}>View public feed</button>
      </section>
    </main>
  );
}
