'use client';

import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Activity } from 'lucide-react';

interface AuditLog {
  id: number;
  userEmail: string;
  action: string;
  entityType: string;
  entityId: number;
  details: string;
  ipAddress: string;
  timestamp: string;
}

interface AuditTableProps {
  logs: AuditLog[];
  loading?: boolean;
}

const actionLabels: Record<string, string> = {
  CREATE: '➕ Création',
  UPDATE: '✏️ Modification',
  DELETE: '🗑️ Suppression',
  VIEW: '👁️ Consultation',
  VALIDATE: '✅ Validation',
  SIGN: '✍️ Signature',
  SUBMIT: '📤 Soumission',
  LOGIN: '🔐 Connexion',
  LOGOUT: '🚪 Déconnexion',
};

const actionColors: Record<string, string> = {
  CREATE: 'bg-green-100 text-green-700 border-green-200',
  UPDATE: 'bg-blue-100 text-blue-700 border-blue-200',
  DELETE: 'bg-red-100 text-red-700 border-red-200',
  VIEW: 'bg-gray-100 text-gray-700 border-gray-200',
  VALIDATE: 'bg-purple-100 text-purple-700 border-purple-200',
  SIGN: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  SUBMIT: 'bg-amber-100 text-amber-700 border-amber-200',
  LOGIN: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  LOGOUT: 'bg-rose-100 text-rose-700 border-rose-200',
};

export function AuditTable({ logs, loading = false }: AuditTableProps) {
  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600" />
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Activity className="h-12 w-12 mx-auto mb-2 text-gray-300" />
        <p>Aucun log d'audit trouvé</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-gradient-to-r from-slate-50 to-gray-50">
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Date
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Utilisateur
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Action
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Type
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Détails
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              IP
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => (
            <TableRow key={log.id} className="hover:bg-slate-50/70 transition-colors">
              <TableCell className="text-sm text-gray-500 whitespace-nowrap">
                {new Date(log.timestamp).toLocaleString('fr-FR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </TableCell>
              <TableCell className="font-medium text-sm">{log.userEmail}</TableCell>
              <TableCell>
                <Badge 
                  variant="outline" 
                  className={actionColors[log.action] || 'bg-gray-100 text-gray-700'}
                >
                  {actionLabels[log.action] || log.action}
                </Badge>
              </TableCell>
              <TableCell className="text-sm text-gray-500">
                {log.entityType} #{log.entityId}
              </TableCell>
              <TableCell className="text-sm max-w-xs truncate">
                {log.details}
              </TableCell>
              <TableCell className="text-sm text-gray-400 font-mono">
                {log.ipAddress || '-'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}