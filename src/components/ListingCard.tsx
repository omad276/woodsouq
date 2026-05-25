'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Star, Heart } from 'lucide-react';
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
    <Link href={href} className="block stagger-item">
      <Card className="overflow-hidden h-full rounded-[20px] border-[#E5D9C8] bg-white p-0 gap-0">
        <div className="aspect-[4/3] relative bg-[#F2EDE5]">
          <Image
            src={imageUrl}
            alt={listing.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
          />
          {/* Category Pill Badge */}
          <Badge
            className={`absolute top-3 bg-gradient-to-br from-[#3B1F0A] to-[#5C2E0A] hover:from-[#3B1F0A] hover:to-[#5C2E0A] text-white text-xs px-3 py-1.5 rounded-full shadow-[0_2px_8px_rgba(59,31,10,0.25)] font-body font-medium ${isRTL ? 'right-3' : 'left-3'}`}
            variant="secondary"
          >
            {getCategoryLabel()}
          </Badge>
          {/* Favorite Button */}
          <button
            className={`absolute top-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm shadow-[0_2px_8px_rgba(59,31,10,0.15)] border-0 flex items-center justify-center transition-all duration-200 hover:scale-105 hover:bg-white ${isRTL ? 'left-3' : 'right-3'}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              // Handle favorite toggle
            }}
          >
            <Heart className="h-4 w-4 text-[#7A5C42]" />
          </button>
        </div>
        <CardContent className="p-4 pb-2">
          <h3 className="font-display font-bold text-[#1C0F05] line-clamp-1 text-base tracking-tight">
            {listing.title}
          </h3>
          <p className="font-body text-sm text-[#7A5C42] line-clamp-2 mt-1.5 leading-relaxed">
            {listing.description}
          </p>
          <div className="flex items-center gap-1.5 mt-3 text-sm text-[#B09880] font-body">
            <MapPin className="h-3.5 w-3.5" />
            <span>{listing.country_origin}</span>
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-2 flex items-center justify-between border-t border-[#E5D9C8] bg-[#FAF7F2]/50">
          <div>
            {listing.price > 0 ? (
              <>
                <p className="text-xl font-display font-bold text-[#3B1F0A] ltr-only tracking-tight">
                  ${listing.price.toLocaleString()}
                </p>
                <p className="font-body text-xs text-[#B09880] mt-0.5">
                  {t('per')} {listing.unit}
                </p>
              </>
            ) : (
              <span className="inline-block bg-gradient-to-br from-[#C8843A]/10 to-[#E8B87A]/10 text-[#C8843A] font-body font-semibold text-sm px-3 py-1.5 rounded-full border border-[#C8843A]/20">
                {t('requestQuote')}
              </span>
            )}
          </div>
          {listing.seller && (
            <div className="flex items-center gap-1 text-sm bg-[#FEF3C7] px-2.5 py-1 rounded-full">
              <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
              <span className="font-body font-semibold text-[#92400E]">4.5</span>
            </div>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
}
