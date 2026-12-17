import { Property } from '../types';

export const HERO_BANNER_IMAGE =
  '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.35_AM_e258e019.jpeg';

export const REAL_SITE_VIDEO =
  '/assets/aistudio/WhatsApp_Video_2026-12-01_at_8.29.38_AM_8b2455b1.mp4';

export const ECO_ONE_BROCHURE_PDF =
  '/assets/aistudio/Eco_Brounchers_02_7bda769a.pdf';

export const ECO_ONE_MASTER_LAYOUT_IMAGE =
  '/assets/aistudio/WhatsApp_Image_2026-12-15_at_9.52.50_PM_599b3b3b.jpeg';

export const ECO_ONE_VILLA_PLANS_IMAGE =
  '/assets/aistudio/WhatsApp_Image_2026-12-12_at_7.22.15_AM_e973968d.jpeg';

export const ECO_ONE_TOTAL_PLOTS = 121;

export const ECO_ONE_SOLD_PLOTS: readonly number[] = [
  23, 26, 27, 32, 33, 38, 39, 42, 43, 44, 45, 46, 47, 48, 78, 79, 86, 89, 92, 110, 111,
];

export const ECO_ONE_MORTGAGE_PLOTS: readonly number[] = [1, 2, 3, 4, 5, 6];

export const ECO_ONE_BLOCKED_PLOTS: readonly number[] = [
  15, 100, 101, 102, 103, 104, 105, 106,
];

export const ECO_ONE_AVAILABLE_COUNT =
  ECO_ONE_TOTAL_PLOTS -
  ECO_ONE_SOLD_PLOTS.length -
  ECO_ONE_MORTGAGE_PLOTS.length -
  ECO_ONE_BLOCKED_PLOTS.length;

export interface SiteMediaItem {
  url: string;
  caption: string;
  category: string;
}

export const REAL_SITE_GALLERY: SiteMediaItem[] = [
  {
    url: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.35_AM_e258e019.jpeg',
    caption: '60ft Main Avenue with Landscaped Median Palms & LED Street Lighting',
    category: 'Eco One · Nustulapur, Karimnagar',
  },
  {
    url: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.26_AM_5725e059.jpeg',
    caption: 'Completed CC Internal Roads with Painted Curbs & Compound Perimeter',
    category: 'Eco One · Nustulapur, Karimnagar',
  },
  {
    url: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.34_AM_7cb6e1a5.jpeg',
    caption: 'Divided Boulevard Entrance & Overhead Street Illumination',
    category: 'Eco One · Nustulapur, Karimnagar',
  },
  {
    url: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.31_AM_92851cd3.jpeg',
    caption: 'Double-Arm LED Street Light Poles & Avenue Palm Plantation',
    category: 'Eco One · Nustulapur, Karimnagar',
  },
  {
    url: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.36_AM_6b75baa2.jpeg',
    caption: 'Children’s Park Stainless-Steel Railing & Painted Curbs',
    category: 'Eco One · Nustulapur, Karimnagar',
  },
  {
    url: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.39_AM_52d7a6c6.jpeg',
    caption: 'Individual Plot Drinking Water Tap Connections & Avenue Trees',
    category: 'Eco One · Nustulapur, Karimnagar',
  },
  {
    url: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.27_AM_d7406f02.jpeg',
    caption: 'Demarcated Residential Plots with Underground Drainage & Water Lines',
    category: 'Eco One · Nustulapur, Karimnagar',
  },
  {
    url: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.32_AM_3a0378af.jpeg',
    caption: 'Ready-to-Build Corner Plots & Shaded Green Belt',
    category: 'Eco One · Nustulapur, Karimnagar',
  },
  {
    url: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.43_AM_5656070e.jpeg',
    caption: 'Park Seating Area & Mature Avenue Trees Inside Venture',
    category: 'Eco One · Nustulapur, Karimnagar',
  },
  {
    url: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.33_AM_37f81e21.jpeg',
    caption: 'Installed Electricity Distribution Poles & Corner Plot Curbs',
    category: 'Eco One · Nustulapur, Karimnagar',
  },
  {
    url: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.37_AM_cf131a65.jpeg',
    caption: 'Landscaped Open Space & Walking Track Corridor',
    category: 'Eco One · Nustulapur, Karimnagar',
  },
  {
    url: ECO_ONE_VILLA_PLANS_IMAGE,
    caption: 'East & West Facing Customized Villa Floor Plans & Lifestyle Amenities',
    category: 'Custom Villa Design · Eco One',
  },
];

export const PRESET_PROPERTY_IMAGES = [
  {
    label: 'Eco One Master Layout Plan',
    url: ECO_ONE_MASTER_LAYOUT_IMAGE,
  },
  {
    label: 'East & West Facing Customized Villa Plans',
    url: ECO_ONE_VILLA_PLANS_IMAGE,
  },
  ...REAL_SITE_GALLERY.filter((item) => item.url !== ECO_ONE_VILLA_PLANS_IMAGE).map((item) => ({
    label: item.caption.slice(0, 34),
    url: item.url,
  })),
];

export const SHOWCASE_PROPERTIES: Property[] = [
  {
    id: 'showcase_eco_one_karimnagar',
    name: 'Eco One — Gated Open Plots',
    category: 'Open Plots',
    location: 'Ramakrishna Colony, Beside Angarika Township, Nustulapur Village, Timmapur Mandal, Karimnagar',
    plotSize: '180 – 220 Sq. Yards',
    price: 'On Request',
    priceNumeric: 0,
    description:
      'DTCP Approved & TG RERA Registered (P02700011204) 9.10 Acres gated layout featuring 121 total units (86 available incl. Plot #99, 21 sold, 6 mortgage [1–6], 8 blocked [15, 100–106]) at Ramakrishna Colony beside Angarika Township & Rajeev State Highway. Complete with 60ft & 30ft wide roads, Social Infrastructure, Public Utility, Open Space park, 100% Vaasthu plots, Grand Entrance Arch, underground drainage, water pipeline, and bank loan facility.',
    availability: 'Available',
    featured: true,
    isLatestProject: true,
    images: [
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.35_AM_e258e019.jpeg',
      ECO_ONE_MASTER_LAYOUT_IMAGE,
      ECO_ONE_VILLA_PLANS_IMAGE,
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.26_AM_5725e059.jpeg',
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.31_AM_92851cd3.jpeg',
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.36_AM_6b75baa2.jpeg',
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.27_AM_d7406f02.jpeg',
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.43_AM_5656070e.jpeg',
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.39_AM_52d7a6c6.jpeg',
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.33_AM_37f81e21.jpeg',
    ],
    highlights: [
      'Total: 121 · Available: 86 (incl. Plot #99) · Sold: 21',
      'Mortgage Block: Plots 1–6 · Blocked: Plot 15 & Plots 100–106',
      'DTCP Approved & TG RERA (P02700011204)',
      '100% Vaasthu · 60ft & 30ft Roads · Bank Loans Available',
    ],
    isShowcaseFallback: true,
  },
  {
    id: 'showcase_eco_one_corner_plots',
    name: 'Eco One — 60ft Boulevard Corner Plots',
    category: 'Open Plots',
    location: 'Nustulapur Village, Timmapur Mandal, Karimnagar',
    plotSize: '205 – 220 Sq. Yards',
    price: 'On Request',
    priceNumeric: 0,
    description:
      'Prime east- and north-facing corner villa plots positioned along the 60-feet divided avenue inside Eco One. Surrounded by established engineering institutions, schools, and direct access to the Hyderabad–Karimnagar Rajeev Highway.',
    availability: 'Limited Units',
    featured: true,
    isLatestProject: true,
    images: [
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.34_AM_7cb6e1a5.jpeg',
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.33_AM_37f81e21.jpeg',
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.31_AM_92851cd3.jpeg',
    ],
    highlights: [
      '60ft Divided Boulevard Frontage',
      'Clear Title with Legal Opinion',
      'Underground Water & Drainage',
      'Spot Registration Ready',
    ],
    isShowcaseFallback: true,
  },
  {
    id: 'showcase_park_facing_plots',
    name: 'Eco One — Park & Amenity Facing Plots',
    category: 'Open Plots',
    location: 'Nustulapur Village, Timmapur Mandal, Karimnagar',
    plotSize: '183 – 202 Sq. Yards',
    price: 'On Request',
    priceNumeric: 0,
    description:
      'Well-planned residential plots facing the landscaped open space, jogging track, elders seating area, and children’s play park. Built with avenue tree plantation, compound wall, and immediate home construction readiness.',
    availability: 'Available',
    featured: true,
    isLatestProject: true,
    images: [
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.43_AM_5656070e.jpeg',
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.36_AM_6b75baa2.jpeg',
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.32_AM_3a0378af.jpeg',
    ],
    highlights: [
      'Direct Park, Gazebo & Yoga Centre Access',
      'Pollution-Free Green Living',
      '24/7 Compound Security',
      '20 Mins to Karimnagar Bus Stand',
    ],
    isShowcaseFallback: true,
  },
  {
    id: 'showcase_highway_open_land',
    name: 'Hyderabad Highway Investment Land',
    category: 'Open Lands',
    location: 'Nustulapur Village, Timmapur Mandal, Karimnagar',
    plotSize: '1.50 Acres',
    price: 'On Request',
    priceNumeric: 0,
    description:
      'Levelled, clear-title open land tract located near educational institutions, Lower Manair Dam, and the Karimnagar–Hyderabad Rajeev Highway growth corridor. Suited for institutional campuses or long-term land investment.',
    availability: 'Available',
    featured: false,
    isLatestProject: true,
    images: [
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.37_AM_cf131a65.jpeg',
      '/assets/aistudio/WhatsApp_Image_2026-12-01_at_8.26.27_AM_d7406f02.jpeg',
    ],
    highlights: [
      'Single-Owner Clear Passbook',
      'Wide Approach Road Access',
      'Near Rajeev State Highway',
      'High Appreciation Corridor',
    ],
    isShowcaseFallback: true,
  },
];
