'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  FolderTree, Folder, FolderOpen, FileText,
  Inbox, Send, Clock, CheckCircle2, Eye,
  ChevronRight, ChevronDown, Search, X,
} from 'lucide-react';
import { DashboardNav } from '@/components/dashboard/DashboardNav';
import { Document } from '@/types/document';
import { cn } from '@/lib/utils';

// ── Config des groupes ─────────────────────────────────────────────────────
const GROUPS = [
  {
    key: 'type',
    label: 'Par type',
    icon: FolderTree,
    color: '#06b6d4',
    getGroup: (d: Document) => d.type === 'ENTRANT' ? '📥 Entrants' : '📤 Sortants',
  },
  {
    key: 'status',
    label: 'Par statut',
    icon: Clock,
    color: '#8b5cf6',
    getGroup: (d: Document) => {
      const map: Record<string, string> = {
        BROUILLON:    '📝 Brouillon',
        EN_SIGNATURE: '✍️ En signature',
        VERIFIE:      '✅ Vérifié',
        DISTRIBUE:    '📬 Distribué',
      };
      return map[d.status] || d.status;
    },
  },
  {
    key: 'creator',
    label: 'Par créateur',
    icon: CheckCircle2,
    color: '#10b981',
    getGroup: (d: Document) => d.createdBy || 'Inconnu',
  },
  {
    key: 'month',
    label: 'Par mois',
    icon: Clock,
    color: '#f59e0b',
    getGroup: (d: Document) => {
      const date = new Date(d.createdAt);
      return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    },
  },
];

// ── Folder node ────────────────────────────────────────────────────────────
function FolderNode({
  label, docs, accent, router, searchTerm,
}: {
  label: string; docs: Document[]; accent: string;
  router: ReturnType<typeof useRouter>; searchTerm: string;
}) {
  const [open, setOpen] = useState(false);

  const filtered = searchTerm
    ? docs.filter(d =>
        d.objet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.numero.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : docs;

  if (filtered.length === 0 && searchTerm) return null;

  return (
    <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
      {/* Folder header */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-slate-50 transition-colors text-left"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl shrink-0" style={{ background: accent + '18' }}>
          {open
            ? <FolderOpen className="h-5 w-5" style={{ color: accent }} />
            : <Folder    className="h-5 w-5" style={{ color: accent }} />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-800 truncate">{label}</p>
          <p className="text-xs text-slate-400">{filtered.length} document{filtered.length > 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
            style={{ background: accent }}
          >
            {filtered.length}
          </span>
          {open
            ? <ChevronDown className="h-4 w-4 text-slate-400" />
            : <ChevronRight className="h-4 w-4 text-slate-400" />}
        </div>
      </button>

      {/* Docs list */}
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="border-t border-slate-50"
        >
          {filtered.map((doc, i) => (
            <div
              key={doc.id}
              onClick={() => router.push(`/documents/${doc.id}`)}
              className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 cursor-pointer transition-colors border-b border-slate-50 last:border-0 group"
            >
              {/* Indent line */}
              <div className="w-px h-8 bg-slate-100 ml-4 shrink-0" />

              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 shrink-0">
                <FileText className="h-3.5 w-3.5 text-slate-500" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-700 truncate">{doc.objet}</p>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">{doc.numero}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className={cn(
                  'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                  doc.type === 'ENTRANT' ? 'bg-cyan-50 text-cyan-700' : 'bg-violet-50 text-violet-700'
                )}>
                  {doc.type === 'ENTRANT' ? '📥' : '📤'}
                </span>
                <Eye className="h-3.5 w-3.5 text-slate-300 group-hover:text-slate-500 transition-colors" />
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

// ── Page principale ────────────────────────────────────────────────────────
export default function ClassificationPage() {
  const router = useRouter();

  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading]     = useState(true);
  const [activeGroup, setActiveGroup] = useState('type');
  const [searchTerm, setSearchTerm]   = useState('');
  const [expandAll, setExpandAll]     = useState(false);

  const isMounted = useRef(true);
  const userRole = typeof window !== 'undefined' ? localStorage.getItem('userRole') || '' : '';

  useEffect(() => {
    isMounted.current = true;

    const fetchDocs = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) { router.push('/'); return; }

        const url = userRole === 'ADMIN'
          ? 'http://localhost:8080/documents?size=200'
          : 'http://localhost:8080/documents/me?size=200';

        const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (isMounted.current) setDocuments(data.content || []);
      } catch {
        console.error('Erreur chargement classement');
      } finally {
        if (isMounted.current) setLoading(false);
      }
    };

    fetchDocs();
    return () => { isMounted.current = false; };
  }, [userRole, router]);

  // Grouper les documents
  const currentGroup = GROUPS.find(g => g.key === activeGroup) || GROUPS[0];
  const grouped = documents.reduce<Record<string, Document[]>>((acc, doc) => {
    const key = currentGroup.getGroup(doc);
    if (!acc[key]) acc[key] = [];
    acc[key].push(doc);
    return acc;
  }, {});

  const sortedKeys = Object.keys(grouped).sort((a, b) => grouped[b].length - grouped[a].length);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <DashboardNav />

      <div className="flex-1 ml-68 transition-all duration-300">

        {/* ── Header ── */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-100 shadow-sm">
          <div className="px-6 py-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">
                  <FolderTree className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-800">Classement</h1>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {documents.length} document{documents.length > 1 ? 's' : ''} — organisés en {sortedKeys.length} groupe{sortedKeys.length > 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">

          {/* ── Contrôles ── */}
          <div className="flex flex-col sm:flex-row gap-3">

            {/* Recherche */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher dans les documents…"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 transition-all"
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="h-4 w-4 text-slate-400 hover:text-slate-600" />
                </button>
              )}
            </div>

            {/* Groupes */}
            <div className="flex items-center gap-2 flex-wrap">
              {GROUPS.map(g => (
                <button
                  key={g.key}
                  onClick={() => setActiveGroup(g.key)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all border',
                    activeGroup === g.key
                      ? 'text-white shadow-sm border-transparent'
                      : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                  )}
                  style={activeGroup === g.key ? { background: g.color, borderColor: g.color } : {}}
                >
                  <g.icon className="h-3.5 w-3.5" />
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* ── Skeleton ── */}
          {loading && (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="rounded-2xl bg-white border border-slate-100 p-5 animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-slate-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-1/3 rounded bg-slate-100" />
                      <div className="h-3 w-1/5 rounded bg-slate-100" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Empty ── */}
          {!loading && documents.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 mb-4">
                <FolderTree className="h-8 w-8 opacity-40" />
              </div>
              <p className="text-base font-semibold text-slate-600">Aucun document</p>
              <p className="text-sm mt-1">Créez des courriers pour les voir ici</p>
            </div>
          )}

          {/* ── Dossiers ── */}
          {!loading && sortedKeys.length > 0 && (
            <div className="space-y-3">
              {sortedKeys.map((key, i) => (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <FolderNode
                    label={key}
                    docs={grouped[key]}
                    accent={currentGroup.color}
                    router={router}
                    searchTerm={searchTerm}
                  />
                </motion.div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}