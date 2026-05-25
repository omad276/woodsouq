'use client';

import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import { WoodSouqLogo } from '@/components/ui/woodsouq-logo';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#1C0F05] border-t border-[#3B1F0A] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="col-span-1">
            <Link href="/" className="inline-block mb-4">
              <WoodSouqLogo size="md" />
            </Link>
            <p className="font-body text-sm text-[#B09880] leading-relaxed">
              {t('footerDescription')}
            </p>
          </div>

          {/* Marketplace */}
          <div>
            <h3 className="font-display font-semibold text-[#E8B87A] mb-5 text-lg">{t('marketplace')}</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/marketplace" className="font-body text-sm text-[#B09880] hover:text-[#C8843A] transition-colors duration-200">
                  {t('timberListings')}
                </Link>
              </li>
              <li>
                <Link href="/products" className="font-body text-sm text-[#B09880] hover:text-[#C8843A] transition-colors duration-200">
                  {t('woodProducts')}
                </Link>
              </li>
              <li>
                <Link href="/suppliers" className="font-body text-sm text-[#B09880] hover:text-[#C8843A] transition-colors duration-200">
                  {t('suppliers')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-display font-semibold text-[#E8B87A] mb-5 text-lg">{t('company')}</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/about" className="font-body text-sm text-[#B09880] hover:text-[#C8843A] transition-colors duration-200">
                  {t('aboutUs')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="font-body text-sm text-[#B09880] hover:text-[#C8843A] transition-colors duration-200">
                  {t('contact')}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="font-body text-sm text-[#B09880] hover:text-[#C8843A] transition-colors duration-200">
                  {t('privacyPolicy')}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="font-body text-sm text-[#B09880] hover:text-[#C8843A] transition-colors duration-200">
                  {t('termsOfService')}
                </Link>
              </li>
            </ul>
          </div>

          {/* For Sellers */}
          <div>
            <h3 className="font-display font-semibold text-[#E8B87A] mb-5 text-lg">{t('forSellers')}</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/register" className="font-body text-sm text-[#B09880] hover:text-[#C8843A] transition-colors duration-200">
                  {t('becomeSupplier')}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="font-body text-sm text-[#B09880] hover:text-[#C8843A] transition-colors duration-200">
                  {t('sellerDashboard')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#3B1F0A] mt-12 pt-8 text-center">
          <p className="font-body text-sm text-[#7A5C42]">
            &copy; {new Date().getFullYear()} WoodSouq. {t('allRightsReserved')}
          </p>
        </div>
      </div>
    </footer>
  );
}
