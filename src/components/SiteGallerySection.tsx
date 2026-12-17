import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Expand,
  ExternalLink,
  FileText,
  Film,
  X,
  ZoomIn,
} from 'lucide-react';
import { EcoOnePlotSpec } from '../data/ecoOnePlots';
import {
  ECO_ONE_BROCHURE_PDF,
  ECO_ONE_MASTER_LAYOUT_IMAGE,
  ECO_ONE_VILLA_PLANS_IMAGE,
  REAL_SITE_GALLERY,
  REAL_SITE_VIDEO,
} from '../data/showcaseProperties';
import { EcoOnePlotGrid } from './EcoOnePlotGrid';
import { MasterLayoutModal } from './MasterLayoutModal';
import { PropertyImage } from './PropertyImage';

interface SiteGallerySectionProps {
  onEnquirePlot?: (plotNumber: number, spec?: EcoOnePlotSpec) => void;
}

export function SiteGallerySection({ onEnquirePlot }: SiteGallerySectionProps = {}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showPdfPreview, setShowPdfPreview] = useState<boolean>(false);
  const [layoutModalOpen, setLayoutModalOpen] = useState<boolean>(false);

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  const showPrev = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex(
      (lightboxIndex - 1 + REAL_SITE_GALLERY.length) % REAL_SITE_GALLERY.length
    );
  };

  const showNext = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex + 1) % REAL_SITE_GALLERY.length);
  };

  return (
    <section className="py-16 sm:py-24 bg-gradient-to-b from-[#F0FDF4]/80 via-[#F8FAFC] to-[#FFFBEB]/60 border-t border-[#CBD5E1]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="inline-block px-2.5 py-1 bg-[#ECFDF5] border border-[#6EE7B7] text-xs font-semibold text-[#065F46] uppercase tracking-widest mb-2">
              On-Site Development Proof &amp; Brochure
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B172A]">
              Real Site Photographs, Video &amp; Master Layout PDF
            </h2>
            <p className="text-sm sm:text-base text-[#475569] mt-2 leading-relaxed">
              Inspect actual completed CC roads, landscaped parks, LED street lighting, water
              connections, and download the official Eco One Master Layout brochure.
            </p>
          </div>
          <div className="px-3 py-1.5 bg-white border border-[#CBD5E1] text-xs font-mono text-[#065F46] font-semibold tabular-nums">
            {REAL_SITE_GALLERY.length} Site Photos · 1 Video · Layout PDF
          </div>
        </div>

        {/* Official Eco One PDF Brochure Card */}
        <div className="bg-gradient-to-r from-[#064E3B] via-[#0B172A] to-[#1E3A8A] text-white border border-[#10B981]/40 border-t-4 border-t-[#10B981] p-6 sm:p-8 space-y-6 shadow-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#34D399]">
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>Official Project Brochure · Eco One (Karimnagar)</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                Master Layout Plan, Location Map &amp; Lifestyle Amenities
              </h3>
              <p className="text-sm text-[#E2E8F0] leading-relaxed">
                Ramakrishna Colony (Beside Angarika Township), Nustulapur Village, Timmapur Mandal,
                Karimnagar · 9.10 Acres DTCP Approved Layout (TG RERA P02700011204) ·{' '}
                <span className="font-mono text-[#FBBF24] tabular-nums">
                  Total 121 · Avail 86 · Sold 21 · Mortg 6 · Block 8
                </span>{' '}
                · 60&apos; &amp; 30&apos; Wide CC Roads, Kids Play Area, Gazebo, Temple, Yoga
                Centre &amp; Jogging Track.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowPdfPreview((prev) => !prev)}
                className="px-4 py-2.5 border border-[#34D399]/70 bg-[#10B981]/15 text-[#6EE7B7] text-xs font-semibold hover:bg-[#10B981]/30 transition-colors cursor-pointer whitespace-nowrap"
              >
                {showPdfPreview ? 'Hide Brochure Preview' : 'Preview Brochure Here'}
              </button>
              <a
                href={ECO_ONE_BROCHURE_PDF}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 border border-[#38BDF8]/60 bg-[#0284C7]/20 text-white text-xs font-semibold hover:bg-[#0284C7]/40 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open PDF</span>
              </a>
              <a
                href={ECO_ONE_BROCHURE_PDF}
                download="Anantha-Eco-One-Brochure.pdf"
                className="px-5 py-2.5 bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-[#0F172A] text-xs font-semibold hover:from-[#FBBF24] hover:to-[#F59E0B] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download PDF</span>
              </a>
            </div>
          </div>

          {showPdfPreview && (
            <div className="border border-[#1E3252] bg-white">
              <iframe
                title="Eco One Master Layout Brochure PDF"
                src={ECO_ONE_BROCHURE_PDF}
                className="w-full h-[640px]"
              />
            </div>
          )}
        </div>

        {/* High-Clarity Master Layout Plan & Plot Orientation */}
        <div className="bg-white border border-[#E2DDD3] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-8 bg-white border-b lg:border-b-0 lg:border-r border-[#E2DDD3] p-3 sm:p-5 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setLayoutModalOpen(true)}
                aria-label="Open high-clarity Eco One master layout plan zoom viewer"
                className="group relative w-full bg-white cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59333]"
              >
                <img
                  src={ECO_ONE_MASTER_LAYOUT_IMAGE}
                  alt="Eco One DTCP Approved and TG RERA P02700011204 Master Layout Plan showing 121 plots, 60ft and 30ft roads, Open Space, Social Infrastructure, and Blue Sold Out legend"
                  className="w-full h-auto max-h-[540px] object-contain mx-auto block"
                />
                <span className="mt-3 sm:mt-0 sm:absolute sm:bottom-3 sm:right-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B172A] text-[#D4A74A] text-xs font-semibold border border-[#1E3252] group-hover:bg-[#C59333] group-hover:text-[#0B172A] transition-colors">
                  <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Click to Zoom Layout (Up to 350%)</span>
                </span>
              </button>
            </div>

            <div className="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between gap-6 bg-[#F8F7F4]">
              <div className="space-y-4">
                <div className="text-xs font-semibold text-[#8C6214] uppercase tracking-widest">
                  Master Layout Plan · TG RERA P02700011204
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B172A] leading-tight">
                  Eco One — Crafted Layout &amp; Clear Boundaries
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  DTCP Approved 9.10 Acres premium layout at Ramakrishna Colony (beside Angarika
                  Township), Nustulapur Village, Timmapur Mandal, Karimnagar. Plots shaded in blue
                  are marked Sold Out.
                </p>

                <dl className="space-y-2 pt-2 border-t border-[#E2DDD3] text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#64748B]">Eco One Inventory</dt>
                    <dd className="font-mono tabular-nums font-semibold text-[#0B172A]">
                      Total 121 · Avail 86 · Sold 21
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#64748B]">Mortgage &amp; Blocked</dt>
                    <dd className="font-mono tabular-nums font-semibold text-[#92400E]">
                      1–6 Mortg · 15, 100–106 Block
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#64748B]">Layout Extent</dt>
                    <dd className="font-mono tabular-nums font-semibold text-[#0B172A]">
                      9.10 Acres · 100% Vaasthu
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#64748B]">Internal Road Network</dt>
                    <dd className="font-mono tabular-nums font-semibold text-[#0B172A]">
                      60&apos; &amp; 30&apos; Wide Roads
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#64748B]">Reserved Zones</dt>
                    <dd className="font-mono tabular-nums font-semibold text-[#0B172A]">
                      Open Space · Social Infra · Utility
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#64748B]">Village Landmark</dt>
                    <dd className="font-semibold text-[#065F46] text-right">
                      Ramakrishna Colony &amp; Angarika Township
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#E2DDD3]">
                <button
                  type="button"
                  onClick={() => setLayoutModalOpen(true)}
                  className="w-full py-3 px-4 bg-[#0B172A] text-[#D4A74A] text-xs font-semibold hover:bg-[#162947] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                  <span>Inspect High-Clarity Layout</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    document
                      .getElementById('eco-one-interactive-plots')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="w-full py-2.5 px-4 border border-[#0B172A] bg-white text-[#0B172A] text-xs font-semibold hover:bg-[#0B172A] hover:text-white transition-colors cursor-pointer"
                >
                  Check Plot #1–121 Specs &amp; Status
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={ECO_ONE_MASTER_LAYOUT_IMAGE}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 border border-[#D6CFC2] bg-white text-[#0B172A] text-xs font-semibold hover:border-[#0B172A] transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Full Image</span>
                  </a>
                  <a
                    href={ECO_ONE_MASTER_LAYOUT_IMAGE}
                    download="Eco-One-Master-Layout-Plan.jpeg"
                    className="py-2.5 px-3 bg-[#C59333] text-[#0B172A] text-xs font-semibold hover:bg-[#D4A74A] transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Customized Villa East & West Facing Floor Plans Showcase */}
        <div className="bg-white border border-[#CBD5E1] border-t-4 border-t-[#10B981] overflow-hidden shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 bg-gradient-to-b from-[#F0FDF4] to-white border-b lg:border-b-0 lg:border-r border-[#E2E8F0]">
              <div className="space-y-4">
                <div className="inline-block px-2.5 py-1 bg-[#ECFDF5] border border-[#6EE7B7] text-xs font-semibold text-[#065F46] uppercase tracking-widest">
                  Customized Villa Concept
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B172A] leading-tight">
                  Your Land. Your Design. Your Dream Villa.
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  Build a custom-designed residence on your Eco One plot with ready-to-adapt
                  Vastu-compliant East Facing and West Facing 2 BHK independent villa plans,
                  private car parking, utility setback, and lush community green parks.
                </p>

                <dl className="space-y-2 pt-3 border-t border-[#E2E8F0] text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#64748B]">Floor Plan Options</dt>
                    <dd className="font-mono font-semibold text-[#065F46]">
                      East Facing &amp; West Facing
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#64748B]">Key Spaces</dt>
                    <dd className="font-mono font-semibold text-[#0B172A]">
                      2 Bedrooms · Pooja · Car Parking
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#64748B]">Community Lifestyle</dt>
                    <dd className="font-mono font-semibold text-[#0B172A]">
                      Outdoor Gym · Jogging · Garden Lawn
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => openLightbox(REAL_SITE_GALLERY.length - 1)}
                  className="w-full py-3 px-4 bg-[#065F46] text-white text-xs font-semibold hover:bg-[#047857] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                  <span>View Full Villa Plans</span>
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={ECO_ONE_VILLA_PLANS_IMAGE}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 border border-[#CBD5E1] bg-white text-[#0B172A] text-xs font-semibold hover:border-[#0B172A] transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open Image</span>
                  </a>
                  <a
                    href={ECO_ONE_VILLA_PLANS_IMAGE}
                    download="Anantha-Eco-One-Customized-Villa-Plans.jpeg"
                    className="py-2.5 px-3 bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-[#0F172A] text-xs font-semibold hover:from-[#FBBF24] hover:to-[#F59E0B] transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#F8FAFC] p-3 sm:p-5 flex items-center justify-center">
              <button
                type="button"
                onClick={() => openLightbox(REAL_SITE_GALLERY.length - 1)}
                aria-label="Open full-size East and West Facing Customized Villa Plans image"
                className="group relative w-full bg-white border border-[#E2E8F0] cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
              >
                <img
                  src={ECO_ONE_VILLA_PLANS_IMAGE}
                  alt="East Facing and West Facing Customized Villa floor plans with garden, outdoor gym, and lifestyle photos"
                  className="w-full h-auto max-h-[540px] object-contain mx-auto block"
                />
                <span className="mt-2 sm:mt-0 sm:absolute sm:bottom-3 sm:right-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#065F46] text-white text-xs font-semibold border border-[#10B981]/50 group-hover:bg-[#F59E0B] group-hover:text-[#0F172A] transition-colors shadow-sm">
                  <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Click to Enlarge Villa Plans</span>
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Eco One 121-Plot Availability Board */}
        <EcoOnePlotGrid
          onEnquirePlot={onEnquirePlot}
          onViewMasterDrawing={() => setLayoutModalOpen(true)}
        />

        {/* Site Video + Featured Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 bg-[#0B172A] border border-[#1E3252] flex flex-col justify-between overflow-hidden">
            <div className="aspect-video lg:aspect-auto lg:flex-1 bg-black relative">
              <video
                controls
                playsInline
                preload="metadata"
                poster={REAL_SITE_GALLERY[0].url}
                className="w-full h-full object-cover"
              >
                <source src={REAL_SITE_VIDEO} type="video/mp4" />
                Your browser does not support embedded videos.
              </video>
            </div>
            <div className="p-5 border-t border-[#1E3252] text-white">
              <div className="flex items-center gap-2 text-xs text-[#D4A74A] font-semibold mb-1">
                <Film className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Site Tour · DTCP &amp; TG RERA Approved</span>
              </div>
              <h3 className="font-display text-2xl font-semibold">
                Eco One — Nustulapur, Karimnagar
              </h3>
              <p className="text-xs text-[#CBD5E1] mt-1 leading-relaxed tabular-nums">
                9.10 Acres · Total: 121 · Available: 86 (incl. #99) · Sold: 21 · Mortgage: 6 ·
                Blocked: 8 (180–220 Sq. Yards) · Near Rajeev State Highway, Ramakrishna Colony &amp;
                Angarika Township.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {REAL_SITE_GALLERY.slice(0, 6).map((item, idx) => (
              <button
                key={item.url}
                type="button"
                onClick={() => openLightbox(idx)}
                className="group relative aspect-[4/3] bg-[#0B172A] border border-[#E2DDD3] overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59333]"
              >
                <PropertyImage
                  src={item.url}
                  alt={item.caption}
                  titleFallback={item.category}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B172A]/85 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3">
                  <span className="text-[11px] font-medium text-white line-clamp-2 pr-2">
                    {item.caption}
                  </span>
                  <Expand className="w-4 h-4 text-[#D4A74A] shrink-0" aria-hidden="true" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Remaining Real Site Photos Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {REAL_SITE_GALLERY.slice(6).map((item, offsetIdx) => {
            const idx = offsetIdx + 6;
            return (
              <button
                key={item.url}
                type="button"
                onClick={() => openLightbox(idx)}
                className="group relative aspect-[4/3] bg-[#0B172A] border border-[#E2DDD3] overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59333]"
              >
                <PropertyImage
                  src={item.url}
                  alt={item.caption}
                  titleFallback={item.category}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B172A]/85 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-2.5">
                  <span className="text-[11px] font-medium text-white line-clamp-2 pr-2">
                    {item.caption}
                  </span>
                  <Expand className="w-3.5 h-3.5 text-[#D4A74A] shrink-0" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#0B172A]/90 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Site photo viewer"
        >
          <div className="max-w-5xl w-full space-y-4">
            <div className="flex items-center justify-between text-white">
              <div>
                <div className="text-xs text-[#D4A74A] font-medium">
                  {REAL_SITE_GALLERY[lightboxIndex].category} ·{' '}
                  <span className="font-mono tabular-nums">
                    {lightboxIndex + 1} / {REAL_SITE_GALLERY.length}
                  </span>
                </div>
                <div className="text-sm sm:text-base font-medium mt-0.5">
                  {REAL_SITE_GALLERY[lightboxIndex].caption}
                </div>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close photo viewer"
                className="p-2 text-[#CBD5E1] hover:text-white cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="relative bg-black border border-[#1E3252] aspect-[16/10] overflow-hidden">
              <PropertyImage
                src={REAL_SITE_GALLERY[lightboxIndex].url}
                alt={REAL_SITE_GALLERY[lightboxIndex].caption}
                className="w-full h-full object-contain"
              />

              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 bg-[#0B172A]/80 text-white hover:bg-[#C59333] hover:text-[#0B172A] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 bg-[#0B172A]/80 text-white hover:bg-[#C59333] hover:text-[#0B172A] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <MasterLayoutModal
        isOpen={layoutModalOpen}
        onClose={() => setLayoutModalOpen(false)}
      />
    </section>
  );
}
