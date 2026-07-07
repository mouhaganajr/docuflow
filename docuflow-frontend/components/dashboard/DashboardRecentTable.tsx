'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FileText, ArrowRight, Plus } from 'lucide-react';
import { Document } from '@/types/document';
import { cn } from '@/lib/utils';

const statusMap: Record<string, { label: string; color: string; dot: string }> = {
  BROUILLON:    { label: 'Brouillon',    color: 'bg-slate-100 text-slate-600',     dot: 'bg-slate-400'   },
  EN_SIGNATURE: { label: 'En signature', color: 'bg-amber-100 text-amber-700',     dot: 'bg-amber-400'   },
  VERIFIE:      { label: 'Vérifié',      color: 'bg-blue-100 text-blue-700',       dot: 'bg-blue-400'    },
  DISTRIBUE:    { label: 'Distribué',    color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-400' },
};

function StatusBadge({ status }: { status: string }) {
  const s = statusMap[status] ?? { label: status, color: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' };
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium', s.color)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', s.dot)} />
      {s.label}
    </span>
  );
}

export function DashboardRecentTable() {
  const router = useRouter();
  const [docs, setDocs]     = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { router.push('/'); return; }
        const role = localStorage.getItem('userRole') || '';
        const url = role === 'ADMIN'
          ? 'http://localhost:8080/documents?size=6'
          : 'http://localhost:8080/documents/me?size=6';

        const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setDocs(data.content || []);
      } catch { console.error('Erreur recent docs'); }
      finally { setLoading(false); }
    };
    fetchDocs();
  }, [router]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.56 }}
      className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-700">Derniers courriers</h3>
        <button
          onClick={() => router.push('/documents')}
          className="flex items-center gap-1 text-xs text-cyan-600 hover:text-cyan-700 font-medium transition-colors"
        >
          Voir tous <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      {/* Skeleton */}
      {loading && (
        <div className="p-5 space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex gap-4 animate-pulse">
              <div className="h-4 flex-1 rounded bg-slate-100" />
              <div className="h-4 w-16 rounded bg-slate-100" />
              <div className="h-4 w-20 rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && docs.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-slate-400">
          <FileText className="h-8 w-8 mb-2 opacity-30" />
          <p className="text-sm mb-3">Aucun courrier pour le moment</p>
          <button
            onClick={() => router.push('/documents')}
            className="flex items-center gap-1.5 rounded-xl bg-linear-to-br from-cyan-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Créer un courrier
          </button>
        </div>
      )}

      {/* Table */}
      {!loading && docs.length > 0 && (
        <>
          <div className="grid grid-cols-[1fr_80px_110px_32px] gap-3 px-5 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50/80">
            <span>Objet</span>
            <span>Type</span>
            <span>Statut</span>
            <span />
          </div>
          {docs.map((doc) => (
            <div
              key={doc.id}
              onClick={() => router.push(`/documents/${doc.id}`)}
              className="grid grid-cols-[1fr_80px_110px_32px] gap-3 items-center px-5 py-3.5 border-t border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors group"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{doc.objet}</p>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">{doc.numero}</p>
              </div>
              <span className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold w-fit',
                doc.type === 'ENTRANT' ? 'bg-cyan-50 text-cyan-700' : 'bg-violet-50 text-violet-700'
              )}>
                {doc.type === 'ENTRANT' ? '📥' : '📤'}{' '}
                {doc.type === 'ENTRANT' ? 'Entrant' : 'Sortant'}
              </span>
              <StatusBadge status={doc.status} />
              <ArrowRight className="h-3.5 w-3.5 text-slate-200 group-hover:text-slate-400 transition-colors" />
            </div>
          ))}
        </>
      )}
    </motion.div>
  );
}