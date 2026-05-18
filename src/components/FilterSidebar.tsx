'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import { WOOD_TYPES, TIMBER_CATEGORIES, PRODUCT_CATEGORIES, GRADES, COUNTRIES } from '@/types';
import { useLanguage } from '@/lib/i18n';

interface FilterSidebarProps {
  type: 'timber' | 'wood_product';
}

export function FilterSidebar({ type }: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, isRTL } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const categories = type === 'timber' ? TIMBER_CATEGORIES : PRODUCT_CATEGORIES;

  // Count active filters
  const filterKeys = ['category', 'wood_type', 'country', 'grade', 'min_price', 'max_price', 'min_quantity'];
  const activeFilterCount = filterKeys.filter(key => searchParams.get(key) && searchParams.get(key) !== 'all').length;

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== 'all') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete('page'); // Reset pagination
    router.push(`?${params.toString()}`);
  };

  const clearFilters = () => {
    router.push(type === 'timber' ? '/marketplace' : '/products');
  };

  return (
    <aside className="w-full md:w-64">
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden w-full flex items-center justify-between p-4 bg-white rounded-xl shadow-sm border border-gray-100 mb-4"
      >
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-wood" />
          <span className="font-semibold text-wood-dark">{t('filters')}</span>
          {activeFilterCount > 0 && (
            <Badge className="bg-wood text-white text-xs px-2 py-0.5 rounded-full">
              {activeFilterCount}
            </Badge>
          )}
        </div>
        {isOpen ? (
          <ChevronUp className="h-5 w-5 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-5 w-5 text-muted-foreground" />
        )}
      </button>

      {/* Filter Content - Always visible on desktop, toggleable on mobile */}
      <div className={`space-y-5 bg-white md:bg-transparent p-4 md:p-0 rounded-xl md:rounded-none shadow-sm md:shadow-none border border-gray-100 md:border-0 ${isOpen ? 'block' : 'hidden md:block'}`}>
        <div className="hidden md:flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-lg text-wood-dark">{t('filters')}</h2>
            {activeFilterCount > 0 && (
              <Badge className="bg-wood text-white text-xs px-2 py-0.5 rounded-full">
                {activeFilterCount}
              </Badge>
            )}
          </div>
        </div>

        {/* Clear Filters - Text link style */}
        {activeFilterCount > 0 && (
          <button
            onClick={clearFilters}
            className="text-sm text-wood hover:text-wood-dark underline underline-offset-2"
          >
            {t('clearFilters')}
          </button>
        )}

        {/* Category */}
        <div className="space-y-2">
          <Label>{t('category')}</Label>
          <Select
            value={searchParams.get('category') || 'all'}
            onValueChange={(v) => updateFilter('category', v)}
          >
            <SelectTrigger className="bg-white">
              <SelectValue placeholder={t('allCategories')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allCategories')}</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {t(`category_${cat}` as keyof typeof import('@/lib/i18n/translations').translations.en)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Wood Type */}
        <div className="space-y-2">
          <Label>{t('woodType')}</Label>
          <Select
            value={searchParams.get('wood_type') || 'all'}
            onValueChange={(v) => updateFilter('wood_type', v)}
          >
            <SelectTrigger className="bg-white">
              <SelectValue placeholder={t('allTypes')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allTypes')}</SelectItem>
              {WOOD_TYPES.map((wood) => (
                <SelectItem key={wood} value={wood}>
                  {t(`woodType_${wood}` as keyof typeof import('@/lib/i18n/translations').translations.en)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Country */}
        <div className="space-y-2">
          <Label>{t('country')}</Label>
          <Select
            value={searchParams.get('country') || 'all'}
            onValueChange={(v) => updateFilter('country', v)}
          >
            <SelectTrigger className="bg-white">
              <SelectValue placeholder={t('allCountries')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allCountries')}</SelectItem>
              {COUNTRIES.map((country) => (
                <SelectItem key={country} value={country}>
                  {country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Grade */}
        <div className="space-y-2">
          <Label>{t('grade')}</Label>
          <Select
            value={searchParams.get('grade') || 'all'}
            onValueChange={(v) => updateFilter('grade', v)}
          >
            <SelectTrigger className="bg-white">
              <SelectValue placeholder={t('allGrades')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allGrades')}</SelectItem>
              {GRADES.map((grade) => (
                <SelectItem key={grade} value={grade}>
                  {grade}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Price Range */}
        <div className="space-y-2">
          <Label>{t('priceRange')}</Label>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder={t('minPrice')}
              className="w-full bg-white"
              defaultValue={searchParams.get('min_price') || ''}
              onBlur={(e) => updateFilter('min_price', e.target.value)}
            />
            <Input
              type="number"
              placeholder={t('maxPrice')}
              className="w-full bg-white"
              defaultValue={searchParams.get('max_price') || ''}
              onBlur={(e) => updateFilter('max_price', e.target.value)}
            />
          </div>
        </div>

        {/* Minimum Quantity */}
        <div className="space-y-2">
          <Label>{t('minimumOrder')}</Label>
          <Input
            type="number"
            placeholder={t('quantity')}
            className="bg-white"
            defaultValue={searchParams.get('min_quantity') || ''}
            onBlur={(e) => updateFilter('min_quantity', e.target.value)}
          />
        </div>
      </div>
    </aside>
  );
}
