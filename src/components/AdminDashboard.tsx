import { useEffect, useMemo, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Bell,
  Building2,
  Check,
  Database,
  Download,
  Edit3,
  Loader2,
  LogOut,
  MessageCircle,
  Phone,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { auth, googleProvider, SUPER_ADMIN_EMAIL } from '../lib/firebase';
import {
  buildCustomerWhatsAppReplyUrl,
  formatIndianDateTime,
  parseNumericPrice,
} from '../lib/whatsapp';
import {
  checkAdminAccess,
  deleteEnquiry,
  deleteProperty,
  importShowcaseProperties,
  quickUpdateProperty,
  subscribeEnquiries,
  updateEnquiry,
} from '../services/firestoreService';
import {
  AVAILABILITY_OPTIONS,
  ENQUIRY_STATUSES,
  Enquiry,
  EnquiryStatus,
  PROPERTY_CATEGORIES,
  Property,
  PropertyAvailability,
  PropertyCategory,
} from '../types';
import { AdminPropertyModal } from './AdminPropertyModal';
import { AvailabilityLabel } from './PropertyCard';
import { PropertyImage } from './PropertyImage';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  firestoreProperties: Property[];
  propertiesLoading: boolean;
}

type AdminTab = 'overview' | 'properties' | 'enquiries';

export function AdminDashboard({
  user,
  authReady,
  firestoreProperties,
  propertiesLoading,
}: AdminDashboardProps) {
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [checkingRole, setCheckingRole] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState<boolean>(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Property management state
  const [propSearch, setPropSearch] = useState('');
  const [propCatFilter, setPropCatFilter] = useState<'All' | PropertyCategory>('All');
  const [isPropModalOpen, setIsPropModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [quickPrices, setQuickPrices] = useState<Record<string, string>>({});
  const [busyPropId, setBusyPropId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteProp, setConfirmDeleteProp] = useState<Property | null>(null);

  // Enquiry management state
  const [enqSearch, setEnqSearch] = useState('');
  const [enqStatusFilter, setEnqStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [editingEnquiry, setEditingEnquiry] = useState<Enquiry | null>(null);
  const [editCustomerName, setEditCustomerName] = useState('');
  const [editCustomerPhone, setEditCustomerPhone] = useState('');
  const [editCustomerEmail, setEditCustomerEmail] = useState('');
  const [editCustomerInterest, setEditCustomerInterest] = useState('');
  const [editAdminNotes, setEditAdminNotes] = useState('');
  const [savingEnqEdit, setSavingEnqEdit] = useState(false);
  const [confirmDeleteEnq, setConfirmDeleteEnq] = useState<Enquiry | null>(null);

  useEffect(() => {
    let active = true;
    if (!authReady) return;
    if (!user) {
      setIsAdmin(false);
      setEnquiries([]);
      return;
    }
    setCheckingRole(true);
    checkAdminAccess(user)
      .then((allowed) => {
        if (active) setIsAdmin(allowed);
      })
      .finally(() => {
        if (active) setCheckingRole(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;
    setEnquiriesLoading(true);
    const unsub = subscribeEnquiries(
      (list) => {
        setEnquiries(list);
        setEnquiriesLoading(false);
      },
      (err) => {
        setActionError(err.message);
        setEnquiriesLoading(false);
      }
    );
    return unsub;
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    const map: Record<string, string> = {};
    firestoreProperties.forEach((p) => {
      map[p.id] = p.price;
    });
    setQuickPrices(map);
  }, [firestoreProperties]);

  const unreadEnquiries = useMemo(
    () => enquiries.filter((e) => !e.isReadByAdmin),
    [enquiries]
  );

  const filteredProperties = useMemo(() => {
    const term = propSearch.trim().toLowerCase();
    return firestoreProperties.filter((p) => {
      const catMatch = propCatFilter === 'All' || p.category === propCatFilter;
      const textMatch =
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.location.toLowerCase().includes(term);
      return catMatch && textMatch;
    });
  }, [firestoreProperties, propSearch, propCatFilter]);

  const filteredEnquiries = useMemo(() => {
    const term = enqSearch.trim().toLowerCase();
    return enquiries.filter((e) => {
      const statusMatch = enqStatusFilter === 'All' || e.status === enqStatusFilter;
      const textMatch =
        !term ||
        e.customerName.toLowerCase().includes(term) ||
        e.phone.toLowerCase().includes(term) ||
        e.propertyInterest.toLowerCase().includes(term);
      return statusMatch && textMatch;
    });
  }, [enquiries, enqSearch, enqStatusFilter]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const showNotice = (msg: string) => {
    setActionError(null);
    setActionMessage(msg);
    setTimeout(() => setActionMessage(null), 4000);
  };

  const handleQuickPriceSave = async (prop: Property) => {
    if (!user) return;
    const newPrice = (quickPrices[prop.id] ?? prop.price).trim();
    if (!newPrice) return;
    setBusyPropId(prop.id);
    try {
      await quickUpdateProperty(
        prop.id,
        {
          price: newPrice,
          priceNumeric: parseNumericPrice(newPrice),
          availability: prop.availability,
        },
        user.uid
      );
      showNotice(`Updated price for "${prop.name}".`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Price update failed.');
    } finally {
      setBusyPropId(null);
    }
  };

  const handleQuickAvailabilityChange = async (
    prop: Property,
    nextStatus: PropertyAvailability
  ) => {
    if (!user) return;
    setBusyPropId(prop.id);
    try {
      await quickUpdateProperty(
        prop.id,
        {
          price: prop.price,
          priceNumeric: prop.priceNumeric,
          availability: nextStatus,
        },
        user.uid
      );
      showNotice(`Availability for "${prop.name}" set to ${nextStatus}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Availability update failed.');
    } finally {
      setBusyPropId(null);
    }
  };

  const handleSeedShowcase = async () => {
    if (!user) return;
    setSeeding(true);
    setActionError(null);
    try {
      await importShowcaseProperties(user.uid);
      showNotice('Published 6 Karimnagar showcase properties to Cloud Firestore.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to import showcase properties.');
    } finally {
      setSeeding(false);
    }
  };

  const handleConfirmDeleteProperty = async () => {
    if (!confirmDeleteProp) return;
    setBusyPropId(confirmDeleteProp.id);
    try {
      await deleteProperty(confirmDeleteProp.id);
      showNotice(`Deleted "${confirmDeleteProp.name}".`);
      setConfirmDeleteProp(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete property.');
    } finally {
      setBusyPropId(null);
    }
  };

  const handleOpenEnquiryEditor = (enq: Enquiry) => {
    setEditingEnquiry(enq);
    setEditCustomerName(enq.customerName);
    setEditCustomerPhone(enq.phone);
    setEditCustomerEmail(enq.email);
    setEditCustomerInterest(enq.propertyInterest);
    setEditAdminNotes(enq.adminNotes);
  };

  const handleSaveEnquiryEditor = async () => {
    if (!editingEnquiry) return;
    setSavingEnqEdit(true);
    try {
      await updateEnquiry(editingEnquiry.id, {
        customerName: editCustomerName,
        phone: editCustomerPhone,
        email: editCustomerEmail,
        propertyInterest: editCustomerInterest,
        adminNotes: editAdminNotes,
        isReadByAdmin: true,
      });
      setEditingEnquiry(null);
      showNotice('Customer record and notes updated.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update customer details.');
    } finally {
      setSavingEnqEdit(false);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Date & Time (IST)',
      'Customer Name',
      'Phone',
      'Email',
      'Property Interest',
      'Status',
      'Message',
      'Admin Notes',
    ];
    const rows = filteredEnquiries.map((e) => [
      formatIndianDateTime(e.createdAt),
      e.customerName,
      e.phone,
      e.email,
      e.propertyInterest,
      e.status,
      e.message.replace(/\n/g, ' '),
      e.adminNotes.replace(/\n/g, ' '),
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `anantha-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Loading auth state
  if (!authReady || checkingRole) {
    return (
      <section className="min-h-[75vh] bg-[#F8F7F4] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-[#0B172A]">
          <Loader2 className="w-5 h-5 animate-spin text-[#8C6214]" aria-hidden="true" />
          <span>Verifying secure admin session...</span>
        </div>
      </section>
    );
  }

  // Unauthenticated Sign-In Screen
  if (!user) {
    return (
      <section className="min-h-[75vh] bg-[#F8F7F4] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E2DDD3] p-8 sm:p-10">
          <div className="w-11 h-11 bg-[#0B172A] text-[#C59333] flex items-center justify-center mb-6">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold text-[#8C6214] uppercase tracking-wider mb-1">
            ANANTHA DEVELOPERS &amp; REALTY
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#0B172A] mb-3">
            Admin Console Login
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed mb-6">
            Sign in with your authorized Google account to manage Karimnagar property listings,
            upload photographs, update prices, and review customer enquiries.
          </p>

          {authError && (
            <div
              role="alert"
              className="mb-4 p-3 bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]"
            >
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={signingIn}
            className="w-full py-3 px-5 bg-[#0B172A] text-white text-sm font-semibold hover:bg-[#162947] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {signingIn && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}</span>
          </button>
        </div>
      </section>
    );
  }

  // Authenticated but unauthorized email
  if (!isAdmin) {
    return (
      <section className="min-h-[75vh] bg-[#F8F7F4] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white border border-[#E2DDD3] p-8 sm:p-10">
          <div className="w-11 h-11 bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center mb-6">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#0B172A] mb-2">
            Admin Access Required
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed mb-4">
            Signed in as <span className="font-semibold text-[#0B172A]">{user.email}</span>, which
            does not have administrator permissions for Anantha Developers &amp; Realty.
          </p>
          <p className="text-xs text-[#64748B] mb-6">
            Please sign in with the authorized business Google account ({SUPER_ADMIN_EMAIL}).
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="px-5 py-2.5 bg-[#0B172A] text-white text-xs font-semibold hover:bg-[#162947] inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out &amp; Switch Account</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[82vh] bg-[#F8F7F4] text-[#0B172A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Breadcrumb & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E2DDD3]">
          <div>
            <p className="text-xs font-semibold text-[#8C6214]">
              Admin Workspace · {user.email}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B172A]">
              Anantha Management Console
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditingProperty(null);
                setIsPropModalOpen(true);
              }}
              className="px-4 py-2.5 bg-[#0B172A] text-white text-xs font-semibold hover:bg-[#162947] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#C59333]" aria-hidden="true" />
              <span>Add Property</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2.5 border border-[#D6CFC2] bg-white text-xs font-semibold text-[#334155] hover:border-[#0B172A] hover:text-[#0B172A] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 py-5 border-b border-[#E2DDD3]">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 text-xs font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-[#0B172A] text-[#D4A74A]'
                : 'bg-white border border-[#E2DDD3] text-[#334155] hover:text-[#0B172A]'
            }`}
          >
            <Bell className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Overview &amp; Notifications ({unreadEnquiries.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('properties')}
            className={`px-4 py-2 text-xs font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer ${
              activeTab === 'properties'
                ? 'bg-[#0B172A] text-[#D4A74A]'
                : 'bg-white border border-[#E2DDD3] text-[#334155] hover:text-[#0B172A]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Properties ({firestoreProperties.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('enquiries')}
            className={`px-4 py-2 text-xs font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer ${
              activeTab === 'enquiries'
                ? 'bg-[#0B172A] text-[#D4A74A]'
                : 'bg-white border border-[#E2DDD3] text-[#334155] hover:text-[#0B172A]'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Customer Enquiries ({enquiries.length})</span>
          </button>
        </div>

        {/* Action Feedback */}
        {actionMessage && (
          <div
            role="status"
            className="mt-5 p-3.5 bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-semibold text-[#065F46] flex items-center gap-2"
          >
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{actionMessage}</span>
          </div>
        )}
        {actionError && (
          <div
            role="alert"
            className="mt-5 p-3.5 bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#991B1B]"
          >
            {actionError}
          </div>
        )}

        {/* TAB 1: OVERVIEW & NOTIFICATIONS */}
        {activeTab === 'overview' && (
          <div className="py-6 space-y-8">
            {/* KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E2DDD3] p-5">
                <div className="text-xs text-[#64748B] font-medium mb-1">
                  Live Firestore Properties
                </div>
                <div className="font-mono text-3xl font-semibold text-[#0B172A] tabular-nums">
                  {firestoreProperties.length}
                </div>
              </div>
              <div className="bg-white border border-[#E2DDD3] p-5">
                <div className="text-xs text-[#64748B] font-medium mb-1">
                  Available / Limited Listings
                </div>
                <div className="font-mono text-3xl font-semibold text-[#15803D] tabular-nums">
                  {firestoreProperties.filter((p) => p.availability !== 'Sold Out').length}
                </div>
              </div>
              <div className="bg-white border border-[#E2DDD3] p-5">
                <div className="text-xs text-[#64748B] font-medium mb-1">Total Enquiries</div>
                <div className="font-mono text-3xl font-semibold text-[#0B172A] tabular-nums">
                  {enquiries.length}
                </div>
              </div>
              <div className="bg-white border border-[#E2DDD3] p-5">
                <div className="text-xs text-[#64748B] font-medium mb-1">
                  Unread Notifications
                </div>
                <div className="font-mono text-3xl font-semibold text-[#B45309] tabular-nums">
                  {unreadEnquiries.length}
                </div>
              </div>
            </div>

            {/* Seed Prompt if Firestore properties empty */}
            {!propertiesLoading && firestoreProperties.length === 0 && (
              <div className="bg-[#0B172A] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#D4A74A]">
                    Initialize Your Live Property Catalog
                  </h2>
                  <p className="text-sm text-[#CBD5E1] mt-1">
                    Publish the 6 curated Karimnagar Open Plots, Open Lands, and Residential Flats
                    into Cloud Firestore so you can edit prices, photos, and availability directly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSeedShowcase}
                  disabled={seeding}
                  className="px-5 py-3 bg-[#C59333] text-[#0B172A] text-xs font-semibold hover:bg-[#D4A74A] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {seeding ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Database className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{seeding ? 'Publishing...' : 'Publish Showcase Properties'}</span>
                </button>
              </div>
            )}

            {/* Live Admin Notifications */}
            <div className="bg-white border border-[#E2DDD3]">
              <div className="px-6 py-4 border-b border-[#E2DDD3] flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#0B172A]">
                    Live Enquiry Notifications
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    New customer submissions appear here automatically in real time.
                  </p>
                </div>
                {unreadEnquiries.length > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      await Promise.all(
                        unreadEnquiries.map((e) => updateEnquiry(e.id, { isReadByAdmin: true }))
                      );
                      showNotice('All notifications marked as read.');
                    }}
                    className="text-xs font-semibold text-[#8C6214] hover:text-[#0B172A] underline underline-offset-4 cursor-pointer"
                  >
                    Mark All Read
                  </button>
                )}
              </div>

              {enquiriesLoading ? (
                <div className="p-8 text-center text-sm text-[#64748B]">
                  Loading live notifications...
                </div>
              ) : unreadEnquiries.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm text-[#475569]">
                    No unread enquiry notifications right now.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('enquiries')}
                    className="mt-3 text-xs font-semibold text-[#8C6214] underline underline-offset-4 cursor-pointer"
                  >
                    View all {enquiries.length} enquiries
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#ECE8E0]">
                  {unreadEnquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#FFFDF8]"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#8C6214] font-semibold">
                          <span>New Enquiry</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums text-[#64748B]">
                            {formatIndianDateTime(enq.createdAt)}
                          </span>
                        </div>
                        <div className="text-base font-semibold text-[#0B172A]">
                          {enq.customerName}{' '}
                          <span className="font-mono text-sm font-normal text-[#475569] tabular-nums">
                            ({enq.phone})
                          </span>
                        </div>
                        <p className="text-sm text-[#334155]">
                          Interested in <span className="font-semibold">{enq.propertyInterest}</span>
                          {enq.message ? ` — "${enq.message}"` : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                          href={buildCustomerWhatsAppReplyUrl(
                            enq.phone,
                            `Namaste ${enq.customerName}, thank you for contacting Anantha Developers & Realty regarding ${enq.propertyInterest}. How may we assist you with site visit details?`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 bg-[#C59333] text-[#0B172A] text-xs font-semibold hover:bg-[#D4A74A] inline-flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>WhatsApp Reply</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => updateEnquiry(enq.id, { isReadByAdmin: true })}
                          className="px-3.5 py-2 border border-[#D6CFC2] bg-white text-xs font-semibold text-[#0B172A] hover:border-[#0B172A] cursor-pointer"
                        >
                          Mark Read
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: PROPERTIES MANAGER */}
        {activeTab === 'properties' && (
          <div className="py-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={propSearch}
                  onChange={(e) => setPropSearch(e.target.value)}
                  placeholder="Search properties by name or location..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#D6CFC2] text-sm text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', ...PROPERTY_CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPropCatFilter(cat)}
                    className={`px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      propCatFilter === cat
                        ? 'bg-[#0B172A] text-white'
                        : 'bg-white border border-[#E2DDD3] text-[#334155] hover:border-[#0B172A]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {firestoreProperties.length === 0 ? (
              <div className="bg-white border border-[#E2DDD3] p-10 text-center space-y-4">
                <p className="text-sm text-[#475569]">
                  No properties are saved in Cloud Firestore yet. Add your first property or publish
                  the 6 showcase properties.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProperty(null);
                      setIsPropModalOpen(true);
                    }}
                    className="px-5 py-2.5 bg-[#0B172A] text-white text-xs font-semibold hover:bg-[#162947] cursor-pointer"
                  >
                    + Add New Property
                  </button>
                  <button
                    type="button"
                    onClick={handleSeedShowcase}
                    disabled={seeding}
                    className="px-5 py-2.5 bg-[#C59333] text-[#0B172A] text-xs font-semibold hover:bg-[#D4A74A] cursor-pointer"
                  >
                    {seeding ? 'Publishing...' : 'Publish Showcase Properties'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-[#E2DDD3] overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2DDD3] bg-[#F8F7F4] text-[11px] font-semibold text-[#475569] uppercase tracking-wider">
                      <th className="py-3.5 px-4">Property</th>
                      <th className="py-3.5 px-4">Category &amp; Size</th>
                      <th className="py-3.5 px-4">Quick Price Edit</th>
                      <th className="py-3.5 px-4">Availability</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECE8E0] text-sm">
                    {filteredProperties.map((prop) => (
                      <tr key={prop.id} className="hover:bg-[#F8F7F4]/60">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-16 h-12 shrink-0 bg-[#0B172A] overflow-hidden border border-[#E2DDD3]">
                              <PropertyImage
                                src={prop.images[0]}
                                alt={prop.name}
                                titleFallback={prop.name}
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-[#0B172A] truncate max-w-[220px]">
                                {prop.name}
                              </div>
                              <div className="text-xs text-[#64748B] truncate max-w-[220px]">
                                {prop.location}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-medium text-[#8C6214] text-xs">{prop.category}</div>
                          <div className="text-xs text-[#334155] tabular-nums mt-0.5">
                            {prop.plotSize}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              aria-label={`Price for ${prop.name}`}
                              value={quickPrices[prop.id] ?? prop.price}
                              onChange={(e) =>
                                setQuickPrices((prev) => ({ ...prev, [prop.id]: e.target.value }))
                              }
                              className="w-32 px-2.5 py-1.5 border border-[#D6CFC2] text-xs font-mono tabular-nums text-[#0B172A] bg-white focus:outline-none focus:border-[#0B172A]"
                            />
                            <button
                              type="button"
                              disabled={busyPropId === prop.id}
                              onClick={() => handleQuickPriceSave(prop)}
                              className="px-2.5 py-1.5 bg-[#0B172A] text-white text-xs font-semibold hover:bg-[#162947] cursor-pointer"
                            >
                              Save
                            </button>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <select
                            aria-label={`Availability for ${prop.name}`}
                            value={prop.availability}
                            disabled={busyPropId === prop.id}
                            onChange={(e) =>
                              handleQuickAvailabilityChange(
                                prop,
                                e.target.value as PropertyAvailability
                              )
                            }
                            className="px-2.5 py-1.5 border border-[#D6CFC2] bg-white text-xs font-medium text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
                          >
                            {AVAILABILITY_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                          <div className="mt-1">
                            <AvailabilityLabel status={prop.availability} />
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProperty(prop);
                                setIsPropModalOpen(true);
                              }}
                              className="px-3 py-1.5 border border-[#D6CFC2] text-xs font-semibold text-[#0B172A] hover:border-[#0B172A] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProp(prop)}
                              className="px-3 py-1.5 border border-[#FECACA] text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CUSTOMER ENQUIRIES */}
        {activeTab === 'enquiries' && (
          <div className="py-6 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={enqSearch}
                  onChange={(e) => setEnqSearch(e.target.value)}
                  placeholder="Search by customer name, phone, or property..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#D6CFC2] text-sm text-[#0B172A] focus:outline-none focus:border-[#0B172A]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(['All', ...ENQUIRY_STATUSES] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setEnqStatusFilter(status)}
                    className={`px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      enqStatusFilter === status
                        ? 'bg-[#0B172A] text-white'
                        : 'bg-white border border-[#E2DDD3] text-[#334155] hover:border-[#0B172A]'
                    }`}
                  >
                    {status}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredEnquiries.length === 0}
                  className="px-3.5 py-2 border border-[#0B172A] text-xs font-semibold text-[#0B172A] hover:bg-[#0B172A] hover:text-white disabled:opacity-40 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {enquiriesLoading ? (
              <div className="bg-white border border-[#E2DDD3] p-10 text-center text-sm text-[#64748B]">
                Loading customer enquiries...
              </div>
            ) : filteredEnquiries.length === 0 ? (
              <div className="bg-white border border-[#E2DDD3] p-10 text-center text-sm text-[#475569]">
                No customer enquiries match the current filter.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEnquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className={`bg-white border p-5 sm:p-6 ${
                      !enq.isReadByAdmin ? 'border-[#C59333]' : 'border-[#E2DDD3]'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                          <span className="font-mono tabular-nums">
                            {formatIndianDateTime(enq.createdAt)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#8C6214]">
                            {enq.propertyInterest}
                          </span>
                          {!enq.isReadByAdmin && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#B45309]">Unread Alert</span>
                            </>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          <h3 className="font-display text-2xl font-semibold text-[#0B172A]">
                            {enq.customerName}
                          </h3>
                          <a
                            href={`tel:${enq.phone}`}
                            className="inline-flex items-center gap-1.5 text-sm font-mono tabular-nums text-[#0B172A] hover:text-[#8C6214]"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#8C6214]" aria-hidden="true" />
                            <span>{enq.phone}</span>
                          </a>
                          {enq.email && (
                            <span className="text-xs text-[#475569]">{enq.email}</span>
                          )}
                        </div>

                        {enq.message && (
                          <p className="text-sm text-[#334155] leading-relaxed">
                            “{enq.message}”
                          </p>
                        )}

                        {enq.adminNotes && (
                          <div className="text-xs text-[#475569] bg-[#F8F7F4] border border-[#E2DDD3] px-3 py-2">
                            <span className="font-semibold text-[#0B172A]">Admin Note: </span>
                            {enq.adminNotes}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <select
                          aria-label={`Status for ${enq.customerName}`}
                          value={enq.status}
                          onChange={(e) =>
                            updateEnquiry(enq.id, {
                              status: e.target.value as EnquiryStatus,
                              isReadByAdmin: true,
                            })
                          }
                          className="px-3 py-2 border border-[#D6CFC2] bg-white text-xs font-semibold text-[#0B172A]"
                        >
                          {ENQUIRY_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>

                        <a
                          href={buildCustomerWhatsAppReplyUrl(
                            enq.phone,
                            `Namaste ${enq.customerName}, regarding your enquiry for ${enq.propertyInterest} with Anantha Developers & Realty, Karimnagar.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 bg-[#C59333] text-[#0B172A] text-xs font-semibold hover:bg-[#D4A74A] inline-flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => handleOpenEnquiryEditor(enq)}
                          className="px-3 py-2 border border-[#D6CFC2] text-xs font-semibold text-[#0B172A] hover:border-[#0B172A] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Edit Info</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setConfirmDeleteEnq(enq)}
                          className="px-3 py-2 border border-[#FECACA] text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Property Modal */}
      <AdminPropertyModal
        isOpen={isPropModalOpen}
        editingProperty={editingProperty}
        adminUid={user.uid}
        onClose={() => setIsPropModalOpen(false)}
        onSaved={() => showNotice('Property catalog saved to Cloud Firestore.')}
      />

      {/* Edit Customer Info & Notes Modal */}
      {editingEnquiry && (
        <div
          className="fixed inset-0 z-50 bg-[#0B172A]/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#D6CFC2] max-w-lg w-full p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold text-[#0B172A]">
              Manage Customer Information
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={editCustomerName}
                  onChange={(e) => setEditCustomerName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#D6CFC2] text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">Phone</label>
                  <input
                    type="text"
                    value={editCustomerPhone}
                    onChange={(e) => setEditCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-[#D6CFC2] text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">Email</label>
                  <input
                    type="email"
                    value={editCustomerEmail}
                    onChange={(e) => setEditCustomerEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-[#D6CFC2] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Property Interest
                </label>
                <input
                  type="text"
                  value={editCustomerInterest}
                  onChange={(e) => setEditCustomerInterest(e.target.value)}
                  className="w-full px-3 py-2 border border-[#D6CFC2] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Internal Follow-up Notes
                </label>
                <textarea
                  rows={3}
                  value={editAdminNotes}
                  onChange={(e) => setEditAdminNotes(e.target.value)}
                  placeholder="Record site visit feedback, budget discussion, or callback schedule..."
                  className="w-full px-3 py-2 border border-[#D6CFC2] text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingEnquiry(null)}
                className="px-4 py-2 border border-[#D6CFC2] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingEnqEdit}
                onClick={handleSaveEnquiryEditor}
                className="px-5 py-2 bg-[#0B172A] text-white text-xs font-semibold hover:bg-[#162947] cursor-pointer"
              >
                {savingEnqEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Property Modal */}
      {confirmDeleteProp && (
        <div
          className="fixed inset-0 z-50 bg-[#0B172A]/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#D6CFC2] max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold text-[#0B172A]">
              Delete Property?
            </h3>
            <p className="text-sm text-[#475569]">
              Are you sure you want to permanently remove{' '}
              <span className="font-semibold text-[#0B172A]">{confirmDeleteProp.name}</span> from
              your catalog?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteProp(null)}
                className="px-4 py-2 border border-[#D6CFC2] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyPropId === confirmDeleteProp.id}
                onClick={handleConfirmDeleteProperty}
                className="px-4 py-2 bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B] cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Enquiry Modal */}
      {confirmDeleteEnq && (
        <div
          className="fixed inset-0 z-50 bg-[#0B172A]/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#D6CFC2] max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold text-[#0B172A]">
              Delete Customer Enquiry?
            </h3>
            <p className="text-sm text-[#475569]">
              Remove the enquiry from{' '}
              <span className="font-semibold text-[#0B172A]">{confirmDeleteEnq.customerName}</span>?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteEnq(null)}
                className="px-4 py-2 border border-[#D6CFC2] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteEnquiry(confirmDeleteEnq.id);
                  setConfirmDeleteEnq(null);
                  showNotice('Customer enquiry deleted.');
                }}
                className="px-4 py-2 bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B] cursor-pointer"
              >
                Delete Enquiry
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
