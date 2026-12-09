import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  ShieldCheck,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface AdminLayoutProps {
  title: string;
  breadcrumbs?: string[];
  action?: React.ReactNode;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  title,
  breadcrumbs = ['Admin'],
  action,
  children,
}) => {
  const { user, signOutUser } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    {
      label: 'Dashboard',
      to: '/admin/dashboard',
      icon: LayoutDashboard,
      active: location.pathname === '/admin/dashboard',
    },
    {
      label: 'Create Wedding',
      to: '/admin/weddings/new',
      icon: PlusCircle,
      active: location.pathname === '/admin/weddings/new',
    },
    {
      label: 'Admin Access',
      to: '/admin/access',
      icon: ShieldCheck,
      active: location.pathname === '/admin/access',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F4EC] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#E4DDD0]">
        <div className="px-6 py-5 border-b border-[#EFEAE0]">
          <Link to="/admin/dashboard" className="block">
            <span
              className="text-xl font-semibold tracking-tight text-[#1B4332]"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Wedding Way
            </span>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Admin Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  item.active
                    ? 'bg-[#1B4332] text-[#FBF9F4]'
                    : 'text-[#4A443C] hover:bg-[#F4EFE4] hover:text-[#1B4332]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#EFEAE0]">
          <div className="mb-3 px-2">
            <p className="text-xs font-medium text-[#1F2933] truncate">
              {user?.displayName || 'Administrator'}
            </p>
            <p className="text-xs text-[#6E6558] truncate">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-[#5C544B] hover:bg-[#FEF2F2] hover:text-[#991B1B] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden bg-white border-b border-[#E4DDD0] px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <Link
          to="/admin/dashboard"
          className="text-lg font-semibold text-[#1B4332] whitespace-nowrap"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Wedding Way
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="p-2 rounded-lg border border-[#E4DDD0] text-[#1F2933] cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-[#E4DDD0] px-4 py-3 space-y-1 z-20">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                  item.active
                    ? 'bg-[#1B4332] text-[#FBF9F4]'
                    : 'text-[#4A443C] hover:bg-[#F4EFE4]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <div className="pt-2 mt-2 border-t border-[#EFEAE0] flex items-center justify-between px-2">
            <span className="text-xs text-[#6E6558] truncate">{user?.email}</span>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#991B1B] py-1.5 px-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <div className="bg-white border-b border-[#E4DDD0] px-4 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-[#73695C] mb-1">
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={`${crumb}-${idx}`}>
                  {idx > 0 && <span aria-hidden="true">/</span>}
                  <span>{crumb}</span>
                </React.Fragment>
              ))}
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#1F2933] truncate">
              {title}
            </h1>
          </div>
          {action && <div className="shrink-0 flex items-center gap-3">{action}</div>}
        </div>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
