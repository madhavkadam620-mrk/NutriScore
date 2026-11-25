import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../ui/Avatar';
import { Dropdown } from '../ui/Dropdown';
import { LanguageSelector } from '../ui/LanguageSelector';

export interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const { user, logout, isAdmin } = useAuth();
  const { toggleSidebar } = useApp();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/analysis/${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const userMenuItems = [
    {
      id: 'profile',
      label: 'Your Profile',
      onClick: () => navigate('/profile'),
    },
    {
      id: 'settings',
      label: 'Preferences',
      onClick: () => navigate('/settings'),
    },
    ...(isAdmin
      ? [
          {
            id: 'admin',
            label: 'Admin Console',
            icon: <Shield className="h-4 w-4 text-amber-600" />,
            onClick: () => navigate('/admin'),
          },
        ]
      : []),
    {
      id: 'logout',
      label: 'Sign Out',
      icon: <LogOut className="h-4 w-4" />,
      danger: true,
      onClick: () => {
        logout();
        navigate('/login');
      },
    },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      {/* Left section: mobile hamburger & breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {title && (
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">{title}</h1>
            {subtitle && <p className="text-xs text-slate-500 hidden sm:block">{subtitle}</p>}
          </div>
        )}
      </div>

      {/* Middle section: Global barcode/name search */}
      <div className="mx-4 hidden max-w-md flex-1 md:block">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by barcode (e.g. 3017620422003) or name..."
            className="w-full rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </form>
      </div>

      {/* Right section: Language selector, Notifications & User profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        <LanguageSelector className="hidden sm:flex" />

        <div className="hidden sm:block h-6 w-px bg-slate-200" />
        <button
          type="button"
          className="relative rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-600 ring-2 ring-white" />
        </button>

        <div className="h-6 w-px bg-slate-200" />

        <Dropdown
          align="right"
          trigger={
            <div className="flex items-center gap-2 rounded-full p-1 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer">
              <Avatar
                name={user?.full_name || user?.email || 'User'}
                size="sm"
                status="online"
              />
              <span className="hidden text-left text-xs sm:block">
                <span className="block font-semibold text-slate-900">
                  {user?.full_name || 'Anonymous User'}
                </span>
                <span className="block capitalize text-slate-400">{user?.role || 'Guest'}</span>
              </span>
            </div>
          }
          items={userMenuItems}
        />
      </div>
    </header>
  );
};
