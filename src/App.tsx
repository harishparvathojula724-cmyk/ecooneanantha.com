import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  ArrowRight,
  Building2,
  Calculator,
  Compass,
  Landmark,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { EmiCalculator } from './components/EmiCalculator';
import { EmiCalculatorModal } from './components/EmiCalculatorModal';
import { EnquiryForm } from './components/EnquiryForm';
import { EnquiryModal } from './components/EnquiryModal';
import { Footer } from './components/Footer';
import { ActiveRoute, Header } from './components/Header';
import { InvestmentPlanner } from './components/InvestmentPlanner';
import { PropertiesCatalog } from './components/PropertiesCatalog';
import { PropertyCard } from './components/PropertyCard';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { PropertyImage } from './components/PropertyImage';
import { SiteGallerySection } from './components/SiteGallerySection';
import {
  ECO_ONE_BROCHURE_PDF,
  HERO_BANNER_IMAGE,
  SHOWCASE_PROPERTIES,
} from './data/showcaseProperties';
import { auth } from './lib/firebase';
import {
  buildWhatsAppUrl,
  BUSINESS_EMAIL,
  BUSINESS_LOCATION,
  BUSINESS_NAME,
  BUSINESS_SITE_OFFICE_ADDRESS,
  DISPLAY_PHONE,
  GOOGLE_MAPS_LOCATION_URL,
  TEL_LINK,
} from './lib/whatsapp';
import {
  checkAdminAccess,
  subscribeEnquiries,
  subscribeProperties,
} from './services/firestoreService';
import { Property, PropertyCategory } from './types';

function readRouteFromHash(): ActiveRoute {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (
    hash === 'properties' ||
    hash === 'projects' ||
    hash === 'enquire' ||
    hash === 'admin'
  ) {
    return hash;
  }
  return 'home';
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>(readRouteFromHash);
  const [catalogInitialCategory, setCatalogInitialCategory] = useState<
    'All' | PropertyCategory
  >('All');

  // Firebase Auth & Data state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const [firestoreProperties, setFirestoreProperties] = useState<Property[]>([]);
  const [propertiesLoading, setPropertiesLoading] = useState(true);

  // Modals & Enquiry Prefill
  const [detailProperty, setDetailProperty] = useState<Property | null>(null);
  const [emiModalOpen, setEmiModalOpen] = useState(false);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [enquiryTargetProperty, setEnquiryTargetProperty] = useState<Property | null>(null);
  const [enquiryModalMessage, setEnquiryModalMessage] = useState('');
  const [enquiryPageMessage, setEnquiryPageMessage] = useState('');
  const [enquiryPageMessageNonce, setEnquiryPageMessageNonce] = useState(0);

  useEffect(() => {
    const onHashChange = () => setActiveRoute(readRouteFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubAuth;
  }, []);

  useEffect(() => {
    const unsubProps = subscribeProperties(
      (items) => {
        setFirestoreProperties(items);
        setPropertiesLoading(false);
      },
      () => {
        setPropertiesLoading(false);
      }
    );
    return unsubProps;
  }, []);

  // Track unread enquiry notifications badge when an authorized admin is signed in
  useEffect(() => {
    if (!authReady || !user) {
      setUnreadCount(0);
      return;
    }
    let unsubEnquiries: (() => void) | undefined;
    let active = true;
    checkAdminAccess(user).then((allowed) => {
      if (!active || !allowed) return;
      unsubEnquiries = subscribeEnquiries(
        (list) => {
          setUnreadCount(list.filter((e) => !e.isReadByAdmin).length);
        },
        () => {}
      );
    });
    return () => {
      active = false;
      unsubEnquiries?.();
    };
  }, [authReady, user]);

  // Display live Firestore properties if present, otherwise curated Karimnagar showcase
  const displayProperties = useMemo(
    () => (firestoreProperties.length > 0 ? firestoreProperties : SHOWCASE_PROPERTIES),
    [firestoreProperties]
  );

  const featuredProperties = useMemo(() => {
    const picked = displayProperties.filter((p) => p.featured);
    return (picked.length > 0 ? picked : displayProperties).slice(0, 3);
  }, [displayProperties]);

  const latestProjects = useMemo(() => {
    const picked = displayProperties.filter((p) => p.isLatestProject);
    return (picked.length > 0 ? picked : displayProperties).slice(0, 3);
  }, [displayProperties]);

  const navigateTo = (route: ActiveRoute, category: 'All' | PropertyCategory = 'All') => {
    setCatalogInitialCategory(category);
    setActiveRoute(route);
    window.location.hash = route === 'home' ? '' : route;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEnquiryForProperty = (property: Property | null, initialMessage = '') => {
    setEnquiryTargetProperty(property);
    setEnquiryModalMessage(initialMessage);
    setEnquiryModalOpen(true);
  };

  const heroWhatsAppUrl = buildWhatsAppUrl(
    'Hello Anantha Developers & Realty, I would like to know about available Open Plots, Open Lands, and Residential Flats in Karimnagar.'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#0B172A]">
      <Header
        activeRoute={activeRoute}
        onNavigate={(r) => navigateTo(r)}
        onOpenCalculator={() => setEmiModalOpen(true)}
        unreadEnquiriesCount={unreadCount}
      />

      <main className="flex-1">
        {/* HOME PAGE */}
        {activeRoute === 'home' && (
          <>
            {/* 1. HERO BANNER */}
            <section className="relative bg-[#0B172A] text-white overflow-hidden">
              <div className="relative min-h-[580px] lg:min-h-[650px] flex items-center">
                <div className="absolute inset-0">
                  <PropertyImage
                    src={HERO_BANNER_IMAGE}
                    alt="Luxury gated residential community in Karimnagar by Anantha Developers & Realty"
                    titleFallback={BUSINESS_NAME}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#062E26]/92 via-[#0B172A]/78 to-[#0369A1]/30" />
                </div>

                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
                  <div className="max-w-2xl space-y-6">
                    <p className="inline-block px-3 py-1 bg-[#10B981]/20 border border-[#34D399]/60 text-xs font-semibold tracking-[0.18em] text-[#6EE7B7] uppercase">
                      {BUSINESS_LOCATION}
                    </p>
                    <h1
                      className="font-display font-semibold text-white leading-[1.08] text-balance"
                      style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.85rem)' }}
                    >
                      Landmarks of Clear Title &amp; Enduring Value in Karimnagar
                    </h1>
                    <p className="text-base sm:text-lg text-[#E2E8F0] leading-relaxed max-w-xl">
                      {BUSINESS_NAME} delivers thoughtfully planned Open Plots, high-potential
                      Highway Open Lands, and modern Residential Flats backed by transparent
                      documentation.
                    </p>

                    <div className="flex flex-wrap items-center gap-3.5 pt-2">
                      <button
                        type="button"
                        onClick={() => navigateTo('properties')}
                        className="px-7 py-3.5 bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-[#0F172A] text-sm font-semibold hover:from-[#FBBF24] hover:to-[#F59E0B] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer shadow-md"
                      >
                        <span>Explore Properties</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setEmiModalOpen(true)}
                        className="px-6 py-3.5 bg-[#10B981] text-white text-sm font-semibold hover:bg-[#059669] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer shadow-md"
                      >
                        <Calculator className="w-4 h-4" aria-hidden="true" />
                        <span>Calculate EMI</span>
                      </button>

                      <a
                        href={ECO_ONE_BROCHURE_PDF}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-3.5 border border-[#38BDF8]/70 bg-[#0284C7]/20 text-white text-sm font-semibold hover:bg-[#0284C7]/40 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                      >
                        <span>Eco One Brochure (PDF)</span>
                      </a>

                      <a
                        href={heroWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-3.5 border border-white/30 bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4 text-[#34D399]" aria-hidden="true" />
                        <span>WhatsApp {DISPLAY_PHONE}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4-Column Color-Coded Proof & Assurance Strip */}
              <div className="bg-gradient-to-r from-[#0B172A] via-[#064E3B]/90 to-[#0B172A] border-t border-white/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="space-y-1 border-l-2 border-[#10B981] pl-3">
                    <div className="text-xs font-mono text-[#34D399]">01. Legal Clarity</div>
                    <div className="text-sm font-semibold text-white">100% Clear Link Deeds</div>
                  </div>
                  <div className="space-y-1 border-l-2 border-[#38BDF8] pl-3">
                    <div className="text-xs font-mono text-[#38BDF8]">02. Infrastructure</div>
                    <div className="text-sm font-semibold text-white">
                      Wide Blacktop Avenues
                    </div>
                  </div>
                  <div className="space-y-1 border-l-2 border-[#F59E0B] pl-3">
                    <div className="text-xs font-mono text-[#FBBF24]">03. Eco One Inventory</div>
                    <div className="text-sm font-semibold text-white tabular-nums">
                      Total 121 · Avail 86 · Sold 21 · Mortg 6 · Block 8
                    </div>
                  </div>
                  <div className="space-y-1 border-l-2 border-[#FB7185] pl-3">
                    <div className="text-xs font-mono text-[#FDA4AF]">04. Guided Visits</div>
                    <div className="text-sm font-semibold text-white">
                      Direct Site Inspections
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. COMPANY INTRODUCTION */}
            <section className="py-16 sm:py-24 bg-gradient-to-b from-[#FFFDF7] via-[#F0FDF4]/60 to-[#EFF6FF]/40 border-b border-[#CBD5E1]/60">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                  <div className="lg:col-span-5 space-y-4">
                    <p className="inline-block px-2.5 py-1 bg-[#ECFDF5] border border-[#6EE7B7] text-xs font-semibold text-[#065F46] uppercase tracking-widest">
                      About Our Company
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B172A] leading-tight text-balance">
                      Built on Trust Across Telangana’s Fastest-Growing District
                    </h2>
                    <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                      Operating from Banjara Hills, Hyderabad and our site office at Ramakrishna
                      Colony (beside Angarika Township), Nustulapur Village, Timmapur Mandal,
                      Karimnagar, ANANTHA DEVELOPERS &amp; REALTY guides families, NRIs, and
                      investors toward DTCP &amp; TG RERA compliant land and residential assets with
                      clear link documents and legal opinion.
                    </p>
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openEnquiryForProperty(null)}
                        className="px-4 py-2.5 bg-[#065F46] text-white text-sm font-semibold hover:bg-[#047857] inline-flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <span>Request a Personal Consultation</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          document
                            .getElementById('future-investments')
                            ?.scrollIntoView({ behavior: 'smooth' })
                        }
                        className="px-4 py-2.5 bg-[#FFFBEB] border border-[#F59E0B] text-[#92400E] text-sm font-semibold hover:bg-[#FEF3C7] inline-flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <span>Future-Gen Investments</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <button
                      type="button"
                      onClick={() => navigateTo('properties', 'Open Plots')}
                      className="text-left bg-white border border-[#CBD5E1] border-t-4 border-t-[#10B981] p-6 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="w-11 h-11 bg-[#ECFDF5] border border-[#6EE7B7] flex items-center justify-center mb-4">
                          <Compass className="w-6 h-6 text-[#059669]" aria-hidden="true" />
                        </div>
                        <h3 className="font-display text-2xl font-semibold text-[#0B172A] mb-2">
                          Open Plots
                        </h3>
                        <p className="text-xs text-[#475569] leading-relaxed">
                          Gated residential layouts with blacktop roads, parks, and spot
                          registration across Karimnagar corridors.
                        </p>
                      </div>
                      <span className="mt-5 text-xs font-semibold text-[#059669] inline-flex items-center gap-1">
                        <span>View Plots</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo('properties', 'Open Lands')}
                      className="text-left bg-white border border-[#CBD5E1] border-t-4 border-t-[#F59E0B] p-6 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="w-11 h-11 bg-[#FFFBEB] border border-[#FCD34D] flex items-center justify-center mb-4">
                          <Landmark className="w-6 h-6 text-[#D97706]" aria-hidden="true" />
                        </div>
                        <h3 className="font-display text-2xl font-semibold text-[#0B172A] mb-2">
                          Open Lands
                        </h3>
                        <p className="text-xs text-[#475569] leading-relaxed">
                          Highway-frontage commercial tracts and fertile investment acreage along
                          Ramakrishna Colony, Angarika Township, Nustulapur &amp; Rajeev State
                          Highway.
                        </p>
                      </div>
                      <span className="mt-5 text-xs font-semibold text-[#B45309] inline-flex items-center gap-1">
                        <span>View Lands</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo('properties', 'Residential Flats')}
                      className="text-left bg-white border border-[#CBD5E1] border-t-4 border-t-[#0284C7] p-6 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="w-11 h-11 bg-[#E0F2FE] border border-[#7DD3FC] flex items-center justify-center mb-4">
                          <Building2 className="w-6 h-6 text-[#0284C7]" aria-hidden="true" />
                        </div>
                        <h3 className="font-display text-2xl font-semibold text-[#0B172A] mb-2">
                          Residential Flats
                        </h3>
                        <p className="text-xs text-[#475569] leading-relaxed">
                          Spacious 2.5 &amp; 3 BHK residences in prime city neighborhoods with
                          modern finishes.
                        </p>
                      </div>
                      <span className="mt-5 text-xs font-semibold text-[#0284C7] inline-flex items-center gap-1">
                        <span>View Flats</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. FEATURED PROPERTIES */}
            <section className="py-16 sm:py-24 bg-gradient-to-b from-[#FFFBEB]/50 via-[#FFFFFF] to-[#F0FDF4]/60 border-b border-[#CBD5E1]/60">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div>
                    <p className="inline-block px-2.5 py-1 bg-[#FFFBEB] border border-[#FCD34D] text-xs font-semibold text-[#92400E] uppercase tracking-widest mb-2">
                      Curated Selection
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B172A]">
                      Featured Properties
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('properties')}
                    className="px-4 py-2 bg-[#0B172A] text-[#FBBF24] text-sm font-semibold hover:bg-[#064E3B] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <span>View All {displayProperties.length} Properties</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {featuredProperties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      onSelectDetails={setDetailProperty}
                      onEnquire={openEnquiryForProperty}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* 4. LATEST PROJECTS (ASYMMETRIC BENTO SHOWCASE) */}
            <section className="py-16 sm:py-24 bg-gradient-to-b from-[#EFF6FF]/60 to-[#FFFDF7]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div>
                    <p className="inline-block px-2.5 py-1 bg-[#E0F2FE] border border-[#7DD3FC] text-xs font-semibold text-[#075985] uppercase tracking-widest mb-2">
                      Ongoing &amp; Newly Launched
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B172A]">
                      Latest Projects in Karimnagar
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('projects')}
                    className="text-sm font-semibold text-[#0284C7] hover:text-[#047857] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <span>Explore All Projects</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {latestProjects[0] && (
                    <div className="lg:col-span-7 bg-gradient-to-br from-[#064E3B] via-[#0B172A] to-[#1E3A8A] text-white flex flex-col justify-between overflow-hidden border border-[#10B981]/40 shadow-lg">
                      <div className="aspect-[16/9] w-full overflow-hidden">
                        <PropertyImage
                          src={latestProjects[0].images[0]}
                          alt={latestProjects[0].name}
                          titleFallback={latestProjects[0].name}
                        />
                      </div>
                      <div className="p-6 sm:p-8 space-y-4">
                        <div className="text-xs text-[#34D399] font-semibold">
                          {latestProjects[0].category} · {latestProjects[0].location}
                        </div>
                        <h3 className="font-display text-3xl font-semibold text-white">
                          {latestProjects[0].name}
                        </h3>
                        <p className="text-sm text-[#E2E8F0] leading-relaxed line-clamp-2">
                          {latestProjects[0].description}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/15">
                          <div className="font-mono text-base font-semibold text-[#FBBF24] tabular-nums">
                            {latestProjects[0].plotSize} · {latestProjects[0].availability}
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setDetailProperty(latestProjects[0])}
                              className="px-4 py-2 border border-[#34D399]/60 text-xs font-semibold text-white hover:bg-[#10B981]/20 cursor-pointer"
                            >
                              Project Details
                            </button>
                            <button
                              type="button"
                              onClick={() => openEnquiryForProperty(latestProjects[0])}
                              className="px-4 py-2 bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-[#0F172A] text-xs font-semibold hover:from-[#FBBF24] hover:to-[#F59E0B] cursor-pointer"
                            >
                              Enquire
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="lg:col-span-5 flex flex-col gap-6">
                    {latestProjects.slice(1, 3).map((proj, idx) => (
                      <div
                        key={proj.id}
                        className={`flex-1 bg-white border border-[#CBD5E1] border-l-4 ${
                          idx === 0 ? 'border-l-[#10B981]' : 'border-l-[#F59E0B]'
                        } p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow`}
                      >
                        <div className="flex gap-4">
                          <div className="w-28 h-24 shrink-0 bg-[#0B172A] overflow-hidden">
                            <PropertyImage
                              src={proj.images[0]}
                              alt={proj.name}
                              titleFallback={proj.name}
                            />
                          </div>
                          <div className="min-w-0">
                            <div
                              className={`text-xs font-semibold mb-1 ${
                                idx === 0 ? 'text-[#059669]' : 'text-[#B45309]'
                              }`}
                            >
                              {proj.category}
                            </div>
                            <h3 className="font-display text-2xl font-semibold text-[#0B172A] leading-snug">
                              {proj.name}
                            </h3>
                            <div className="text-xs text-[#64748B] truncate mt-1">
                              {proj.location}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-4 mt-4 border-t border-[#E2E8F0]">
                          <div className="text-xs font-mono font-semibold text-[#0B172A] tabular-nums">
                            {proj.plotSize} · {proj.availability}
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setDetailProperty(proj)}
                              className="text-xs font-semibold text-[#0284C7] underline underline-offset-4 decoration-[#10B981] cursor-pointer"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={() => openEnquiryForProperty(proj)}
                              className="px-3.5 py-1.5 bg-gradient-to-r from-[#0F172A] to-[#065F46] text-white text-xs font-semibold hover:from-[#065F46] hover:to-[#047857] cursor-pointer"
                            >
                              Enquire
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 4B. REAL SITE PHOTOGRAPHS & WALKTHROUGH */}
            <SiteGallerySection
              onEnquirePlot={(plotNumber, spec) => {
                const ecoOneProp =
                  displayProperties.find((p) => p.name.toLowerCase().includes('eco one')) ??
                  null;
                const specDetail = spec
                  ? ` (${spec.areaSqYards}, ${spec.dimensions}, ${spec.roadWidth}, ${spec.facing})`
                  : '';
                openEnquiryForProperty(
                  ecoOneProp,
                  `Interested in Eco One Plot #${plotNumber}${specDetail} at Nustulapur Village, Timmapur Mandal, Karimnagar. Please share pricing and booking details.`
                );
              }}
            />

            {/* 4C. FUTURE-GENERATION INVESTMENT OPTIONS */}
            <InvestmentPlanner
              onEnquireInvestment={(summary) => openEnquiryForProperty(null, summary)}
            />

            {/* 5. DIRECT CONTACT & ENQUIRY BAND */}
            <section className="py-16 sm:py-24 bg-gradient-to-br from-[#0B172A] via-[#064E3B] to-[#0F172A] text-white border-t border-[#10B981]/30">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-5 space-y-6">
                  <p className="inline-block px-2.5 py-1 bg-[#10B981]/20 border border-[#34D399]/60 text-xs font-semibold text-[#6EE7B7] uppercase tracking-widest">
                    Direct Advisory Desk
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white leading-tight text-balance">
                    Schedule Your Site Visit in Karimnagar
                  </h2>
                  <p className="text-sm sm:text-base text-[#E2E8F0] leading-relaxed">
                    Submit your enquiry to receive layout brochures, legal document checklists, and
                    guided site visit timings directly from our Karimnagar team.
                  </p>

                  <div className="space-y-4 pt-2 text-sm">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-[#34D399] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <div className="text-[#F1F5F9]">{BUSINESS_SITE_OFFICE_ADDRESS}</div>
                        <a
                          href={GOOGLE_MAPS_LOCATION_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-[#FBBF24] underline underline-offset-4 hover:text-white inline-block mt-1"
                        >
                          Open Location in Google Maps
                        </a>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <a
                        href={TEL_LINK}
                        className="inline-flex items-center gap-2 font-mono tabular-nums text-white hover:text-[#FBBF24]"
                      >
                        <Phone className="w-5 h-5 text-[#FBBF24] shrink-0" aria-hidden="true" />
                        <span>{DISPLAY_PHONE}</span>
                      </a>
                    </div>
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="w-5 h-5 text-[#38BDF8] shrink-0" aria-hidden="true" />
                      <span className="text-[#E2E8F0]">
                        {BUSINESS_EMAIL} · Open Daily 9:30 AM – 7:30 PM IST
                      </span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-[#0B172A]/85 border border-[#10B981]/40 p-6 sm:p-8 shadow-xl">
                  <EnquiryForm properties={displayProperties} darkSurface />
                </div>
              </div>
            </section>
          </>
        )}

        {/* PROPERTIES CATALOG PAGE */}
        {activeRoute === 'properties' && (
          <PropertiesCatalog
            key={catalogInitialCategory}
            properties={displayProperties}
            loading={propertiesLoading}
            initialCategory={catalogInitialCategory}
            onSelectDetails={setDetailProperty}
            onEnquire={openEnquiryForProperty}
          />
        )}

        {/* LATEST PROJECTS PAGE */}
        {activeRoute === 'projects' && (
          <section className="py-14 sm:py-20 bg-gradient-to-b from-[#F0FDF4] via-[#FFFFFF] to-[#FFFBEB]/50 min-h-[75vh]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="bg-gradient-to-r from-[#064E3B] via-[#0B172A] to-[#1E3A8A] text-white p-8 sm:p-10 border-b-4 border-[#10B981]">
                <p className="inline-block px-2.5 py-1 bg-[#10B981]/20 border border-[#34D399]/60 text-xs font-semibold text-[#6EE7B7] uppercase tracking-widest mb-3">
                  Active Developments
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-semibold text-white">
                  Latest Projects
                </h1>
                <p className="text-sm sm:text-base text-[#E2E8F0] mt-3 leading-relaxed max-w-2xl">
                  Flagship gated layouts, commercial highway parcels, and boutique apartment
                  communities currently open for booking in Karimnagar.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(displayProperties.filter((p) => p.isLatestProject).length > 0
                  ? displayProperties.filter((p) => p.isLatestProject)
                  : displayProperties
                ).map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onSelectDetails={setDetailProperty}
                    onEnquire={openEnquiryForProperty}
                  />
                ))}
              </div>
            </div>

            <div className="mt-14">
              <SiteGallerySection
                onEnquirePlot={(plotNumber, spec) => {
                  const ecoOneProp =
                    displayProperties.find((p) => p.name.toLowerCase().includes('eco one')) ??
                    null;
                  const specDetail = spec
                    ? ` (${spec.areaSqYards}, ${spec.dimensions}, ${spec.roadWidth}, ${spec.facing})`
                    : '';
                  openEnquiryForProperty(
                    ecoOneProp,
                    `Interested in Eco One Plot #${plotNumber}${specDetail} at Nustulapur Village, Timmapur Mandal, Karimnagar. Please share pricing and booking details.`
                  );
                }}
              />
            </div>
          </section>
        )}

        {/* DEDICATED ENQUIRY & CONTACT PAGE */}
        {activeRoute === 'enquire' && (
          <section className="py-14 sm:py-20 bg-gradient-to-b from-[#F0FDF4]/70 via-[#FFFDF7] to-[#EFF6FF]/60 min-h-[75vh]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5 space-y-6">
                <p className="inline-block px-2.5 py-1 bg-[#ECFDF5] border border-[#6EE7B7] text-xs font-semibold text-[#065F46] uppercase tracking-widest">
                  Connect With Us
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0B172A] leading-tight">
                  Property Enquiry &amp; Site Visits
                </h1>
                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  Looking for an investment plot, commercial highway land, or a family flat in
                  Karimnagar? Leave your contact details and our team will reach out promptly.
                </p>
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      document
                        .getElementById('enquire-emi-calculator')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-[#0F172A] text-xs font-semibold hover:from-[#FBBF24] hover:to-[#F59E0B] transition-colors cursor-pointer shadow-sm"
                  >
                    <Calculator className="w-4 h-4" aria-hidden="true" />
                    <span>Calculate Monthly EMI</span>
                  </button>
                </div>

                <div className="bg-white border border-[#CBD5E1] border-t-4 border-t-[#10B981] p-6 space-y-4 text-sm shadow-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#8C6214] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="font-semibold text-[#0B172A]">Karimnagar Site Office</div>
                      <div className="text-[#475569] mt-0.5">{BUSINESS_SITE_OFFICE_ADDRESS}</div>
                      <a
                        href={GOOGLE_MAPS_LOCATION_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[#8C6214] underline underline-offset-4 hover:text-[#0B172A] inline-block mt-1"
                      >
                        Open Location in Google Maps
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-[#8C6214] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-0.5">
                      <div className="font-semibold text-[#0B172A]">Phone &amp; WhatsApp</div>
                      <div className="flex flex-wrap gap-3">
                        <a
                          href={TEL_LINK}
                          className="font-mono tabular-nums text-[#8C6214] hover:underline"
                        >
                          {DISPLAY_PHONE}
                        </a>
                      </div>
                      <div className="text-xs text-[#475569]">{BUSINESS_EMAIL}</div>
                    </div>
                  </div>
                  <a
                    href={heroWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 bg-[#0B172A] text-white text-xs font-semibold hover:bg-[#162947] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4 text-[#C59333]" aria-hidden="true" />
                    <span>Message Directly on WhatsApp</span>
                  </a>
                </div>
              </div>

              <div
                id="enquire-form-card"
                className="lg:col-span-7 bg-white border border-[#E2DDD3] p-6 sm:p-8"
              >
                <h2 className="font-display text-2xl font-semibold text-[#0B172A] mb-5">
                  Send Your Enquiry
                </h2>
                <EnquiryForm
                  properties={displayProperties}
                  initialMessage={enquiryPageMessage}
                  initialMessageNonce={enquiryPageMessageNonce}
                />
              </div>
            </div>

            <div
              id="enquire-emi-calculator"
              className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-12"
            >
              <EmiCalculator
                applyButtonLabel="Attach Estimate to Enquiry Form Above"
                onApplyEstimate={(summary) => {
                  setEnquiryPageMessage(summary);
                  setEnquiryPageMessageNonce((n) => n + 1);
                  const el = document.getElementById('enquire-form-card');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              />
            </div>
          </section>
        )}

        {/* ADMIN DASHBOARD */}
        {activeRoute === 'admin' && (
          <AdminDashboard
            user={user}
            authReady={authReady}
            firestoreProperties={firestoreProperties}
            propertiesLoading={propertiesLoading}
          />
        )}
      </main>

      <Footer onNavigate={(r) => navigateTo(r)} />

      {/* Modals */}
      <PropertyDetailModal
        property={detailProperty}
        onClose={() => setDetailProperty(null)}
        onEnquire={(prop, initialMessage) => openEnquiryForProperty(prop, initialMessage)}
      />

      <EnquiryModal
        isOpen={enquiryModalOpen}
        properties={displayProperties}
        selectedProperty={enquiryTargetProperty}
        initialMessage={enquiryModalMessage}
        onClose={() => setEnquiryModalOpen(false)}
      />

      <EmiCalculatorModal
        isOpen={emiModalOpen}
        onClose={() => setEmiModalOpen(false)}
        onEnquireWithEstimate={(summary) => openEnquiryForProperty(null, summary)}
      />
    </div>
  );
}
