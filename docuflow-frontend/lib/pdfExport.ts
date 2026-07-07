import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Document {
  id: number;
  numero: string;
  objet: string;
  type: 'ENTRANT' | 'SORTANT';
  status: string;
  expediteur?: string;
  destinataire?: string;
  contenu?: string;
  createdAt: string;
  createdBy?: string;
}

// Fonction pour formater la date
const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

// Fonction pour obtenir le libellé du statut
const getStatusLabel = (status: string) => {
  switch (status) {
    case 'BROUILLON': return 'Brouillon';
    case 'EN_SIGNATURE': return 'En signature';
    case 'VERIFIE': return 'Vérifié';
    case 'DISTRIBUE': return 'Distribué';
    default: return status;
  }
};

/**
 * Export un document individuel en PDF
 */
export const exportDocumentPDF = (doc: Document) => {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Entête
  pdf.setFillColor(37, 99, 235); // Couleur bleue
  pdf.rect(0, 0, 210, 40, 'F');
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(22);
  pdf.text('DocuFlow', 105, 20, { align: 'center' });
  pdf.setFontSize(12);
  pdf.text('Système de gestion électronique des courriers', 105, 32, { align: 'center' });

  // Titre du document
  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(18);
  pdf.text('📄 Récapitulatif du courrier', 20, 55);

  // Informations du document
  pdf.setFontSize(11);
  let y = 70;

  const infoData = [
    ['Numéro', doc.numero],
    ['Type', doc.type === 'ENTRANT' ? '📥 Entrant' : '📤 Sortant'],
    ['Objet', doc.objet],
    ['Statut', getStatusLabel(doc.status)],
    ['Expéditeur / Destinataire', doc.type === 'ENTRANT' ? doc.expediteur || '-' : doc.destinataire || '-'],
    ['Créé le', formatDate(doc.createdAt)],
    ['Créé par', doc.createdBy || '-'],
  ];

  infoData.forEach(([label, value]) => {
    pdf.setFont('helvetica', 'bold');
    pdf.text(`${label} :`, 20, y);
    pdf.setFont('helvetica', 'normal');
    pdf.text(String(value), 80, y);
    y += 8;
  });

  // Contenu / Description
  if (doc.contenu) {
    y += 5;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Description :', 20, y);
    y += 6;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    
    // Gérer le texte long avec retour à la ligne
    const splitText = pdf.splitTextToSize(doc.contenu, 160);
    pdf.text(splitText, 20, y);
    y += splitText.length * 5 + 5;
  }

  // Pied de page
  pdf.setFontSize(8);
  pdf.setTextColor(128, 128, 128);
  pdf.text(
    `Document généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`,
    105,
    285,
    { align: 'center' }
  );

  pdf.text('DocuFlow © 2026 - Tous droits réservés', 105, 290, { align: 'center' });

  // Sauvegarder le PDF
  pdf.save(`document_${doc.numero}.pdf`);
};

/**
 * Export la liste des documents en PDF
 */
export const exportDocumentsListPDF = (documents: Document[], filters?: { type?: string; status?: string }) => {
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  // Entête
  pdf.setFillColor(37, 99, 235);
  pdf.rect(0, 0, 297, 30, 'F');
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(20);
  pdf.text('DocuFlow', 148.5, 15, { align: 'center' });
  pdf.setFontSize(10);
  pdf.text('Liste des courriers', 148.5, 24, { align: 'center' });

  // Sous-titre avec filtres
  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(10);
  let subtitle = 'Liste complète';
  if (filters?.type && filters.type !== 'all') {
    subtitle += ` - Type: ${filters.type === 'ENTRANT' ? 'Entrants' : 'Sortants'}`;
  }
  if (filters?.status && filters.status !== 'all') {
    subtitle += ` - Statut: ${getStatusLabel(filters.status)}`;
  }
  pdf.text(subtitle, 14, 40);

  // Tableau
  const tableData = documents.map(doc => [
    doc.numero,
    doc.type === 'ENTRANT' ? 'Entrant' : 'Sortant',
    doc.objet,
    doc.type === 'ENTRANT' ? doc.expediteur || '-' : doc.destinataire || '-',
    getStatusLabel(doc.status),
    formatDate(doc.createdAt),
    doc.createdBy || '-',
  ]);

  autoTable(pdf, {
    head: [['N°', 'Type', 'Objet', 'Exp./Dest.', 'Statut', 'Date', 'Créé par']],
    body: tableData,
    startY: 45,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255], fontSize: 8 },
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 20 },
      2: { cellWidth: 60 },
      3: { cellWidth: 40 },
      4: { cellWidth: 25 },
      5: { cellWidth: 25 },
      6: { cellWidth: 30 },
    },
    didDrawPage: (data) => {
      // Pied de page
      const pageCount = pdf.internal.pages.length - 1;
      pdf.setFontSize(8);
      pdf.setTextColor(128, 128, 128);
      pdf.text(
        `Page ${data.pageNumber} sur ${pageCount} - Généré le ${new Date().toLocaleDateString('fr-FR')}`,
        148.5,
        290,
        { align: 'center' }
      );
    },
  });

  pdf.save('liste_courriers.pdf');
};