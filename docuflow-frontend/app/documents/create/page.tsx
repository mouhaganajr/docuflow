'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DocumentForm } from '@/components/documents/DocumentsForm';
import { DashboardNav } from '@/components/dashboard/DashboardNav';

export default function CreateDocumentPage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  // On stocke le rôle pour le passer au formulaire
  const [userRole, setUserRole] = useState('');
  const checked = useRef(false);

  useEffect(() => {
    if (checked.current) return;
    checked.current = true;

    const token    = localStorage.getItem('token');
    const role     = localStorage.getItem('userRole') || '';

    if (!token) {
      router.push('/');
      return;
    }

    // CONSULTANT et GESTIONNAIRE et ADMIN peuvent créer
    // Seul un rôle inconnu ou vide est bloqué
    if (!role) {
      router.push('/dashboard');
      return;
    }

    setUserRole(role);
    Promise.resolve().then(() => setIsAuthorized(true));
  }, [router]);

  if (!isAuthorized) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardNav />
      <div className="flex-1 ml-[280px] transition-all duration-300">
        <div className="p-6">
          {/* On passe le rôle au formulaire pour limiter le type */}
          <DocumentForm userRole={userRole} />
        </div>
      </div>
    </div>
  );
}