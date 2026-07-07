'use client';

import { Badge } from '@/components/ui/badge';

interface DocumentsStatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export function DocumentsStatusBadge({ status, size = 'md' }: DocumentsStatusBadgeProps) {
  const config: Record<string, { label: string; icon: string; color: string; bg: string }> = {
    BROUILLON: {
      label: 'Brouillon',
      icon: '📝',
      color: 'text-gray-700',
      bg: 'bg-gray-50 border-gray-200',
    },
    EN_SIGNATURE: {
      label: 'En signature',
      icon: '✍️',
      color: 'text-amber-700',
      bg: 'bg-amber-50 border-amber-200',
    },
    VERIFIE: {
      label: 'Vérifié',
      icon: '✅',
      color: 'text-blue-700',
      bg: 'bg-blue-50 border-blue-200',
    },
    DISTRIBUE: {
      label: 'Distribué',
      icon: '📬',
      color: 'text-emerald-700',
      bg: 'bg-emerald-50 border-emerald-200',
    },
  };

  const c = config[status] || {
    label: status,
    icon: '📄',
    color: 'text-gray-700',
    bg: 'bg-gray-50 border-gray-200',
  };

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <Badge variant="outline" className={`${c.bg} ${c.color} border ${sizeClasses} font-medium`}>
      <span className="mr-1">{c.icon}</span> {c.label}
    </Badge>
  );
}