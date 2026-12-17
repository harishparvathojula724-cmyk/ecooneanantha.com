export type PropertyCategory = 'Open Plots' | 'Open Lands' | 'Residential Flats';

export type PropertyAvailability = 'Available' | 'Limited Units' | 'Sold Out';

export type EnquiryStatus = 'New' | 'Contacted' | 'Site Visit Scheduled' | 'Closed';

export const PROPERTY_CATEGORIES: PropertyCategory[] = [
  'Open Plots',
  'Open Lands',
  'Residential Flats',
];

export const AVAILABILITY_OPTIONS: PropertyAvailability[] = [
  'Available',
  'Limited Units',
  'Sold Out',
];

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contacted',
  'Site Visit Scheduled',
  'Closed',
];

// Verbatim constraints synchronized with firebase-blueprint.json and firestore.rules
export const VALIDATION_LIMITS = {
  property: {
    nameMin: 2,
    nameMax: 120,
    locationMin: 2,
    locationMax: 160,
    plotSizeMin: 1,
    plotSizeMax: 80,
    priceMin: 1,
    priceMax: 60,
    descriptionMin: 10,
    descriptionMax: 2000,
    imagesMin: 1,
    imagesMax: 8,
    imageUrlMax: 1000,
    highlightsMax: 8,
    highlightMax: 120,
  },
  enquiry: {
    nameMin: 2,
    nameMax: 100,
    phoneMin: 10,
    phoneMax: 16,
    phonePattern: /^[0-9+\-\s]{10,16}$/,
    emailMax: 120,
    propertyInterestMin: 2,
    propertyInterestMax: 160,
    messageMax: 1000,
    adminNotesMax: 1000,
  },
} as const;

export interface Property {
  id: string;
  name: string;
  category: PropertyCategory;
  location: string;
  plotSize: string;
  price: string;
  priceNumeric: number;
  description: string;
  availability: PropertyAvailability;
  featured: boolean;
  isLatestProject: boolean;
  images: string[];
  highlights: string[];
  createdAt?: Date | null;
  updatedAt?: Date | null;
  updatedBy?: string;
  isShowcaseFallback?: boolean;
}

export interface PropertyInput {
  name: string;
  category: PropertyCategory;
  location: string;
  plotSize: string;
  price: string;
  priceNumeric: number;
  description: string;
  availability: PropertyAvailability;
  featured: boolean;
  isLatestProject: boolean;
  images: string[];
  highlights: string[];
}

export interface Enquiry {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  propertyId: string;
  propertyInterest: string;
  message: string;
  status: EnquiryStatus;
  isReadByAdmin: boolean;
  adminNotes: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface EnquiryInput {
  customerName: string;
  phone: string;
  email: string;
  propertyId: string;
  propertyInterest: string;
  message: string;
}
