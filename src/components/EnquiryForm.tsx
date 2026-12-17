import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, DISPLAY_PHONE } from '../lib/whatsapp';
import { submitEnquiry } from '../services/firestoreService';
import { Property, VALIDATION_LIMITS } from '../types';

interface EnquiryFormProps {
  properties: Property[];
  selectedProperty?: Property | null;
  initialMessage?: string;
  initialMessageNonce?: number;
  darkSurface?: boolean;
  onSuccess?: () => void;
}

export function EnquiryForm({
  properties,
  selectedProperty = null,
  initialMessage = '',
  initialMessageNonce = 0,
  darkSurface = false,
  onSuccess,
}: EnquiryFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [propertyInterest, setPropertyInterest] = useState(
    selectedProperty ? selectedProperty.name : 'Open Plots - Karimnagar'
  );
  const [selectedPropId, setSelectedPropId] = useState(
    selectedProperty && !selectedProperty.isShowcaseFallback ? selectedProperty.id : ''
  );
  const [message, setMessage] = useState(initialMessage);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedDetails, setSubmittedDetails] = useState<{
    customerName: string;
    phone: string;
    propertyInterest: string;
  } | null>(null);

  useEffect(() => {
    if (selectedProperty) {
      setPropertyInterest(selectedProperty.name);
      setSelectedPropId(
        selectedProperty.isShowcaseFallback ? '' : selectedProperty.id
      );
    }
  }, [selectedProperty]);

  useEffect(() => {
    if (initialMessage) {
      setMessage(initialMessage);
      if (!selectedProperty && initialMessage.includes('Future-Generation Investment')) {
        setPropertyInterest('Future-Generation Land Investment - Karimnagar');
        setSelectedPropId('');
      }
    }
  }, [initialMessage, initialMessageNonce, selectedProperty]);

  const handleInterestChange = (value: string) => {
    setPropertyInterest(value);
    const matched = properties.find((p) => p.name === value);
    setSelectedPropId(matched && !matched.isShowcaseFallback ? matched.id : '');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();
    const cleanInterest = propertyInterest.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < VALIDATION_LIMITS.enquiry.nameMin) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }

    const digitsOnly = cleanPhone.replace(/\D/g, '');
    if (
      digitsOnly.length < 10 ||
      digitsOnly.length > 13 ||
      !VALIDATION_LIMITS.enquiry.phonePattern.test(cleanPhone)
    ) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address or leave it blank.');
      return;
    }

    if (cleanInterest.length < VALIDATION_LIMITS.enquiry.propertyInterestMin) {
      setErrorMsg('Please select or specify the property you are interested in.');
      return;
    }

    setSubmitting(true);
    try {
      await submitEnquiry({
        customerName: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        propertyId: selectedPropId,
        propertyInterest: cleanInterest,
        message: cleanMessage,
      });

      setSubmittedDetails({
        customerName: cleanName,
        phone: cleanPhone,
        propertyInterest: cleanInterest,
      });
      setCustomerName('');
      setPhone('');
      setEmail('');
      setMessage('');
      onSuccess?.();
    } catch (err) {
      setErrorMsg(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : `Unable to submit enquiry right now. Please try WhatsApp directly at ${DISPLAY_PHONE}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const labelClass = darkSurface
    ? 'block text-xs font-medium text-[#CBD5E1] mb-1.5'
    : 'block text-xs font-medium text-[#334155] mb-1.5';

  const inputClass = darkSurface
    ? 'w-full px-3.5 py-2.5 bg-[#0B172A] border border-[#2A4268] text-sm text-white placeholder-[#64748B] focus:outline-none focus:border-[#C59333]'
    : 'w-full px-3.5 py-2.5 bg-white border border-[#D6CFC2] text-sm text-[#0B172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0B172A]';

  if (submittedDetails) {
    const waText = `Hello Anantha Developers & Realty, I just submitted an enquiry on the website.\nName: ${submittedDetails.customerName}\nPhone: ${submittedDetails.phone}\nProperty Interest: ${submittedDetails.propertyInterest}\nPlease share details.`;

    return (
      <div
        className={`p-6 border ${
          darkSurface
            ? 'bg-[#0F203A] border-[#C59333]/50 text-white'
            : 'bg-white border-[#C59333] text-[#0B172A]'
        }`}
      >
        <div className="flex items-start gap-3 mb-4">
          <CheckCircle2 className="w-6 h-6 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h4 className="font-display text-2xl font-semibold">
              Enquiry Recorded Successfully
            </h4>
            <p className={`text-sm mt-1 ${darkSurface ? 'text-[#CBD5E1]' : 'text-[#475569]'}`}>
              Thank you, {submittedDetails.customerName}. Our Karimnagar advisory desk has received
              your interest in <span className="font-semibold">{submittedDetails.propertyInterest}</span> and will reach out on{' '}
              <span className="font-mono tabular-nums">{submittedDetails.phone}</span>.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <a
            href={buildWhatsAppUrl(waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#C59333] text-[#0B172A] text-xs font-semibold hover:bg-[#D4A74A] transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Continue on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => setSubmittedDetails(null)}
            className={`px-5 py-2.5 text-xs font-semibold border transition-colors cursor-pointer ${
              darkSurface
                ? 'border-[#2A4268] text-[#CBD5E1] hover:border-white hover:text-white'
                : 'border-[#D6CFC2] text-[#334155] hover:border-[#0B172A] hover:text-[#0B172A]'
            }`}
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {errorMsg && (
        <div
          role="alert"
          className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-name" className={labelClass}>
            Full Name *
          </label>
          <input
            id="enq-name"
            type="text"
            required
            maxLength={VALIDATION_LIMITS.enquiry.nameMax}
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g., Srinivas Reddy"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="enq-phone" className={labelClass}>
            Phone / WhatsApp Number *
          </label>
          <input
            id="enq-phone"
            type="tel"
            required
            maxLength={VALIDATION_LIMITS.enquiry.phoneMax}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g., 9848012345"
            className={`${inputClass} font-mono tabular-nums`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-interest" className={labelClass}>
            Property Interest *
          </label>
          <select
            id="enq-interest"
            value={propertyInterest}
            onChange={(e) => handleInterestChange(e.target.value)}
            className={inputClass}
          >
            {properties.map((prop) => (
              <option key={prop.id} value={prop.name}>
                {prop.name} ({prop.category})
              </option>
            ))}
            <option value="Open Plots - Karimnagar">General: Open Plots in Karimnagar</option>
            <option value="Open Lands - Karimnagar">General: Highway Open Lands</option>
            <option value="Residential Flats - Karimnagar">General: Residential Flats</option>
            <option value="Future-Generation Land Investment - Karimnagar">
              Future-Generation Wealth &amp; Land Investment
            </option>
          </select>
        </div>

        <div>
          <label htmlFor="enq-email" className={labelClass}>
            Email Address (Optional)
          </label>
          <input
            id="enq-email"
            type="email"
            maxLength={VALIDATION_LIMITS.enquiry.emailMax}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="enq-message" className={labelClass}>
          Preferred Site Visit Date or Questions
        </label>
        <textarea
          id="enq-message"
          rows={3}
          maxLength={VALIDATION_LIMITS.enquiry.messageMax}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us your preferred plot size, budget, or site visit timing..."
          className={inputClass}
        />
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 bg-[#C59333] text-[#0B172A] text-sm font-semibold hover:bg-[#D4A74A] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>{submitting ? 'Saving Enquiry...' : 'Submit Property Enquiry'}</span>
        </button>

        <a
          href={buildWhatsAppUrl(
            `Hello Anantha Developers & Realty, I would like to enquire about ${propertyInterest}.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center justify-center gap-2 py-3 px-5 border text-sm font-semibold transition-colors whitespace-nowrap min-h-[44px] ${
            darkSurface
              ? 'border-[#2A4268] text-[#F8F7F4] hover:border-[#C59333]'
              : 'border-[#0B172A] text-[#0B172A] hover:bg-[#0B172A] hover:text-white'
          }`}
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>WhatsApp Direct</span>
        </a>
      </div>
    </form>
  );
}
