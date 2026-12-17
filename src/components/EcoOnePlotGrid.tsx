import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Grid,
  LayoutGrid,
  Lock,
  Maximize2,
  MessageCircle,
  Navigation,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  ECO_ONE_LAYOUT_BANDS,
  ECO_ONE_PLOTS_DATA,
  EcoOnePlotSpec,
  getEcoOnePlotSpec,
} from '../data/ecoOnePlots';
import {
  ECO_ONE_AVAILABLE_COUNT,
  ECO_ONE_BLOCKED_PLOTS,
  ECO_ONE_MORTGAGE_PLOTS,
  ECO_ONE_SOLD_PLOTS,
  ECO_ONE_TOTAL_PLOTS,
} from '../data/showcaseProperties';
import { buildWhatsAppUrl } from '../lib/whatsapp';

interface EcoOnePlotGridProps {
  compact?: boolean;
  onEnquirePlot?: (plotNumber: number, spec?: EcoOnePlotSpec) => void;
  onViewMasterDrawing?: () => void;
}

type PlotFilter = 'all' | 'available' | 'sold' | 'mortgage' | 'blocked';
type ViewMode = 'layout' | 'list';

export function EcoOnePlotGrid({
  compact = false,
  onEnquirePlot,
  onViewMasterDrawing,
}: EcoOnePlotGridProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('layout');
  const [filter, setFilter] = useState<PlotFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlotNumber, setSelectedPlotNumber] = useState<number>(99);

  const selectedSpec = useMemo(
    () => getEcoOnePlotSpec(selectedPlotNumber) ?? ECO_ONE_PLOTS_DATA[0],
    [selectedPlotNumber]
  );

  const soldCount = ECO_ONE_SOLD_PLOTS.length;
  const mortgageCount = ECO_ONE_MORTGAGE_PLOTS.length;
  const blockedCount = ECO_ONE_BLOCKED_PLOTS.length;
  const availableCount = ECO_ONE_AVAILABLE_COUNT;

  const matchesFilterAndSearch = (spec: EcoOnePlotSpec): boolean => {
    if (filter === 'available' && spec.status !== 'Available') return false;
    if (filter === 'sold' && spec.status !== 'Sold Out') return false;
    if (filter === 'mortgage' && spec.status !== 'Mortgage') return false;
    if (filter === 'blocked' && spec.status !== 'Blocked') return false;
    const query = searchTerm.trim();
    if (query && !String(spec.plotNumber).includes(query)) return false;
    return true;
  };

  const visibleListPlots = useMemo(
    () => ECO_ONE_PLOTS_DATA.filter(matchesFilterAndSearch),
    [filter, searchTerm]
  );

  const nearestAvailablePlot = useMemo(() => {
    if (!selectedSpec || selectedSpec.status === 'Available') return null;
    let best: EcoOnePlotSpec | null = null;
    let bestDistance = Infinity;
    for (const candidate of ECO_ONE_PLOTS_DATA) {
      if (candidate.status !== 'Available') continue;
      const sameRoadBonus = candidate.roadWidth === selectedSpec.roadWidth ? 0 : 100;
      const dist = Math.abs(candidate.plotNumber - selectedSpec.plotNumber) + sameRoadBonus;
      if (dist < bestDistance) {
        bestDistance = dist;
        best = candidate;
      }
    }
    return best;
  }, [selectedSpec]);

  const handleSelectPlot = (plotNumber: number) => {
    setSelectedPlotNumber(plotNumber);
  };

  const getStatusMeta = (status: EcoOnePlotSpec['status']) => {
    switch (status) {
      case 'Sold Out':
        return {
          label: 'Sold',
          shortTag: 'SOLD',
          dotClass: 'bg-[#EF4444]',
          badgeClass: 'bg-[#FEF2F2] border-[#FCA5A5] text-[#B91C1C]',
          cardIdleClass: 'bg-[#FEF2F2] border-[#FCA5A5] text-[#B91C1C] hover:border-[#DC2626] hover:shadow-sm',
          cardSelectedClass:
            'bg-[#991B1B] border-[#7F1D1D] text-white ring-2 ring-[#F59E0B] ring-offset-1 shadow-md',
          tagIdleClass: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]',
          tagSelectedClass: 'bg-[#7F1D1D] text-[#FECACA] border-[#FCA5A5]/40',
        };
      case 'Mortgage':
        return {
          label: 'Mortgage Block',
          shortTag: 'MORT',
          dotClass: 'bg-[#F59E0B]',
          badgeClass: 'bg-[#FFFBEB] border-[#FCD34D] text-[#92400E]',
          cardIdleClass: 'bg-[#FFFBEB] border-[#F59E0B] text-[#92400E] hover:border-[#B45309] hover:shadow-sm',
          cardSelectedClass:
            'bg-[#B45309] border-[#78350F] text-white ring-2 ring-[#F59E0B] ring-offset-1 shadow-md',
          tagIdleClass: 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/50',
          tagSelectedClass: 'bg-[#78350F] text-[#FEF3C7] border-[#FCD34D]/40',
        };
      case 'Blocked':
        return {
          label: 'Block 8',
          shortTag: 'BLK 8',
          dotClass: 'bg-[#6366F1]',
          badgeClass: 'bg-[#EEF2FF] border-[#818CF8] text-[#3730A3]',
          cardIdleClass: 'bg-[#EEF2FF] border-[#818CF8] text-[#312E81] hover:border-[#4338CA] hover:shadow-sm',
          cardSelectedClass:
            'bg-[#3730A3] border-[#1E1B4B] text-white ring-2 ring-[#818CF8] ring-offset-1 shadow-md',
          tagIdleClass: 'bg-[#E0E7FF] text-[#3730A3] border-[#A5B4FC]',
          tagSelectedClass: 'bg-[#1E1B4B] text-[#E0E7FF] border-[#818CF8]/40',
        };
      default:
        return {
          label: 'Available',
          shortTag: 'AVAIL',
          dotClass: 'bg-[#10B981]',
          badgeClass: 'bg-[#ECFDF5] border-[#6EE7B7] text-[#065F46]',
          cardIdleClass:
            'bg-[#ECFDF5] border-[#6EE7B7] text-[#065F46] hover:border-[#059669] hover:bg-[#D1FAE5] hover:shadow-sm',
          cardSelectedClass:
            'bg-gradient-to-b from-[#064E3B] to-[#0B172A] border-[#064E3B] text-[#FBBF24] ring-2 ring-[#10B981] ring-offset-1 shadow-md',
          tagIdleClass: 'bg-[#D1FAE5] text-[#065F46] border-[#6EE7B7]',
          tagSelectedClass: 'bg-[#064E3B] text-[#6EE7B7] border-[#34D399]/50',
        };
    }
  };

  const getTooltipPlacement = (plotNumber: number, isListCard: boolean) => {
    if (isListCard) {
      return 'bottom-full mb-2 left-1/2 -translate-x-1/2';
    }
    const isTopRows = plotNumber <= 29;
    const vertical = isTopRows ? 'top-full mt-2' : 'bottom-full mb-2';
    const isLeftSide =
      (plotNumber >= 1 && plotNumber <= 12) ||
      (plotNumber >= 48 && plotNumber <= 58) ||
      (plotNumber >= 93 && plotNumber <= 104);
    const isRightSide =
      (plotNumber >= 23 && plotNumber <= 36) ||
      (plotNumber >= 69 && plotNumber <= 82) ||
      (plotNumber >= 115 && plotNumber <= 121);
    const horizontal = isLeftSide
      ? 'left-0'
      : isRightSide
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';
    return `${vertical} ${horizontal}`;
  };

  const renderPlotTile = (plotNumber: number, isListCard = false) => {
    const spec = getEcoOnePlotSpec(plotNumber);
    if (!spec) return null;

    const isSelected = selectedPlotNumber === plotNumber;
    const isSold = spec.status === 'Sold Out';
    const isMatch = matchesFilterAndSearch(spec);
    const meta = getStatusMeta(spec.status);
    const shortArea = spec.areaSqYards.split(' ')[0];
    const tooltipPos = getTooltipPlacement(plotNumber, isListCard);
    const isPlot99 = plotNumber === 99;

    const tooltipSummary =
      spec.status === 'Sold Out'
        ? 'Already allotted · Click to find nearest open plot'
        : spec.status === 'Mortgage'
          ? 'DTCP Mortgage Block (Plots 1–6)'
          : spec.status === 'Blocked'
            ? 'Block 8 Hold (Plot 15 & Plots 100–106)'
            : isPlot99
              ? 'Plot #99 Open & Available for Booking'
              : 'Available · Click for specs & enquiry';

    return (
      <div
        key={plotNumber}
        className={`relative group/plot ${!isMatch ? 'opacity-25' : 'opacity-100'}`}
      >
        <button
          type="button"
          onClick={() => handleSelectPlot(plotNumber)}
          aria-label={`Plot ${plotNumber}, ${meta.label}, ${spec.areaSqYards}, ${spec.facing}`}
          aria-pressed={isSelected}
          className={`w-full relative ${
            isListCard ? 'px-2 py-2.5' : 'px-1 py-1.5'
          } border text-center transition-all cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B172A] ${
            isSelected ? meta.cardSelectedClass : meta.cardIdleClass
          }`}
        >
          {/* Top Status Dot & Plot Number */}
          <div className="flex items-center justify-center gap-1">
            <span
              className={`w-1.5 h-1.5 shrink-0 ${meta.dotClass}`}
              aria-hidden="true"
            />
            <span
              className={`font-mono tabular-nums text-xs font-semibold leading-none ${
                isSold && !isSelected ? 'line-through' : ''
              }`}
            >
              {plotNumber}
            </span>
          </div>

          {/* Distinct Color-Coded Micro Status Badge */}
          <div
            className={`mt-1 px-1 py-0.5 border text-[8px] font-mono font-semibold uppercase tracking-tight leading-none truncate ${
              isSelected ? meta.tagSelectedClass : meta.tagIdleClass
            }`}
          >
            {isListCard ? `${meta.label} · ${shortArea}y` : meta.shortTag}
          </div>

          {!isListCard && (
            <div
              className={`font-mono tabular-nums text-[8px] mt-0.5 leading-none ${
                isSelected ? 'text-white/80' : 'opacity-75'
              }`}
            >
              {shortArea}y
            </div>
          )}
        </button>

        {/* Interactive Hover & Focus Tooltip Info */}
        <div
          role="tooltip"
          className={`pointer-events-none opacity-0 invisible group-hover/plot:opacity-100 group-hover/plot:visible group-focus-within/plot:opacity-100 group-focus-within/plot:visible transition-all duration-150 absolute ${tooltipPos} z-40 w-56 bg-[#0B172A] text-white border border-[#1E3252] shadow-xl p-3 text-left`}
        >
          <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-white/15">
            <span className="font-mono text-xs font-semibold text-[#FBBF24]">
              Plot #{spec.plotNumber}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider border ${meta.badgeClass}`}
            >
              <span className={`w-1.5 h-1.5 ${meta.dotClass}`} />
              <span>{meta.label}</span>
            </span>
          </div>
          <div className="space-y-1 text-[11px] text-[#E2E8F0]">
            <div className="flex justify-between gap-2 font-mono tabular-nums">
              <span className="text-[#94A3B8]">Size:</span>
              <span className="font-semibold text-white">{spec.areaSqYards}</span>
            </div>
            <div className="flex justify-between gap-2 font-mono tabular-nums">
              <span className="text-[#94A3B8]">Dims:</span>
              <span>{spec.dimensions}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#94A3B8]">Road:</span>
              <span className="truncate">{spec.roadWidth}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#94A3B8]">Facing:</span>
              <span>{spec.facing}</span>
            </div>
          </div>
          <div className="mt-2 pt-1.5 border-t border-white/15 text-[10px] text-[#6EE7B7] leading-snug">
            {tooltipSummary}
          </div>
        </div>
      </div>
    );
  };

  const renderTwinBand = (leftPlots: number[], rightPlots: number[]) => (
    <div className="grid grid-cols-[9fr_36px_14fr] items-stretch gap-1">
      <div className="grid grid-cols-9 gap-1">
        {leftPlots.map((num) => renderPlotTile(num))}
      </div>
      <div className="bg-[#334155] text-white/90 flex items-center justify-center border border-[#1E293B]">
        <span className="text-[9px] font-mono tracking-widest uppercase [writing-mode:vertical-rl] rotate-180 select-none">
          30&apos; Road
        </span>
      </div>
      <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1">
        {rightPlots.map((num) => renderPlotTile(num))}
      </div>
    </div>
  );

  const selectedIsSold = selectedSpec.status !== 'Available';

  const statusBadgeClass =
    selectedSpec.status === 'Sold Out'
      ? 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]'
      : selectedSpec.status === 'Mortgage'
        ? 'bg-[#FFFBEB] border-[#D97706] text-[#92400E]'
        : selectedSpec.status === 'Blocked'
          ? 'bg-[#EEF2FF] border-[#6366F1] text-[#3730A3]'
          : 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';

  const statusBadgeLabel =
    selectedSpec.status === 'Sold Out'
      ? 'Sold'
      : selectedSpec.status === 'Mortgage'
        ? 'Mortgage Block'
        : selectedSpec.status === 'Blocked'
          ? 'Block 8'
          : 'Available';

  return (
    <div
      id="eco-one-interactive-plots"
      className={`bg-white border border-[#E2DDD3] ${compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'} space-y-6`}
      aria-label="Eco One Interactive Plot Map and Specifications"
    >
      {/* Header & Interactive Inventory Counters */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#E2DDD3]">
        <div>
          <p className="text-xs font-semibold text-[#8C6214] uppercase tracking-widest mb-1">
            Interactive Venture Layout · Eco One
          </p>
          <h3
            className={`font-display font-semibold text-[#0B172A] ${
              compact ? 'text-2xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            Click Any Plot (1 – {ECO_ONE_TOTAL_PLOTS}) for Live Specs &amp; Status
          </h3>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Hover or click any plot card below for instant tooltip specs, Sq. Yards, dimensions,
            facing, and status badge (including Available Plot #99).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="px-2.5 py-1.5 bg-[#F8F7F4] border border-[#D6CFC2] text-[#0B172A] font-semibold hover:border-[#0B172A] cursor-pointer"
          >
            Total: {ECO_ONE_TOTAL_PLOTS}
          </button>
          <button
            type="button"
            onClick={() => setFilter('available')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#ECFDF5] border border-[#6EE7B7] text-[#065F46] font-semibold hover:border-[#059669] cursor-pointer"
          >
            <span className="w-2 h-2 bg-[#10B981]" />
            <span>Available: {availableCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setFilter('sold')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] font-semibold hover:border-[#DC2626] cursor-pointer"
          >
            <span className="w-2 h-2 bg-[#EF4444]" />
            <span>Sold: {soldCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setFilter('mortgage')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FFFBEB] border border-[#FCD34D] text-[#92400E] font-semibold hover:border-[#D97706] cursor-pointer"
          >
            <span className="w-2 h-2 bg-[#F59E0B]" />
            <span>Mortgage Block: {mortgageCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setFilter('blocked')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#EEF2FF] border border-[#818CF8] text-[#3730A3] font-semibold hover:border-[#4338CA] cursor-pointer"
          >
            <span className="w-2 h-2 bg-[#6366F1]" />
            <span>Block 8: {blockedCount}</span>
          </button>
        </div>
      </div>

      {/* Selected Plot Detailed Specification & Status Inspector */}
      <div
        className={`border ${
          selectedIsSold
            ? selectedSpec.status === 'Mortgage'
              ? 'bg-[#FFFDF7] border-[#FCD34D]'
              : selectedSpec.status === 'Blocked'
                ? 'bg-[#F5F7FF] border-[#818CF8]'
                : 'bg-[#FFFBFB] border-[#FECACA]'
            : 'bg-[#0B172A] border-[#1E3252] text-white'
        } p-5 sm:p-6 space-y-5`}
        aria-live="polite"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-current/10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {/* Primary Status Badge */}
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider border ${statusBadgeClass}`}
              >
                {selectedIsSold ? (
                  <Lock className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                )}
                <span>{statusBadgeLabel}</span>
              </span>

              {selectedSpec.isCorner && (
                <span
                  className={`px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider border ${
                    selectedIsSold
                      ? 'bg-[#F8F7F4] border-[#D6CFC2] text-[#0B172A]'
                      : 'bg-[#132645] border-[#C59333]/60 text-[#D4A74A]'
                  }`}
                >
                  Corner Plot
                </span>
              )}

              <span
                className={`px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider border ${
                  selectedIsSold
                    ? 'bg-[#F8F7F4] border-[#D6CFC2] text-[#475569]'
                    : 'bg-[#132645] border-[#2A4268] text-[#CBD5E1]'
                }`}
              >
                {selectedSpec.sector}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h4
                className={`font-display text-2xl sm:text-3xl font-semibold ${
                  selectedIsSold ? 'text-[#0B172A]' : 'text-white'
                }`}
              >
                Eco One — Plot #{selectedSpec.plotNumber}
              </h4>
              <span
                className={`text-xs ${
                  selectedIsSold ? 'text-[#475569]' : 'text-[#CBD5E1]'
                }`}
              >
                {selectedSpec.highlightNote}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {selectedIsSold ? (
              nearestAvailablePlot && (
                <button
                  type="button"
                  onClick={() => handleSelectPlot(nearestAvailablePlot.plotNumber)}
                  className="px-4 py-2.5 bg-[#0B172A] text-[#D4A74A] text-xs font-semibold hover:bg-[#162947] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>
                    Check Nearest Open Plot (#{nearestAvailablePlot.plotNumber})
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )
            ) : (
              <>
                {onEnquirePlot && (
                  <button
                    type="button"
                    onClick={() => onEnquirePlot(selectedSpec.plotNumber, selectedSpec)}
                    className="px-4 py-2.5 bg-[#C59333] text-[#0B172A] text-xs font-semibold hover:bg-[#D4A74A] transition-colors cursor-pointer"
                  >
                    Enquire Plot #{selectedSpec.plotNumber}
                  </button>
                )}
                <a
                  href={buildWhatsAppUrl(
                    `Hello Anantha Developers & Realty, I checked Eco One Plot #${selectedSpec.plotNumber} (${selectedSpec.areaSqYards}, ${selectedSpec.dimensions}, ${selectedSpec.roadWidth}, ${selectedSpec.facing}) at Nustulapur, Karimnagar. Please share pricing and booking steps.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 border border-[#2A4268] text-white text-xs font-semibold hover:border-[#C59333] transition-colors inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#D4A74A]" aria-hidden="true" />
                  <span>WhatsApp Plot #{selectedSpec.plotNumber}</span>
                </a>
              </>
            )}
          </div>
        </div>

        {/* 5-Item Detailed Spec Strip */}
        <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 text-xs">
          <div
            className={`p-3 border ${
              selectedIsSold
                ? 'bg-white border-[#E2DDD3]'
                : 'bg-[#10223D] border-[#1E3252]'
            }`}
          >
            <dt
              className={`flex items-center gap-1.5 mb-1 ${
                selectedIsSold ? 'text-[#64748B]' : 'text-[#94A3B8]'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#C59333]" aria-hidden="true" />
              <span>Plot Area</span>
            </dt>
            <dd
              className={`font-mono tabular-nums text-sm font-semibold ${
                selectedIsSold ? 'text-[#0B172A]' : 'text-white'
              }`}
            >
              {selectedSpec.areaSqYards}
            </dd>
          </div>

          <div
            className={`p-3 border ${
              selectedIsSold
                ? 'bg-white border-[#E2DDD3]'
                : 'bg-[#10223D] border-[#1E3252]'
            }`}
          >
            <dt
              className={`mb-1 ${
                selectedIsSold ? 'text-[#64748B]' : 'text-[#94A3B8]'
              }`}
            >
              Dimensions (W × D)
            </dt>
            <dd
              className={`font-mono tabular-nums text-sm font-semibold ${
                selectedIsSold ? 'text-[#0B172A]' : 'text-white'
              }`}
            >
              {selectedSpec.dimensions}
            </dd>
          </div>

          <div
            className={`p-3 border ${
              selectedIsSold
                ? 'bg-white border-[#E2DDD3]'
                : 'bg-[#10223D] border-[#1E3252]'
            }`}
          >
            <dt
              className={`flex items-center gap-1.5 mb-1 ${
                selectedIsSold ? 'text-[#64748B]' : 'text-[#94A3B8]'
              }`}
            >
              <Navigation className="w-3.5 h-3.5 text-[#C59333]" aria-hidden="true" />
              <span>Road Frontage</span>
            </dt>
            <dd
              className={`text-sm font-semibold ${
                selectedIsSold ? 'text-[#0B172A]' : 'text-white'
              }`}
            >
              {selectedSpec.roadWidth}
            </dd>
          </div>

          <div
            className={`p-3 border ${
              selectedIsSold
                ? 'bg-white border-[#E2DDD3]'
                : 'bg-[#10223D] border-[#1E3252]'
            }`}
          >
            <dt
              className={`flex items-center gap-1.5 mb-1 ${
                selectedIsSold ? 'text-[#64748B]' : 'text-[#94A3B8]'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-[#C59333]" aria-hidden="true" />
              <span>Vaastu Facing</span>
            </dt>
            <dd
              className={`text-sm font-semibold ${
                selectedIsSold ? 'text-[#0B172A]' : 'text-white'
              }`}
            >
              {selectedSpec.facing}
            </dd>
          </div>

          <div
            className={`p-3 border col-span-2 sm:col-span-1 ${
              selectedIsSold
                ? 'bg-white border-[#E2DDD3]'
                : 'bg-[#10223D] border-[#1E3252]'
            }`}
          >
            <dt
              className={`flex items-center gap-1.5 mb-1 ${
                selectedIsSold ? 'text-[#64748B]' : 'text-[#94A3B8]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C59333]" aria-hidden="true" />
              <span>Approvals</span>
            </dt>
            <dd
              className={`text-xs font-semibold leading-snug ${
                selectedIsSold ? 'text-[#0B172A]' : 'text-[#D4A74A]'
              }`}
            >
              {selectedSpec.approvals}
            </dd>
          </div>
        </dl>
      </div>

      {/* Controls Bar: View Mode + Status Filter + Plot Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex border border-[#D6CFC2] bg-[#F8F7F4] mr-1">
            <button
              type="button"
              onClick={() => setViewMode('layout')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                viewMode === 'layout'
                  ? 'bg-[#0B172A] text-[#D4A74A]'
                  : 'text-[#334155] hover:text-[#0B172A]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Venture Layout Map</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors border-l border-[#D6CFC2] ${
                viewMode === 'list'
                  ? 'bg-[#0B172A] text-[#D4A74A]'
                  : 'text-[#334155] hover:text-[#0B172A]'
              }`}
            >
              <Grid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All Numbers (1–121)</span>
            </button>
          </div>

          {(
            [
              { id: 'all', label: `All (${ECO_ONE_TOTAL_PLOTS})`, dot: 'bg-[#0B172A]' },
              { id: 'available', label: `Available (${availableCount})`, dot: 'bg-[#10B981]' },
              { id: 'sold', label: `Sold (${soldCount})`, dot: 'bg-[#EF4444]' },
              { id: 'mortgage', label: `Mortgage Block (${mortgageCount})`, dot: 'bg-[#F59E0B]' },
              { id: 'blocked', label: `Block 8 (${blockedCount})`, dot: 'bg-[#6366F1]' },
            ] as { id: PlotFilter; label: string; dot: string }[]
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B172A] border-[#0B172A] text-[#D4A74A]'
                    : 'bg-[#F8F7F4] border-[#D6CFC2] text-[#334155] hover:border-[#0B172A]'
                }`}
              >
                <span className={`w-2 h-2 ${tab.dot}`} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearchTerm('');
              setSelectedPlotNumber(99);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#ECFDF5] border border-[#059669] text-xs font-semibold text-[#065F46] hover:bg-[#D1FAE5] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="w-2 h-2 bg-[#10B981]" aria-hidden="true" />
            <span>Plot #99 Available</span>
          </button>

          <div className="relative w-full sm:w-44">
            <Search
              className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              inputMode="numeric"
              value={searchTerm}
              onChange={(e) => {
                const cleaned = e.target.value.replace(/[^\d]/g, '');
                setSearchTerm(cleaned);
                const parsed = Number(cleaned);
                if (parsed >= 1 && parsed <= ECO_ONE_TOTAL_PLOTS) {
                  setSelectedPlotNumber(parsed);
                }
              }}
              placeholder="Jump to plot # (1–121)"
              aria-label="Jump to Eco One plot number"
              className="w-full pl-8 pr-3 py-1.5 bg-[#F8F7F4] border border-[#D6CFC2] text-xs font-mono tabular-nums text-[#0B172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0B172A]"
            />
          </div>

          {onViewMasterDrawing && (
            <button
              type="button"
              onClick={onViewMasterDrawing}
              className="px-3 py-1.5 border border-[#D6CFC2] bg-[#F8F7F4] text-xs font-semibold text-[#0B172A] hover:border-[#0B172A] transition-colors whitespace-nowrap cursor-pointer"
            >
              Zoom Blueprint
            </button>
          )}
        </div>
      </div>

      {/* View 1: True-to-Brochure Interactive Spatial Venture Layout */}
      {viewMode === 'layout' ? (
        <div className="border border-[#D6CFC2] bg-[#F8F7F4] px-3 sm:px-4 pt-6 pb-10 overflow-x-auto">
          <div className="min-w-[820px] space-y-1.5">
            {/* Top Amenity & 60ft Avenue Strip */}
            <div className="grid grid-cols-[9fr_36px_14fr] items-stretch gap-1">
              <div className="grid grid-cols-9 gap-1 items-stretch">
                <div className="col-span-6 grid grid-cols-6 gap-1">
                  {ECO_ONE_LAYOUT_BANDS.avenueTop.map((num) => renderPlotTile(num))}
                </div>
                <div className="col-span-3 bg-[#E8EFE7] border border-[#B8CEB5] flex items-center justify-center px-2 text-center">
                  <span className="text-[10px] font-semibold text-[#2E4F2C] leading-tight">
                    Social Infrastructure
                  </span>
                </div>
              </div>
              <div className="bg-[#334155] text-white/90 flex items-center justify-center border border-[#1E293B]">
                <span className="text-[9px] font-mono tracking-widest uppercase [writing-mode:vertical-rl] rotate-180 select-none">
                  30&apos; Road
                </span>
              </div>
              <div className="bg-[#E6F2E4] border border-[#9EC59A] px-4 py-2 flex items-center justify-between text-xs font-semibold text-[#26532B]">
                <span>Public Utility &amp; Kids Play Area</span>
                <span className="font-mono text-[11px] uppercase tracking-wider">
                  Open Space Park · Jogging Track · Gazebo
                </span>
              </div>
            </div>

            {/* 60' Wide Main Avenue */}
            <div className="bg-[#1E293B] text-[#D4A74A] py-1.5 px-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-widest border border-[#0B172A]">
              <span>60&apos; Wide Divided CC Road</span>
              <span>Eco One Main Boulevard · W ↑ / E ↓</span>
              <span>60&apos; Wide CC Road</span>
            </div>

            {/* Block 1 & Block 2 */}
            {renderTwinBand(
              ECO_ONE_LAYOUT_BANDS.block1Left,
              ECO_ONE_LAYOUT_BANDS.block1Right
            )}
            {renderTwinBand(
              ECO_ONE_LAYOUT_BANDS.block2Left,
              ECO_ONE_LAYOUT_BANDS.block2Right
            )}

            {/* 30' Wide CC Road */}
            <div className="bg-[#334155] text-white/90 py-1 px-4 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest">
              <span>30&apos; Wide CC Road</span>
              <span>30&apos; Wide CC Road</span>
              <span>30&apos; Wide CC Road</span>
            </div>

            {/* Block 3 & Block 4 */}
            {renderTwinBand(
              ECO_ONE_LAYOUT_BANDS.block3Left,
              ECO_ONE_LAYOUT_BANDS.block3Right
            )}
            {renderTwinBand(
              ECO_ONE_LAYOUT_BANDS.block4Left,
              ECO_ONE_LAYOUT_BANDS.block4Right
            )}

            {/* 30' Wide Internal Approach Road */}
            <div className="bg-[#334155] text-white/90 py-1 px-4 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest">
              <span>30&apos; Wide Internal Approach Road</span>
              <span>30&apos; Wide Internal Approach Road</span>
            </div>

            {/* Block 5 */}
            {renderTwinBand(
              ECO_ONE_LAYOUT_BANDS.block5Left,
              ECO_ONE_LAYOUT_BANDS.block5Right
            )}
          </div>
        </div>
      ) : visibleListPlots.length === 0 ? (
        <div className="py-8 text-center text-xs text-[#64748B] border border-dashed border-[#D6CFC2]">
          No plot matches &ldquo;{searchTerm}&rdquo;.
        </div>
      ) : (
        <div
          className={`grid gap-2 ${
            compact
              ? 'grid-cols-3 sm:grid-cols-6 md:grid-cols-8'
              : 'grid-cols-3 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10'
          }`}
        >
          {visibleListPlots.map((spec) => renderPlotTile(spec.plotNumber, true))}
        </div>
      )}

      {/* Legend & Status Reference */}
      <div className="bg-[#F8F7F4] border border-[#E2DDD3] px-4 py-3 text-xs flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-[#065F46] font-medium">
              <span className="w-3 h-3 bg-[#ECFDF5] border border-[#6EE7B7] inline-block" />
              <span>Available ({availableCount} · incl. Plot #99)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#991B1B] font-medium">
              <span className="w-3 h-3 bg-[#FEF2F2] border border-[#FCA5A5] inline-block" />
              <span>Sold ({soldCount})</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#92400E] font-medium">
              <span className="w-3 h-3 bg-[#FFFBEB] border border-[#F59E0B] inline-block" />
              <span>Mortgage Block ({mortgageCount})</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#3730A3] font-medium">
              <span className="w-3 h-3 bg-[#EEF2FF] border border-[#818CF8] inline-block" />
              <span>Block 8 ({blockedCount})</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#0B172A] font-medium">
              <span className="w-3 h-3 bg-[#0B172A] border border-[#10B981] inline-block" />
              <span>Selected Plot</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] font-mono tabular-nums text-[#475569] pt-1.5 border-t border-[#E2DDD3]">
          <span>
            <strong className="text-[#92400E]">Mortgage Block:</strong> Plots 1–6
          </span>
          <span>
            <strong className="text-[#3730A3]">Block 8:</strong> Plot 15, Plots 100–106
          </span>
          <span>
            <strong className="text-[#065F46]">Plot #99:</strong> Available
          </span>
          <span>
            <strong className="text-[#991B1B]">Sold:</strong> {ECO_ONE_SOLD_PLOTS.join(', ')}
          </span>
        </div>
      </div>
    </div>
  );
}
