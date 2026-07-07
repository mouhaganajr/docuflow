'use client';

import { Search, Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface DocumentsFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  typeFilter: string;
  onTypeChange: (value: string) => void;
  statusFilter: string;
  onStatusChange: (value: string) => void;
  activeFiltersCount: number;
  onClearFilters: () => void;
}

export function DocumentsFilters({
  searchTerm,
  onSearchChange,
  typeFilter,
  onTypeChange,
  statusFilter,
  onStatusChange,
  activeFiltersCount,
  onClearFilters,
}: DocumentsFiltersProps) {
  return (
    <div className="space-y-4">
      {/* Ligne principale des filtres */}
      <div className="flex flex-wrap gap-4">
        {/* Recherche */}
        <div className="flex-1 min-w-[200px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher par numéro, objet, expéditeur..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Filtre type */}
        <Select value={typeFilter} onValueChange={onTypeChange}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">📋 Tous les types</SelectItem>
            <SelectItem value="ENTRANT">📥 Entrants</SelectItem>
            <SelectItem value="SORTANT">📤 Sortants</SelectItem>
          </SelectContent>
        </Select>

        {/* Filtre statut */}
        <Select value={statusFilter} onValueChange={onStatusChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">📊 Tous les statuts</SelectItem>
            <SelectItem value="BROUILLON">📝 Brouillon</SelectItem>
            <SelectItem value="EN_SIGNATURE">✍️ En signature</SelectItem>
            <SelectItem value="VERIFIE">✅ Vérifié</SelectItem>
            <SelectItem value="DISTRIBUE">📬 Distribué</SelectItem>
          </SelectContent>
        </Select>

        {/* Bouton effacer filtres */}
        {activeFiltersCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="text-gray-500 hover:text-red-500"
          >
            <X className="mr-1 h-4 w-4" />
            Effacer les filtres
          </Button>
        )}
      </div>

      {/* Filtres actifs - affichage des badges */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2 pt-2 border-t">
          <span className="text-xs text-gray-500">Filtres actifs :</span>
          
          {typeFilter !== 'all' && (
            <Badge variant="secondary" className="bg-cyan-100 text-cyan-700">
              Type : {typeFilter === 'ENTRANT' ? 'Entrants' : 'Sortants'}
              <button
                onClick={() => onTypeChange('all')}
                className="ml-1 hover:text-red-500"
              >
                ×
              </button>
            </Badge>
          )}
          
          {statusFilter !== 'all' && (
            <Badge variant="secondary" className="bg-amber-100 text-amber-700">
              Statut : {
                statusFilter === 'BROUILLON' ? 'Brouillon' :
                statusFilter === 'EN_SIGNATURE' ? 'En signature' :
                statusFilter === 'VERIFIE' ? 'Vérifié' : 'Distribué'
              }
              <button
                onClick={() => onStatusChange('all')}
                className="ml-1 hover:text-red-500"
              >
                ×
              </button>
            </Badge>
          )}
          
          {searchTerm && (
            <Badge variant="secondary" className="bg-gray-100 text-gray-700">
              Recherche : &quot{searchTerm}&quot
              <button
                onClick={() => onSearchChange('')}
                className="ml-1 hover:text-red-500"
              >
                ×
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}