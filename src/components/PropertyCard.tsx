import { CheckCircle2, Clock, MessageCircle, XCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import { Property } from '../types';
import { PropertyImage } from './PropertyImage';

interface PropertyCardProps {
  property: Property;
  onSelectDetails: (property: Property) => void;
  onEnquire: (property: Property) => void;
}

export function AvailabilityLabel({ status }: { status: Property['availability'] }) {
  if (status === 'Available') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Available</span>
      </span>
    );
  }
  if (status === 'Limited Units') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Limited Units</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
      <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Sold Out</span>
    </span>
  );
}

function getCategoryTheme(category: Property['category']) {
  if (category === 'Open Plots') {
    return {
      topBorder: 'border-t-4 border-t-[#10B981]',
      tagClass: 'bg-[#ECFDF5] border border-[#6EE7B7] text-[#065F46]',
    };
  }
  if (category === 'Open Lands') {
    return {
      topBorder: 'border-t-4 border-t-[#F59E0B]',
      tagClass: 'bg-[#FFFBEB] border border-[#FCD34D] text-[#92400E]',
    };
  }
  return {
    topBorder: 'border-t-4 border-t-[#0284C7]',
    tagClass: 'bg-[#E0F2FE] border border-[#7DD3FC] text-[#075985]',
  };
}

export function PropertyCard({
  property,
  onSelectDetails,
  onEnquire,
}: PropertyCardProps) {
  const whatsappLink = buildWhatsAppUrl(
    `Hello Anantha Developers & Realty, I am interested in "${property.name}" (${property.category}, ${property.plotSize}) at ${property.location}. Please share plot pricing, brochure, and site visit timings.`
  );
  const theme = getCategoryTheme(property.category);

  return (
    <article
      className={`group bg-white border border-[#CBD5E1]/80 ${theme.topBorder} flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-xl`}
    >
      <div>
        <button
          type="button"
          onClick={() => onSelectDetails(property)}
          className="block w-full aspect-[4/3] overflow-hidden bg-[#0B172A] relative cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
        >
          <PropertyImage
            src={property.images[0]}
            alt={`${property.name} in ${property.location}`}
            titleFallback={property.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
          {property.images.length > 1 && (
            <span className="absolute bottom-3 right-3 bg-[#0B172A]/85 border border-[#10B981]/50 text-[#FBBF24] text-[11px] font-mono tabular-nums px-2.5 py-1">
              {property.images.length} Photos
            </span>
          )}
        </button>

        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569] mb-3">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide whitespace-nowrap ${theme.tagClass}`}
              >
                {property.category}
              </span>
              <span className="truncate">{property.location}</span>
            </div>
          </div>

          <h3 className="font-display text-2xl font-semibold text-[#0B172A] leading-snug mb-2">
            <button
              type="button"
              onClick={() => onSelectDetails(property)}
              className="text-left hover:text-[#047857] transition-colors cursor-pointer"
            >
              {property.name}
            </button>
          </h3>

          <p className="text-sm text-[#475569] leading-relaxed line-clamp-2 mb-5">
            {property.description}
          </p>

          <div className="grid grid-cols-2 gap-4 py-3.5 px-3 bg-[#F8FAFC] border border-[#E2E8F0] mb-5">
            <div>
              <div className="text-[11px] text-[#64748B] font-medium mb-0.5">Plot / Area Size</div>
              <div className="text-sm font-semibold text-[#0B172A] tabular-nums">
                {property.plotSize}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#64748B] font-medium mb-0.5">Pricing</div>
              <button
                type="button"
                onClick={() => onEnquire(property)}
                className="text-sm font-semibold text-[#B45309] hover:text-[#047857] underline underline-offset-4 cursor-pointer text-left"
              >
                Request Price
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <AvailabilityLabel status={property.availability} />
            <button
              type="button"
              onClick={() => onSelectDetails(property)}
              className="text-xs font-semibold text-[#0284C7] underline underline-offset-4 decoration-[#10B981] hover:text-[#0B172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Details
            </button>
          </div>
        </div>
      </div>

      <div className="px-6 pb-6 flex items-center gap-3">
        <button
          type="button"
          onClick={() => onEnquire(property)}
          className="flex-1 py-2.5 px-4 bg-gradient-to-r from-[#0F172A] to-[#065F46] text-white text-xs font-semibold tracking-wide hover:from-[#065F46] hover:to-[#047857] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
        >
          Enquire Now
        </button>
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Chat on WhatsApp about ${property.name}`}
          className="py-2.5 px-4 border border-[#10B981] bg-[#ECFDF5] text-[#065F46] text-xs font-semibold hover:bg-[#10B981] hover:text-white transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 min-h-[42px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
        >
          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      </div>
    </article>
  );
}
