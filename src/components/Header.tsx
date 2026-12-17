import { useState } from 'react';
import { Calculator, Menu, MessageCircle, X } from 'lucide-react';
import { buildWhatsAppUrl, BUSINESS_NAME, DISPLAY_PHONE } from '../lib/whatsapp';

export type ActiveRoute = 'home' | 'properties' | 'projects' | 'enquire' | 'admin';

interface HeaderProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
  onOpenCalculator: () => void;
  unreadEnquiriesCount?: number;
}

export function Header({
  activeRoute,
  onNavigate,
  onOpenCalculator,
  unreadEnquiriesCount = 0,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: ActiveRoute; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'properties', label: 'Properties' },
    { id: 'projects', label: 'Projects' },
    { id: 'enquire', label: 'Enquire' },
    {
      id: 'admin',
      label: unreadEnquiriesCount > 0 ? `Admin (${unreadEnquiriesCount})` : 'Admin',
    },
  ];

  const handleLinkClick = (route: ActiveRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  const whatsappHref = buildWhatsAppUrl(
    'Hello Anantha Developers & Realty, I would like information about your properties in Karimnagar.'
  );

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-[#0B172A] via-[#064E3B] to-[#0B172A] backdrop-blur-md border-b border-[#10B981]/30 text-[#F8FAFC] shadow-sm">
      <div className="h-1 w-full bg-gradient-to-r from-[#10B981] via-[#F59E0B] to-[#0EA5E9]" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="font-display text-base sm:text-xl font-semibold tracking-wider text-white hover:text-[#FBBF24] transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
        >
          {BUSINESS_NAME}
        </button>

        {/* Zone 2: Concise single-line nav links + EMI Calculator */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24] ${
                  isActive
                    ? 'text-[#FBBF24] border-[#FBBF24]'
                    : 'text-[#E2E8F0] border-transparent hover:text-white hover:border-[#34D399]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenCalculator}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 whitespace-nowrap shrink-0 bg-[#F59E0B]/15 border border-[#FBBF24]/60 text-[#FDE68A] hover:bg-[#F59E0B] hover:text-[#0F172A] transition-colors cursor-pointer text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
          >
            <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
            <span>EMI Calculator</span>
          </button>
        </nav>

        {/* Zone 3: Primary action + mobile quick calculator */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCalculator}
            aria-label="Open EMI Calculator"
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-2 border border-[#FBBF24]/60 bg-[#F59E0B]/15 text-[#FDE68A] text-xs font-semibold hover:bg-[#F59E0B] hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <Calculator className="w-4 h-4" aria-hidden="true" />
            <span>EMI</span>
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#10B981] to-[#059669] text-white text-xs font-semibold tracking-wide hover:from-[#34D399] hover:to-[#10B981] transition-colors whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>WhatsApp Us</span>
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 text-white hover:text-[#FBBF24] transition-colors cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0B172A] border-t border-[#10B981]/30 px-4 py-4 space-y-2">
          {navItems.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`w-full text-left px-3 py-3 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#064E3B] text-[#FBBF24]'
                    : 'text-[#E2E8F0] hover:bg-[#132645]/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenCalculator();
            }}
            className="w-full text-left px-3 py-3 text-sm font-semibold text-[#FDE68A] bg-[#F59E0B]/15 border border-[#FBBF24]/40 inline-flex items-center gap-2 cursor-pointer"
          >
            <Calculator className="w-4 h-4" aria-hidden="true" />
            <span>EMI Calculator</span>
          </button>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 px-4 py-3 mt-2 bg-gradient-to-r from-[#10B981] to-[#059669] text-white text-sm font-semibold"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>WhatsApp {DISPLAY_PHONE}</span>
          </a>
        </div>
      )}
    </header>
  );
}
