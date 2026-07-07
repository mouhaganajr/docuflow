'use client';

import { Button } from '@/components/ui/button';
import { Send, PenLine, CheckCircle, XCircle } from 'lucide-react';

interface WorkflowActionsProps {
  currentStatus: string;
  onAction: (action: string) => void;
  loading: boolean;
  userRole: string;
}

interface Action {
  action: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  variant: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  disabled?: boolean;
}

export function WorkflowActions({ currentStatus, onAction, loading, userRole }: WorkflowActionsProps) {
  const isAdmin       = userRole === 'ADMIN';
  const isGestionnaire = userRole === 'GESTIONNAIRE';
  const isConsultant  = userRole === 'CONSULTANT';

  // CONSULTANT ne peut que soumettre (BROUILLON → EN_SIGNATURE)
  // GESTIONNAIRE peut tout faire sauf supprimer
  // ADMIN peut tout faire

  const getActions = (): Action[] => {
    switch (currentStatus) {

      case 'BROUILLON':
        // Tout le monde peut soumettre
        return [
          {
            action: 'SOUMETTRE',
            label: 'Soumettre pour signature',
            icon: Send,
            color: 'bg-cyan-600 hover:bg-cyan-700',
            variant: 'default',
          },
        ];

      case 'EN_SIGNATURE':
        // CONSULTANT bloqué ici
        if (isConsultant) return [];
        return [
          {
            action: 'SIGNER',
            label: 'Signer',
            icon: PenLine,
            color: 'bg-violet-600 hover:bg-violet-700',
            variant: 'default',
          },
          {
            action: 'REJETER',
            label: 'Rejeter',
            icon: XCircle,
            color: 'bg-red-600 hover:bg-red-700',
            variant: 'destructive',
          },
        ];

      case 'VERIFIE':
        // CONSULTANT bloqué ici
        if (isConsultant) return [];
        return [
          {
            action: 'VALIDER',
            label: 'Valider et distribuer',
            icon: CheckCircle,
            color: 'bg-green-600 hover:bg-green-700',
            variant: 'default',
          },
          {
            action: 'REJETER',
            label: 'Rejeter',
            icon: XCircle,
            color: 'bg-red-600 hover:bg-red-700',
            variant: 'destructive',
          },
        ];

      case 'DISTRIBUE':
        return [
          {
            action: 'ARCHIVER',
            label: 'Document finalisé',
            icon: CheckCircle,
            color: 'bg-gray-400',
            variant: 'secondary',
            disabled: true,
          },
        ];

      default:
        return [];
    }
  };

  const actions = getActions();

  if (actions.length === 0) {
    return (
      <div className="mb-8 p-4 bg-gray-50 rounded-lg text-center text-gray-500 text-sm">
        {isConsultant
          ? 'Vous pouvez uniquement soumettre un document pour signature.'
          : 'Aucune action disponible pour ce statut.'}
      </div>
    );
  }

  return (
    <div className="mb-8">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Actions disponibles</h2>
      <div className="flex flex-wrap gap-3">
        {actions.map((action) => (
          <Button
            key={action.action}
            onClick={() => onAction(action.action)}
            disabled={loading || action.disabled}
            variant={action.variant}
            className={action.color}
          >
            <action.icon className="mr-2 h-4 w-4" />
            {action.label}
          </Button>
        ))}
      </div>
    </div>
  );
}