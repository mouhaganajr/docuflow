'use client';

import { useState, useRef, useEffect } from 'react';
import { Bell, X, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useNotifications } from '@/hooks/useNotifications';
import { cn } from '@/lib/utils';

// Mapping type Kafka → affichage
const TYPE_CONFIG: Record<string, { label: string; color: string; bg: string; emoji: string }> = {
  DOCUMENT_VALIDATED: {
    label: 'Document validé',
    color: 'text-emerald-700',
    bg:    'bg-emerald-50 border-emerald-100',
    emoji: '✅',
  },
  SIGNATURE_REQUIRED: {
    label: 'Signature requise',
    color: 'text-amber-700',
    bg:    'bg-amber-50 border-amber-100',
    emoji: '✍️',
  },
  DOCUMENT_REJECTED: {
    label: 'Document rejeté',
    color: 'text-rose-700',
    bg:    'bg-rose-50 border-rose-100',
    emoji: '❌',
  },
};

export function NotificationBell() {
  const router = useRouter();
  const { notifications, connected, clearNotifications, removeNotification } = useNotifications();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Fermer le panneau si clic en dehors
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const unread = notifications.length;

  const formatTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    if (diff < 60_000)  return 'à l\'instant';
    if (diff < 3_600_000) return `il y a ${Math.floor(diff / 60_000)} min`;
    return new Date(timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="relative" ref={panelRef}>

      {/* ── Bouton cloche ── */}
      <button
        onClick={() => setOpen(!open)}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl hover:bg-gray-100 transition-colors"
        title={connected ? 'Notifications (connecté)' : 'Notifications (déconnecté)'}
      >
        <Bell className={cn('h-5 w-5', connected ? 'text-gray-600' : 'text-gray-300')} />

        {/* Badge compteur */}
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm">
            {unread > 9 ? '9+' : unread}
          </span>
        )}

        {/* Point connexion */}
        <span className={cn(
          'absolute bottom-1 right-1 h-2 w-2 rounded-full border-2 border-white',
          connected ? 'bg-emerald-400' : 'bg-gray-300'
        )} />
      </button>

      {/* ── Panneau ── */}
      {open && (
        <div className="absolute right-0 top-12 z-50 w-80 rounded-2xl border border-gray-100 bg-white shadow-2xl overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-gray-500" />
              <h3 className="text-sm font-semibold text-gray-800">Notifications</h3>
              {unread > 0 && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-600">
                  {unread}
                </span>
              )}
            </div>
            {unread > 0 && (
              <button
                onClick={clearNotifications}
                className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
              >
                Tout effacer
              </button>
            )}
          </div>

          {/* Liste */}
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <Bell className="h-8 w-8 mb-2 opacity-30" />
                <p className="text-sm">Aucune notification</p>
                <p className="text-xs mt-1 opacity-60">
                  {connected ? 'En attente d\'événements…' : 'Connexion au serveur…'}
                </p>
              </div>
            ) : (
              notifications.map((notif, i) => {
                const config = TYPE_CONFIG[notif.type] ?? {
                  label: notif.type,
                  color: 'text-gray-700',
                  bg:    'bg-gray-50 border-gray-100',
                  emoji: '📬',
                };

                return (
                  <div
                    key={i}
                    className={cn(
                      'flex items-start gap-3 border-b px-4 py-3 last:border-0 transition-colors',
                      config.bg
                    )}
                  >
                    <span className="mt-0.5 text-lg leading-none">{config.emoji}</span>

                    <div className="flex-1 min-w-0">
                      <p className={cn('text-xs font-semibold', config.color)}>
                        {config.label}
                      </p>
                      <p className="text-sm text-gray-700 leading-snug mt-0.5">
                        {notif.message}
                      </p>
                      <div className="mt-1.5 flex items-center gap-3">
                        <span className="text-[10px] text-gray-400">
                          {formatTime(notif.timestamp)}
                        </span>
                        {notif.documentId && (
                          <button
                            onClick={() => {
                              router.push(`/documents/${notif.documentId}?t=${Date.now()}`);
                              setOpen(false);
                            }}
                            className="flex items-center gap-1 text-[10px] text-cyan-600 hover:text-cyan-700 font-medium"
                          >
                            <ExternalLink className="h-3 w-3" />
                            Voir le document
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Supprimer cette notif */}
                    <button
                      onClick={() => removeNotification(i)}
                      className="mt-0.5 text-gray-300 hover:text-gray-500 transition-colors flex-shrink-0"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer statut connexion */}
          <div className="border-t border-gray-100 px-4 py-2 flex items-center gap-2">
            <span className={cn(
              'h-2 w-2 rounded-full flex-shrink-0',
              connected ? 'bg-emerald-400 animate-pulse' : 'bg-gray-300'
            )} />
            <span className="text-[10px] text-gray-400">
              {connected ? 'Connecté au serveur de notifications' : 'Reconnexion en cours…'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
