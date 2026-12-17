import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ECO_ONE_BROCHURE_PDF } from '../data/showcaseProperties';
import {
  buildWhatsAppUrl,
  BUSINESS_CORPORATE_OFFICE_ADDRESS,
  BUSINESS_DOMAIN,
  BUSINESS_EMAIL,
  BUSINESS_NAME,
  BUSINESS_SITE_OFFICE_ADDRESS,
  DISPLAY_PHONE,
  GOOGLE_MAPS_LOCATION_URL,
  TEL_LINK,
} from '../lib/whatsapp';
import { ActiveRoute } from './Header';

interface FooterProps {
  onNavigate: (route: ActiveRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-gradient-to-b from-[#0B172A] via-[#072E26] to-[#081120] text-[#E2E8F0]">
      <div className="h-1 w-full bg-gradient-to-r from-[#10B981] via-[#F59E0B] to-[#0EA5E9]" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/15">
          <div className="md:col-span-4 space-y-3">
            <div className="font-display text-2xl font-semibold text-white tracking-wide">
              {BUSINESS_NAME}
            </div>
            <p className="text-sm text-[#CBD5E1] leading-relaxed">
              Trusted property development and land advisory across Karimnagar and Hyderabad,
              Telangana. Specializing in clear-title Open Plots, Open Lands, and Residential Flats.
            </p>
            <div className="text-xs font-mono text-[#34D399]">{BUSINESS_DOMAIN}</div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <div className="text-xs font-semibold text-[#FBBF24] uppercase tracking-wider">
              Navigation
            </div>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#34D399] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('properties')}
                  className="hover:text-[#34D399] transition-colors cursor-pointer"
                >
                  Properties
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="hover:text-[#34D399] transition-colors cursor-pointer"
                >
                  Latest Projects
                </button>
              </li>
              <li>
                <a
                  href={ECO_ONE_BROCHURE_PDF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#34D399] transition-colors"
                >
                  Eco One Brochure (PDF)
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('enquire')}
                  className="hover:text-[#34D399] transition-colors cursor-pointer"
                >
                  Schedule Site Visit
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-[#34D399] transition-colors cursor-pointer"
                >
                  Admin Console
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-5 space-y-3">
            <div className="text-xs font-semibold text-[#FBBF24] uppercase tracking-wider">
              Offices &amp; Direct Contact
            </div>
            <div className="flex items-start gap-2.5 text-sm text-[#CBD5E1]">
              <MapPin className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span>
                  <strong className="text-white font-medium">Site Office:</strong>{' '}
                  {BUSINESS_SITE_OFFICE_ADDRESS}
                </span>{' '}
                <a
                  href={GOOGLE_MAPS_LOCATION_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#FBBF24] underline underline-offset-4 hover:text-white whitespace-nowrap"
                >
                  View on Google Maps
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-[#CBD5E1]">
              <MapPin className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-white font-medium">Corporate Office:</strong>{' '}
                {BUSINESS_CORPORATE_OFFICE_ADDRESS}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <a
                href={TEL_LINK}
                className="inline-flex items-center gap-2 font-mono tabular-nums text-white hover:text-[#FBBF24]"
              >
                <Phone className="w-4 h-4 text-[#FBBF24] shrink-0" aria-hidden="true" />
                <span>{DISPLAY_PHONE}</span>
              </a>
            </div>
            <div className="flex items-center gap-2.5 text-sm">
              <Mail className="w-4 h-4 text-[#38BDF8] shrink-0" aria-hidden="true" />
              <a
                href={`mailto:${BUSINESS_EMAIL}`}
                className="text-[#E2E8F0] hover:text-[#34D399]"
              >
                {BUSINESS_EMAIL}
              </a>
            </div>
            <div className="pt-1">
              <a
                href={buildWhatsAppUrl(
                  'Hello Anantha Developers & Realty, I would like to connect with your Karimnagar sales desk.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#10B981] to-[#059669] text-white text-xs font-semibold hover:from-[#34D399] hover:to-[#10B981] transition-colors shadow-sm"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp Sales Desk</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <div>
            &copy; {new Date().getFullYear()} {BUSINESS_NAME}. Karimnagar, Telangana, India.
          </div>
          <div className="text-[#34D399]">
            DTCP &amp; TG RERA Compliant · Clear Title · Direct Site Visits
          </div>
        </div>
      </div>
    </footer>
  );
}
