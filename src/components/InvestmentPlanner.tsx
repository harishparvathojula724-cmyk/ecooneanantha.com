import { useMemo, useState } from 'react';
import {
  ArrowRight,
  GraduationCap,
  Landmark,
  MessageCircle,
  ShieldCheck,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/whatsapp';

interface InvestmentPlannerProps {
  onEnquireInvestment?: (summary: string) => void;
}

interface GoalOption {
  id: 'children' | 'legacy' | 'nri';
  title: string;
  subtitle: string;
  assetMatch: string;
  defaultBudget: number;
  defaultYears: number;
  accentBorder: string;
  badgeClass: string;
  icon: typeof GraduationCap;
}

const GOAL_OPTIONS: GoalOption[] = [
  {
    id: 'children',
    title: "Children's Future & Education Reserve",
    subtitle:
      'Secure a DTCP & TG RERA approved Eco One open plot today as a tangible asset for higher education, marriage, or a first family home.',
    assetMatch: 'Eco One Open Plots (180 – 220 Sq. Yards)',
    defaultBudget: 2500000,
    defaultYears: 15,
    accentBorder: 'border-t-4 border-t-[#10B981]',
    badgeClass: 'bg-[#ECFDF5] border-[#6EE7B7] text-[#065F46]',
    icon: GraduationCap,
  },
  {
    id: 'legacy',
    title: 'Multi-Generation Family Land Legacy',
    subtitle:
      'Acquire clear-passbook highway frontage land along the Karimnagar–Hyderabad corridor designed for long-term capital preservation across generations.',
    assetMatch: 'Highway Open Lands & Corner Plots',
    defaultBudget: 4500000,
    defaultYears: 20,
    accentBorder: 'border-t-4 border-t-[#F59E0B]',
    badgeClass: 'bg-[#FFFBEB] border-[#FCD34D] text-[#92400E]',
    icon: Landmark,
  },
  {
    id: 'nri',
    title: 'NRI & Long-Term Wealth Asset',
    subtitle:
      'Gated venture plots with 24/7 compound security, zero-maintenance land holding, spot registration, and clear link deeds.',
    assetMatch: '60ft Boulevard & Park-Facing Plots',
    defaultBudget: 3000000,
    defaultYears: 10,
    accentBorder: 'border-t-4 border-t-[#0284C7]',
    badgeClass: 'bg-[#E0F2FE] border-[#7DD3FC] text-[#075985]',
    icon: Sprout,
  },
];

const HORIZON_PRESETS = [5, 10, 15, 20, 25];
const GROWTH_PRESETS = [8, 10, 12, 14];

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function InvestmentPlanner({ onEnquireInvestment }: InvestmentPlannerProps) {
  const [selectedGoalId, setSelectedGoalId] = useState<GoalOption['id']>('children');
  const [budget, setBudget] = useState<number>(2500000);
  const [years, setYears] = useState<number>(15);
  const [annualRate, setAnnualRate] = useState<number>(10);

  const selectedGoal = useMemo(
    () => GOAL_OPTIONS.find((g) => g.id === selectedGoalId) ?? GOAL_OPTIONS[0],
    [selectedGoalId]
  );

  const projection = useMemo(() => {
    const projectedValue = budget * Math.pow(1 + annualRate / 100, years);
    const totalGain = Math.max(0, projectedValue - budget);
    const multiple = budget > 0 ? projectedValue / budget : 1;
    const targetYear = new Date().getFullYear() + years;
    const baseShare =
      projectedValue > 0 ? Math.min(100, Math.max(5, Math.round((budget / projectedValue) * 100))) : 100;
    const gainShare = Math.max(0, 100 - baseShare);

    return {
      projectedValue,
      totalGain,
      multiple,
      targetYear,
      baseShare,
      gainShare,
    };
  }, [budget, annualRate, years]);

  const handleSelectGoal = (goal: GoalOption) => {
    setSelectedGoalId(goal.id);
    setBudget(goal.defaultBudget);
    setYears(goal.defaultYears);
  };

  const summaryText = `Future-Generation Investment Inquiry — Goal: ${selectedGoal.title} (${selectedGoal.assetMatch}). Planned Budget: ${formatINR(budget)}, Holding Horizon: ${years} Years (until ${projection.targetYear}), Illustrative Growth Assumption: ${annualRate}% p.a. Please share available clear-title plot options in Karimnagar.`;

  const whatsappHref = buildWhatsAppUrl(
    `Hello Anantha Developers & Realty, I would like to explore future-generation land investment options.\n${summaryText}`
  );

  return (
    <section
      id="future-investments"
      className="py-16 sm:py-24 bg-gradient-to-b from-[#FFFBEB]/60 via-[#F0FDF4]/70 to-[#EFF6FF]/60 border-t border-[#CBD5E1]/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="inline-block px-2.5 py-1 bg-[#FFFBEB] border border-[#FCD34D] text-xs font-semibold text-[#92400E] uppercase tracking-widest">
              Generational Wealth &amp; Future Planning
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B172A] leading-tight text-balance">
              Land Investment Options for Your Future Generation
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Build lasting family wealth with clear-title DTCP &amp; TG RERA plots and highway
              land in Karimnagar&apos;s high-growth corridor — zero recurring upkeep, full
              inheritance clarity, and flexible holding horizons.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-[#6EE7B7] text-xs font-semibold text-[#065F46] shrink-0">
            <ShieldCheck className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
            <span>100% Clear Link Deeds · Easy Family Inheritance</span>
          </div>
        </div>

        {/* 3 Investment Option Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {GOAL_OPTIONS.map((goal) => {
            const Icon = goal.icon;
            const active = selectedGoalId === goal.id;
            return (
              <button
                key={goal.id}
                type="button"
                onClick={() => handleSelectGoal(goal)}
                className={`text-left bg-white border p-6 flex flex-col justify-between transition-all cursor-pointer ${
                  goal.accentBorder
                } ${
                  active
                    ? 'border-[#0B172A] shadow-lg ring-2 ring-[#10B981]/50 -translate-y-0.5'
                    : 'border-[#CBD5E1] hover:shadow-md hover:-translate-y-0.5'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className={`p-2.5 border ${goal.badgeClass}`}>
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider border ${
                        active
                          ? 'bg-[#0B172A] border-[#0B172A] text-[#FBBF24]'
                          : goal.badgeClass
                      }`}
                    >
                      {active ? 'Selected Goal' : `${goal.defaultYears}-Yr Horizon`}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-semibold text-[#0B172A] leading-snug">
                    {goal.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    {goal.subtitle}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-xs font-semibold text-[#065F46]">
                  <span className="truncate">{goal.assetMatch}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Future-Generation Wealth Projection Tool */}
        <div className="bg-white border border-[#CBD5E1] border-t-4 border-t-[#10B981] shadow-sm p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Controls */}
            <div className="lg:col-span-7 space-y-6">
              <div className="border-b border-[#E2E8F0] pb-4">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] uppercase tracking-widest mb-1">
                  <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Future Value Scenario Planner</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B172A]">
                  {selectedGoal.title}
                </h3>
                <p className="text-xs text-[#64748B] mt-1">
                  Recommended Asset: <strong className="text-[#0B172A]">{selectedGoal.assetMatch}</strong>
                </p>
              </div>

              {/* Investment Budget Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="inv-budget-range"
                    className="text-xs font-semibold text-[#0B172A] uppercase tracking-wide"
                  >
                    Initial Plot / Land Budget
                  </label>
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#065F46]">
                    {formatINR(budget)}
                  </span>
                </div>
                <input
                  id="inv-budget-range"
                  type="range"
                  min={1000000}
                  max={20000000}
                  step={100000}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full accent-[#10B981] cursor-pointer"
                />
                <div className="flex flex-wrap justify-between items-center gap-2 text-[11px] font-mono tabular-nums text-[#64748B]">
                  <span>₹10L — ₹2Cr</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[1500000, 2500000, 4000000, 6000000, 10000000].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setBudget(val)}
                        className={`px-2 py-0.5 border text-[11px] cursor-pointer transition-colors ${
                          budget === val
                            ? 'bg-[#064E3B] border-[#064E3B] text-[#FBBF24]'
                            : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#334155] hover:border-[#10B981]'
                        }`}
                      >
                        {val >= 10000000 ? '₹1Cr' : `₹${val / 100000}L`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Horizon & Growth Assumption */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="inv-years-range"
                      className="text-xs font-semibold text-[#0B172A] uppercase tracking-wide"
                    >
                      Holding Horizon
                    </label>
                    <span className="font-mono tabular-nums text-sm font-semibold text-[#0B172A]">
                      {years} Years ({projection.targetYear})
                    </span>
                  </div>
                  <input
                    id="inv-years-range"
                    type="range"
                    min={5}
                    max={30}
                    step={1}
                    value={years}
                    onChange={(e) => setYears(Number(e.target.value))}
                    className="w-full accent-[#10B981] cursor-pointer"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {HORIZON_PRESETS.map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setYears(yr)}
                        className={`px-2 py-1 text-[11px] font-mono tabular-nums border cursor-pointer transition-colors ${
                          years === yr
                            ? 'bg-[#064E3B] border-[#064E3B] text-[#FBBF24]'
                            : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#334155] hover:border-[#10B981]'
                        }`}
                      >
                        {yr}Y
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="inv-rate-range"
                      className="text-xs font-semibold text-[#0B172A] uppercase tracking-wide"
                    >
                      Assumed Appreciation
                    </label>
                    <span className="font-mono tabular-nums text-sm font-semibold text-[#B45309]">
                      {annualRate}% / yr
                    </span>
                  </div>
                  <input
                    id="inv-rate-range"
                    type="range"
                    min={6}
                    max={15}
                    step={1}
                    value={annualRate}
                    onChange={(e) => setAnnualRate(Number(e.target.value))}
                    className="w-full accent-[#F59E0B] cursor-pointer"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {GROWTH_PRESETS.map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setAnnualRate(rate)}
                        className={`px-2 py-1 text-[11px] font-mono tabular-nums border cursor-pointer transition-colors ${
                          annualRate === rate
                            ? 'bg-[#0B172A] border-[#0B172A] text-[#FBBF24]'
                            : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#334155] hover:border-[#F59E0B]'
                        }`}
                      >
                        {rate}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Output Card */}
            <div className="lg:col-span-5 bg-gradient-to-br from-[#064E3B] via-[#0B172A] to-[#1E3A8A] text-white p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="border-b border-white/15 pb-4">
                  <div className="text-xs uppercase tracking-widest text-[#34D399] font-semibold">
                    Illustrative Value by {projection.targetYear}
                  </div>
                  <div className="font-mono tabular-nums text-3xl sm:text-4xl font-semibold text-white mt-1.5">
                    {formatINR(projection.projectedValue)}
                  </div>
                  <div className="text-xs font-mono tabular-nums text-[#FBBF24] mt-1">
                    {projection.multiple.toFixed(1)}× Initial Value over {years} Years
                  </div>
                </div>

                <dl className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#E2E8F0]">Initial Land Capital</dt>
                    <dd className="font-mono tabular-nums font-semibold text-white">
                      {formatINR(budget)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[#E2E8F0]">Projected Value Gain</dt>
                    <dd className="font-mono tabular-nums font-semibold text-[#6EE7B7]">
                      +{formatINR(projection.totalGain)}
                    </dd>
                  </div>
                </dl>

                <div className="space-y-2 pt-1">
                  <div className="h-3 w-full bg-[#0F172A] flex overflow-hidden">
                    <div
                      className="bg-[#38BDF8] transition-all duration-200"
                      style={{ width: `${projection.baseShare}%` }}
                    />
                    <div
                      className="bg-[#10B981] transition-all duration-200"
                      style={{ width: `${projection.gainShare}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#E2E8F0]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-[#38BDF8] inline-block" aria-hidden="true" />
                      Principal {projection.baseShare}%
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-[#10B981] inline-block" aria-hidden="true" />
                      Growth {projection.gainShare}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-white/15">
                {onEnquireInvestment && (
                  <button
                    type="button"
                    onClick={() => onEnquireInvestment(summaryText)}
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-[#0F172A] text-xs font-semibold hover:from-[#FBBF24] hover:to-[#F59E0B] transition-colors cursor-pointer"
                  >
                    Request Future-Gen Plot Options
                  </button>
                )}

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 bg-[#10B981] text-white text-xs font-semibold hover:bg-[#059669] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Discuss Generational Investment</span>
                </a>

                <p className="text-[11px] text-[#CBD5E1] leading-snug">
                  Illustrative projection using your selected assumption ({annualRate}% p.a.). Actual
                  land appreciation depends on market &amp; infrastructure growth.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
