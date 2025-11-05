import React, { useState, useEffect } from 'react';
import { Bell, X, AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';

interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface NotificationSystemProps {
  show: boolean;
  onClose: () => void;
}

export function NotificationSystem({ show, onClose }: NotificationSystemProps) {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'warning',
      title: 'Usage élevé détecté',
      message: 'L\'utilisateur pro@example.com a dépassé 80% de son quota mensuel',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      read: false,
    },
    {
      id: '2',
      type: 'success',
      title: 'Nouvel abonnement',
      message: 'newuser@example.com a souscrit au plan Pro',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      read: false,
    },
    {
      id: '3',
      type: 'error',
      title: 'Clé API suspecte',
      message: 'Activité anormale détectée sur la clé vapi_xxx',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      read: true,
    },
    {
      id: '4',
      type: 'info',
      title: 'Mise à jour disponible',
      message: 'Une nouvelle version de l\'API est disponible',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      read: true,
    },
  ]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return 'À l\'instant';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `Il y a ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `Il y a ${hours}h`;
    return `Il y a ${Math.floor(hours / 24)}j`;
  };

  if (!show) return null;

  return (
    <div className="absolute top-16 right-6 w-96 max-h-[600px] bg-gray-900 rounded-xl shadow-2xl border border-white/10 overflow-hidden z-50">
      {/* Header */}
      <div className="bg-white/5 px-6 py-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Bell className="w-5 h-5 text-purple-300" />
            <h3 className="text-white font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded-lg transition"
          >
            <X className="w-5 h-5 text-white/60" />
          </button>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="mt-2 text-sm text-purple-300 hover:text-purple-200 transition"
          >
            Tout marquer comme lu
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="overflow-y-auto max-h-[500px]">
        {notifications.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Bell className="w-12 h-12 text-white/20 mx-auto mb-3" />
            <p className="text-white/40">Aucune notification</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`px-6 py-4 hover:bg-white/5 transition ${
                  !notification.read ? 'bg-purple-500/5' : ''
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className="mt-0.5">{getIcon(notification.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <h4 className="text-white font-medium text-sm">
                        {notification.title}
                      </h4>
                      <button
                        onClick={() => deleteNotification(notification.id)}
                        className="p-1 hover:bg-white/10 rounded transition flex-shrink-0"
                      >
                        <X className="w-3.5 h-3.5 text-white/40" />
                      </button>
                    </div>
                    <p className="text-white/60 text-sm mb-2">
                      {notification.message}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-white/40 text-xs">
                        {getTimeAgo(notification.timestamp)}
                      </span>
                      {!notification.read && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                          className="text-purple-300 hover:text-purple-200 text-xs transition"
                        >
                          Marquer comme lu
                        </button>
                      )}
                    </div>
                    {notification.action && (
                      <button
                        onClick={notification.action.onClick}
                        className="mt-2 px-3 py-1 bg-purple-500 hover:bg-purple-600 text-white text-xs rounded-lg transition"
                      >
                        {notification.action.label}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Toast notification component
interface ToastProps {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  onClose: () => void;
}

export function Toast({ type, message, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const getColors = () => {
    switch (type) {
      case 'success':
        return 'bg-green-500/90';
      case 'error':
        return 'bg-red-500/90';
      case 'warning':
        return 'bg-yellow-500/90';
      default:
        return 'bg-blue-500/90';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5" />;
      case 'error':
        return <XCircle className="w-5 h-5" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5" />;
      default:
        return <Info className="w-5 h-5" />;
    }
  };

  return (
    <div
      className={`fixed bottom-6 right-6 ${getColors()} text-white px-6 py-4 rounded-lg shadow-2xl flex items-center space-x-3 z-50 animate-slide-in`}
    >
      {getIcon()}
      <span className="font-medium">{message}</span>
      <button
        onClick={onClose}
        className="ml-4 p-1 hover:bg-white/20 rounded transition"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

// Hook for toast notifications
export function useToast() {
  const [toast, setToast] = useState<ToastProps | null>(null);

  const showToast = (
    type: ToastProps['type'],
    message: string
  ) => {
    setToast({ type, message, onClose: () => setToast(null) });
  };

  const ToastComponent = toast ? <Toast {...toast} /> : null;

  return { showToast, ToastComponent };
}
