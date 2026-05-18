'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { useAuth } from '@/components/auth';

export function FloatingAddButton() {
  const { t, isRTL } = useLanguage();
  const { user, loading } = useAuth();

  // Don't show while loading auth state
  if (loading) return null;

  // Redirect to login if not logged in, otherwise go to add listing
  const href = user
    ? '/dashboard/listings/new'
    : '/login?redirect=/dashboard/listings/new';

  return (
    <Link
      href={href}
      className={`
        md:hidden
        fixed bottom-6 z-50
        ${isRTL ? 'left-4' : 'right-4'}
        flex items-center gap-2
        bg-wood hover:bg-wood-dark
        text-white font-medium
        px-4 py-3
        rounded-full
        shadow-lg hover:shadow-xl
        transition-all duration-200
        active:scale-95
        touch-manipulation
      `}
      aria-label={t('addListing')}
    >
      <Plus className="h-5 w-5" />
      <span className="text-sm">{t('addListing')}</span>
    </Link>
  );
}
