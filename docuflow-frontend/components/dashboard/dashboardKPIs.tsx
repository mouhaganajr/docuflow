'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Inbox, Send, Clock, CheckCircle2, TrendingUp, TrendingDown } from 'lucide-react';
import { Document } from '@/types/document';

interface Stats {
  entrants: number;
  sortants: number;
  enCours: number;
  distribues: number;
  entrantsPrev: number;
  sortantsPrev: number;
  enCoursPrev: number;
  distribuesPrev: number;
}

function KPICard({
  label, value, prev, icon: Icon, accent, delay = 0,
}: {
  label: string; value: number; prev: number;
  icon: React.ElementType; accent: string; delay?: number;
}) {
  const delta = value - prev;
  const up = delta >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm p-5 flex flex-col gap-3 hover:shadow-md transition-shadow"
    >
      {/* Accent top bar */}
      <div className="absolute top-0 left-0 h-1 w-full rounded-t-2xl" style={{ background: accent }} />

      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">{label}</p>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: accent + '18' }}>
          <Icon className="h-4 w-4" style={{ color: accent }} />
        </div>
      </div>

      <p className="text-4xl font-bold tracking-tight text-slate-800">{value}</p>

      <div className="flex items-center gap-1.5 text-xs">
        {up
          ? <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
          : <TrendingDown className="h-3.5 w-3.5 text-rose-500" />}
        <span className={up ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>
          {up ? '+' : ''}{delta} vs semaine passée
        </span>
      </div>
    </motion.div>
  );
}

export function DashboardKPIs() {
  const [stats, setStats] = useState<Stats>({
    entrants: 0, sortants: 0, enCours: 0, distribues: 0,
    entrantsPrev: 0, sortantsPrev: 0, enCoursPrev: 0, distribuesPrev: 0,
  });

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const role = localStorage.getItem('userRole') || '';
        const url = role === 'ADMIN'
          ? 'http://localhost:8080/documents?size=200'
          : 'http://localhost:8080/documents/me?size=200';

        const res = await window.fetch(url, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) return;
        const data = await res.json();
        const docs: Document[] = data.content || [];

        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 86400000);
        const twoWeeksAgo = new Date(now.getTime() - 14 * 86400000);

        const lastWeek = docs.filter(d => {
          const t = new Date(d.createdAt).getTime();
          return t >= twoWeeksAgo.getTime() && t < weekAgo.getTime();
        });

        setStats({
          entrants:      docs.filter(d => d.type === 'ENTRANT').length,
          sortants:      docs.filter(d => d.type === 'SORTANT').length,
          enCours:       docs.filter(d => ['BROUILLON','EN_SIGNATURE','VERIFIE'].includes(d.status)).length,
          distribues:    docs.filter(d => d.status === 'DISTRIBUE').length,
          entrantsPrev:  lastWeek.filter(d => d.type === 'ENTRANT').length,
          sortantsPrev:  lastWeek.filter(d => d.type === 'SORTANT').length,
          enCoursPrev:   lastWeek.filter(d => ['BROUILLON','EN_SIGNATURE','VERIFIE'].includes(d.status)).length,
          distribuesPrev: lastWeek.filter(d => d.status === 'DISTRIBUE').length,
        });
      } catch (e) {
        console.error('Erreur KPIs:', e);
      }
    };
    fetch();
  }, []);

  const cards = [
    { label: 'Entrants',   value: stats.entrants,   prev: stats.entrantsPrev,   icon: Inbox,        accent: '#06b6d4' },
    { label: 'Sortants',   value: stats.sortants,   prev: stats.sortantsPrev,   icon: Send,         accent: '#8b5cf6' },
    { label: 'En cours',   value: stats.enCours,    prev: stats.enCoursPrev,    icon: Clock,        accent: '#f59e0b' },
    { label: 'Distribués', value: stats.distribues, prev: stats.distribuesPrev, icon: CheckCircle2, accent: '#10b981' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c, i) => <KPICard key={c.label} {...c} delay={i * 0.08} />)}
    </div>
  );
}