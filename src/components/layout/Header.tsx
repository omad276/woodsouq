'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/components/auth';
import { UserMenu } from '@/components/auth/UserMenu';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Menu, X, Bell } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { LanguageToggle } from './LanguageToggle';
import { WoodSouqLogo } from '@/components/ui/woodsouq-logo';

export function Header() {
  const { user, loading } = useAuth();
  const { t, isRTL } = useLanguage();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/marketplace?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const navLinks = [
    { href: '/marketplace', label: t('marketplace') },
    { href: '/products', label: t('woodProducts') },
    { href: '/suppliers', label: t('suppliers') },
    { href: '/creative', label: t('creative') },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl border-b border-[#E5D9C8] shadow-[0_1px_3px_rgba(59,31,10,0.05)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="transition-transform duration-200 hover:scale-[1.02]">
            <WoodSouqLogo size="md" />
          </Link>

          {/* Search Bar - Desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full group">
              <Search className={`absolute top-1/2 -translate-y-1/2 h-4 w-4 text-[#B09880] transition-colors duration-200 group-focus-within:text-[#C8843A] ${isRTL ? 'right-4' : 'left-4'}`} />
              <Input
                type="search"
                placeholder={t('search')}
                className={`h-11 rounded-2xl border-[1.5px] border-transparent bg-[#F2EDE5] focus-visible:border-[#C8843A] focus-visible:bg-white focus-visible:shadow-[0_0_0_4px_rgba(200,132,58,0.12)] ${isRTL ? 'pr-11 w-full' : 'pl-11 w-full'}`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </form>

          {/* Navigation - Desktop */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-body font-medium text-[#1C0F05] hover:text-[#C8843A] transition-colors duration-200 relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-0.5 after:bg-[#C8843A] after:transition-all after:duration-200 hover:after:w-full"
              >
                {link.label}
              </Link>
            ))}
            <LanguageToggle />
            {loading ? (
              <div className="w-20 h-10 bg-[#F2EDE5] animate-pulse rounded-2xl" />
            ) : user ? (
              <div className="flex items-center gap-3">
                {/* Notification Button */}
                <button className="header-icon-btn relative">
                  <Bell className="h-4 w-4 text-[#7A5C42]" />
                  <span className="notification-badge">3</span>
                </button>
                <UserMenu />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" className="text-[#1C0F05] font-body hover:bg-[#F2EDE5]" asChild>
                  <Link href="/login">{t('login')}</Link>
                </Button>
                <Button className="bg-gradient-to-br from-[#3B1F0A] to-[#5C2E0A] hover:shadow-[0_10px_28px_rgba(59,31,10,0.40)] text-white font-body" asChild>
                  <Link href="/register">{t('signUp')}</Link>
                </Button>
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <LanguageToggle />
            <button
              type="button"
              className="header-icon-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5 text-[#3B1F0A]" />
              ) : (
                <Menu className="h-5 w-5 text-[#3B1F0A]" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-[#E5D9C8] bg-white page-enter">
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative group">
                <Search className={`absolute top-1/2 -translate-y-1/2 h-4 w-4 text-[#B09880] group-focus-within:text-[#C8843A] ${isRTL ? 'right-4' : 'left-4'}`} />
                <Input
                  type="search"
                  placeholder={t('searchMobile')}
                  className={`h-11 rounded-2xl ${isRTL ? 'pr-11 w-full' : 'pl-11 w-full'}`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </form>
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-3 py-2.5 text-sm font-body font-medium text-[#1C0F05] hover:text-[#C8843A] hover:bg-[#F2EDE5] rounded-xl transition-all duration-200"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    className="px-3 py-2.5 text-sm font-body font-medium text-[#1C0F05] hover:text-[#C8843A] hover:bg-[#F2EDE5] rounded-xl transition-all duration-200"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t('dashboard')}
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    className="px-3 py-2.5 text-sm font-body font-medium text-[#1C0F05] hover:text-[#C8843A] hover:bg-[#F2EDE5] rounded-xl transition-all duration-200"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t('profile')}
                  </Link>
                  <button
                    className="px-3 py-2.5 text-sm font-body font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition-all duration-200 text-left"
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      const { createClient } = await import('@/lib/supabase/client');
                      const supabase = createClient();
                      await supabase.auth.signOut();
                      router.push('/');
                      router.refresh();
                    }}
                  >
                    {t('signOut')}
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2 mt-2 px-3">
                  <Button variant="outline" className="w-full font-body" asChild>
                    <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                      {t('login')}
                    </Link>
                  </Button>
                  <Button className="w-full font-body" asChild>
                    <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                      {t('signUp')}
                    </Link>
                  </Button>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
