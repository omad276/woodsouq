'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Star } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import type { Listing } from '@/types';

interface ListingCardProps {
  listing: Listing;
}

// Category label mapping for categories not in translations
const categoryLabels: Record<string, { en: string; ar: string }> = {
  Blanks: { en: 'Timber Blanks', ar: 'قطع خشبية خام' },
  Slabs: { en: 'Wood Slabs', ar: 'ألواح خشبية' },
  Beams: { en: 'Beams', ar: 'عوارض' },
  Posts: { en: 'Posts', ar: 'أعمدة' },
  Strips: { en: 'Strips', ar: 'شرائح' },
  Blocks: { en: 'Blocks', ar: 'كتل خشبية' },
  Turning: { en: 'Turning Blanks', ar: 'قطع الخراطة' },
  Firewood: { en: 'Firewood', ar: 'حطب' },
  Chips: { en: 'Wood Chips', ar: 'رقائق خشبية' },
  Sawdust: { en: 'Sawdust', ar: 'نشارة الخشب' },
  Pallets: { en: 'Pallets', ar: 'منصات نقالة' },
  Crates: { en: 'Crates', ar: 'صناديق خشبية' },
};

export function ListingCard({ listing }: ListingCardProps) {
  const { t, isRTL, language } = useLanguage();
  const imageUrl = listing.images?.[0] || '/images/placeholder-wood.jpg';
  const href = listing.listing_type === 'timber'
    ? `/marketplace/${listing.id}`
    : `/products/${listing.id}`;

  // Get the display label for category or wood type
  const getCategoryLabel = () => {
    const key = listing.category || listing.wood_type;
    if (!key) return '';

    // Try translation first
    const translationKey = listing.category
      ? `category_${listing.category}`
      : `woodType_${listing.wood_type}`;

    const translated = t(translationKey as keyof typeof import('@/lib/i18n/translations').translations.en);

    // If translation returns the key itself (not found), use fallback
    if (translated === translationKey || translated.startsWith('category_') || translated.startsWith('woodType_')) {
      // Check custom labels
      if (listing.category && categoryLabels[listing.category]) {
        return categoryLabels[listing.category][language];
      }
      // Format the raw key nicely: "some_category" -> "Some Category"
      return key
        .replace(/_/g, ' ')
        .replace(/([A-Z])/g, ' $1')
        .trim()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
    }

    return translated;
  };

  return (
    <Link href={href}>
      <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 h-full rounded-2xl shadow-md border-0 bg-white">
        <div className="aspect-[4/3] relative bg-muted">
          <Image
            src={imageUrl}
            alt={listing.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
          />
          {/* Category Pill Badge */}
          <Badge
            className={`absolute top-3 bg-wood/90 hover:bg-wood text-white text-xs px-3 py-1 rounded-full shadow-sm ${isRTL ? 'right-3' : 'left-3'}`}
            variant="secondary"
          >
            {getCategoryLabel()}
          </Badge>
        </div>
        <CardContent className="p-4 pb-2">
          <h3 className="font-bold text-foreground line-clamp-1 text-base">
            {listing.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1.5 leading-relaxed">
            {listing.description}
          </p>
          <div className="flex items-center gap-1.5 mt-3 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            <span>{listing.country_origin}</span>
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-2 flex items-center justify-between border-t border-gray-100">
          <div>
            {listing.price > 0 ? (
              <>
                <p className="text-xl font-bold text-wood ltr-only">
                  ${listing.price.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t('per')} {listing.unit}
                </p>
              </>
            ) : (
              <span className="inline-block bg-wood/10 text-wood font-semibold text-sm px-3 py-1.5 rounded-full">
                {t('requestQuote')}
              </span>
            )}
          </div>
          {listing.seller && (
            <div className="flex items-center gap-1 text-sm bg-yellow-50 px-2 py-1 rounded-full">
              <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
              <span className="font-medium">4.5</span>
            </div>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
}
