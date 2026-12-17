import { useState } from 'react';
import { Download, ExternalLink, RotateCcw, Search, X, ZoomIn, ZoomOut } from 'lucide-react';
import { getEcoOnePlotSpec } from '../data/ecoOnePlots';
import { ECO_ONE_MASTER_LAYOUT_IMAGE, ECO_ONE_TOTAL_PLOTS } from '../data/showcaseProperties';

interface MasterLayoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ZOOM_STEPS = [100, 175, 250, 350];

export function MasterLayoutModal({ isOpen, onClose }: MasterLayoutModalProps) {
  const [zoomPct, setZoomPct] = useState<number>(100);
  const [plotQuery, setPlotQuery] = useState<string>('16');

  if (!isOpen) return null;

  const parsedNum = Number(plotQuery);
  const lookedUpSpec =
    parsedNum >= 1 && parsedNum <= ECO_ONE_TOTAL_PLOTS
      ? getEcoOnePlotSpec(parsedNum)
      : undefined;

  const zoomOut = () => {
    const prev = [...ZOOM_STEPS].reverse().find((z) => z < zoomPct);
    setZoomPct(prev ?? 100);
  };

  const zoomIn = () => {
    const next = ZOOM_STEPS.find((z) => z > zoomPct);
    setZoomPct(next ?? 350);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B172A]/92 backdrop-blur-sm flex flex-col p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="master-layout-modal-title"
    >
      {/* Top Toolbar */}
      <div className="bg-[#0B172A] border border-[#1E3252] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-white shrink-0">
        <div className="min-w-0">
          <div className="text-xs text-[#D4A74A] font-medium">
            High-Clarity Master Layout Plan · Ramakrishna Colony, Nustulapur, Karimnagar
          </div>
          <h2
            id="master-layout-modal-title"
            className="font-display text-xl sm:text-2xl font-semibold text-white truncate"
          >
            Eco One Master Layout Plan · TG RERA P02700011204
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center border border-[#2A4268] bg-[#081120]">
            <button
              type="button"
              onClick={zoomOut}
              disabled={zoomPct <= 100}
              aria-label="Zoom out layout"
              className="p-2 text-[#CBD5E1] hover:text-white disabled:opacity-40 cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-2.5 text-xs font-mono tabular-nums text-[#D4A74A] font-semibold">
              {zoomPct}%
            </span>
            <button
              type="button"
              onClick={zoomIn}
              disabled={zoomPct >= 350}
              aria-label="Zoom in layout"
              className="p-2 text-[#CBD5E1] hover:text-white disabled:opacity-40 cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            {zoomPct !== 100 && (
              <button
                type="button"
                onClick={() => setZoomPct(100)}
                aria-label="Reset zoom"
                className="p-2 border-l border-[#2A4268] text-[#CBD5E1] hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <a
            href={ECO_ONE_MASTER_LAYOUT_IMAGE}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#2A4268] text-xs font-semibold text-white hover:border-[#C59333]"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Full Image</span>
          </a>

          <a
            href={ECO_ONE_MASTER_LAYOUT_IMAGE}
            download="Eco-One-Master-Layout-Plan.jpeg"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#C59333] text-[#0B172A] text-xs font-semibold hover:bg-[#D4A74A]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Download</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close master layout viewer"
            className="p-2 text-[#CBD5E1] hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Scrollable High-Resolution Canvas */}
      <div className="flex-1 bg-white border-x border-b border-[#1E3252] overflow-auto p-3 sm:p-6">
        <div
          className="mx-auto transition-all duration-150"
          style={{ width: `${zoomPct}%`, minWidth: '100%' }}
        >
          <img
            src={ECO_ONE_MASTER_LAYOUT_IMAGE}
            alt="Eco One DTCP Approved and TG RERA P02700011204 Master Layout Plan showing 121 plots, 60ft and 30ft wide roads, and Blue Sold Out legend"
            className="w-full h-auto block select-none"
          />
        </div>
      </div>

      {/* Quick Plot Spec Lookup & Tip Footer */}
      <div className="bg-[#0B172A] border-x border-b border-[#1E3252] px-4 py-2.5 text-xs text-[#CBD5E1] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="modal-plot-lookup" className="text-[#D4A74A] font-semibold">
            Quick Plot Lookup:
          </label>
          <div className="relative w-28">
            <Search
              className="w-3 h-3 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="modal-plot-lookup"
              type="text"
              inputMode="numeric"
              value={plotQuery}
              onChange={(e) => setPlotQuery(e.target.value.replace(/[^\d]/g, '').slice(0, 3))}
              placeholder="1–121"
              className="w-full pl-7 pr-2 py-1 bg-[#081120] border border-[#2A4268] text-xs font-mono tabular-nums text-white focus:outline-none focus:border-[#C59333]"
            />
          </div>
          {lookedUpSpec ? (
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider border ${
                  lookedUpSpec.status === 'Sold Out'
                    ? 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]'
                    : lookedUpSpec.status === 'Mortgage'
                      ? 'bg-[#FFFBEB] border-[#D97706] text-[#92400E]'
                      : lookedUpSpec.status === 'Blocked'
                        ? 'bg-[#EEF2FF] border-[#6366F1] text-[#3730A3]'
                        : 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                }`}
              >
                {lookedUpSpec.status === 'Sold Out'
                  ? 'Sold'
                  : lookedUpSpec.status === 'Mortgage'
                    ? 'Mortgage Block'
                    : lookedUpSpec.status === 'Blocked'
                      ? 'Block 8'
                      : 'Available'}
              </span>
              <span className="font-mono tabular-nums text-white">
                Plot #{lookedUpSpec.plotNumber} · {lookedUpSpec.areaSqYards} ({lookedUpSpec.dimensions})
              </span>
              <span className="text-[#94A3B8]">
                · {lookedUpSpec.roadWidth} · {lookedUpSpec.facing}
              </span>
            </div>
          ) : (
            <span className="text-[#94A3B8]">Enter plot # (1–121) to inspect specs</span>
          )}
        </div>

        <span className="font-mono tabular-nums text-[11px] text-[#D4A74A]">
          Eco One (121 Plots · 9.10 Acres) · Blue = Sold Out
        </span>
      </div>
    </div>
  );
}
