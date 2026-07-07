'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Users, Settings, Shield, CheckCircle2,
  XCircle, Trash2, Plus, Mail, Lock, Building,
  AlertTriangle, Eye, EyeOff, X, UserPlus,
} from 'lucide-react';
import { DashboardNav } from '@/components/dashboard/DashboardNav';
import { cn } from '@/lib/utils';

// ── Types ──────────────────────────────────────────────────────────────────
interface AppUser {
  id: number;
  email: string;
  fullName: string;
  role: string;
  service: string;
  active: boolean;
  createdAt: string;
}

// ── Constants ──────────────────────────────────────────────────────────────
const SERVICES = [
  { value: 'DIRECTION',          label: '🏛️ Direction' },
  { value: 'RESSOURCES_HUMAINES', label: '👥 Ressources Humaines' },
  { value: 'COMPTABILITE',       label: '💰 Comptabilité' },
  { value: 'JURIDIQUE',          label: '⚖️ Juridique' },
];

const ROLES = [
  { value: 'GESTIONNAIRE', label: '📋 Gestionnaire', desc: 'Gère son service complet' },
  { value: 'CONSULTANT',   label: '👀 Consultant',   desc: 'Crée et consulte dans son service' },
];

const roleColors: Record<string, string> = {
  ADMIN:        'bg-rose-100 text-rose-700 border-rose-200',
  GESTIONNAIRE: 'bg-violet-100 text-violet-700 border-violet-200',
  CONSULTANT:   'bg-cyan-100 text-cyan-700 border-cyan-200',
};

const serviceLabels: Record<string, string> = {
  DIRECTION:           '🏛️ Direction',
  RESSOURCES_HUMAINES: '👥 RH',
  COMPTABILITE:        '💰 Comptabilité',
  JURIDIQUE:           '⚖️ Juridique',
};

// ── Tab button ─────────────────────────────────────────────────────────────
function Tab({ active, onClick, icon: Icon, label, adminOnly = false, isAdmin = false }: {
  active: boolean; onClick: () => void; icon: React.ElementType;
  label: string; adminOnly?: boolean; isAdmin?: boolean;
}) {
  if (adminOnly && !isAdmin) return null;
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
        active
          ? 'bg-white text-slate-800 shadow-sm'
          : 'text-slate-500 hover:text-slate-700'
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

// ── Profile tab ────────────────────────────────────────────────────────────
function ProfileTab() {
  const [user, setUser] = useState({ email: '', fullName: '', role: '', service: '' });

  useEffect(() => {
    setUser({
      email:    localStorage.getItem('userEmail')   || '',
      fullName: localStorage.getItem('userName')    || '',
      role:     localStorage.getItem('userRole')    || '',
      service:  localStorage.getItem('userService') || '',
    });
  }, []);

  const initials = user.fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U';

  return (
    <div className="space-y-5">
      {/* Avatar card */}
      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-6">
        <div className="flex items-center gap-5">
          <div className="h-16 w-16 rounded-2xl bg-linear-to-br from-cyan-500 to-violet-600 flex items-center justify-center text-white text-xl font-black shadow-md">
            {initials}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">{user.fullName || 'Utilisateur'}</h2>
            <p className="text-sm text-slate-400">{user.email}</p>
            <div className="flex gap-2 mt-2">
              <span className={cn('rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide',
                roleColors[user.role] || 'bg-slate-100 text-slate-600')}>
                {user.role}
              </span>
              {user.service && (
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  {serviceLabels[user.service] || user.service}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Infos */}
      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-700">Informations du compte</h3>
        {[
          { label: 'Nom complet',       value: user.fullName || '-',                    icon: User     },
          { label: 'Email',             value: user.email || '-',                       icon: Mail     },
          { label: 'Rôle',              value: user.role || '-',                        icon: Shield   },
          { label: 'Service',           value: serviceLabels[user.service] || user.service || 'Non défini', icon: Building },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
            <Icon className="h-4 w-4 text-slate-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
              <p className="text-sm font-medium text-slate-700 truncate">{value}</p>
            </div>
          </div>
        ))}
        <p className="text-xs text-slate-400 text-center pt-1">
          Pour modifier vos informations, contactez l&apos;administrateur.
        </p>
      </div>
    </div>
  );
}

// ── Create user modal ──────────────────────────────────────────────────────
function CreateUserModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', service: '', role: 'GESTIONNAIRE',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:8080/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Erreur création');
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-cyan-600" />
            <h2 className="text-base font-semibold text-slate-800">Créer un utilisateur</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-600">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Nom */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Nom complet <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Prénom Nom"
                value={form.fullName}
                onChange={e => setForm({ ...form, fullName: e.target.value })}
                required
                className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-400"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Email <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="email"
                placeholder="email@exemple.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
                className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-400"
              />
            </div>
          </div>

          {/* Mot de passe */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Mot de passe <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Mot de passe temporaire"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
                className="w-full rounded-xl border border-slate-200 pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-400"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Service */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Service <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              <select
                value={form.service}
                onChange={e => setForm({ ...form, service: e.target.value })}
                required
                className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-400 appearance-none"
              >
                <option value="">Choisir un service…</option>
                {SERVICES.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Rôle */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Rôle <span className="text-rose-400">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {ROLES.map(r => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setForm({ ...form, role: r.value })}
                  className={cn(
                    'rounded-xl border p-3 text-left transition-all',
                    form.role === r.value
                      ? 'border-cyan-400 bg-cyan-50 ring-2 ring-cyan-500/20'
                      : 'border-slate-200 hover:border-slate-300'
                  )}
                >
                  <p className="text-sm font-semibold text-slate-700">{r.label}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{r.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-xl bg-linear-to-br from-cyan-600 to-violet-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:shadow-md disabled:opacity-60 transition-all"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Création…
                </span>
              ) : 'Créer l\'utilisateur'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ── Users tab ──────────────────────────────────────────────────────────────
function UsersTab() {
  const [users, setUsers]         = useState<AppUser[]>([]);
  const [loading, setLoading]     = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AppUser | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:8080/admin/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      setUsers(await res.json());
    } catch { console.error('Erreur chargement users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleToggle = async (user: AppUser) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`http://localhost:8080/admin/users/${user.id}/toggle`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ active: !user.active }),
      });
      fetchUsers();
    } catch { console.error('Erreur toggle'); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem('token');
      await fetch(`http://localhost:8080/admin/users/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setDeleteTarget(null);
      fetchUsers();
    } catch { console.error('Erreur suppression'); }
    finally { setDeleteLoading(false); }
  };

  const grouped = SERVICES.reduce<Record<string, AppUser[]>>((acc, s) => {
    acc[s.value] = users.filter(u => u.service === s.value);
    return acc;
  }, {});
  const admins = users.filter(u => u.role === 'ADMIN');

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="rounded-2xl bg-white border border-slate-100 p-5 animate-pulse">
            <div className="h-4 w-1/3 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{users.length} utilisateur{users.length > 1 ? 's' : ''} au total</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-xl bg-linear-to-br from-cyan-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:shadow-md transition-all"
        >
          <UserPlus className="h-4 w-4" /> Créer un utilisateur
        </button>
      </div>

      {/* Admins */}
      {admins.length > 0 && (
        <ServiceGroup label="👑 Administrateurs" users={admins} color="#f43f5e"
          onToggle={handleToggle} onDelete={setDeleteTarget} />
      )}

      {/* Par service */}
      {SERVICES.map(s => (
        grouped[s.value]?.length > 0 && (
          <ServiceGroup key={s.value} label={s.label} users={grouped[s.value]}
            color="#06b6d4" onToggle={handleToggle} onDelete={setDeleteTarget} />
        )
      ))}

      {/* Create modal */}
      {showCreate && (
        <CreateUserModal onClose={() => setShowCreate(false)} onSuccess={fetchUsers} />
      )}

      {/* Delete dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeleteTarget(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm mx-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 mx-auto mb-4">
              <AlertTriangle className="h-6 w-6 text-rose-600" />
            </div>
            <h3 className="text-center text-lg font-semibold text-slate-800 mb-2">
              Supprimer cet utilisateur ?
            </h3>
            <p className="text-center text-sm text-slate-500 mb-6">
              <strong>{deleteTarget.fullName}</strong> sera définitivement supprimé.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
                Annuler
              </button>
              <button onClick={handleDelete} disabled={deleteLoading}
                className="flex-1 rounded-xl bg-rose-600 hover:bg-rose-700 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                {deleteLoading ? 'Suppression…' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Service group ──────────────────────────────────────────────────────────
function ServiceGroup({ label, users, color, onToggle, onDelete }: {
  label: string; users: AppUser[]; color: string;
  onToggle: (u: AppUser) => void; onDelete: (u: AppUser) => void;
}) {
  return (
    <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-3.5 border-b border-slate-50"
        style={{ background: color + '08' }}>
        <div className="h-2 w-2 rounded-full" style={{ background: color }} />
        <h3 className="text-sm font-semibold text-slate-700">{label}</h3>
        <span className="ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
          style={{ background: color }}>
          {users.length}
        </span>
      </div>

      {users.map((user) => (
        <div key={user.id}
          className="flex items-center gap-4 px-5 py-3.5 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
          {/* Avatar */}
          <div className="h-9 w-9 rounded-xl bg-linear-to-br from-cyan-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
            {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
          </div>

          {/* Infos */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate">{user.fullName}</p>
            <p className="text-xs text-slate-400 truncate">{user.email}</p>
          </div>

          {/* Role badge */}
          <span className={cn('rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide shrink-0',
            roleColors[user.role] || 'bg-slate-100 text-slate-600')}>
            {user.role}
          </span>

          {/* Status */}
          <span className={cn('rounded-full px-2.5 py-0.5 text-[10px] font-semibold shrink-0',
            user.active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700')}>
            {user.active ? '● Actif' : '● Inactif'}
          </span>

          {/* Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onToggle(user)}
              title={user.active ? 'Désactiver' : 'Activer'}
              className={cn('flex h-8 w-8 items-center justify-center rounded-lg transition-all',
                user.active
                  ? 'text-amber-500 hover:bg-amber-50'
                  : 'text-emerald-500 hover:bg-emerald-50')}
            >
              {user.active ? <XCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
            </button>
            {user.role !== 'ADMIN' && (
              <button
                onClick={() => onDelete(user)}
                title="Supprimer"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-400 hover:bg-rose-50 transition-all"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── General tab ────────────────────────────────────────────────────────────
function GeneralTab() {
  return (
    <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-6 space-y-4">
      <h3 className="text-sm font-semibold text-slate-700">Paramètres généraux</h3>
      {[
        { label: 'Langue',       value: 'Français',            icon: '🌐' },
        { label: 'Notifications', value: 'Activées',           icon: '🔔' },
        { label: 'Version',      value: 'DocuFlow v1.5',       icon: '📦' },
      ].map(({ label, value, icon }) => (
        <div key={label} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-lg">{icon}</span>
            <p className="text-sm font-medium text-slate-700">{label}</p>
          </div>
          <p className="text-sm text-slate-400">{value}</p>
        </div>
      ))}
    </div>
  );
}

// ── Page principale ────────────────────────────────────────────────────────
export default function SettingsPage() {
  const router  = useRouter();
  const [tab, setTab]       = useState('profile');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { router.push('/'); return; }
    setIsAdmin(localStorage.getItem('userRole') === 'ADMIN');
  }, [router]);

  const tabs = [
    { key: 'profile',  label: 'Mon profil',    icon: User,     adminOnly: false },
    { key: 'users',    label: 'Utilisateurs',  icon: Users,    adminOnly: true  },
    { key: 'general',  label: 'Général',       icon: Settings, adminOnly: false },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <DashboardNav />

      <div className="flex-1 ml-8 transition-all duration-300">

        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-100 shadow-sm px-6 py-5">
          <h1 className="text-xl font-bold text-slate-800">Paramètres</h1>
          <p className="text-xs text-slate-400 mt-0.5">Gérez votre compte et les utilisateurs</p>
        </div>

        <div className="p-6 max-w-3xl">

          {/* Tabs */}
          <div className="inline-flex rounded-2xl bg-slate-100 p-1 gap-1 mb-6">
            {tabs.map(t => (
              (!t.adminOnly || isAdmin) && (
                <Tab
                  key={t.key}
                  active={tab === t.key}
                  onClick={() => setTab(t.key)}
                  icon={t.icon}
                  label={t.label}
                />
              )
            ))}
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {tab === 'profile' && <ProfileTab />}
              {tab === 'users'   && isAdmin && <UsersTab />}
              {tab === 'general' && <GeneralTab />}
            </motion.div>
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}