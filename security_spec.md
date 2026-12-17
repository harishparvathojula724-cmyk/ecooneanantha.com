# Security Specification — Anantha Developers & Realty

## 1. Data Invariants
1. **Catalog Integrity (`/properties/{propertyId}`)**: Properties are publicly readable, but only verified admins (`isAdmin()`) may create, update, or delete listings. `updatedBy` must match `request.auth.uid`, `createdAt` is immutable, and `updatedAt` must equal `request.time`.
2. **PII Isolation (`/enquiries/{enquiryId}`)**: Customer enquiries contain phone numbers and emails. Only verified admins may `get`, `list`, `update`, or `delete` enquiries. Public visitors may only `create` enquiries with `status == 'New'`, `isReadByAdmin == false`, `adminNotes == ''`, and `createdAt == request.time`.
3. **Referential Integrity**: When an enquiry specifies a non-empty `propertyId`, that document must exist in `/properties/{propertyId}`.
4. **Privilege Separation (`/admins/{adminId}`)**: Only the verified super admin (`harishparvathojula724@gmail.com` with `email_verified == true`) can list, add, or remove additional admin accounts. Self-promotion is strictly denied.
5. **Path Hardening**: All document IDs (`propertyId`, `enquiryId`, `adminId`) must match `^[a-zA-Z0-9_\-]+$` and stay within 128 characters.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Property Create**: Anonymous user attempts `setDoc(/properties/prop1, ...)` -> `PERMISSION_DENIED`.
2. **Non-Admin Property Update**: Authenticated non-admin user attempts `updateDoc(/properties/prop1, { price: "₹ 1" })` -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: User with `email: "harishparvathojula724@gmail.com"` and `email_verified: false` attempts admin read/write -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Property**: Admin sends `isVerified: true` extra field on property create -> `PERMISSION_DENIED`.
5. **Public PII Scrape (`list` enquiries)**: Non-admin or unauthenticated user queries `collection(db, 'enquiries')` -> `PERMISSION_DENIED`.
6. **Public PII `get` Enquiry**: Non-admin user reads `/enquiries/enq1` directly -> `PERMISSION_DENIED`.
7. **Forged Enquiry Status on Create**: Public visitor creates enquiry with `status: "Closed"` or `isReadByAdmin: true` -> `PERMISSION_DENIED`.
8. **Admin Notes Injection on Enquiry Create**: Public visitor creates enquiry with pre-populated `adminNotes: "Approved"` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Payload uses client-forged `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
10. **Orphaned Property Reference**: Public visitor submits enquiry with non-existent `propertyId: "fake_id_999"` -> `PERMISSION_DENIED`.
11. **Oversized Document ID Poisoning**: Request uses a 200-char or slash/punctuation document ID -> `PERMISSION_DENIED`.
12. **Self-Assigned Admin Escalation**: Non-admin user attempts `setDoc(/admins/<uid>, { role: "admin" })` -> `PERMISSION_DENIED`.
