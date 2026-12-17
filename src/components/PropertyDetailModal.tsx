import { useState } from 'react';
import {
  Calculator,
  Check,
  FileText,
  MapPin,
  Maximize2,
  MessageCircle,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  ECO_ONE_BROCHURE_PDF,
  ECO_ONE_MASTER_LAYOUT_IMAGE,
} from '../data/showcaseProperties';
import { buildWhatsAppUrl, DISPLAY_PHONE } from '../lib/whatsapp';
import { Property } from '../types';
import { EcoOnePlotGrid } from './EcoOnePlotGrid';
import { EmiCalculator } from './EmiCalculator';
import { MasterLayoutModal } from './MasterLayoutModal';
import { AvailabilityLabel } from './PropertyCard';
import { PropertyImage } from './PropertyImage';

interface PropertyDetailModalProps {
  property: Property | null;
  onClose: () => void;
  onEnquire: (property: Property, initialMessage?: string) => void;
}

export function PropertyDetailModal({
  property,
  onClose,
  onEnquire,
}: PropertyDetailModalProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [layoutZoomOpen, setLayoutZoomOpen] = useState(false);

  if (!property) return null;

  const photos = property.images.length > 0 ? property.images : [''];
  const currentPhoto = photos[Math.min(activePhotoIndex, photos.length - 1)];
  const isLayoutDrawing = currentPhoto === ECO_ONE_MASTER_LAYOUT_IMAGE;

  const whatsappHref = buildWhatsAppUrl(
    `Hello Anantha Developers & Realty, I viewed "${property.name}" (${property.category}, ${property.plotSize}) at ${property.location}. Please share plot pricing, layout availability, and arrange a site visit.`
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B172A]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-detail-title"
    >
      <div className="bg-[#F8F7F4] border border-[#D6CFC2] max-w-4xl w-full max-h-[90vh] overflow-y-auto my-auto">
        <div className="sticky top-0 z-10 bg-[#0B172A] text-[#F8F7F4] px-6 py-4 flex items-center justify-between gap-4 border-b border-[#1E3252]">
          <div className="min-w-0">
            <div className="text-xs text-[#D4A74A] font-medium truncate">
              {property.category} · {property.location}
            </div>
            <h2
              id="property-detail-title"
              className="font-display text-2xl font-semibold text-white truncate"
            >
              {property.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close property details"
            className="p-2 text-[#CBD5E1] hover:text-white transition-colors cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          {/* Gallery */}
          <div className="space-y-3">
            <div
              className={`relative aspect-[16/9] w-full overflow-hidden border border-[#E2DDD3] ${
                isLayoutDrawing ? 'bg-white' : 'bg-[#0B172A]'
              }`}
            >
              <PropertyImage
                src={currentPhoto}
                alt={`${property.name} photo ${activePhotoIndex + 1}`}
                titleFallback={property.name}
                className={
                  isLayoutDrawing
                    ? 'w-full h-full object-contain'
                    : 'w-full h-full object-cover'
                }
              />
              {isLayoutDrawing && (
                <button
                  type="button"
                  onClick={() => setLayoutZoomOpen(true)}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B172A] text-[#D4A74A] text-xs font-semibold hover:bg-[#162947] transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Zoom Layout Clarity</span>
                </button>
              )}
            </div>

            {photos.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {photos.map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`w-24 aspect-[4/3] shrink-0 overflow-hidden border-2 transition-opacity cursor-pointer ${
                      url === ECO_ONE_MASTER_LAYOUT_IMAGE ? 'bg-white' : ''
                    } ${
                      idx === activePhotoIndex
                        ? 'border-[#C59333] opacity-100'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <PropertyImage
                      src={url}
                      alt={`${property.name} thumbnail ${idx + 1}`}
                      titleFallback={property.name}
                      className={
                        url === ECO_ONE_MASTER_LAYOUT_IMAGE
                          ? 'w-full h-full object-contain bg-white'
                          : 'w-full h-full object-cover'
                      }
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Core Specs Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-white border border-[#E2DDD3] p-6">
            <div>
              <div className="text-xs text-[#64748B] mb-1 flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-[#8C6214]" aria-hidden="true" />
                <span>Plot / Area Dimensions</span>
              </div>
              <div className="text-lg font-semibold text-[#0B172A] tabular-nums">
                {property.plotSize}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#64748B] mb-1">Current Availability</div>
              <div className="pt-0.5">
                <AvailabilityLabel status={property.availability} />
              </div>
            </div>
            <div>
              <div className="text-xs text-[#64748B] mb-1">Brochure &amp; Loan Estimate</div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={ECO_ONE_BROCHURE_PDF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8C6214] hover:text-[#0B172A] underline underline-offset-4"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>Layout PDF</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLayoutZoomOpen(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#D6CFC2] bg-[#F8F7F4] text-[#0B172A] text-xs font-semibold hover:border-[#0B172A] transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5 text-[#8C6214]" aria-hidden="true" />
                  <span>Zoom Layout</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    document
                      .getElementById('modal-emi-calculator')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#0B172A] text-[#D4A74A] text-xs font-semibold hover:bg-[#162947] transition-colors cursor-pointer"
                >
                  <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Calculate EMI</span>
                </button>
              </div>
            </div>
          </div>

          {/* Description & Location */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-display text-2xl font-semibold text-[#0B172A]">
                Property Overview
              </h3>
              <p className="text-sm sm:text-base text-[#334155] leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
              <div className="flex items-start gap-2 text-sm text-[#475569] pt-2">
                <MapPin className="w-4 h-4 text-[#8C6214] mt-0.5 shrink-0" aria-hidden="true" />
                <span>{property.location}</span>
              </div>
            </div>

            <div className="bg-white border border-[#E2DDD3] p-6 space-y-4">
              <h3 className="font-display text-xl font-semibold text-[#0B172A]">
                Key Highlights
              </h3>
              {property.highlights.length > 0 ? (
                <ul className="space-y-2.5 text-sm text-[#334155]">
                  {property.highlights.map((item, i) => (
                    <li key={`${item}-${i}`} className="flex items-start gap-2">
                      <Check
                        className="w-4 h-4 text-[#8C6214] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#64748B]">
                  Clear title documentation and spot registration available.
                </p>
              )}
            </div>
          </div>

          {/* Eco One Plot Availability Grid */}
          {property.name.toLowerCase().includes('eco one') && (
            <EcoOnePlotGrid
              compact
              onViewMasterDrawing={() => setLayoutZoomOpen(true)}
              onEnquirePlot={(plotNumber, spec) => {
                onClose();
                const specDetail = spec
                  ? ` (${spec.areaSqYards}, ${spec.dimensions}, ${spec.roadWidth}, ${spec.facing})`
                  : '';
                onEnquire(
                  property,
                  `Interested in Eco One Plot #${plotNumber}${specDetail} — ${property.name}. Please share pricing and booking details.`
                );
              }}
            />
          )}

          {/* Home Loan & EMI Calculator */}
          <div id="modal-emi-calculator">
            <EmiCalculator
              propertyName={property.name}
              initialBudget={property.priceNumeric > 0 ? property.priceNumeric : undefined}
              compact
              applyButtonLabel="Enquire With This Loan Estimate"
              onApplyEstimate={(summary) => {
                onClose();
                onEnquire(property, summary);
              }}
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4 border-t border-[#E2DDD3]">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEnquire(property);
              }}
              className="flex-1 py-3.5 px-6 bg-[#0B172A] text-white text-sm font-semibold hover:bg-[#162947] transition-colors cursor-pointer whitespace-nowrap"
            >
              Enquire for Pricing &amp; Site Visit
            </button>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3.5 px-6 bg-[#C59333] text-[#0B172A] text-sm font-semibold hover:bg-[#D4A74A] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Chat on WhatsApp ({DISPLAY_PHONE})</span>
            </a>
          </div>
        </div>
      </div>

      <MasterLayoutModal
        isOpen={layoutZoomOpen}
        onClose={() => setLayoutZoomOpen(false)}
      />
    </div>
  );
}
