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
        bg-gradient-to-br from-[#C8843A] to-[#E8B87A]
        text-white font-body font-semibold
        px-5 py-3.5
        rounded-full
        shadow-[0_8px_24px_rgba(200,132,58,0.45),0_2px_8px_rgba(59,31,10,0.20)]
        hover:shadow-[0_12px_32px_rgba(200,132,58,0.50)]
        transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]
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
