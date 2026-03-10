import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const navItems = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
        <path d="M3 9.5L10 3l7 6.5V17a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M7 18v-6h6v6" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    to: "/martial-arts",
    label: "Artes",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 6v4l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    to: "/sessions",
    label: "Sesiones",
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="4" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3 8h14M7 2v3M13 2v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
];

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [exiting, setExiting] = useState(false);

  function handleLogout() {
    setExiting(true);
    setTimeout(() => {
      logout();
      navigate("/login");
    }, 250);
  }

  return (
    <div className={`min-h-screen flex flex-col bg-neutral-950 text-neutral-100 ${exiting ? "anim-fade-out" : "anim-fade-in"}`}>
      {/* Header */}
      <header className="border-b border-neutral-800 px-4 md:px-6 py-3 flex items-center justify-between sticky top-0 z-40 bg-neutral-950">
        <NavLink to="/dashboard" className="text-xl font-bold text-orange-500 tracking-tight">
          Level Hunter
        </NavLink>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive
                  ? "text-orange-400 font-medium"
                  : "text-neutral-400 hover:text-neutral-100 transition-colors"
              }
            >
              {item.label === "Artes" ? "Artes Marciales" : item.label}
            </NavLink>
          ))}
        </nav>

        {/* User + logout */}
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden md:block text-neutral-400">{user?.name}</span>
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 rounded bg-neutral-800 hover:bg-neutral-700 transition-colors text-neutral-300 text-sm"
          >
            Salir
          </button>
        </div>
      </header>

      {/* Main content — extra bottom padding on mobile for the bottom nav */}
      <main className="flex-1 px-4 md:px-6 py-6 md:py-8 max-w-6xl mx-auto w-full pb-24 md:pb-8">
        <Outlet />
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-neutral-900 border-t border-neutral-800">
        <div className="flex items-center justify-around">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-4 py-3 text-xs transition-colors ${
                  isActive ? "text-orange-400" : "text-neutral-500 hover:text-neutral-300"
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
