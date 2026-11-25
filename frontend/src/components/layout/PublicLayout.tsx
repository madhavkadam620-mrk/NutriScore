import React from 'react';
import { Outlet, Link, NavLink } from 'react-router-dom';
import { Footer } from './Footer';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';

export const PublicLayout: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-surface text-slate-900">
      {/* Public Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-white shadow-sm">
              <span className="font-heading text-lg font-bold">N</span>
            </div>
            <div>
              <span className="font-heading text-lg font-bold text-slate-900">
                NutriScan <span className="text-brand-600">AI</span>
              </span>
              <span className="ml-2 hidden rounded bg-brand-50 px-2 py-0.5 text-2xs font-semibold text-brand-700 sm:inline-block">
                v2.0
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive ? 'text-brand-700 font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`
              }
            >
              Overview
            </NavLink>
            <NavLink
              to="/features"
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive ? 'text-brand-700 font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`
              }
            >
              Features
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive ? 'text-brand-700 font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`
              }
            >
              Methodology & Architecture
            </NavLink>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button variant="primary" size="sm">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Public Footer */}
      <Footer />
    </div>
  );
};
