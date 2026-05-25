'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Users } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export function CTASection() {
  const { t, isRTL } = useLanguage();

  return (
    <section className="py-20 hero-gradient relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-10 right-20 w-64 h-64 bg-[#C8843A]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-20 w-80 h-80 bg-[#E8B87A]/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center page-enter">
        <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-5 tracking-tight">
          {t('readyToStart')}
        </h2>
        <p className="font-body text-lg text-[#E8B87A]/80 max-w-2xl mx-auto mb-10 leading-relaxed">
          {t('ctaSubtitle')}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            size="lg"
            className="bg-gradient-to-br from-[#C8843A] to-[#E8B87A] hover:shadow-[0_10px_28px_rgba(200,132,58,0.50)] text-white rounded-2xl px-8 h-14 text-base font-body font-semibold shadow-[0_8px_24px_rgba(200,132,58,0.35)]"
            asChild
          >
            <Link href="/register">
              {t('createFreeAccount')}
              <ArrowRight className={`h-5 w-5 ${isRTL ? 'mr-2 rotate-180' : 'ml-2'}`} />
            </Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="bg-white/10 backdrop-blur-sm border-2 border-white/30 text-white hover:bg-white/20 hover:border-white/50 rounded-2xl px-8 h-14 text-base font-body font-semibold"
            asChild
          >
            <Link href="/suppliers">
              <Users className={`h-5 w-5 ${isRTL ? 'ml-2' : 'mr-2'}`} />
              {t('exploreSuppliers')}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
