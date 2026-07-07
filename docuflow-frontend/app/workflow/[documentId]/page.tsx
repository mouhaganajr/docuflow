'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardNav } from '@/components/dashboard/DashboardNav';
import { WorkflowStepper } from '@/components/workflow/WorkflowStepper';
import { WorkflowActions } from '@/components/workflow/WorkflowActions';
import { WorkflowHistory } from '@/components/workflow/WorkflowHistory';
import { Badge } from '@/components/ui/badge';

interface WorkflowData {
  id: number;
  documentId: number;
  status: string;
  currentStep: string;
  nextStep: string;
  validationHistory: string;
  createdAt: string;
  updatedAt: string;
}

interface DocumentInfo {
  id: number;
  numero: string;
  objet: string;
  type: string;
}

// Action workflow → statut document
const ACTION_TO_STATUS: Record<string, string> = {
  SOUMETTRE: 'EN_SIGNATURE',
  SIGNER:    'VERIFIE',
  VALIDER:   'DISTRIBUE',
  REJETER:   'BROUILLON',
};

export default function WorkflowPage() {
  const router = useRouter();
  const params = useParams();
  const documentId = params.documentId as string;

  const [workflow, setWorkflow]         = useState<WorkflowData | null>(null);
  const [document, setDocument]         = useState<DocumentInfo | null>(null);
  const [loading, setLoading]           = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError]               = useState('');
  const [success, setSuccess]           = useState('');
  const [refreshKey, setRefreshKey]     = useState(0);

  const userRole =
    typeof window !== 'undefined' ? localStorage.getItem('userRole') || '' : '';

  const triggerRefresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  // ── Chargement ────────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { router.push('/'); return; }

        // Workflow
        const wfRes = await fetch(
          `http://localhost:8080/workflow/document/${documentId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (!wfRes.ok) {
          if (wfRes.status === 404) {
            const createRes = await fetch(
              `http://localhost:8080/workflow/create/${documentId}`,
              { method: 'POST', headers: { Authorization: `Bearer ${token}` } }
            );
            if (createRes.ok && !cancelled) setWorkflow(await createRes.json());
          } else {
            throw new Error('Erreur chargement workflow');
          }
        } else {
          if (!cancelled) setWorkflow(await wfRes.json());
        }

        // Document
        const docRes = await fetch(
          `http://localhost:8080/documents/${documentId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (docRes.ok && !cancelled) setDocument(await docRes.json());

      } catch (err) {
        if (!cancelled)
          setError(err instanceof Error ? err.message : 'Erreur inconnue');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    return () => { cancelled = true; };
  }, [documentId, router, refreshKey]);

  // ── Action ────────────────────────────────────────────────────────────────
  const handleAction = async (action: string) => {
    setActionLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');

      // 1. Appel workflow
      const wfRes = await fetch('http://localhost:8080/workflow/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          documentId: parseInt(documentId),
          action,
          comments: `Action ${action} effectuée`,
        }),
      });

      if (!wfRes.ok) {
        const errData = await wfRes.json();
        throw new Error(errData.message || `Erreur lors de l'action ${action}`);
      }

      const updatedWorkflow: WorkflowData = await wfRes.json();
      setWorkflow(updatedWorkflow);

      // 2. Synchronisation du statut dans la table documents
      const newStatus = ACTION_TO_STATUS[action];
      if (newStatus) {
        const statusRes = await fetch(
          `http://localhost:8080/documents/${documentId}/status?status=${newStatus}`,
          {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!statusRes.ok) {
          // Non bloquant : le workflow est OK mais on prévient
          console.warn(`Workflow mis à jour (${action}) mais statut document non synchronisé`);
        } else {
          // Mettre à jour l'affichage local du document immédiatement
          setDocument((prev) => prev ? { ...prev } : prev);
        }
      }

      setSuccess(`✅ Action "${action}" effectuée — statut mis à jour : ${newStatus ?? updatedWorkflow.status}`);

      setTimeout(() => {
        triggerRefresh();
        setSuccess('');
      }, 2000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setActionLoading(false);
    }
  };

  // ── Helpers ───────────────────────────────────────────────────────────────
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'BROUILLON':    return '📝 Brouillon';
      case 'EN_SIGNATURE': return '✍️ En signature';
      case 'VERIFIE':      return '✅ Vérifié';
      case 'DISTRIBUE':    return '📬 Distribué';
      default:             return status;
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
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

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardNav />

      <div className="flex-1 ml-[280px] transition-all duration-300">
        <div className="p-6">

          {/* ── En-tête ── */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => router.push(`/documents/${documentId}?t=${Date.now()}`)}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" /> Retour
              </Button>
              <h1 className="text-2xl font-bold text-gray-800">Workflow</h1>
              {workflow && (
                <Badge className="bg-gradient-to-r from-cyan-500 to-violet-500 text-white">
                  {getStatusLabel(workflow.status)}
                </Badge>
              )}
            </div>
            <Button variant="outline" onClick={triggerRefresh} className="gap-2">
              <RefreshCw className="h-4 w-4" /> Actualiser
            </Button>
          </div>

          {/* ── Infos document ── */}
          {document && (
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-500">Document</p>
                    <p className="font-semibold">{document.objet}</p>
                    <p className="text-sm text-gray-500">N° {document.numero}</p>
                  </div>
                  <Button
                    variant="link"
                    onClick={() => router.push(`/documents/${document.id}?t=${Date.now()}`)}
                    className="text-cyan-600"
                  >
                    Voir le document →
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* ── Messages ── */}
          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-6 p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">
              {success}
            </div>
          )}

          {/* ── Workflow ── */}
          {workflow && (
            <>
              <WorkflowStepper currentStatus={workflow.status} />
              <WorkflowActions
                currentStatus={workflow.status}
                onAction={handleAction}
                loading={actionLoading}
                userRole={userRole}
              />
              <WorkflowHistory history={workflow.validationHistory} />
            </>
          )}

        </div>
      </div>
    </div>
  );
}
