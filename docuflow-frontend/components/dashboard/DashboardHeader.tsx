'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Search, Settings as SettingsIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { NotificationBell } from '@/components/notifications/NotificationBell'; 

export function DashboardHeader() {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const userName = localStorage.getItem('userName') || 'Utilisateur';
  const userRole = localStorage.getItem('userRole') || '';
  const today = format(new Date(), 'EEEE d MMMM yyyy', { locale: fr });

  const getRoleBadgeColor = () => {
    switch (userRole) {
      case 'ADMIN':        return 'bg-red-100 text-red-700';
      case 'GESTIONNAIRE': return 'bg-blue-100 text-blue-700';
      default:             return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b shadow-sm">
      <div className="flex items-center justify-between px-6 py-4">

        {/* Titre et date */}
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Bonjour, {userName.split(' ')[0]} 👋
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-sm text-gray-500">{today}</p>
            <Badge className={getRoleBadgeColor()} variant="secondary">
              {userRole}
            </Badge>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">

          {/* Recherche rapide */}
          <Button
            variant="outline"
            className="hidden md:flex items-center gap-2 text-gray-500"
            onClick={() => setSearchOpen(true)}
          >
            <Search size={16} />
            <span className="text-sm">Rechercher un courrier...</span>
            <kbd className="ml-2 text-xs bg-gray-100 px-1.5 py-0.5 rounded">⌘K</kbd>
          </Button>

          {/* ✅ Vraie cloche connectée au WebSocket */}
          <NotificationBell />

          {/* Profil */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-linear-to-br from-cyan-500 to-violet-600 text-white">
                    {userName.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden md:inline text-sm font-medium">
                  {userName}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Mon compte</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/profile')}>
                <SettingsIcon className="mr-2 h-4 w-4" /> Profil
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push('/settings')}>
                <SettingsIcon className="mr-2 h-4 w-4" /> Paramètres
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600"
                onClick={() => { localStorage.clear(); router.push('/'); }}
              >
                Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

        </div>
      </div>
    </header>
  );
}