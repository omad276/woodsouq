'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Building2, BadgeCheck } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import type { Supplier } from '@/types';

interface SupplierCardProps {
  supplier: Supplier;
}

// Country to flag emoji mapping
const countryFlags: Record<string, string> = {
  'United Arab Emirates': '🇦🇪',
  'UAE': '🇦🇪',
  'Saudi Arabia': '🇸🇦',
  'Egypt': '🇪🇬',
  'Morocco': '🇲🇦',
  'South Africa': '🇿🇦',
  'Nigeria': '🇳🇬',
  'Ghana': '🇬🇭',
  'Kenya': '🇰🇪',
  'Tanzania': '🇹🇿',
  'Cameroon': '🇨🇲',
  'Ivory Coast': '🇨🇮',
  'Congo': '🇨🇬',
  'DR Congo': '🇨🇩',
  'Uganda': '🇺🇬',
  'Ethiopia': '🇪🇹',
  'Gabon': '🇬🇦',
  'Central Africa': '🌍',
  'West Africa': '🌍',
  'East Africa': '🌍',
  'North Africa': '🌍',
  'USA': '🇺🇸',
  'United States': '🇺🇸',
  'Canada': '🇨🇦',
  'Brazil': '🇧🇷',
  'Germany': '🇩🇪',
  'France': '🇫🇷',
  'United Kingdom': '🇬🇧',
  'UK': '🇬🇧',
  'China': '🇨🇳',
  'India': '🇮🇳',
  'Indonesia': '🇮🇩',
  'Malaysia': '🇲🇾',
  'Thailand': '🇹🇭',
  'Vietnam': '🇻🇳',
  'Myanmar': '🇲🇲',
  'Philippines': '🇵🇭',
  'Australia': '🇦🇺',
  'New Zealand': '🇳🇿',
};

const getCountryFlag = (country: string): string => {
  return countryFlags[country] || '🌍';
};

export function SupplierCard({ supplier }: SupplierCardProps) {
  const { t } = useLanguage();
  const logoUrl = supplier.logo_url || '/images/placeholder-company.jpg';
  const isVerified = supplier.certifications && supplier.certifications.length > 0;

  return (
    <Link href={`/suppliers/${supplier.id}`} className="block stagger-item">
      <Card className="overflow-hidden h-full rounded-[20px] border-[#E5D9C8] bg-white p-0 gap-0">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 relative rounded-2xl overflow-hidden bg-[#F2EDE5] flex-shrink-0 shadow-[0_2px_8px_rgba(59,31,10,0.08)]">
              {supplier.logo_url ? (
                <Image
                  src={logoUrl}
                  alt={supplier.company_name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#C8843A]/10 to-[#E8B87A]/10">
                  <Building2 className="h-8 w-8 text-[#C8843A]/40" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-[#1C0F05] truncate text-base tracking-tight">
                  {supplier.company_name}
                </h3>
                {isVerified && (
                  <BadgeCheck className="h-5 w-5 text-[#C8843A] flex-shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-1.5 text-sm text-[#7A5C42] font-body">
                <span className="text-base">{getCountryFlag(supplier.country)}</span>
                <span>{supplier.country}</span>
              </div>
              {supplier.rating !== undefined && (
                <div className="flex items-center gap-1.5 mt-2 text-sm font-body">
                  <div className="flex items-center gap-1 bg-[#FEF3C7] px-2.5 py-1 rounded-full">
                    <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    <span className="font-semibold text-[#92400E]">{supplier.rating.toFixed(1)}</span>
                  </div>
                  <span className="text-[#B09880]">
                    ({supplier.review_count} {t('reviews')})
                  </span>
                </div>
              )}
            </div>
          </div>
          {supplier.description && (
            <p className="font-body text-sm text-[#7A5C42] line-clamp-2 mt-4 leading-relaxed min-h-[2.5rem]">
              {supplier.description}
            </p>
          )}
          {isVerified && (
            <div className="flex flex-wrap gap-2 mt-4">
              <Badge variant="accent" className="text-xs px-2.5 py-1">
                <BadgeCheck className="h-3 w-3 mr-1" />
                Verified
              </Badge>
              {supplier.certifications.slice(0, 2).map((cert, i) => (
                <Badge key={i} variant="outline" className="text-xs px-2.5 py-1 bg-[#F2EDE5]">
                  {cert}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
