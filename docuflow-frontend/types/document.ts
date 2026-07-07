export interface Document {
  id: number;
  numero: string;
  type: 'ENTRANT' | 'SORTANT';
  objet: string;
  contenu?: string;
  expediteur?: string;
  destinataire?: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  expediteurEmail?: string;  // Optionnel
  destinataireEmail?: string; // Optionnel
}