import {
  BarChart3,
  BookOpen,
  Briefcase,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Moon,
  Shield,
  Sun,
  User,
  Wrench
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem("skillmatch_theme") === "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("skillmatch_theme", dark ? "dark" : "light");
  }, [dark]);

  const links = [
    ["Dashboard", "/", LayoutDashboard],
    ["Skills", "/skills", Wrench],
    ["Jobs", "/jobs", Briefcase],
    ["Resume Jobs", "/resume-jobs", FileText],
    ["Guidance", "/guidance", BookOpen],
    ["Profile", "/profile", User]
  ];
  if (user?.role === "admin") links.push(["Admin", "/admin", Shield]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white px-4 py-5 dark:border-slate-800 dark:bg-slate-900 lg:block">
        <div className="flex items-center gap-3 px-2">
          <span className="rounded-md bg-brand-600 p-2 text-white"><GraduationCap size={24} /></span>
          <div>
            <p className="text-sm font-bold leading-tight">SkillQuest</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Career Game</p>
          </div>
        </div>
        <nav className="mt-8 space-y-1">
          {links.map(([label, to, Icon]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
                  isActive
                    ? "bg-brand-50 text-brand-700 dark:bg-brand-700/20 dark:text-brand-100"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`
              }
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Welcome back</p>
              <h1 className="text-lg font-bold">{user?.name}</h1>
            </div>
            <div className="flex items-center gap-2">
              <button className="btn-secondary h-10 w-10 px-0" onClick={() => setDark((value) => !value)} title="Toggle dark mode">
                {dark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button
                className="btn-secondary h-10 w-10 px-0"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                title="Log out"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6">
          <div className="mb-5 grid grid-cols-2 gap-2 lg:hidden">
            {links.map(([label, to, Icon]) => (
              <NavLink key={to} to={to} className="btn-secondary justify-start">
                <Icon size={16} /> {label}
              </NavLink>
            ))}
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
