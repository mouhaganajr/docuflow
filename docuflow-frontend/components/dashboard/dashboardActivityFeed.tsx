'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, FileText } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useNotifications } from '@/hooks/useNotifications';
import { Document } from '@/types/document';
import { cn } from '@/lib/utils';

const notifConfig: Record<string, { emoji: string; color: string }> = {
  DOCUMENT_VALIDATED: { emoji: '✅', color: 'bg-emerald-50 border-emerald-100' },
  SIGNATURE_REQUIRED: { emoji: '✍️', color: 'bg-amber-50 border-amber-100'   },
  DOCUMENT_REJECTED:  { emoji: '❌', color: 'bg-rose-50 border-rose-100'      },
};

export function DashboardActivityFeed() {
  const { notifications } = useNotifications();
  const [docs, setDocs] = useState<Document[]>([]);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const role = localStorage.getItem('userRole') || '';
        const url = role === 'ADMIN'
          ? 'http://localhost:8080/documents?size=5'
          : 'http://localhost:8080/documents/me?size=5';

        const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) return;
        const data = await res.json();
        setDocs(data.content || []);
      } catch { console.error('Erreur activity feed'); }
    };
    fetchDocs();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.62 }}
      className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-700">Activité temps réel</h3>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] text-emerald-600 font-medium">En direct</span>
        </div>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto max-h-72">
        <AnimatePresence>

          {/* Notifications WebSocket */}
          {notifications.slice(0, 3).map((notif, i) => {
            const cfg = notifConfig[notif.type] ?? { emoji: '📬', color: 'bg-slate-50 border-slate-100' };
            return (
              <motion.div
                key={`notif-${i}`}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn('flex items-start gap-2.5 rounded-xl border px-3 py-2.5', cfg.color)}
              >
                <span className="text-base leading-none mt-0.5">{cfg.emoji}</span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-700 leading-snug">{notif.message}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {formatDistanceToNow(new Date(notif.timestamp), { addSuffix: true, locale: fr })}
                  </p>
                </div>
              </motion.div>
            );
          })}

          {/* Activité docs */}
          {docs.map((doc) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-start gap-2.5 rounded-xl hover:bg-slate-50 px-2 py-2 transition-colors"
            >
              <div className="flex h-7 w-7 bg-linear-to-br items-center justify-center rounded-lg bg-slate-100">
                <FileText className="h-3.5 w-3.5 text-slate-500" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-700 truncate">{doc.objet}</p>
                <p className="text-[10px] text-slate-400 mt-0.5 font-mono">{doc.numero}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true, locale: fr })}
                </p>
              </div>
            </motion.div>
          ))}

          {/* Empty */}
          {notifications.length === 0 && docs.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-slate-400">
              <Clock className="h-7 w-7 mb-2 opacity-30" />
              <p className="text-xs">Aucune activité récente</p>
            </div>
          )}

        </AnimatePresence>
      </div>
    </motion.div>
  );
}