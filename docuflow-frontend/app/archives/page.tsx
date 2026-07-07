'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Archive, Search, Download, Eye, Calendar,
  User, Building, FileText, Filter, X,
  ChevronLeft, ChevronRight, Inbox, Send,
} from 'lucide-react';
import { DashboardNav } from '@/components/dashboard/DashboardNav';
import { Document } from '@/types/document';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

// ── Helpers ────────────────────────────────────────────────────────────────
function TypeBadge({ type }: { type: string }) {
  return type === 'ENTRANT'
    ? <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 border border-cyan-200 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700">📥 Entrant</span>
    : <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 border border-violet-200 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">📤 Sortant</span>;
}

function StatCard({ label, value, icon: Icon, color }: {
  label: string; value: number; icon: React.ElementType; color: string;
}) {
  return (
    <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 flex items-center gap-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: color + '18' }}>
        <Icon className="h-5 w-5" style={{ color }} />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
        <p className="text-xs text-slate-400 font-medium">{label}</p>
      </div>
    </div>
  );
}

// ── Page principale ────────────────────────────────────────────────────────
export default function ArchivesPage() {
  const router = useRouter();

  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading]     = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'ENTRANT' | 'SORTANT'>('all');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages]   = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const isMounted = useRef(true);
  const userRole = typeof window !== 'undefined' ? localStorage.getItem('userRole') || '' : '';

  useEffect(() => {
    isMounted.current = true;

    const fetchArchives = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) { router.push('/'); return; }

        // Récupérer tous les docs puis filtrer DISTRIBUE côté client
        const url = userRole === 'ADMIN'
          ? `http://localhost:8080/documents?page=${currentPage}&size=12`
          : `http://localhost:8080/documents/me?page=${currentPage}&size=12`;

        const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) throw new Error();

        const data = await res.json();
        let docs: Document[] = (data.content || []).filter((d: Document) => d.status === 'DISTRIBUE');

        // Filtres locaux
        if (typeFilter !== 'all') docs = docs.filter(d => d.type === typeFilter);
        if (searchTerm.trim()) {
          const s = searchTerm.toLowerCase();
          docs = docs.filter(d =>
            d.objet.toLowerCase().includes(s) ||
            d.numero.toLowerCase().includes(s) ||
            (d.expediteur ?? '').toLowerCase().includes(s) ||
            (d.destinataire ?? '').toLowerCase().includes(s)
          );
        }

        if (isMounted.current) {
          setDocuments(docs);
          setTotalPages(data.totalPages ?? 1);
          setTotalElements(docs.length);
        }
      } catch {
        console.error('Erreur chargement archives');
      } finally {
        if (isMounted.current) setLoading(false);
      }
    };

    fetchArchives();
    return () => { isMounted.current = false; };
  }, [currentPage, searchTerm, typeFilter, userRole, router]);

  const handleDownload = async (doc: Document) => {
    if (!doc.fileName) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:8080/documents/${doc.id}/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = window.document.createElement('a');
        a.href = url; a.download = doc.fileName || 'document';
        window.document.body.appendChild(a); a.click();
        window.URL.revokeObjectURL(url); a.remove();
      }
    } catch { console.error('Erreur téléchargement'); }
  };

  const entrantsCount = documents.filter(d => d.type === 'ENTRANT').length;
  const sortantsCount = documents.filter(d => d.type === 'SORTANT').length;
  const hasFile = documents.filter(d => d.fileName).length;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <DashboardNav />

      <div className="flex-1 ml-68 transition-all duration-300">

        {/* ── Header ── */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-100 shadow-sm">
          <div className="px-6 py-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                  <Archive className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-800">Archives</h1>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Courriers distribués et finalisés
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <div className="h-2 w-2 rounded-full bg-emerald-400" />
                {totalElements} document{totalElements > 1 ? 's' : ''} archivé{totalElements > 1 ? 's' : ''}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">

          {/* ── Stats ── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Total archivés"  value={totalElements}  icon={Archive}   color="#10b981" />
            <StatCard label="Entrants"         value={entrantsCount}  icon={Inbox}     color="#06b6d4" />
            <StatCard label="Sortants"         value={sortantsCount}  icon={Send}      color="#8b5cf6" />
            <StatCard label="Avec fichier"     value={hasFile}        icon={FileText}  color="#f59e0b" />
          </div>

          {/* ── Filtres ── */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Recherche */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher par objet, numéro, expéditeur…"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400 transition-all"
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="h-4 w-4 text-slate-400 hover:text-slate-600" />
                </button>
              )}
            </div>

            {/* Filtre type */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-400 shrink-0" />
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 gap-1">
                {[
                  { val: 'all',     label: 'Tous'     },
                  { val: 'ENTRANT', label: '📥 Entrants' },
                  { val: 'SORTANT', label: '📤 Sortants' },
                ].map(({ val, label }) => (
                  <button
                    key={val}
                    onClick={() => setTypeFilter(val as any)}
                    className={cn(
                      'rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
                      typeFilter === val
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── Skeleton ── */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="rounded-2xl bg-white border border-slate-100 p-5 animate-pulse space-y-3">
                  <div className="h-4 w-3/4 rounded bg-slate-100" />
                  <div className="h-3 w-1/2 rounded bg-slate-100" />
                  <div className="h-3 w-full rounded bg-slate-100" />
                  <div className="h-8 w-full rounded-xl bg-slate-100" />
                </div>
              ))}
            </div>
          )}

          {/* ── Empty ── */}
          {!loading && documents.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 mb-4">
                <Archive className="h-8 w-8 opacity-40" />
              </div>
              <p className="text-base font-semibold text-slate-600">Aucun document archivé</p>
              <p className="text-sm mt-1">Les documents distribués apparaîtront ici</p>
            </div>
          )}

          {/* ── Grille de cartes ── */}
          {!loading && documents.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map((doc, i) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="group rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all duration-200 overflow-hidden flex flex-col"
                >
                  {/* Card header */}
                  <div className="p-5 flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <TypeBadge type={doc.type} />
                      <span className="text-[10px] font-mono text-slate-400">{doc.numero}</span>
                    </div>

                    <h3 className="text-sm font-semibold text-slate-800 mb-3 line-clamp-2 leading-snug">
                      {doc.objet}
                    </h3>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        {doc.type === 'ENTRANT'
                          ? <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          : <Building className="h-3.5 w-3.5 text-slate-400 shrink-0" />}
                        <span className="truncate">
                          {doc.type === 'ENTRANT' ? doc.expediteur : doc.destinataire || '-'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true, locale: fr })}
                        </span>
                      </div>
                      {doc.createdBy && (
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <User className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{doc.createdBy}</span>
                        </div>
                      )}
                    </div>

                    {/* Badge distribué */}
                    <div className="mt-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        📬 Distribué
                      </span>
                    </div>
                  </div>

                  {/* Card footer */}
                  <div className="border-t border-slate-50 px-5 py-3 flex items-center gap-2">
                    <button
                      onClick={() => router.push(`/documents/${doc.id}`)}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" /> Voir
                    </button>
                    {doc.fileName && (
                      <button
                        onClick={() => handleDownload(doc)}
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-700 transition-colors"
                      >
                        <Download className="h-3.5 w-3.5" /> Télécharger
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* ── Pagination ── */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                disabled={currentPage === 0}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-all"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Précédent
              </button>
              <span className="text-sm text-slate-500">
                Page <span className="font-semibold text-slate-800">{currentPage + 1}</span> sur {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={currentPage >= totalPages - 1}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-all"
              >
                Suivant <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}