'use client';

import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export interface AppNotification {
  type: string;
  message: string;
  documentId: number;
  timestamp: number;
}

interface NotificationContextType {
  notifications: AppNotification[];
  connected: boolean;
  clearNotifications: () => void;
  removeNotification: (index: number) => void;
}

const NotificationContext = createContext<NotificationContextType>({
  notifications: [],
  connected: false,
  clearNotifications: () => {},
  removeNotification: () => {},
});

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [connected, setConnected] = useState(false);
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    // Éviter double connexion
    if (clientRef.current?.active) return;

    const timer = setTimeout(() => {
      const client = new Client({
        webSocketFactory: () => new SockJS('http://localhost:8084/ws'),
        reconnectDelay: 5000,
        connectionTimeout: 10000,

        onConnect: () => {
          setConnected(true);
          console.log('✅ WebSocket connecté');

          client.subscribe('/topic/notifications', (message) => {
            console.log('📨 Notification reçue:', message.body);
            try {
              const notif: AppNotification = JSON.parse(message.body);
              setNotifications((prev) => [notif, ...prev].slice(0, 50));

              if (typeof document !== 'undefined' && document.hidden) {
                if ('Notification' in window && window.Notification.permission === 'granted') {
                  new window.Notification('DocuFlow', {
                    body: notif.message,
                    icon: '/favicon.ico',
                  });
                }
              }
            } catch (e) {
              console.error('Erreur parsing:', e);
            }
          });
        },

        onDisconnect: () => {
          setConnected(false);
          console.log('❌ WebSocket déconnecté');
        },

        onStompError: (frame) => {
          console.error('STOMP error:', frame);
          setConnected(false);
        },

        onWebSocketError: (error) => {
          console.error('WebSocket error:', error);
        },
      });

      client.activate();
      clientRef.current = client;
    }, 1000);

    if ('Notification' in window && window.Notification.permission === 'default') {
      window.Notification.requestPermission();
    }

    return () => {
      clearTimeout(timer);
      if (clientRef.current?.active) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
    };
  }, []);

  const clearNotifications = useCallback(() => setNotifications([]), []);
  const removeNotification = useCallback((index: number) => {
    setNotifications((prev) => prev.filter((_, i) => i !== index));
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, connected, clearNotifications, removeNotification }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}