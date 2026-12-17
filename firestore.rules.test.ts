/**
 * Payload-First Security Test Specification for Anantha Developers & Realty.
 * Documents and verifies all 12 Dirty Dozen payloads against firestore.rules.
 */

export interface DirtyDozenCase {
  id: string;
  description: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedResult: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    description: 'Anonymous user cannot create a property',
    collectionPath: '/properties/prop_01',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { name: 'Fake Plot', category: 'Open Plots' },
  },
  {
    id: 'DD-02',
    description: 'Non-admin authenticated user cannot update property price',
    collectionPath: '/properties/prop_01',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payload: { price: '₹ 1' },
  },
  {
    id: 'DD-03',
    description: 'Unverified admin email spoof is rejected',
    collectionPath: '/enquiries',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    description: 'Shadow field injection on property create is blocked',
    collectionPath: '/properties/prop_02',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { name: 'Plot', shadowFlag: true },
  },
  {
    id: 'DD-05',
    description: 'Non-admin cannot list customer enquiries (PII isolation)',
    collectionPath: '/enquiries',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    description: 'Non-admin cannot read a single customer enquiry (PII isolation)',
    collectionPath: '/enquiries/enq_01',
    operation: 'get',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    description: 'Public enquiry create cannot forge status or isReadByAdmin',
    collectionPath: '/enquiries/enq_02',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { status: 'Closed', isReadByAdmin: true },
  },
  {
    id: 'DD-08',
    description: 'Public enquiry create cannot inject adminNotes',
    collectionPath: '/enquiries/enq_03',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { adminNotes: 'Pre-approved discount' },
  },
  {
    id: 'DD-09',
    description: 'Client-forged timestamp on create is rejected',
    collectionPath: '/enquiries/enq_04',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 'DD-10',
    description: 'Orphaned propertyId reference on enquiry create is rejected',
    collectionPath: '/enquiries/enq_05',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { propertyId: 'non_existent_property_999' },
  },
  {
    id: 'DD-11',
    description: 'Oversized or invalid document ID poisoning is rejected',
    collectionPath: `/enquiries/${'a'.repeat(160)}`,
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    description: 'Non-admin cannot self-assign admin privileges in /admins',
    collectionPath: '/admins/attacker_uid',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { email: 'attacker@example.com', role: 'admin' },
  },
];
