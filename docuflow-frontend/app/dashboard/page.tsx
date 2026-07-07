'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, RefreshCw } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

import { DashboardLayout }       from '@/components/dashboard/DashboardLayout';
import { DashboardKPIs }         from '@/components/dashboard/dashboardKPIs';
import { DashboardVolumeChart }  from '@/components/dashboard/DashboardVolumeChart';
import { DashboardRepartition }  from '@/components/dashboard/dashboardrepartition';
import { DashboardRecentTable }  from '@/components/dashboard/DashboardRecentTable';
import { DashboardActivityFeed } from '@/components/dashboard/dashboardActivityFeed';
import { useNotifications }      from '@/hooks/useNotifications';
import { Document }              from '@/types/document';
import { cn }                    from '@/lib/utils';

export default function DashboardPage() {
  const router = useRouter();
  const { notifications } = useNotifications();

  const [docs, setDocs]         = useState<Document[]>([]);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const isMounted = useRef(true);

  // ── Fetch centralisé ────────────────────────────────────────────────────
  const fetchDocs = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) { router.replace('/'); return; }

      const role = localStorage.getItem('userRole') || '';
      const url = role === 'ADMIN'
        ? 'http://localhost:8080/documents?size=200'
        : 'http://localhost:8080/documents/me?size=200';

      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error();
      const data = await res.json();

      if (isMounted.current) {
        setDocs(data.content || []);
        setLastRefresh(new Date());
      }
    } catch {
      console.error('Erreur chargement dashboard');
    } finally {
      if (isMounted.current) { setLoading(false); setRefreshing(false); }
    }
  };

  useEffect(() => {
    isMounted.current = true;
    fetchDocs();
    // Auto-refresh toutes les 30 secondes
    const interval = setInterval(() => fetchDocs(true), 30000);
    return () => { isMounted.current = false; clearInterval(interval); };
  }, []);

  // ── Stats dérivées pour DashboardRepartition ────────────────────────────
  const stats = {
    entrants:    docs.filter(d => d.type === 'ENTRANT').length,
    sortants:    docs.filter(d => d.type === 'SORTANT').length,
    brouillons:  docs.filter(d => d.status === 'BROUILLON').length,
    enSignature: docs.filter(d => d.status === 'EN_SIGNATURE').length,
    verifies:    docs.filter(d => d.status === 'VERIFIE').length,
    distribues:  docs.filter(d => d.status === 'DISTRIBUE').length,
  };

  // ── Loader initial ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center space-y-3">
            <div className="h-10 w-10 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin mx-auto" />
            <p className="text-sm text-slate-400">Chargement du dashboard…</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-7">

        {/* ── En-tête de section ── */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Vue d'ensemble</h2>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
              Mis à jour {formatDistanceToNow(lastRefresh, { addSuffix: true, locale: fr })}
              {notifications.length > 0 && (
                <span className="text-cyan-600 font-medium">
                  · {notifications.length} nouvelle{notifications.length > 1 ? 's' : ''} notification{notifications.length > 1 ? 's' : ''}
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchDocs(true)}
              disabled={refreshing}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', refreshing && 'animate-spin')} />
              Actualiser
            </button>
            <button
              onClick={() => router.push('/documents')}
              className="flex items-center gap-1.5 rounded-xl bg-linear-to-r from-cyan-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:shadow-md transition-all"
            >
              <Plus className="h-3.5 w-3.5" /> Nouveau courrier
            </button>
          </div>
        </div>

        {/* ── Section 1 : KPIs ── */}
        <section>
          <DashboardKPIs />
        </section>

        {/* ── Section 2 : Graphiques volume & tendance ── */}
        <section>
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest">
              Analyse du volume
            </h3>
          </div>
          <DashboardVolumeChart />
        </section>

        {/* ── Section 3 : Répartition ── */}
        <section>
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest">
              Répartition
            </h3>
          </div>
          <DashboardRepartition
            entrants={stats.entrants}
            sortants={stats.sortants}
            brouillons={stats.brouillons}
            enSignature={stats.enSignature}
            verifies={stats.verifies}
            distribues={stats.distribues}
          />
        </section>

        {/* ── Section 4 : Tableau récent + Activité ── */}
        <section>
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest">
              Activité récente
            </h3>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <DashboardRecentTable />
            </div>
            <div>
              <DashboardActivityFeed />
            </div>
          </div>
        </section>

      </div>
    </DashboardLayout>
  );
}