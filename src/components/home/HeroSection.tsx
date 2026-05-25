'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Star } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export function HeroSection() {
  const { t, isRTL } = useLanguage();

  return (
    <section className="relative hero-gradient py-20 md:py-32 overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-[#C8843A]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#E8B87A]/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center page-enter">
        <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 tracking-tight">
          {t('heroTitle')}
        </h1>
        <p className="font-body text-lg md:text-xl text-[#E8B87A] max-w-2xl mx-auto mb-10 leading-relaxed">
          {t('heroSubtitle')}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            size="lg"
            className="bg-gradient-to-br from-[#C8843A] to-[#E8B87A] hover:shadow-[0_10px_28px_rgba(200,132,58,0.50)] text-white rounded-2xl px-8 h-14 text-base font-body font-semibold shadow-[0_8px_24px_rgba(200,132,58,0.35)]"
            asChild
          >
            <Link href="/marketplace">
              {t('browseListings')}
              <ArrowRight className={`h-5 w-5 ${isRTL ? 'mr-2 rotate-180' : 'ml-2'}`} />
            </Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="bg-white/10 backdrop-blur-sm border-2 border-white/30 text-white hover:bg-white/20 hover:border-white/50 rounded-2xl px-8 h-14 text-base font-body font-semibold"
            asChild
          >
            <Link href="/become-supplier">
              <Star className={`h-5 w-5 ${isRTL ? 'ml-2' : 'mr-2'}`} />
              {t('joinAsSupplier')}
            </Link>
          </Button>
        </div>

        {/* Trust indicators */}
        <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-white/60 font-body text-sm">
          <div className="flex items-center gap-2">
            <div className="live-indicator" />
            <span>500+ Active Suppliers</span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 fill-[#E8B87A] text-[#E8B87A]" />
            <span>4.8 Average Rating</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#E8B87A]">$2M+</span>
            <span>Monthly Trade Volume</span>
          </div>
        </div>
      </div>
    </section>
  );
}
