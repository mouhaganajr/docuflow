'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { 
  ArrowLeft, Download, Pen, Trash2, 
  Calendar, User, Building, FileText, 
  Mail, Send, AlertTriangle, CheckCircle, Workflow,
  RefreshCw, FileOutput
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DashboardNav } from '@/components/dashboard/DashboardNav';
import { Document } from '@/types/document';
import { exportDocumentPDF } from '@/lib/pdfExport';

export default function DocumentDetailPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id as string;

  const [document, setDocument] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const isMounted = useRef(true);
  const fetchDocumentRef = useRef<((silent?: boolean) => Promise<void>) | null>(null);
  const userRole = typeof window !== 'undefined' ? localStorage.getItem('userRole') || '' : '';

  useEffect(() => {
    isMounted.current = true;

    const fetchDocument = async (silent = false) => {
      if (!isMounted.current) return;

      if (!silent) setLoading(true);
      else setRefreshing(true);

      try {
        const token = localStorage.getItem('token');
        if (!token) { router.push('/'); return; }

        const response = await fetch(`http://localhost:8080/documents/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });

        if (!response.ok) {
          throw new Error(response.status === 404 ? 'Document non trouvé' : 'Erreur chargement');
        }

        const data = await response.json();
        if (isMounted.current) {
          setDocument(data);
          setError('');
        }
      } catch (err) {
        if (isMounted.current) {
          setError(err instanceof Error ? err.message : 'Erreur inconnue');
        }
      } finally {
        if (isMounted.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    fetchDocumentRef.current = fetchDocument;
    fetchDocument();

    return () => {
      isMounted.current = false;
    };
  }, [id, router, searchParams]);

  const handleRefresh = useCallback(() => {
    if (fetchDocumentRef.current) fetchDocumentRef.current(true);
  }, []);

  const handleDelete = async () => {
    if (!confirm('Supprimer définitivement ce document ?')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/documents/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) router.push('/documents');
      else alert('Erreur lors de la suppression');
    } catch (err) {
      console.error('Erreur:', err);
    }
  };

  const handleDownload = async () => {
    if (!document?.fileName) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/documents/${id}/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = window.document.createElement('a');
        a.href = url;
        a.download = document.fileName || 'document';
        window.document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
      }
    } catch (err) {
      console.error('Erreur téléchargement:', err);
    }
  };

  const handleExportPDF = () => {
    if (document) {
      exportDocumentPDF(document);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    });
  };

  const formatDateTime = (dateStr?: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  const getTypeIcon = () => {
    if (document?.type === 'ENTRANT') return <Mail className="h-5 w-5 text-cyan-500" />;
    return <Send className="h-5 w-5 text-violet-500" />;
  };

  const getStatusBadge = () => {
    switch (document?.status) {
      case 'BROUILLON':    return <Badge className="bg-gray-100 text-gray-700">📝 Brouillon</Badge>;
      case 'EN_SIGNATURE': return <Badge className="bg-amber-100 text-amber-700">✍️ En signature</Badge>;
      case 'VERIFIE':      return <Badge className="bg-blue-100 text-blue-700">✅ Vérifié</Badge>;
      case 'DISTRIBUE':    return <Badge className="bg-green-100 text-green-700">📬 Distribué</Badge>;
      default:             return <Badge>{document?.status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <DashboardNav />
        <div className="flex-1 ml-[280px] flex justify-center items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600" />
        </div>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <DashboardNav />
        <div className="flex-1 ml-[280px] flex flex-col justify-center items-center p-6">
          <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
          <h2 className="text-xl font-semibold text-gray-800">Document non trouvé</h2>
          <p className="text-gray-500 mt-2">{error || "Ce document n'existe pas"}</p>
          <Button onClick={() => router.push('/documents')} className="mt-6">
            Retour à la liste
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardNav />

      <div className="flex-1 ml-[280px] transition-all duration-300">
        <div className="p-6">

          {/* ── En-tête ── */}
          <div className="flex items-center justify-between mb-6">
            <Button variant="ghost" onClick={() => router.push('/documents')} className="gap-2">
              <ArrowLeft className="h-4 w-4" /> Retour
            </Button>

            <div className="flex gap-2 flex-wrap">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleRefresh}
                disabled={refreshing}
                title="Rafraîchir"
              >
                <RefreshCw className={`h-4 w-4 text-gray-500 ${refreshing ? 'animate-spin' : ''}`} />
              </Button>

              {/* ⭐ EXPORT PDF */}
              <Button
                variant="outline"
                onClick={handleExportPDF}
                className="gap-2 border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
              >
                <FileOutput className="h-4 w-4" /> Export PDF
              </Button>

              <Button
                variant="outline"
                onClick={() => router.push(`/workflow/${document.id}`)}
                className="gap-2 border-purple-200 text-purple-600 hover:bg-purple-50"
              >
                <Workflow className="h-4 w-4" /> Workflow
              </Button>

              {(userRole === 'ADMIN' || userRole === 'GESTIONNAIRE') && (
                <Button
                  variant="outline"
                  onClick={() => router.push(`/documents/edit/${document.id}`)}
                  className="gap-2"
                >
                  <Pen className="h-4 w-4" /> Modifier
                </Button>
              )}

              {userRole === 'ADMIN' && (
                <Button variant="destructive" onClick={handleDelete} className="gap-2">
                  <Trash2 className="h-4 w-4" /> Supprimer
                </Button>
              )}
            </div>
          </div>

          {/* ── Informations principales ── */}
          <Card className="mb-6">
            <CardHeader className="border-b bg-gray-50/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getTypeIcon()}
                  <CardTitle className="text-xl">{document.objet}</CardTitle>
                </div>
                {getStatusBadge()}
              </div>
              <p className="text-sm text-gray-500 mt-2">N° {document.numero}</p>
            </CardHeader>

            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    {document.type === 'ENTRANT'
                      ? <User className="h-5 w-5 text-gray-400 mt-0.5" />
                      : <Building className="h-5 w-5 text-gray-400 mt-0.5" />}
                    <div>
                      <p className="text-sm text-gray-500">
                        {document.type === 'ENTRANT' ? 'Expéditeur' : 'Destinataire'}
                      </p>
                      <p className="font-medium">
                        {document.type === 'ENTRANT'
                          ? document.expediteur || '-'
                          : document.destinataire || '-'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Date de création</p>
                      <p className="font-medium">{formatDate(document.createdAt)}</p>
                      <p className="text-xs text-gray-400">{formatDateTime(document.createdAt)}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <User className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Créé par</p>
                      <p className="font-medium">{document.createdBy || '-'}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Download className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">Fichier joint</p>
                      {document.fileName ? (
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium truncate">{document.fileName}</span>
                          <Button variant="outline" size="sm" onClick={handleDownload} className="gap-1">
                            <Download className="h-3 w-3" /> Télécharger
                          </Button>
                        </div>
                      ) : (
                        <p className="text-gray-400 italic">Aucun fichier joint</p>
                      )}
                    </div>
                  </div>

                  {document.contenu && (
                    <div className="flex items-start gap-3">
                      <FileText className="h-5 w-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Description</p>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap mt-1">
                          {document.contenu}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ── Workflow status ── */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">📋 Workflow</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                <p>Statut actuel : <strong>{document.status}</strong></p>
                <p className="text-sm mt-2">
                  {document.status === 'BROUILLON'    && '📝 En attente de soumission'}
                  {document.status === 'EN_SIGNATURE' && '✍️ En attente de signature'}
                  {document.status === 'VERIFIE'      && '✅ En cours de vérification'}
                  {document.status === 'DISTRIBUE'    && '📬 Traitement terminé'}
                </p>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}