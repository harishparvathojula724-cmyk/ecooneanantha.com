import { X } from 'lucide-react';
import { EmiCalculator } from './EmiCalculator';

interface EmiCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEnquireWithEstimate: (summary: string) => void;
}

export function EmiCalculatorModal({
  isOpen,
  onClose,
  onEnquireWithEstimate,
}: EmiCalculatorModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B172A]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emi-modal-title"
    >
      <div className="bg-[#F8F7F4] border border-[#D6CFC2] max-w-4xl w-full max-h-[90vh] overflow-y-auto my-auto">
        <div className="sticky top-0 z-10 bg-[#0B172A] text-[#F8F7F4] px-6 py-4 flex items-center justify-between gap-4 border-b border-[#1E3252]">
          <div>
            <p className="text-xs text-[#D4A74A] font-medium">
              Home Loan &amp; Repayment Planner
            </p>
            <h2
              id="emi-modal-title"
              className="font-display text-2xl font-semibold text-white"
            >
              EMI Calculator
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close EMI calculator"
            className="p-2 text-[#CBD5E1] hover:text-white transition-colors cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-8">
          <EmiCalculator
            applyButtonLabel="Enquire With This Loan Estimate"
            onApplyEstimate={(summary) => {
              onClose();
              onEnquireWithEstimate(summary);
            }}
          />
        </div>
      </div>
    </div>
  );
}
