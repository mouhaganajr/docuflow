'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

export function ProfileSettings() {
  const [user, setUser] = useState({
    email: '',
    fullName: '',
    role: '',
    service: '',  // ← AJOUTER
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Charger les informations de l'utilisateur depuis localStorage
    const email = localStorage.getItem('userEmail') || '';
    const fullName = localStorage.getItem('userName') || '';
    const role = localStorage.getItem('userRole') || '';
    const service = localStorage.getItem('userService') || '';  // ← AJOUTER
    setUser({ email, fullName, role, service });
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="border-b bg-gray-50/50">
        <CardTitle>👤 Mon profil</CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b">
          <div className="w-20 h-20 rounded-full bg-linear-to-r from-cyan-500 to-violet-500 flex items-center justify-center text-white text-3xl font-bold">
            {user.fullName?.charAt(0) || 'U'}
          </div>
          <div>
            <h2 className="text-xl font-semibold">{user.fullName || 'Utilisateur'}</h2>
            <p className="text-gray-500">{user.email}</p>
            <div className="flex gap-2 mt-1">
              <Badge className="bg-linear-to-r from-cyan-500 to-violet-500 text-white">
                {user.role}
              </Badge>
              {user.service && (  // ← AJOUTER
                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                  🏢 {user.service}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Nom complet</Label>
            <Input id="fullName" value={user.fullName} disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={user.email} disabled />
            <p className="text-xs text-gray-400">L'email ne peut pas être modifié</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="service">Service / Direction</Label>  {/* ← AJOUTER */}
            <Input id="service" value={user.service || 'Non défini'} disabled />
          </div>
        </div>

        <div className="flex justify-end">
          <Button className="bg-linear-to-r from-cyan-600 to-violet-600 hover:from-cyan-700 hover:to-violet-700">
            💾 Enregistrer les modifications
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}