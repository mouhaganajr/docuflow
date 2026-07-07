'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Save, X, Upload, Building, User,
  Calendar, ChevronRight, CheckCircle2, ArrowLeft,
  Hash, AlignLeft, Tag, Mail
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface DocumentFormData {
  numero: string;
  type: string;
  objet: string;
  contenu: string;
  expediteur: string;
  expediteurEmail: string;   // ✅ nouveau
  destinataire: string;
  destinataireEmail: string; // ✅ nouveau
  dateDocument: string;
  status: string;
}

interface DocumentFormProps {
  initialData?: DocumentFormData;
  isEditing?: boolean;
  userRole?: string;
  onSuccess?: () => void;
}

// ── Champ stylisé ─────────────────────────────────────────────────────────
function Field({
  label, required, icon: Icon, children, className,
}: {
  label: string; required?: boolean; icon?: React.ElementType;
  children: React.ReactNode; className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        {label}
        {required && <span className="ml-1 text-rose-400">*</span>}
      </Label>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        )}
        <div className={Icon ? 'pl-10' : ''}>{children}</div>
      </div>
    </div>
  );
}

// ── Toggle type ────────────────────────────────────────────────────────────
function TypeToggle({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 gap-1">
      {[
        { val: 'ENTRANT', label: 'Entrant', emoji: '📥' },
        { val: 'SORTANT', label: 'Sortant', emoji: '📤' },
      ].map(({ val, label, emoji }) => (
        <button
          key={val}
          type="button"
          onClick={() => onChange(val)}
          className={cn(
            'flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold transition-all duration-200',
            value === val
              ? 'bg-white text-slate-800 shadow-sm ring-1 ring-slate-200'
              : 'text-slate-400 hover:text-slate-600'
          )}
        >
          <span>{emoji}</span>{label}
        </button>
      ))}
    </div>
  );
}

// ── Section wrapper ────────────────────────────────────────────────────────
function Section({ title, step, optional, children }: {
  title: string; step: string; optional?: boolean; children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 text-xs font-bold text-white">
          {step}
        </span>
        <h2 className="text-sm font-semibold text-slate-700">{title}</h2>
        {optional && <span className="ml-auto text-xs text-slate-400 font-medium">Optionnel</span>}
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

// ── Composant principal ────────────────────────────────────────────────────
export function DocumentForm({ initialData, isEditing = false, userRole = '', onSuccess }: DocumentFormProps) {
  const router = useRouter();
  const isConsultant = userRole === 'CONSULTANT';

  const [loading, setLoading]           = useState(false);
  const [success, setSuccess]           = useState(false);
  const [error, setError]               = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver]         = useState(false);

  const [formData, setFormData] = useState<DocumentFormData>({
    numero:            initialData?.numero            || '',
    type:              initialData?.type              || 'ENTRANT',
    objet:             initialData?.objet             || '',
    contenu:           initialData?.contenu           || '',
    expediteur:        initialData?.expediteur        || '',
    expediteurEmail:   initialData?.expediteurEmail   || '', // ✅
    destinataire:      initialData?.destinataire      || '',
    destinataireEmail: initialData?.destinataireEmail || '', // ✅
    dateDocument:      initialData?.dateDocument      || new Date().toISOString().split('T')[0],
    status:            initialData?.status            || 'BROUILLON',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (isConsultant && formData.type === 'SORTANT') {
      setError('Les consultants ne peuvent créer que des courriers entrants.');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) { router.push('/'); return; }

      const dateTime = formData.dateDocument + 'T00:00:00';
      let response: Response;

      if (selectedFile) {
        const fd = new FormData();
        Object.entries({ ...formData, dateDocument: dateTime }).forEach(([k, v]) => fd.append(k, v));
        fd.append('file', selectedFile);
        response = await fetch('http://localhost:8080/documents/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'X-User-Role': userRole },
          body: fd,
        });
      } else {
        response = await fetch('http://localhost:8080/documents', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            'X-User-Role': userRole,
          },
          body: JSON.stringify({ ...formData, dateDocument: dateTime }),
        });
      }

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Erreur lors de la création');
      }

      setSuccess(true);
      setTimeout(() => {
        if (onSuccess) onSuccess();
        else router.push('/documents');
      }, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  const isEntrant = formData.type === 'ENTRANT';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <div className="mx-auto max-w-3xl px-4 py-10">

        {/* Breadcrumb */}
        <button
          type="button"
          onClick={() => onSuccess ? onSuccess() : router.push('/documents')}
          className="mb-8 flex items-center gap-2 text-sm text-slate-400 hover:text-slate-700 transition-colors group"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          Retour aux courriers
        </button>

        {/* En-tête */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-cyan-500">
              {isEditing ? 'Modification' : 'Nouveau courrier'}
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-800">
              {isEditing ? 'Modifier le courrier' : 'Créer un courrier'}
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Renseignez les informations ci-dessous puis enregistrez.
            </p>
          </div>

          {isConsultant ? (
            <div className="inline-flex items-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-700">
              📥 Entrant uniquement
            </div>
          ) : (
            <TypeToggle
              value={formData.type}
              onChange={(v) => setFormData({ ...formData, type: v })}
            />
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
              <X className="mt-0.5 h-4 w-4 flex-shrink-0" />{error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-600">
              <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
              Courrier créé avec succès — redirection…
            </div>
          )}

          {/* Section 1 : Identification */}
          <Section title="Identification" step="1">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Numéro" required icon={Hash}>
                <Input
                  id="numero"
                  placeholder="DOC-2026-XXXX"
                  value={formData.numero}
                  onChange={handleChange}
                  required
                  className="rounded-lg border-slate-200 text-sm focus-visible:ring-cyan-500"
                />
              </Field>

              <Field label="Date du document" icon={Calendar}>
                <Input
                  id="dateDocument"
                  type="date"
                  value={formData.dateDocument}
                  onChange={handleChange}
                  className="rounded-lg border-slate-200 text-sm focus-visible:ring-cyan-500"
                />
              </Field>

              <Field label="Objet" required icon={AlignLeft} className="sm:col-span-2">
                <Input
                  id="objet"
                  placeholder="Objet du courrier"
                  value={formData.objet}
                  onChange={handleChange}
                  required
                  className="rounded-lg border-slate-200 text-sm focus-visible:ring-cyan-500"
                />
              </Field>
            </div>
          </Section>

          {/* Section 2 : Parties concernées */}
          <Section title="Parties concernées" step="2">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {isEntrant ? (
                <>
                  {/* ENTRANT : expéditeur + son email */}
                  <Field label="Expéditeur" required icon={User} className="sm:col-span-2">
                    <Input
                      id="expediteur"
                      placeholder="Nom ou organisation expéditrice"
                      value={formData.expediteur}
                      onChange={handleChange}
                      required
                      className="rounded-lg border-slate-200 text-sm focus-visible:ring-cyan-500"
                    />
                  </Field>

                  <Field label="Email expéditeur" icon={Mail} className="sm:col-span-2">
                    <Input
                      id="expediteurEmail"
                      type="email"
                      placeholder="email@expediteur.com"
                      value={formData.expediteurEmail}
                      onChange={handleChange}
                      className="rounded-lg border-slate-200 text-sm focus-visible:ring-cyan-500"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      📧 Un accusé de réception sera envoyé à cet email
                    </p>
                  </Field>
                </>
              ) : (
                <>
                  {/* SORTANT : destinataire + son email */}
                  <Field label="Destinataire" required icon={Building} className="sm:col-span-2">
                    <Input
                      id="destinataire"
                      placeholder="Nom ou organisation destinataire"
                      value={formData.destinataire}
                      onChange={handleChange}
                      required
                      className="rounded-lg border-slate-200 text-sm focus-visible:ring-cyan-500"
                    />
                  </Field>

                  <Field label="Email destinataire" required icon={Mail} className="sm:col-span-2">
                    <Input
                      id="destinataireEmail"
                      type="email"
                      placeholder="email@destinataire.com"
                      value={formData.destinataireEmail}
                      onChange={handleChange}
                      required={!isConsultant}
                      className="rounded-lg border-slate-200 text-sm focus-visible:ring-cyan-500"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      📧 Le courrier sera envoyé à cet email lors de la distribution
                    </p>
                  </Field>
                </>
              )}
            </div>
          </Section>

         {/* Section 3 : Détails */}
            <Section title="Détails" step="3">
              <div className="space-y-5">
                <Field label="Statut initial" icon={Tag}>
                  <Select
                    value={formData.status}
                    onValueChange={(v) => setFormData({ ...formData, status: v })}
                  >
                    <SelectTrigger className="rounded-lg border-slate-200 text-sm pl-10 focus-visible:ring-cyan-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BROUILLON">📝 Brouillon</SelectItem>
                      <SelectItem value="EN_SIGNATURE">✍️ En signature</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                <Field label="Description / Contenu">
                  <Textarea
                    id="contenu"
                    placeholder="Décrivez le contenu ou les instructions relatives à ce courrier…"
                    value={formData.contenu}
                    onChange={handleChange}
                    rows={4}
                    className="resize-none rounded-xl border-slate-200 text-sm focus-visible:ring-cyan-500"
                  />
                </Field>
              </div>
            </Section>

          {/* Section 4 : Pièce jointe */}
          <Section title="Pièce jointe" step="4" optional>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleFileDrop}
              className={cn(
                'relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-all duration-200',
                dragOver        ? 'border-cyan-400 bg-cyan-50'
                : selectedFile  ? 'border-emerald-300 bg-emerald-50'
                                : 'border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white'
              )}
            >
              <input
                type="file"
                id="file"
                onChange={(e) => e.target.files?.[0] && setSelectedFile(e.target.files[0])}
                className="absolute inset-0 cursor-pointer opacity-0"
                accept=".pdf,.doc,.docx,.jpg,.png"
              />
              {selectedFile ? (
                <>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-emerald-700">{selectedFile.name}</p>
                    <p className="text-xs text-emerald-500">{(selectedFile.size / 1024).toFixed(1)} Ko</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                    className="text-xs text-slate-400 hover:text-rose-500 transition-colors underline"
                  >
                    Supprimer
                  </button>
                </>
              ) : (
                <>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100">
                    <Upload className="h-5 w-5 text-slate-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-600">
                      Glissez un fichier ici ou <span className="text-cyan-600">parcourir</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-400">PDF, DOC, DOCX, JPG, PNG — max 10 Mo</p>
                  </div>
                </>
              )}
            </div>
          </Section>

          {/* Actions */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onSuccess ? onSuccess() : router.push('/documents')}
              className="gap-2 text-slate-500 hover:text-slate-700"
            >
              <X className="h-4 w-4" /> Annuler
            </Button>

            <Button
              type="submit"
              disabled={loading || success}
              className={cn(
                'gap-2 rounded-xl px-8 py-2.5 text-sm font-semibold shadow-md transition-all duration-200',
                'bg-gradient-to-r from-cyan-600 to-violet-600 hover:from-cyan-500 hover:to-violet-500',
                'disabled:opacity-60 disabled:cursor-not-allowed'
              )}
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Enregistrement…
                </>
              ) : success ? (
                <><CheckCircle2 className="h-4 w-4" /> Enregistré !</>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isEditing ? 'Enregistrer les modifications' : 'Créer le courrier'}
                  <ChevronRight className="h-4 w-4 opacity-60" />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}