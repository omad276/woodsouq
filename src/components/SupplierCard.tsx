'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Star, Building2, BadgeCheck } from 'lucide-react';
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
    <Link href={`/suppliers/${supplier.id}`}>
      <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 h-full rounded-2xl shadow-md border-0 bg-white">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 relative rounded-xl overflow-hidden bg-muted flex-shrink-0 shadow-sm">
              {supplier.logo_url ? (
                <Image
                  src={logoUrl}
                  alt={supplier.company_name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-wood/5">
                  <Building2 className="h-8 w-8 text-wood/40" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-foreground truncate text-base">
                  {supplier.company_name}
                </h3>
                {isVerified && (
                  <BadgeCheck className="h-5 w-5 text-blue-500 flex-shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-1.5 text-sm text-muted-foreground">
                <span className="text-base">{getCountryFlag(supplier.country)}</span>
                <span>{supplier.country}</span>
              </div>
              {supplier.rating !== undefined && (
                <div className="flex items-center gap-1.5 mt-1.5 text-sm">
                  <div className="flex items-center gap-1 bg-yellow-50 px-2 py-0.5 rounded-full">
                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{supplier.rating.toFixed(1)}</span>
                  </div>
                  <span className="text-muted-foreground">
                    ({supplier.review_count} {t('reviews')})
                  </span>
                </div>
              )}
            </div>
          </div>
          {supplier.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mt-4 leading-relaxed min-h-[2.5rem]">
              {supplier.description}
            </p>
          )}
          {isVerified && (
            <div className="flex flex-wrap gap-1.5 mt-4">
              <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-0 text-xs px-2 py-0.5 rounded-full">
                <BadgeCheck className="h-3 w-3 mr-1" />
                Verified
              </Badge>
              {supplier.certifications.slice(0, 2).map((cert, i) => (
                <Badge key={i} variant="outline" className="text-xs px-2 py-0.5 rounded-full bg-gray-50">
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
