import { GraduationCap } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "student@skillsmart.test", password: "Student@12345" });
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      await login(form.email.trim().toLowerCase(), form.password);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err, "Login failed"));
    }
  }

  return <AuthShell title="Sign in" subtitle="Track skills, discover jobs, and plan your learning.">
    <form onSubmit={submit} className="space-y-4">
      {error && <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      <input className="field" placeholder="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input className="field" placeholder="Password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <button className="btn-primary w-full" type="submit">Sign in</button>
      <p className="text-center text-sm text-slate-500">New student? <Link className="font-semibold text-brand-700" to="/register">Create account</Link></p>
    </form>
  </AuthShell>;
}

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", careerGoal: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        careerGoal: form.careerGoal.trim()
      });
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err, "Registration failed"));
    } finally {
      setSubmitting(false);
    }
  }

  return <AuthShell title="Create account" subtitle="Start with a career goal and build toward it.">
    <form onSubmit={submit} className="space-y-4">
      {error && <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      <input className="field" placeholder="Full name" required minLength="2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input className="field" placeholder="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input className="field" placeholder="Password" type="password" required minLength="8" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <input className="field" placeholder="Career goal" value={form.careerGoal} onChange={(e) => setForm({ ...form, careerGoal: e.target.value })} />
      <button className="btn-primary w-full" type="submit" disabled={submitting}>
        {submitting ? "Creating account..." : "Create account"}
      </button>
      <p className="text-center text-sm text-slate-500">Already registered? <Link className="font-semibold text-brand-700" to="/login">Sign in</Link></p>
    </form>
  </AuthShell>;
}

function getErrorMessage(err, fallback) {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.message === "Network Error") {
    return "Cannot connect to the backend. Please start the server and try again.";
  }
  return err.message || fallback;
}

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-7 flex items-center gap-3">
          <span className="rounded-md bg-brand-600 p-3 text-white"><GraduationCap /></span>
          <div>
            <p className="text-sm font-bold text-brand-700 dark:text-brand-100">SkillQuest</p>
            <h1 className="text-2xl font-bold text-slate-950 dark:text-white">{title}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
