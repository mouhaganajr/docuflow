'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Save, X, Upload, FileText, Building, User, Calendar } from 'lucide-react';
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
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DashboardNav } from '@/components/dashboard/DashboardNav';
import { Document } from '@/types/document';

export default function EditDocumentPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  const [formData, setFormData] = useState({
    numero: '',
    type: 'ENTRANT',
    objet: '',
    contenu: '',
    expediteur: '',
    destinataire: '',
    status: 'BROUILLON',
  });

  const userRole = typeof window !== 'undefined' ? localStorage.getItem('userRole') || '' : '';

  // Charger le document existant
  useEffect(() => {
    const fetchDocument = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          router.push('/');
          return;
        }

        const response = await fetch(`http://localhost:8080/documents/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          throw new Error('Document non trouvé');
        }

        const doc: Document = await response.json();
        
        setFormData({
          numero: doc.numero,
          type: doc.type,
          objet: doc.objet,
          contenu: doc.contenu || '',
          expediteur: doc.expediteur || '',
          destinataire: doc.destinataire || '',
          status: doc.status,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur chargement');
      } finally {
        setLoading(false);
      }
    };

    fetchDocument();
  }, [id, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/');
        return;
      }

      // Préparer les données à envoyer
      const updateData = {
        numero: formData.numero,
        type: formData.type,
        objet: formData.objet,
        contenu: formData.contenu,
        expediteur: formData.expediteur,
        destinataire: formData.destinataire,
        status: formData.status,
      };

      const response = await fetch(`http://localhost:8080/documents/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la modification');
      }

      // Si un nouveau fichier est uploadé, l'ajouter
      if (selectedFile) {
        const formDataFile = new FormData();
        formDataFile.append('file', selectedFile);
        formDataFile.append('numero', formData.numero);
        formDataFile.append('type', formData.type);
        formDataFile.append('objet', formData.objet);
        formDataFile.append('contenu', formData.contenu || '');
        formDataFile.append('expediteur', formData.expediteur || '');
        formDataFile.append('destinataire', formData.destinataire || '');
        formDataFile.append('status', formData.status);

        await fetch('http://localhost:8080/documents/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formDataFile,
        });
      }

      router.push(`/documents/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setSaving(false);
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

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardNav />
      
      <div className="flex-1 ml-[280px] transition-all duration-300">
        <div className="p-6">
          <form onSubmit={handleSubmit}>
            <Card className="border-0 shadow-md">
              <CardHeader className="bg-gradient-to-r from-gray-50 to-white rounded-t-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl font-bold text-gray-800">
                      Modifier le courrier
                    </CardTitle>
                    <CardDescription>
                      Modifiez les informations du courrier
                    </CardDescription>
                  </div>
                  <Badge className="bg-gradient-to-r from-cyan-500 to-violet-500 text-white px-3 py-1">
                    {formData.type === 'ENTRANT' ? '📥 Entrant' : '📤 Sortant'}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-6 space-y-6">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Numéro */}
                  <div className="space-y-2">
                    <Label htmlFor="numero" className="text-sm font-medium">
                      Numéro du courrier <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="numero"
                        placeholder="DOC-2026-XXXX"
                        value={formData.numero}
                        onChange={handleChange}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  {/* Type */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      Type <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.type}
                      onValueChange={(value) => setFormData({ ...formData, type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ENTRANT">📥 Entrant</SelectItem>
                        <SelectItem value="SORTANT">📤 Sortant</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Objet */}
                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="objet" className="text-sm font-medium">
                      Objet <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="objet"
                      placeholder="Objet du courrier"
                      value={formData.objet}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* Expéditeur / Destinataire */}
                  {formData.type === 'ENTRANT' ? (
                    <div className="space-y-2">
                      <Label htmlFor="expediteur" className="text-sm font-medium">
                        Expéditeur <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          id="expediteur"
                          placeholder="Nom de l'expéditeur"
                          value={formData.expediteur}
                          onChange={handleChange}
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Label htmlFor="destinataire" className="text-sm font-medium">
                        Destinataire <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          id="destinataire"
                          placeholder="Nom du destinataire"
                          value={formData.destinataire}
                          onChange={handleChange}
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>
                  )}

                  {/* Statut */}
                  <div className="space-y-2">
                    <Label htmlFor="status" className="text-sm font-medium">
                      Statut
                    </Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) => setFormData({ ...formData, status: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un statut" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BROUILLON">📝 Brouillon</SelectItem>
                        <SelectItem value="EN_SIGNATURE">✍️ En signature</SelectItem>
                        <SelectItem value="VERIFIE">✅ Vérifié</SelectItem>
                        <SelectItem value="DISTRIBUE">📬 Distribué</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Nouveau fichier (optionnel) */}
                  <div className="md:col-span-2 space-y-2">
                    <Label className="text-sm font-medium">
                      Nouveau fichier (optionnel)
                    </Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-cyan-500 transition-colors">
                      <input
                        type="file"
                        id="file"
                        onChange={handleFileChange}
                        className="hidden"
                        accept=".pdf,.doc,.docx,.jpg,.png"
                      />
                      <label htmlFor="file" className="cursor-pointer flex flex-col items-center gap-2">
                        <Upload className="h-8 w-8 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          {selectedFile ? selectedFile.name : 'Choisir un nouveau fichier'}
                        </span>
                        <span className="text-xs text-gray-400">
                          PDF, DOC, DOCX, JPG, PNG (max 10MB)
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="contenu" className="text-sm font-medium">
                      Description / Contenu
                    </Label>
                    <Textarea
                      id="contenu"
                      placeholder="Description détaillée du courrier..."
                      value={formData.contenu}
                      onChange={handleChange}
                      rows={4}
                    />
                  </div>
                </div>
              </CardContent>

              <CardFooter className="bg-gray-50 rounded-b-xl flex justify-end gap-3 p-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(`/documents/${id}`)}
                  className="gap-2"
                >
                  <X className="h-4 w-4" /> Annuler
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-gradient-to-r from-cyan-600 to-violet-600 hover:from-cyan-700 hover:to-violet-700 gap-2"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                </Button>
              </CardFooter>
            </Card>
          </form>
        </div>
      </div>
    </div>
  );
}