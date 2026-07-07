'use client';

import { useRouter } from 'next/navigation';
import { Eye, Pen, Trash2, Download, FileText, ChevronRight } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Document } from '@/types/document';
import { DocumentsStatusBadge } from './DocumentStatusBadge';
import { Plus } from 'lucide-react';

interface DocumentsTableProps {
  documents: Document[];
  loading: boolean;
  onDelete: (id: number) => void;
  userRole: string;
}

const getTypeBadge = (type: string) => {
  if (type === 'ENTRANT') {
    return <Badge className="bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-50 px-3 py-1">📥 Entrant</Badge>;
  }
  return <Badge className="bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-50 px-3 py-1">📤 Sortant</Badge>;
};

export function DocumentsTable({ documents, loading, onDelete, userRole }: DocumentsTableProps) {
  const router = useRouter();

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-8">
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600"></div>
        </div>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-12 text-center">
        <FileText className="h-12 w-12 mx-auto text-gray-300 mb-4" />
        <h3 className="text-lg font-medium text-gray-700">Aucun courrier trouvé</h3>
        <p className="text-sm text-gray-400 mt-1">Modifiez vos filtres ou créez un nouveau courrier</p>
        <Button
          onClick={() => router.push('/documents/create')}
          className="mt-4 bg-gradient-to-r from-cyan-600 to-violet-600"
        >
          <Plus className="mr-2 h-4 w-4" /> Créer mon premier courrier
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-gradient-to-r from-gray-50 to-gray-100 border-b">
            <TableHead className="font-semibold text-gray-700">N°</TableHead>
            <TableHead className="font-semibold text-gray-700">Type</TableHead>
            <TableHead className="font-semibold text-gray-700">Objet</TableHead>
            <TableHead className="font-semibold text-gray-700">Expéditeur / Destinataire</TableHead>
            <TableHead className="font-semibold text-gray-700">Statut</TableHead>
            <TableHead className="font-semibold text-gray-700">Date</TableHead>
            <TableHead className="text-center font-semibold text-gray-700">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((doc, index) => (
            <TableRow 
              key={doc.id} 
              className="hover:bg-gray-50 transition-colors cursor-pointer group"
              onClick={() => router.push(`/documents/${doc.id}`)}
            >
              <TableCell className="font-mono text-sm font-medium text-gray-700">{doc.numero}</TableCell>
              <TableCell>{getTypeBadge(doc.type)}</TableCell>
              <TableCell>
                <span className="font-medium text-gray-800">{doc.objet}</span>
              </TableCell>
              <TableCell className="text-gray-600">{doc.expediteur || doc.destinataire || '-'}</TableCell>
              <TableCell><DocumentsStatusBadge status={doc.status} size="sm" /></TableCell>
              <TableCell className="text-gray-500 text-sm">
                {new Date(doc.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
              </TableCell>
              <TableCell>
                <div className="flex justify-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); router.push(`/documents/${doc.id}`); }}
                    className="hover:bg-cyan-50"
                  >
                    <Eye className="h-4 w-4 text-cyan-600" />
                  </Button>
                  
                  {(userRole === 'ADMIN' || userRole === 'GESTIONNAIRE') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => { e.stopPropagation(); router.push(`/documents/edit/${doc.id}`); }}
                      className="hover:bg-amber-50"
                    >
                      <Pen className="h-4 w-4 text-amber-600" />
                    </Button>
                  )}
                  
                  {doc.fileName && (
                    <Button variant="ghost" size="sm" className="hover:bg-emerald-50">
                      <Download className="h-4 w-4 text-emerald-600" />
                    </Button>
                  )}
                  
                  {userRole === 'ADMIN' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => { e.stopPropagation(); onDelete(doc.id); }}
                      className="hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4 text-rose-600" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}


