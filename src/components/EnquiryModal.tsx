import { X } from 'lucide-react';
import { Property } from '../types';
import { EnquiryForm } from './EnquiryForm';

interface EnquiryModalProps {
  isOpen: boolean;
  properties: Property[];
  selectedProperty: Property | null;
  initialMessage?: string;
  onClose: () => void;
}

export function EnquiryModal({
  isOpen,
  properties,
  selectedProperty,
  initialMessage = '',
  onClose,
}: EnquiryModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B172A]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
    >
      <div className="bg-[#F8F7F4] border border-[#D6CFC2] max-w-xl w-full my-auto">
        <div className="bg-[#0B172A] text-white px-6 py-4 flex items-center justify-between gap-4 border-b border-[#1E3252]">
          <div>
            <p className="text-xs text-[#D4A74A] font-medium">
              Karimnagar Advisory Desk
            </p>
            <h2
              id="enquiry-modal-title"
              className="font-display text-2xl font-semibold text-white"
            >
              {selectedProperty ? `Enquire: ${selectedProperty.name}` : 'Schedule a Site Visit'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close enquiry dialog"
            className="p-2 text-[#CBD5E1] hover:text-white transition-colors cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <EnquiryForm
            properties={properties}
            selectedProperty={selectedProperty}
            initialMessage={initialMessage}
          />
        </div>
      </div>
    </div>
  );
}
