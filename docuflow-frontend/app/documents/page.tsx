'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, X, FileText, Mail, Send, Calendar, User, Building, Download, Workflow, Pen, Trash2, Eye, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DocumentsFilters } from '@/components/documents/DocumentsFilters';
import { DashboardNav } from '@/components/dashboard/DashboardNav';
import { DocumentForm } from '@/components/documents/DocumentsForm';
import { Document } from '@/types/document';
import { cn } from '@/lib/utils';
import { exportDocumentsListPDF } from '@/lib/pdfExport';

/* ────────────────────────────────────────────────────────────────────────
   DIRECTION VISUELLE — "Le Registre"
   Palette encre & papier, un accent émeraude (entrant) et laiton (sortant),
   titraille serif posée, données en sans/mono. Chaque ligne porte une
   languette de couleur en bordure gauche — clin d'œil aux onglets d'un
   classeur physique — qui sert de repère de type sans surcharge visuelle.
   ──────────────────────────────────────────────────────────────────────── */

// ── Status indicator ────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; dot: string; text: string }> = {
    BROUILLON:    { label: 'Brouillon',    dot: 'bg-stone-400',   text: 'text-stone-500' },
    EN_SIGNATURE: { label: 'En signature', dot: 'bg-amber-500',   text: 'text-amber-700' },
    VERIFIE:      { label: 'Vérifié',      dot: 'bg-sky-500',     text: 'text-sky-700' },
    DISTRIBUE:    { label: 'Distribué',    dot: 'bg-emerald-600', text: 'text-emerald-700' },
  };
  const config = map[status] ?? { label: status, dot: 'bg-stone-300', text: 'text-stone-500' };
  return (
    <span className="inline-flex items-center gap-2">
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
      <span className={cn('text-[13px] font-medium', config.text)}>{config.label}</span>
    </span>
  );
}

// ── Type indicator ──────────────────────────────────────────────────────
function TypeBadge({ type }: { type: string }) {
  const isEntrant = type === 'ENTRANT';
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.08em] uppercase',
        isEntrant ? 'text-emerald-700' : 'text-amber-800'
      )}
    >
      {isEntrant ? <Mail className="h-3 w-3" /> : <Send className="h-3 w-3" />}
      {isEntrant ? 'Entrant' : 'Sortant'}
    </span>
  );
}

// ── Drawer ─────────────────────────────────────────────────────────────────
function Drawer({
  open, onClose, title, subtitle, children,
}: {
  open: boolean; onClose: () => void; title: string; subtitle?: string; children: React.ReactNode;
}) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="absolute inset-0 bg-[#12181B]/30 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />
      <div className="absolute right-0 top-0 h-full w-full max-w-xl bg-[#FBFBFA] shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <div className="flex items-start justify-between border-b border-[#E7E5DE] px-8 py-6">
          <div>
            {subtitle && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700 mb-1.5">{subtitle}</p>
            )}
            <h2 className="font-serif text-2xl text-[#14181F] leading-tight">{title}</h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}

// ── Dialog de confirmation suppression ────────────────────────────────────
function DeleteDialog({
  open, onClose, onConfirm, loading,
}: {
  open: boolean; onClose: () => void; onConfirm: () => void; loading: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-[#12181B]/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#FBFBFA] rounded-2xl shadow-2xl p-7 w-full max-w-sm mx-4 animate-in zoom-in-95 duration-200 border border-[#E7E5DE]">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 border border-rose-100 mb-4">
          <AlertTriangle className="h-5 w-5 text-rose-600" />
        </div>
        <h3 className="font-serif text-lg text-[#14181F] mb-1.5">Supprimer ce document ?</h3>
        <p className="text-sm text-stone-500 mb-6 leading-relaxed">
          Cette action est irréversible. Le document sera définitivement supprimé du registre.
        </p>
        <div className="flex gap-2.5">
          <Button variant="outline" onClick={onClose} className="flex-1 rounded-lg border-stone-200">
            Annuler
          </Button>
          <Button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white"
          >
            {loading ? 'Suppression…' : 'Supprimer'}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Détail document (dans le drawer) ──────────────────────────────────────
function DocumentDetail({
  doc, userRole, onEdit, onWorkflow, onDownload,
}: {
  doc: Document;
  userRole: string;
  onEdit: () => void;
  onWorkflow: () => void;
  onDownload: () => void;
}) {
  const fmt = (d?: string) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : '—';
  const fmtTime = (d?: string) => d ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
  const isEntrant = doc.type === 'ENTRANT';

  return (
    <div className="px-8 py-7 space-y-7">
      {/* Référence + type */}
      <div className="flex items-center justify-between pb-5 border-b border-[#E7E5DE]">
        <div className="flex items-center gap-3">
          <span className={cn('h-8 w-1 rounded-full', isEntrant ? 'bg-emerald-600' : 'bg-amber-600')} />
          <div>
            <p className="font-mono text-xs text-stone-400 mb-0.5">N° {doc.numero}</p>
            <TypeBadge type={doc.type} />
          </div>
        </div>
        <StatusBadge status={doc.status} />
      </div>

      {/* Infos en liste sobre, pas en cartes */}
      <dl className="grid grid-cols-2 gap-x-8 gap-y-5">
        {[
          { icon: isEntrant ? User : Building, label: isEntrant ? 'Expéditeur' : 'Destinataire', value: isEntrant ? doc.expediteur : doc.destinataire },
          { icon: Calendar, label: 'Date de création', value: fmt(doc.createdAt) },
          { icon: User, label: 'Créé par', value: doc.createdBy },
          { icon: Calendar, label: 'Heure', value: fmtTime(doc.createdAt) },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label}>
            <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-400 mb-1">
              <Icon className="h-3 w-3" /> {label}
            </dt>
            <dd className="text-sm font-medium text-[#14181F]">{value || '—'}</dd>
          </div>
        ))}
      </dl>

      {/* Description */}
      {doc.contenu && (
        <div className="pt-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-400 mb-2">Objet du courrier</p>
          <p className="text-[15px] font-serif text-[#14181F] leading-relaxed">{doc.objet}</p>
          <p className="mt-2 text-sm text-stone-600 whitespace-pre-wrap leading-relaxed">{doc.contenu}</p>
        </div>
      )}

      {/* Fichier */}
      <div className="rounded-lg border border-[#E7E5DE] bg-white px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <FileText className="h-4 w-4 text-stone-400 shrink-0" />
          {doc.fileName ? (
            <span className="text-sm font-medium text-[#14181F] truncate">{doc.fileName}</span>
          ) : (
            <span className="text-sm text-stone-400 italic">Aucun fichier joint</span>
          )}
        </div>
        {doc.fileName && (
          <Button variant="outline" size="sm" onClick={onDownload} className="gap-1.5 rounded-md border-stone-200 shrink-0 ml-3">
            <Download className="h-3.5 w-3.5" /> Télécharger
          </Button>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2.5 pt-1">
        <Button
          onClick={onWorkflow}
          variant="outline"
          className="flex-1 gap-2 rounded-lg border-emerald-200 text-emerald-700 hover:bg-emerald-50"
        >
          <Workflow className="h-4 w-4" /> Workflow
        </Button>
        {(userRole === 'ADMIN' || userRole === 'GESTIONNAIRE') && (
          <Button onClick={onEdit} variant="outline" className="flex-1 gap-2 rounded-lg border-stone-200">
            <Pen className="h-4 w-4" /> Modifier
          </Button>
        )}
      </div>
    </div>
  );
}

// ── Table du registre ──────────────────────────────────────────────────────
function ElegantTable({
  documents, loading, userRole, onView, onEdit, onDelete,
}: {
  documents: Document[];
  loading: boolean;
  userRole: string;
  onView: (doc: Document) => void;
  onEdit: (doc: Document) => void;
  onDelete: (doc: Document) => void;
}) {
  if (loading) {
    return (
      <div className="rounded-xl border border-[#E7E5DE] bg-white overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex items-center gap-5 px-7 py-4 border-b border-[#EFEEE8] last:border-0 animate-pulse">
            <div className="h-3 w-3 rounded-full bg-stone-100" />
            <div className="h-3 w-20 rounded bg-stone-100" />
            <div className="h-3 w-16 rounded bg-stone-100" />
            <div className="h-3 flex-1 rounded bg-stone-100" />
            <div className="h-3 w-32 rounded bg-stone-100" />
            <div className="h-3 w-20 rounded bg-stone-100" />
          </div>
        ))}
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#DEDCD3] bg-white py-24 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-stone-50 border border-[#E7E5DE] mx-auto mb-4">
          <FileText className="h-5 w-5 text-stone-300" />
        </div>
        <h3 className="font-serif text-lg text-[#14181F]">Le registre est vide</h3>
        <p className="mt-1 text-sm text-stone-400">Modifiez vos filtres ou consignez un nouveau courrier</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#E7E5DE] bg-white overflow-hidden">
      {/* Header */}
      <div className="grid grid-cols-[3px_120px_110px_1fr_190px_140px_90px_108px] items-center gap-5 pl-0 pr-7 py-3.5 border-b border-[#E7E5DE] bg-[#FBFBFA] text-[10.5px] font-semibold uppercase tracking-[0.1em] text-stone-400">
        <span />
        <span className="pl-4">Référence</span>
        <span>Type</span>
        <span>Objet</span>
        <span>Correspondant</span>
        <span>Statut</span>
        <span>Date</span>
        <span className="text-right">Actions</span>
      </div>

      {/* Rows */}
      {documents.map((doc) => {
        const isEntrant = doc.type === 'ENTRANT';
        return (
          <div
            key={doc.id}
            onClick={() => onView(doc)}
            className={cn(
              'group grid grid-cols-[3px_120px_110px_1fr_190px_140px_90px_108px] items-center gap-5 pr-7 py-4 border-b border-[#EFEEE8] last:border-0 cursor-pointer transition-colors',
              isEntrant ? 'hover:bg-emerald-50/40' : 'hover:bg-amber-50/40'
            )}
          >
            {/* Languette d'index */}
            <span className={cn('h-full min-h-[1.75rem] w-[3px] rounded-full transition-colors', isEntrant ? 'bg-emerald-500/70 group-hover:bg-emerald-600' : 'bg-amber-500/70 group-hover:bg-amber-600')} />

            <span className="pl-4 font-mono text-[11.5px] text-stone-500 truncate">{doc.numero}</span>
            <span><TypeBadge type={doc.type} /></span>
            <span className="text-sm font-medium text-[#14181F] truncate">{doc.objet}</span>
            <span className="text-sm text-stone-500 truncate">{doc.expediteur || doc.destinataire || '—'}</span>
            <span><StatusBadge status={doc.status} /></span>
            <span className="text-xs text-stone-400 tabular-nums">
              {new Date(doc.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
            </span>

            {/* Actions */}
            <div
              className="flex items-center justify-end gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => onView(doc)}
                className="flex h-7 w-7 items-center justify-center rounded-md text-stone-400 hover:bg-stone-100 hover:text-emerald-700 transition-colors"
                title="Voir"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
              {(userRole === 'ADMIN' || userRole === 'GESTIONNAIRE') && (
                <button
                  onClick={() => onEdit(doc)}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-stone-400 hover:bg-stone-100 hover:text-amber-700 transition-colors"
                  title="Modifier"
                >
                  <Pen className="h-3.5 w-3.5" />
                </button>
              )}
              {userRole === 'ADMIN' && (
                <button
                  onClick={() => onDelete(doc)}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-stone-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                  title="Supprimer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Page principale ────────────────────────────────────────────────────────
export default function DocumentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [documents, setDocuments]       = useState<Document[]>([]);
  const [loading, setLoading]           = useState(true);
  const [searchTerm, setSearchTerm]     = useState('');
  const [typeFilter, setTypeFilter]     = useState(searchParams.get('type') || 'all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage]   = useState(0);
  const [totalPages, setTotalPages]     = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [drawer, setDrawer] = useState<{
    mode: 'view' | 'create' | 'edit' | null;
    doc: Document | null;
  }>({ mode: null, doc: null });

  const [deleteTarget, setDeleteTarget]   = useState<Document | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const isMounted        = useRef(true);
  const fetchDocumentsRef = useRef<(() => Promise<void>) | null>(null);
  const userRole = typeof window !== 'undefined' ? localStorage.getItem('userRole') || '' : '';

  useEffect(() => {
    const type = searchParams.get('type') || 'all';
    setTypeFilter(type);
    setCurrentPage(0);
  }, [searchParams]);

  useEffect(() => {
    isMounted.current = true;

    const fetchDocuments = async () => {
      if (!isMounted.current) return;
      setLoading(true);

      try {
        const token = localStorage.getItem('token');
        if (!token) { router.push('/'); return; }

        let url = `http://localhost:8080/documents?page=${currentPage}&size=10`;

        if (typeFilter !== 'all') {
          url = `http://localhost:8080/documents/type/${typeFilter}?page=${currentPage}&size=10`;
        } else if (userRole === 'ADMIN') {
          url = `http://localhost:8080/documents?page=${currentPage}&size=10`;
        } else {
          const userService = localStorage.getItem('userService');
          if (userService) {
            url = `http://localhost:8080/documents/service/${userService}?page=${currentPage}&size=10`;
          } else {
            url = `http://localhost:8080/documents/me?page=${currentPage}&size=10`;
          }
        }

        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Erreur chargement');

        const data = await response.json();
        let docs: Document[] = data.content ?? [];

        if (statusFilter !== 'all') {
          docs = docs.filter((d) => d.status === statusFilter);
        }

        if (searchTerm.trim()) {
          const s = searchTerm.toLowerCase();
          docs = docs.filter((d) =>
            d.objet.toLowerCase().includes(s) ||
            d.numero.toLowerCase().includes(s) ||
            (d.expediteur ?? '').toLowerCase().includes(s) ||
            (d.destinataire ?? '').toLowerCase().includes(s)
          );
        }

        if (isMounted.current) {
          setDocuments(docs);
          setTotalPages(data.totalPages ?? 1);
          setTotalElements(data.totalElements ?? docs.length);
        }
      } catch (error) {
        console.error('Erreur:', error);
      } finally {
        if (isMounted.current) setLoading(false);
      }
    };

    fetchDocumentsRef.current = fetchDocuments;
    fetchDocuments();
    return () => { isMounted.current = false; };
  }, [currentPage, searchTerm, statusFilter, typeFilter, userRole, router]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/documents/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        setDeleteTarget(null);
        if (fetchDocumentsRef.current) await fetchDocumentsRef.current();
      }
    } catch (error) {
      console.error('Erreur suppression:', error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDownload = async (doc: Document) => {
    if (!doc.fileName) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/documents/${doc.id}/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = window.document.createElement('a');
        a.href = url;
        a.download = doc.fileName || 'document';
        window.document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
      }
    } catch (err) {
      console.error('Erreur téléchargement:', err);
    }
  };

  const closeDrawer = () => setDrawer({ mode: null, doc: null });

  const handleClearFilters = () => {
    setSearchTerm(''); setTypeFilter('all'); setStatusFilter('all'); setCurrentPage(0);
  };

  const activeFiltersCount = [searchTerm !== '', typeFilter !== 'all', statusFilter !== 'all'].filter(Boolean).length;
  const entrantsCount = documents.filter((d) => d.type === 'ENTRANT').length;
  const sortantsCount = documents.filter((d) => d.type === 'SORTANT').length;

  const drawerTitle =
    drawer.mode === 'create' ? 'Nouveau courrier' :
    drawer.mode === 'edit'   ? 'Modifier le courrier' :
    drawer.mode === 'view'   ? (drawer.doc?.objet ?? 'Détail') : '';

  const drawerSubtitle =
    drawer.mode === 'create' ? 'Consignation' :
    drawer.mode === 'edit'   ? `Réf. ${drawer.doc?.numero ?? ''}` :
    drawer.mode === 'view'   ? `Réf. ${drawer.doc?.numero ?? ''}` : undefined;

  const pageTitle =
    typeFilter === 'ENTRANT' ? 'Courriers entrants'
    : typeFilter === 'SORTANT' ? 'Courriers sortants'
    : 'Registre des courriers';

  return (
    <div className="flex min-h-screen bg-[#F5F6F2]">
      <DashboardNav />

      <div className="flex-1 min-w-0">
        {/*
          Le conteneur ci-dessous centre tout le contenu (en-tête + tableau) dans
          une colonne à largeur maximale. Résultat : l'espace résiduel à droite
          de l'écran vient se répartir aussi à gauche du contenu (au-delà de la
          sidebar), donnant deux marges visuellement égales de part et d'autre
          du registre — quelle que soit la largeur de l'écran.
        */}
        <div className="max-w-[1360px] mx-auto">

          {/* ── Header ── */}
          <div className="bg-[#FBFBFA]/90 backdrop-blur border-b border-[#E7E5DE] sticky top-0 z-10">
            <div className="px-9 py-7">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-700 mb-2">Gestion documentaire</p>
                  <h1 className="font-serif text-[34px] leading-none text-[#14181F]">
                    {pageTitle}
                  </h1>
                  <p className="text-sm text-stone-400 mt-2.5">
                    Suivi et traçabilité de l&apos;ensemble des courriers entrants et sortants
                  </p>
                </div>
                <div className="flex gap-2.5">
                  <Button
                    variant="outline"
                    onClick={() => exportDocumentsListPDF(documents, { type: typeFilter, status: statusFilter })}
                    className="gap-2 border-stone-200 text-stone-600 hover:bg-stone-50 rounded-lg"
                  >
                    <FileText className="h-4 w-4" /> Exporter
                  </Button>

                  <Button
                    onClick={() => setDrawer({ mode: 'create', doc: null })}
                    className="gap-2 rounded-lg bg-linear-to-br from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-5 shadow-md shadow-emerald-900/10 border-0"
                  >
                    <Plus className="h-4 w-4" /> Nouveau courrier
                  </Button>
                </div>
              </div>

              {/* Tally du registre — pastilles colorées pour attirer l'œil */}
              <div className="flex items-center gap-3 mt-7">
                {[
                  { label: 'Total', value: totalElements, bg: 'bg-slate-100', text: 'text-slate-700', dot: 'bg-slate-400' },
                  { label: 'Entrants', value: entrantsCount, bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
                  { label: 'Sortants', value: sortantsCount, bg: 'bg-amber-50', text: 'text-amber-800', dot: 'bg-amber-500' },
                ].map(({ label, value, bg, text, dot }) => (
                  <div key={label} className={cn('flex items-center gap-2.5 rounded-full pl-3 pr-4 py-1.5', bg)}>
                    <span className={cn('h-2 w-2 rounded-full', dot)} />
                    <span className={cn('font-serif text-lg leading-none', text)}>{value}</span>
                    <span className={cn('text-[11px] font-semibold uppercase tracking-[0.06em]', text, 'opacity-70')}>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Contenu ── */}
          <div className="px-9 py-7 space-y-5">

            {/* Filtres */}
            <Card className="border border-[#E7E5DE] shadow-none rounded-xl bg-white">
              <CardContent className="p-5">
                <DocumentsFilters
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  typeFilter={typeFilter}
                  onTypeChange={setTypeFilter}
                  statusFilter={statusFilter}
                  onStatusChange={setStatusFilter}
                  activeFiltersCount={activeFiltersCount}
                  onClearFilters={handleClearFilters}
              />
            </CardContent>
          </Card>

          {/* Tableau */}
          <ElegantTable
            documents={documents}
            loading={loading}
            userRole={userRole}
            onView={(doc) => setDrawer({ mode: 'view', doc })}
            onEdit={(doc) => setDrawer({ mode: 'edit', doc })}
            onDelete={(doc) => setDeleteTarget(doc)}
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                disabled={currentPage === 0}
                className="rounded-lg px-5 border-stone-200"
              >
                ← Précédent
              </Button>
              <span className="text-sm text-stone-400">
                Page <span className="font-serif text-[#14181F]">{currentPage + 1}</span> sur {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={currentPage >= totalPages - 1}
                className="rounded-lg px-5 border-stone-200"
              >
                Suivant →
              </Button>
            </div>
          )}
          </div>
        </div>
      </div>

      {/* ── Drawer ── */}
      <Drawer open={drawer.mode !== null} onClose={closeDrawer} title={drawerTitle} subtitle={drawerSubtitle}>
        {drawer.mode === 'view' && drawer.doc && (
          <DocumentDetail
            doc={drawer.doc}
            userRole={userRole}
            onEdit={() => setDrawer({ mode: 'edit', doc: drawer.doc })}
            onWorkflow={() => {
              closeDrawer();
              router.push(`/workflow/${drawer.doc!.id}?t=${Date.now()}`);
            }}
            onDownload={() => handleDownload(drawer.doc!)}
          />
        )}
        {(drawer.mode === 'create' || drawer.mode === 'edit') && (
          <DocumentForm
            userRole={userRole}
            isEditing={drawer.mode === 'edit'}
            initialData={drawer.mode === 'edit' && drawer.doc ? {
              numero:       drawer.doc.numero,
              type:         drawer.doc.type,
              objet:        drawer.doc.objet,
              contenu:      drawer.doc.contenu || '',
              expediteur:   drawer.doc.expediteur || '',
              destinataire: drawer.doc.destinataire || '',
              expediteurEmail: drawer.doc.expediteurEmail || '',
              destinataireEmail: drawer.doc.destinataireEmail || '',
              dateDocument: drawer.doc.createdAt?.split('T')[0] || '',
              status:       drawer.doc.status,
            } : undefined}
            onSuccess={() => {
              closeDrawer();
              if (fetchDocumentsRef.current) fetchDocumentsRef.current();
            }}
          />
        )}
      </Drawer>

      {/* ── Dialog suppression ── */}
      <DeleteDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        loading={deleteLoading}
      />
    </div>
  );
}