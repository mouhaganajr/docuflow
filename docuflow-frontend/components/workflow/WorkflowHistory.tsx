'use client';

import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { CheckCircle, Send, Signature, XCircle, Clock } from 'lucide-react';

interface WorkflowHistoryProps {
  history: string;
}

interface HistoryItem {
  action: string;
  user: string;
  timestamp: string;
}

const getActionIcon = (action: string) => {
  switch (action) {
    case 'SOUMETTRE': return <Send className="h-4 w-4 text-cyan-500" />;
    case 'SIGNER': return <Signature className="h-4 w-4 text-violet-500" />;
    case 'VALIDER': return <CheckCircle className="h-4 w-4 text-green-500" />;
    case 'REJETER': return <XCircle className="h-4 w-4 text-red-500" />;
    default: return <Clock className="h-4 w-4 text-gray-400" />;
  }
};

const getActionLabel = (action: string) => {
  switch (action) {
    case 'SOUMETTRE': return 'Soumis';
    case 'SIGNER': return 'Signé';
    case 'VALIDER': return 'Validé';
    case 'REJETER': return 'Rejeté';
    default: return action;
  }
};

export function WorkflowHistory({ history }: WorkflowHistoryProps) {
  let historyItems: HistoryItem[] = [];

  try {
    if (history && history !== '[]') {
      historyItems = JSON.parse(history);
    }
  } catch (e) {
    console.error('Erreur parsing historique:', e);
  }

  if (historyItems.length === 0) {
    return (
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Historique</h2>
        <div className="bg-white rounded-lg border p-8 text-center text-gray-500">
          Aucune action enregistrée pour le moment
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Historique des actions</h2>
      <div className="bg-white rounded-lg border overflow-hidden">
        <div className="divide-y">
          {historyItems.map((item, index) => (
            <div key={index} className="p-4 flex items-start gap-3 hover:bg-gray-50 transition-colors">
              <div className="flex-shrink-0 mt-0.5">
                {getActionIcon(item.action)}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-gray-800">
                    {getActionLabel(item.action)}
                  </span>
                  <span className="text-sm text-gray-500">par {item.user}</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {formatDistanceToNow(new Date(item.timestamp), {
                    addSuffix: true,
                    locale: fr,
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}