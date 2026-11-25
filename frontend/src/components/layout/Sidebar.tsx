import React, { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Scan,
  FlaskConical,
  Scale,
  Sparkles,
  Bot,
  History,
  Bookmark,
  BrainCircuit,
  User,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { cn } from '../../utils/cn';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const Sidebar: React.FC = () => {
  const { isAdmin } = useAuth();
  const { sidebarOpen, setSidebarOpen } = useApp();
  const { t } = useLanguage();
  const location = useLocation();

  // Automatically close sidebar when navigation route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname, setSidebarOpen]);

  // Close sidebar on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen, setSidebarOpen]);

  const mainNavItems: NavItem[] = [
    { name: t.nav.dashboard, href: '/dashboard', icon: LayoutDashboard },
    { name: t.nav.scanner, href: '/scanner', icon: Scan },
    { name: t.nav.ingredients, href: '/ingredients', icon: FlaskConical },
    { name: t.nav.comparison, href: '/comparison', icon: Scale },
    { name: t.nav.alternatives, href: '/alternatives', icon: Sparkles },
    { name: t.nav.assistant, href: '/assistant', icon: Bot },
  ];

  const secondaryNavItems: NavItem[] = [
    { name: t.nav.history, href: '/history', icon: History },
    { name: t.nav.saved, href: '/saved', icon: Bookmark },
    { name: t.nav.insights, href: '/insights', icon: BrainCircuit },
  ];

  const accountNavItems: NavItem[] = [
    { name: t.nav.profile, href: '/profile', icon: User },
    { name: t.nav.settings, href: '/settings', icon: Settings },
  ];

  const renderNavItems = (items: NavItem[]) =>
    items.map((item) => {
      const Icon = item.icon;

      return (
        <NavLink
          key={item.href}
          to={item.href}
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) =>
            cn(
              'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-brand-50 text-brand-800'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            )
          }
        >
          <Icon className="h-4 w-4 shrink-0 transition-colors group-hover:text-slate-900" />
          <span>{item.name}</span>
        </NavLink>
      );
    });

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-in-out lg:static lg:translate-x-0',
          sidebarOpen
            ? 'translate-x-0 pointer-events-auto'
            : '-translate-x-full pointer-events-none lg:pointer-events-auto'
        )}
      >
        {/* Brand header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-5">
          <NavLink
            to="/dashboard"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-white shadow-sm">
              <span className="font-heading text-lg font-bold">N</span>
            </div>

            <div>
              <div className="font-heading text-base font-bold text-slate-900 leading-tight">
                NutriScan <span className="text-brand-600">AI</span>
              </div>
              <div className="text-2xs font-medium text-slate-400">
                Nutritional Intelligence
              </div>
            </div>
          </NavLink>

          <button
            type="button"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation list */}
        <div className="flex flex-1 flex-col overflow-y-auto px-3 py-4">
          <div className="mb-2 px-3 text-2xs font-semibold uppercase tracking-wider text-slate-400">
            Intelligence
          </div>

          <nav className="space-y-1">
            {renderNavItems(mainNavItems)}
          </nav>

          <div className="mb-2 mt-6 px-3 text-2xs font-semibold uppercase tracking-wider text-slate-400">
            Personal Space
          </div>

          <nav className="space-y-1">
            {renderNavItems(secondaryNavItems)}
          </nav>

          <div className="mb-2 mt-6 px-3 text-2xs font-semibold uppercase tracking-wider text-slate-400">
            Account
          </div>

          <nav className="space-y-1">
            {renderNavItems(accountNavItems)}
          </nav>

          {/* Admin navigation */}
          {isAdmin && (
            <>
              <div className="mb-2 mt-6 px-3 text-2xs font-semibold uppercase tracking-wider text-amber-600">
                Administration
              </div>

              <nav className="space-y-1">
                <NavLink
                  to="/admin"
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-amber-50 text-amber-900 font-semibold'
                        : 'text-slate-600 hover:bg-amber-50/50 hover:text-amber-900'
                    )
                  }
                >
                  <ShieldCheck className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>{t.nav.adminConsole}</span>
                </NavLink>
              </nav>
            </>
          )}
        </div>

        {/* Sidebar footer */}
        <div className="border-t border-slate-100 p-4">
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500 border border-slate-100">
            <span className="font-semibold text-slate-700">
              Nutri-Score 2023 Rev
            </span>
            <p className="mt-0.5 text-2xs text-slate-400">
              Official deterministic & ML engine active
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};