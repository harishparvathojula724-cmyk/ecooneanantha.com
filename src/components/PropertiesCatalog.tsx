import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  AVAILABILITY_OPTIONS,
  PROPERTY_CATEGORIES,
  Property,
  PropertyAvailability,
  PropertyCategory,
} from '../types';
import { PropertyCard } from './PropertyCard';

interface PropertiesCatalogProps {
  properties: Property[];
  loading: boolean;
  initialCategory?: 'All' | PropertyCategory;
  onSelectDetails: (property: Property) => void;
  onEnquire: (property: Property) => void;
}

type SortOption = 'featured' | 'available-first';

export function PropertiesCatalog({
  properties,
  loading,
  initialCategory = 'All',
  onSelectDetails,
  onEnquire,
}: PropertiesCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | PropertyCategory>(
    initialCategory
  );
  const [availabilityFilter, setAvailabilityFilter] = useState<'All' | PropertyAvailability>(
    'All'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: properties.length };
    PROPERTY_CATEGORIES.forEach((cat) => {
      counts[cat] = properties.filter((p) => p.category === cat).length;
    });
    return counts;
  }, [properties]);

  const filtered = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    const list = properties.filter((prop) => {
      const catMatch = selectedCategory === 'All' || prop.category === selectedCategory;
      const availMatch =
        availabilityFilter === 'All' || prop.availability === availabilityFilter;
      const textMatch =
        !term ||
        prop.name.toLowerCase().includes(term) ||
        prop.location.toLowerCase().includes(term) ||
        prop.description.toLowerCase().includes(term) ||
        prop.plotSize.toLowerCase().includes(term);
      return catMatch && availMatch && textMatch;
    });

    if (sortBy === 'available-first') {
      const order: Record<PropertyAvailability, number> = {
        Available: 0,
        'Limited Units': 1,
        'Sold Out': 2,
      };
      return [...list].sort((a, b) => order[a.availability] - order[b.availability]);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [properties, selectedCategory, availabilityFilter, searchQuery, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setAvailabilityFilter('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <section className="py-14 sm:py-20 bg-gradient-to-b from-[#F0FDF4]/60 via-[#FFFDF7] to-[#EFF6FF]/60 min-h-[75vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#064E3B] via-[#0B172A] to-[#1E3A8A] text-white p-8 sm:p-10 border-b-4 border-[#F59E0B] mb-10">
          <p className="inline-block px-2.5 py-1 bg-[#10B981]/20 border border-[#34D399]/60 text-xs font-semibold text-[#6EE7B7] uppercase tracking-widest mb-3">
            Karimnagar Property Portfolio
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-white leading-tight text-balance">
            Open Plots, Open Lands &amp; Residential Flats
          </h1>
          <p className="text-sm sm:text-base text-[#E2E8F0] mt-3 leading-relaxed max-w-2xl">
            Every listing includes verified location particulars, exact plot or area dimensions,
            real site documentation, and instant site visit scheduling.
          </p>
        </div>

        {/* Category Segmented Filter & Search Toolbar */}
        <div className="bg-white border border-[#CBD5E1] border-t-4 border-t-[#10B981] p-4 sm:p-5 mb-10 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            {(['All', ...PROPERTY_CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'bg-gradient-to-r from-[#064E3B] to-[#0B172A] border-[#064E3B] text-[#FBBF24]'
                      : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#334155] hover:bg-[#ECFDF5] hover:border-[#10B981] hover:text-[#065F46]'
                  }`}
                >
                  {cat === 'All' ? 'All Properties' : cat} (
                  <span className="font-mono tabular-nums">{categoryCounts[cat] ?? 0}</span>)
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1 border-t border-[#ECE8E0]">
            <div className="md:col-span-6 relative">
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by locality, project name, or plot size..."
                className="w-full pl-10 pr-4 py-2.5 bg-[#F8F7F4] border border-[#D6CFC2] text-sm text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
              />
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by availability"
                value={availabilityFilter}
                onChange={(e) =>
                  setAvailabilityFilter(e.target.value as 'All' | PropertyAvailability)
                }
                className="w-full px-3.5 py-2.5 bg-[#F8F7F4] border border-[#D6CFC2] text-sm text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
              >
                <option value="All">All Availability</option>
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Sort properties"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full px-3.5 py-2.5 bg-[#F8F7F4] border border-[#D6CFC2] text-sm text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
              >
                <option value="featured">Sort: Featured First</option>
                <option value="available-first">Sort: Available First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="bg-white border border-[#E2DDD3] h-[440px] animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#E2DDD3] p-12 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#0B172A] mb-2">
              No properties match your filters
            </h2>
            <p className="text-sm text-[#475569] mb-5">
              Try clearing your search or selecting another property category.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 bg-[#0B172A] text-white text-xs font-semibold hover:bg-[#162947] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onSelectDetails={onSelectDetails}
                onEnquire={onEnquire}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
