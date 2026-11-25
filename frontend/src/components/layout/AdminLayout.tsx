import React from 'react';
import { Outlet, NavLink, Link } from 'react-router-dom';
import {
  ShieldAlert,
  Users,
  Package,
  BarChart3,
  Activity,
  ArrowLeft,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../ui/Avatar';

const adminNavItems = [
  { name: 'Admin Overview', href: '/admin', icon: ShieldAlert, end: true },
  { name: 'User Management', href: '/admin/users', icon: Users },
  { name: 'Product Catalog', href: '/admin/products', icon: Package },
  { name: 'System Analytics', href: '/admin/analytics', icon: BarChart3 },
  { name: 'ML & Model Monitoring', href: '/admin/ml-monitor', icon: Activity },
];

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen overflow-hidden bg-slate-900 text-slate-100">
      {/* Admin Sidebar */}
      <aside className="flex w-64 flex-col border-r border-slate-800 bg-slate-950">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 font-bold text-slate-950">
              A
            </div>
            <div>
              <div className="font-heading text-sm font-bold text-white">Admin Console</div>
              <div className="text-2xs font-medium text-amber-400">NutriScan AI Ops</div>
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto px-3 py-4">
          <div className="mb-2 px-3 text-2xs font-semibold uppercase tracking-wider text-slate-400">
            Operations & ML
          </div>
          <nav className="space-y-1">
            {adminNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-800 p-4">
          <Link
            to="/dashboard"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to User App</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden bg-slate-900">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 backdrop-blur">
          <div className="text-sm font-semibold text-slate-200">
            NutriScan AI — Administration & Governance
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Avatar name={user?.full_name || 'Admin'} size="sm" />
              <span className="text-xs font-medium text-slate-300">{user?.full_name || 'Admin'}</span>
            </div>
            <button
              onClick={logout}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-red-400"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-6 py-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
