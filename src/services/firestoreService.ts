import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { SHOWCASE_PROPERTIES } from '../data/showcaseProperties';
import {
  db,
  handleFirestoreError,
  OperationType,
  storage,
  SUPER_ADMIN_EMAIL,
} from '../lib/firebase';
import {
  Enquiry,
  EnquiryInput,
  EnquiryStatus,
  Property,
  PropertyAvailability,
  PropertyInput,
  VALIDATION_LIMITS,
} from '../types';

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function toDateOrNull(val: unknown): Date | null {
  if (val instanceof Timestamp) return val.toDate();
  if (val instanceof Date) return val;
  return null;
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function sanitizePropertyPayload(input: PropertyInput, uid: string) {
  const images = input.images
    .map((u) => clampString(u, VALIDATION_LIMITS.property.imageUrlMax))
    .filter((u) => u.length > 0)
    .slice(0, VALIDATION_LIMITS.property.imagesMax);

  const highlights = input.highlights
    .map((h) => clampString(h, VALIDATION_LIMITS.property.highlightMax))
    .filter((h) => h.length > 0)
    .slice(0, VALIDATION_LIMITS.property.highlightsMax);

  return {
    name: clampString(input.name, VALIDATION_LIMITS.property.nameMax),
    category: input.category,
    location: clampString(input.location, VALIDATION_LIMITS.property.locationMax),
    plotSize: clampString(input.plotSize, VALIDATION_LIMITS.property.plotSizeMax),
    price: clampString(input.price, VALIDATION_LIMITS.property.priceMax),
    priceNumeric: Math.max(0, Number(input.priceNumeric) || 0),
    description: clampString(input.description, VALIDATION_LIMITS.property.descriptionMax),
    availability: input.availability,
    featured: Boolean(input.featured),
    isLatestProject: Boolean(input.isLatestProject),
    images,
    highlights,
    updatedBy: uid,
  };
}

export async function checkAdminAccess(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch (error) {
    // Non-admins querying other admin docs may fail, so checking own UID should safely return false if missing
    console.warn('Admin verification check failed:', error, path);
    return false;
  }
}

export function subscribeProperties(
  onData: (properties: Property[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'properties';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Property[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          name: String(d.name ?? ''),
          category: d.category,
          location: String(d.location ?? ''),
          plotSize: String(d.plotSize ?? ''),
          price: String(d.price ?? ''),
          priceNumeric: Number(d.priceNumeric ?? 0),
          description: String(d.description ?? ''),
          availability: d.availability,
          featured: Boolean(d.featured),
          isLatestProject: Boolean(d.isLatestProject),
          images: Array.isArray(d.images) ? d.images.map(String) : [],
          highlights: Array.isArray(d.highlights) ? d.highlights.map(String) : [],
          createdAt: toDateOrNull(d.createdAt),
          updatedAt: toDateOrNull(d.updatedAt),
          updatedBy: d.updatedBy ? String(d.updatedBy) : undefined,
          isShowcaseFallback: false,
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createProperty(input: PropertyInput, uid: string): Promise<string> {
  const id = makeSafeId('prop');
  const path = `properties/${id}`;
  const sanitized = sanitizePropertyPayload(input, uid);
  try {
    await setDoc(doc(db, 'properties', id), {
      ...sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProperty(
  id: string,
  input: PropertyInput,
  uid: string
): Promise<void> {
  const path = `properties/${id}`;
  const sanitized = sanitizePropertyPayload(input, uid);
  try {
    await updateDoc(doc(db, 'properties', id), {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function quickUpdateProperty(
  id: string,
  updates: { price: string; priceNumeric: number; availability: PropertyAvailability },
  uid: string
): Promise<void> {
  const path = `properties/${id}`;
  try {
    await updateDoc(doc(db, 'properties', id), {
      price: clampString(updates.price, VALIDATION_LIMITS.property.priceMax),
      priceNumeric: Math.max(0, Number(updates.priceNumeric) || 0),
      availability: updates.availability,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProperty(id: string): Promise<void> {
  const path = `properties/${id}`;
  try {
    await deleteDoc(doc(db, 'properties', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function importShowcaseProperties(uid: string): Promise<void> {
  const path = 'properties';
  try {
    const batch = writeBatch(db);
    SHOWCASE_PROPERTIES.forEach((prop, index) => {
      const id = makeSafeId(`prop_seed_${index + 1}`);
      const docRef = doc(db, 'properties', id);
      const sanitized = sanitizePropertyPayload(
        {
          name: prop.name,
          category: prop.category,
          location: prop.location,
          plotSize: prop.plotSize,
          price: prop.price,
          priceNumeric: prop.priceNumeric,
          description: prop.description,
          availability: prop.availability,
          featured: prop.featured,
          isLatestProject: prop.isLatestProject,
          images: prop.images,
          highlights: prop.highlights,
        },
        uid
      );
      batch.set(docRef, {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function uploadPropertyImage(
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (JPG, PNG, or WebP).'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Image size must be under 5 MB.'));
      return;
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(storage, `properties/${Date.now()}_${safeName}`);
    const uploadTask = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
    });

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        onProgress?.(pct);
      },
      (error) => {
        reject(
          new Error(
            error.message ||
              'Failed to upload image to Firebase Storage. Verify storage rules are deployed.'
          )
        );
      },
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      }
    );
  });
}

export async function submitEnquiry(input: EnquiryInput): Promise<string> {
  const id = makeSafeId('enq');
  const path = `enquiries/${id}`;

  const customerName = clampString(input.customerName, VALIDATION_LIMITS.enquiry.nameMax);
  const phone = clampString(input.phone, VALIDATION_LIMITS.enquiry.phoneMax);
  const email = clampString(input.email, VALIDATION_LIMITS.enquiry.emailMax);
  const propertyId = clampString(input.propertyId, 128);
  const propertyInterest = clampString(
    input.propertyInterest,
    VALIDATION_LIMITS.enquiry.propertyInterestMax
  );
  const message = clampString(input.message, VALIDATION_LIMITS.enquiry.messageMax);

  if (customerName.length < VALIDATION_LIMITS.enquiry.nameMin) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }
  if (!VALIDATION_LIMITS.enquiry.phonePattern.test(phone)) {
    throw new Error('Please enter a valid 10-digit mobile number.');
  }

  try {
    await setDoc(doc(db, 'enquiries', id), {
      customerName,
      phone,
      email,
      propertyId,
      propertyInterest,
      message,
      status: 'New' satisfies EnquiryStatus,
      isReadByAdmin: false,
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeEnquiries(
  onData: (enquiries: Enquiry[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'enquiries';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Enquiry[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          customerName: String(d.customerName ?? ''),
          phone: String(d.phone ?? ''),
          email: String(d.email ?? ''),
          propertyId: String(d.propertyId ?? ''),
          propertyInterest: String(d.propertyInterest ?? ''),
          message: String(d.message ?? ''),
          status: (d.status as EnquiryStatus) || 'New',
          isReadByAdmin: Boolean(d.isReadByAdmin),
          adminNotes: String(d.adminNotes ?? ''),
          createdAt: toDateOrNull(d.createdAt),
          updatedAt: toDateOrNull(d.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateEnquiry(
  id: string,
  updates: Partial<{
    customerName: string;
    phone: string;
    email: string;
    propertyInterest: string;
    message: string;
    status: EnquiryStatus;
    isReadByAdmin: boolean;
    adminNotes: string;
  }>
): Promise<void> {
  const path = `enquiries/${id}`;
  const clean: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.customerName !== undefined) {
    clean.customerName = clampString(updates.customerName, VALIDATION_LIMITS.enquiry.nameMax);
  }
  if (updates.phone !== undefined) {
    clean.phone = clampString(updates.phone, VALIDATION_LIMITS.enquiry.phoneMax);
  }
  if (updates.email !== undefined) {
    clean.email = clampString(updates.email, VALIDATION_LIMITS.enquiry.emailMax);
  }
  if (updates.propertyInterest !== undefined) {
    clean.propertyInterest = clampString(
      updates.propertyInterest,
      VALIDATION_LIMITS.enquiry.propertyInterestMax
    );
  }
  if (updates.message !== undefined) {
    clean.message = clampString(updates.message, VALIDATION_LIMITS.enquiry.messageMax);
  }
  if (updates.status !== undefined) {
    clean.status = updates.status;
  }
  if (updates.isReadByAdmin !== undefined) {
    clean.isReadByAdmin = updates.isReadByAdmin;
  }
  if (updates.adminNotes !== undefined) {
    clean.adminNotes = clampString(updates.adminNotes, VALIDATION_LIMITS.enquiry.adminNotesMax);
  }

  try {
    await updateDoc(doc(db, 'enquiries', id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEnquiry(id: string): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'enquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
