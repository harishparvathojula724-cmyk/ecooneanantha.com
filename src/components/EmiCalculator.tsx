import { useEffect, useMemo, useState } from 'react';
import { Calculator, MessageCircle, RotateCcw } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/whatsapp';

interface EmiCalculatorProps {
  propertyName?: string;
  initialBudget?: number;
  compact?: boolean;
  applyButtonLabel?: string;
  onApplyEstimate?: (summary: string) => void;
}

const DEFAULT_BUDGET = 2500000;
const DEFAULT_DOWN_PAYMENT_PCT = 20;
const DEFAULT_INTEREST_RATE = 8.75;
const DEFAULT_TENURE_YEARS = 15;

const MIN_BUDGET = 500000;
const MAX_BUDGET = 30000000;

const BUDGET_PRESETS = [
  { label: '₹15L', value: 1500000 },
  { label: '₹25L', value: 2500000 },
  { label: '₹40L', value: 4000000 },
  { label: '₹60L', value: 6000000 },
  { label: '₹1Cr', value: 10000000 },
];

const DOWN_PAYMENT_PRESETS = [10, 20, 30, 40];
const RATE_PRESETS = [8.5, 8.75, 9.25, 10.0];
const TENURE_PRESETS = [5, 10, 15, 20, 25];

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function EmiCalculator({
  propertyName,
  initialBudget,
  compact = false,
  applyButtonLabel = 'Attach Estimate to Enquiry',
  onApplyEstimate,
}: EmiCalculatorProps) {
  const resolvedInitialBudget =
    initialBudget && initialBudget >= MIN_BUDGET && initialBudget <= MAX_BUDGET
      ? initialBudget
      : DEFAULT_BUDGET;

  const [budget, setBudget] = useState<number>(resolvedInitialBudget);
  const [downPaymentPct, setDownPaymentPct] = useState<number>(DEFAULT_DOWN_PAYMENT_PCT);
  const [interestRate, setInterestRate] = useState<number>(DEFAULT_INTEREST_RATE);
  const [tenureYears, setTenureYears] = useState<number>(DEFAULT_TENURE_YEARS);

  useEffect(() => {
    setBudget(
      initialBudget && initialBudget >= MIN_BUDGET && initialBudget <= MAX_BUDGET
        ? initialBudget
        : DEFAULT_BUDGET
    );
  }, [initialBudget, propertyName]);

  const metrics = useMemo(() => {
    const downPaymentAmount = Math.round((budget * downPaymentPct) / 100);
    const principal = Math.max(0, budget - downPaymentAmount);
    const months = tenureYears * 12;
    const monthlyRate = interestRate / 12 / 100;

    let monthlyEmi = 0;
    let totalPayable = 0;
    let totalInterest = 0;

    if (principal > 0 && months > 0) {
      if (monthlyRate === 0) {
        monthlyEmi = principal / months;
        totalPayable = principal;
        totalInterest = 0;
      } else {
        const factor = Math.pow(1 + monthlyRate, months);
        monthlyEmi = (principal * monthlyRate * factor) / (factor - 1);
        totalPayable = monthlyEmi * months;
        totalInterest = Math.max(0, totalPayable - principal);
      }
    }

    const principalShare =
      totalPayable > 0 ? Math.min(100, Math.max(0, Math.round((principal / totalPayable) * 100))) : 100;
    const interestShare = Math.max(0, 100 - principalShare);

    return {
      downPaymentAmount,
      principal,
      monthlyEmi,
      totalInterest,
      totalPayable,
      principalShare,
      interestShare,
    };
  }, [budget, downPaymentPct, interestRate, tenureYears]);

  const handleReset = () => {
    setBudget(resolvedInitialBudget);
    setDownPaymentPct(DEFAULT_DOWN_PAYMENT_PCT);
    setInterestRate(DEFAULT_INTEREST_RATE);
    setTenureYears(DEFAULT_TENURE_YEARS);
  };

  const estimateSummary = useMemo(() => {
    const target = propertyName ? `${propertyName} — ` : '';
    return `${target}Loan & EMI Estimate: Budget ${formatINR(budget)}, Down Payment ${downPaymentPct}% (${formatINR(metrics.downPaymentAmount)}), Loan ${formatINR(metrics.principal)} @ ${interestRate.toFixed(2)}% p.a. for ${tenureYears} yrs -> Est. EMI ${formatINR(metrics.monthlyEmi)}/mo.`;
  }, [
    propertyName,
    budget,
    downPaymentPct,
    interestRate,
    tenureYears,
    metrics.downPaymentAmount,
    metrics.principal,
    metrics.monthlyEmi,
  ]);

  const whatsappLoanHref = buildWhatsAppUrl(
    `Hello Anantha Developers & Realty, please share bank loan & financing options.\n${estimateSummary}`
  );

  return (
    <div
      className={`bg-white border border-[#CBD5E1] border-t-4 border-t-[#10B981] shadow-sm ${compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'}`}
      aria-label="Home Loan and EMI Calculator"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 mb-6 border-b border-[#E2E8F0]">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#ECFDF5] border border-[#6EE7B7] text-xs font-semibold text-[#065F46] uppercase tracking-widest mb-2">
            <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Home Loan &amp; EMI Estimator</span>
          </div>
          <h3
            className={`font-display font-semibold text-[#0B172A] ${
              compact ? 'text-2xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            {propertyName ? `Estimate Monthly EMI for ${propertyName}` : 'Plan Your Monthly Installments'}
          </h3>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Adjust your expected property budget, down payment, interest rate, and tenure to preview monthly repayments.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D6CFC2] text-[#334155] hover:border-[#0B172A] hover:text-[#0B172A] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Body Grid */}
      <div className={`grid grid-cols-1 ${compact ? 'lg:grid-cols-12 gap-6' : 'lg:grid-cols-12 gap-8'}`}>
        {/* Controls Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Property Budget */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="emi-budget-range" className="text-xs font-semibold text-[#0B172A] uppercase tracking-wide">
                Estimated Property / Plot Budget
              </label>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-[#64748B]">₹</span>
                <input
                  id="emi-budget-number"
                  type="number"
                  min={MIN_BUDGET}
                  max={MAX_BUDGET}
                  step={50000}
                  value={budget}
                  onChange={(e) => {
                    const parsed = Number(e.target.value);
                    if (!Number.isNaN(parsed)) {
                      setBudget(Math.min(MAX_BUDGET, Math.max(0, parsed)));
                    }
                  }}
                  onBlur={() => {
                    setBudget((prev) => Math.min(MAX_BUDGET, Math.max(MIN_BUDGET, prev)));
                  }}
                  aria-label="Estimated property budget in rupees"
                  className="w-32 px-2.5 py-1 bg-[#F8F7F4] border border-[#D6CFC2] text-right font-mono tabular-nums text-sm font-semibold text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
                />
              </div>
            </div>

            <input
              id="emi-budget-range"
              type="range"
              min={MIN_BUDGET}
              max={MAX_BUDGET}
              step={50000}
              value={Math.min(MAX_BUDGET, Math.max(MIN_BUDGET, budget))}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full accent-[#C59333] cursor-pointer"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono tabular-nums text-[#64748B]">₹5L — ₹3Cr</span>
              <div className="flex flex-wrap gap-1.5">
                {BUDGET_PRESETS.map((preset) => {
                  const active = budget === preset.value;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setBudget(preset.value)}
                      className={`px-2.5 py-1 text-xs font-mono tabular-nums font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0B172A] border-[#0B172A] text-[#D4A74A]'
                          : 'bg-[#F8F7F4] border-[#D6CFC2] text-[#334155] hover:border-[#0B172A]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. Down Payment */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="emi-downpayment-range" className="text-xs font-semibold text-[#0B172A] uppercase tracking-wide">
                Down Payment ({downPaymentPct}%)
              </label>
              <span className="font-mono tabular-nums text-sm font-semibold text-[#0B172A]">
                {formatINR(metrics.downPaymentAmount)}
              </span>
            </div>

            <input
              id="emi-downpayment-range"
              type="range"
              min={0}
              max={60}
              step={5}
              value={downPaymentPct}
              onChange={(e) => setDownPaymentPct(Number(e.target.value))}
              className="w-full accent-[#C59333] cursor-pointer"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono tabular-nums text-[#64748B]">0% — 60%</span>
              <div className="flex flex-wrap gap-1.5">
                {DOWN_PAYMENT_PRESETS.map((pct) => {
                  const active = downPaymentPct === pct;
                  return (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDownPaymentPct(pct)}
                      className={`px-2.5 py-1 text-xs font-mono tabular-nums font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0B172A] border-[#0B172A] text-[#D4A74A]'
                          : 'bg-[#F8F7F4] border-[#D6CFC2] text-[#334155] hover:border-[#0B172A]'
                      }`}
                    >
                      {pct}%
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. Interest Rate & Tenure */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Interest Rate */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="emi-rate-range" className="text-xs font-semibold text-[#0B172A] uppercase tracking-wide">
                  Interest Rate (p.a.)
                </label>
                <span className="font-mono tabular-nums text-sm font-semibold text-[#0B172A]">
                  {interestRate.toFixed(2)}%
                </span>
              </div>

              <input
                id="emi-rate-range"
                type="range"
                min={7.0}
                max={14.0}
                step={0.05}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full accent-[#C59333] cursor-pointer"
              />

              <div className="flex flex-wrap gap-1.5">
                {RATE_PRESETS.map((rate) => {
                  const active = Math.abs(interestRate - rate) < 0.01;
                  return (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setInterestRate(rate)}
                      className={`px-2 py-1 text-[11px] font-mono tabular-nums font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0B172A] border-[#0B172A] text-[#D4A74A]'
                          : 'bg-[#F8F7F4] border-[#D6CFC2] text-[#334155] hover:border-[#0B172A]'
                      }`}
                    >
                      {rate}%
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tenure */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="emi-tenure-range" className="text-xs font-semibold text-[#0B172A] uppercase tracking-wide">
                  Loan Tenure
                </label>
                <span className="font-mono tabular-nums text-sm font-semibold text-[#0B172A]">
                  {tenureYears} {tenureYears === 1 ? 'Yr' : 'Yrs'} ({tenureYears * 12} mo)
                </span>
              </div>

              <input
                id="emi-tenure-range"
                type="range"
                min={1}
                max={30}
                step={1}
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
                className="w-full accent-[#C59333] cursor-pointer"
              />

              <div className="flex flex-wrap gap-1.5">
                {TENURE_PRESETS.map((yrs) => {
                  const active = tenureYears === yrs;
                  return (
                    <button
                      key={yrs}
                      type="button"
                      onClick={() => setTenureYears(yrs)}
                      className={`px-2 py-1 text-[11px] font-mono tabular-nums font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0B172A] border-[#0B172A] text-[#D4A74A]'
                          : 'bg-[#F8F7F4] border-[#D6CFC2] text-[#334155] hover:border-[#0B172A]'
                      }`}
                    >
                      {yrs}Y
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Summary Output Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#064E3B] via-[#0B172A] to-[#1E3A8A] text-white p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div className="border-b border-white/15 pb-4">
              <div className="text-xs uppercase tracking-widest text-[#34D399] font-semibold">
                Estimated Monthly EMI
              </div>
              <div className="font-mono tabular-nums text-3xl sm:text-4xl font-semibold text-white mt-1.5">
                {formatINR(metrics.monthlyEmi)}
                <span className="text-xs font-sans font-normal text-[#CBD5E1] ml-1.5">/ month</span>
              </div>
            </div>

            {/* Breakdown rows */}
            <dl className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#E2E8F0]">Loan Principal Amount</dt>
                <dd className="font-mono tabular-nums font-semibold text-[#6EE7B7]">
                  {formatINR(metrics.principal)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#E2E8F0]">Total Interest Payable</dt>
                <dd className="font-mono tabular-nums font-semibold text-[#FBBF24]">
                  {formatINR(metrics.totalInterest)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/15">
                <dt className="text-white font-medium">Total Amount Payable</dt>
                <dd className="font-mono tabular-nums font-semibold text-white">
                  {formatINR(metrics.totalPayable)}
                </dd>
              </div>
            </dl>

            {/* Principal vs Interest Visual Bar */}
            <div className="space-y-2 pt-1">
              <div className="h-3 w-full bg-[#0F172A] flex overflow-hidden">
                <div
                  className="bg-[#10B981] transition-all duration-200"
                  style={{ width: `${metrics.principalShare}%` }}
                  aria-label={`Principal share ${metrics.principalShare}%`}
                />
                <div
                  className="bg-[#F59E0B] transition-all duration-200"
                  style={{ width: `${metrics.interestShare}%` }}
                  aria-label={`Interest share ${metrics.interestShare}%`}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#E2E8F0]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-[#10B981] inline-block" aria-hidden="true" />
                  Principal {metrics.principalShare}%
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-[#F59E0B] inline-block" aria-hidden="true" />
                  Interest {metrics.interestShare}%
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons & Disclaimer */}
          <div className="space-y-2.5 pt-2 border-t border-white/15">
            {onApplyEstimate && (
              <button
                type="button"
                onClick={() => onApplyEstimate(estimateSummary)}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-[#0F172A] text-xs font-semibold hover:from-[#FBBF24] hover:to-[#F59E0B] transition-colors cursor-pointer"
              >
                {applyButtonLabel}
              </button>
            )}

            <a
              href={whatsappLoanHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 bg-[#10B981] text-white text-xs font-semibold hover:bg-[#059669] transition-colors inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Discuss Bank Loan Options</span>
            </a>

            <p className="text-[11px] text-[#CBD5E1] leading-snug">
              Indicative EMI only. Final loan eligibility, processing fee, and interest rate depend on bank terms.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
