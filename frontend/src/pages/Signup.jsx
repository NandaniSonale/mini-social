import { useState } from "react";
import { api } from "../api";

export default function Signup({ onSignup, onLogin, onBrowseFeed }) {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api("/auth/signup", {
        method: "POST",
        body: JSON.stringify(form),
      });
      localStorage.setItem("token", data.token);
      onSignup(data.user);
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
        <h1>Create account</h1>
        <p>Join Mini Social in one minute.</p>
        <form onSubmit={submit}>
          <label>Username<input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} minLength="2" maxLength="30" required /></label>
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength="6" required /></label>
          {error && <div className="error">{error}</div>}
          <button className="primary full" disabled={loading}>{loading ? "Creating..." : "Sign up"}</button>
        </form>
        <button className="text-button" onClick={onLogin}>Already have an account? Login</button>
        <button className="text-button" onClick={onBrowseFeed}>View public feed</button>
      </section>
    </main>
  );
}
