'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, Mail, Send, AlertTriangle, ArrowRightLeft,
  Archive, FolderTree, Settings, ChevronLeft, ChevronRight,
  LogOut, Activity,
} from 'lucide-react';

// ── Nav config ─────────────────────────────────────────────────────────────
const navItems = [
  {
    section: 'FLUX',
    items: [
      { name: 'Tableau de bord', href: '/dashboard',                   icon: LayoutDashboard, accent: '#06b6d4' },
      { name: 'Entrants',        href: '/documents?type=ENTRANT',      icon: Mail,            accent: '#0ea5e9' },
      { name: 'Sortants',        href: '/documents?type=SORTANT',      icon: Send,            accent: '#8b5cf6' },
      { name: 'Urgents',         href: '/documents?status=EN_SIGNATURE', icon: AlertTriangle, accent: '#f43f5e' },
      { name: 'Transferts',      href: '/documents?status=DISTRIBUE',  icon: ArrowRightLeft,  accent: '#f59e0b' },
    ],
  },
  {
    section: 'ORGANISATION',
    items: [
      { name: 'Archives',   href: '/archives',       icon: Archive,    accent: '#10b981' },
      { name: 'Classement', href: '/classification', icon: FolderTree, accent: '#22c55e' },
    ],
  },
  {
    section: 'SYSTÈME',
    items: [
      { name: 'Paramètres',      href: '/settings', icon: Settings, accent: '#64748b' },
      { name: "Journal d'audit", href: '/audit',    icon: Activity, accent: '#06b6d4' },
    ],
  },
];

// ── Logo mark ──────────────────────────────────────────────────────────────
function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative shrink-0 rounded-2xl overflow-hidden shadow-lg"
    >
      <div className="absolute inset-0 bg-linear-to-r from-cyan-400 via-cyan-500 to-violet-600" />
      <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-white/10" />
      <div className="absolute -bottom-1 -left-1 h-4 w-4 rounded-full bg-white/10" />
      <div className="relative flex h-full w-full items-center justify-center">
        <span className="text-white font-black tracking-tight" style={{ fontSize: size * 0.38 }}>DF</span>
      </div>
    </div>
  );
}

// ── Nav item ───────────────────────────────────────────────────────────────
function NavItem({
  item, active, collapsed,
}: {
  item: typeof navItems[0]['items'][0];
  active: boolean;
  collapsed: boolean;
}) {
  return (
    <Link
      href={item.href}
      title={collapsed ? item.name : undefined}
      className={cn(
        'relative flex items-center gap-3 mx-2 rounded-xl transition-all duration-200 group',
        collapsed ? 'justify-center px-0 py-3' : 'px-3 py-2.5',
        active ? 'text-white shadow-md' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
      )}
      style={active ? { background: `linear-gradient(135deg, ${item.accent}ee, ${item.accent}bb)` } : {}}
    >
      {active && !collapsed && (
        <motion.div
          layoutId="activeIndicator"
          className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-white/60"
        />
      )}

      <div className={cn(
        'shrink-0 flex items-center justify-center rounded-lg transition-all duration-200',
        collapsed ? 'h-9 w-9' : 'h-7 w-7',
        active ? 'bg-white/20' : 'group-hover:bg-slate-100'
      )}>
        <item.icon
          className="h-4 w-4 transition-colors"
          style={{ color: active ? 'white' : item.accent }}
        />
      </div>

      {!collapsed && (
        <span className={cn(
          'text-sm transition-all truncate',
          active ? 'font-semibold text-white' : 'font-medium'
        )}>
          {item.name}
        </span>
      )}

      {/* Tooltip en mode collapsed */}
      {collapsed && (
        <div className="pointer-events-none absolute left-full ml-3 hidden group-hover:flex items-center z-50">
          <div className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white shadow-xl whitespace-nowrap">
            {item.name}
          </div>
          <div className="absolute right-full border-4 border-transparent border-r-slate-800" />
        </div>
      )}
    </Link>
  );
}

// ── Section label ──────────────────────────────────────────────────────────
function SectionLabel({ label, collapsed }: { label: string; collapsed: boolean }) {
  if (collapsed) return <div className="mx-4 my-2 h-px bg-slate-100" />;
  return (
    <div className="flex items-center gap-2 px-5 mb-1 mt-1">
      <div className="h-px flex-1 bg-slate-100" />
      <p className="text-[10px] font-bold text-slate-700 italic tracking-widest whitespace-nowrap">
        {label}
      </p>
      <div className="h-px flex-1 bg-slate-100" />
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────
export function DashboardNav() {
  const pathname     = usePathname();
  const searchParams = useSearchParams();
  const [collapsed, setCollapsed] = useState(false);
  const [userName, setUserName]   = useState('');
  const [userRole, setUserRole]   = useState('');

  useEffect(() => {
    setUserName(localStorage.getItem('userName') || 'Utilisateur');
    setUserRole(localStorage.getItem('userRole') || '');
  }, []);

  const isActive = (href: string) => {
    const [itemPath, itemQuery] = href.split('?');
    if (pathname !== itemPath) return false;
    if (!itemQuery) return true;
    const itemParams = new URLSearchParams(itemQuery);
    for (const [key, val] of itemParams.entries()) {
      if (searchParams.get(key) !== val) return false;
    }
    return true;
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/';
  };

  const initials = userName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U';

  const roleColors: Record<string, string> = {
    ADMIN:        'bg-rose-100 text-rose-700',
    GESTIONNAIRE: 'bg-violet-100 text-violet-700',
    CONSULTANT:   'bg-cyan-100 text-cyan-700',
  };

  return (
    <>
      <motion.aside
        animate={{ width: collapsed ? 72 : 272 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className="fixed left-0 top-0 h-screen z-50 flex flex-col overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, #ffffff 0%, #fafbfc 100%)',
          borderRight: '1px solid #e8ecf0',
          boxShadow: '4px 0 24px -8px rgba(0,0,0,0.08)',
        }}
      >
        {/* ── Header ── */}
        <div className={cn(
          'flex items-center border-b border-slate-100 transition-all duration-250',
          collapsed ? 'justify-center p-3' : 'gap-3 px-4 py-3.5'
        )}>
          <LogoMark size={collapsed ? 40 : 36} />

          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="flex-1 min-w-0 overflow-hidden"
              >
                <p className="font-black text-lg tracking-tight bg-linear-to-r from-cyan-600 to-violet-600 bg-clip-text text-transparent leading-tight">
                  DocuFlow
                </p>
                <p className="text-[10px] text-slate-400 font-medium tracking-wide">
                  Gestion électronique
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="shrink-0 flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100 transition-all"
            >
              <ChevronLeft size={15} />
            </button>
          )}
        </div>

        {/* Bouton expand quand collapsed */}
        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            className="mx-auto mt-2 flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100 transition-all"
          >
            <ChevronRight size={15} />
          </button>
        )}

        {/* ── Navigation ── */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 space-y-0.5 scrollbar-none">
          {navItems.map((section, si) => (
            <div key={section.section} className={cn(si > 0 && 'mt-2')}>
              <SectionLabel label={section.section} collapsed={collapsed} />
              <div className="space-y-0.5 mt-1">
                {section.items.map((item) => (
                  <NavItem
                    key={item.name}
                    item={item}
                    active={isActive(item.href)}
                    collapsed={collapsed}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* ── User footer ── */}
        <div className={cn(
          'border-t border-slate-100 transition-all duration-250',
          collapsed ? 'p-3' : 'p-4'
        )}>
          {collapsed ? (
            <div className="flex flex-col items-center gap-2">
              <div className="h-9 w-9 rounded-xl bg-linear-to-r from-cyan-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold shadow-sm">
                {initials}
              </div>
              <button
                onClick={handleLogout}
                title="Déconnexion"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-2xl bg-linear-to-r from-slate-50 to-slate-50/50 border border-slate-100 p-3">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-linear-to-r from-cyan-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold shadow-sm">
                  {initials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate leading-tight">
                    {userName}
                  </p>
                  <span className={cn(
                    'inline-block mt-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
                    roleColors[userRole] || 'bg-slate-100 text-slate-500'
                  )}>
                    {userRole}
                  </span>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 hover:border-rose-200 transition-all"
              >
                <LogOut size={13} />
                Déconnexion
              </button>
            </div>
          )}
        </div>
      </motion.aside>

      {/* Spacer */}
      <motion.div
        animate={{ width: collapsed ? 72 : 272 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className="shrink-0"
      />
    </>
  );
}