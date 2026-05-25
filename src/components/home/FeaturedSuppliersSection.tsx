'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SupplierCard } from '@/components/SupplierCard';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import type { Supplier } from '@/types';

interface FeaturedSuppliersSectionProps {
  suppliers: Supplier[];
}

export function FeaturedSuppliersSection({ suppliers }: FeaturedSuppliersSectionProps) {
  const { t, isRTL } = useLanguage();

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-10">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-[#1C0F05] tracking-tight">
            {t('featuredSuppliers')}
          </h2>
          <Button variant="ghost" className="text-[#C8843A] hover:text-[#3B1F0A] hover:bg-[#F2EDE5] font-body" asChild>
            <Link href="/suppliers">
              {t('viewAll')}
              <ArrowRight className={`h-4 w-4 ${isRTL ? 'mr-2 rotate-180' : 'ml-2'}`} />
            </Link>
          </Button>
        </div>
        {suppliers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {suppliers.map((supplier) => (
              <SupplierCard key={supplier.id} supplier={supplier} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-[#FAF7F2] rounded-[20px] border border-[#E5D9C8]">
            <p className="font-body text-[#7A5C42]">{t('noSuppliersYet')}</p>
          </div>
        )}
      </div>
    </section>
  );
}
