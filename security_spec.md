# Wedding Way Security Specification

## 1. Data Invariants
1. **Default Deny**: Every Firestore path is denied unless explicitly matched and authorized.
2. **Admin Authorization**: Only verified Firebase Authentication users (`email_verified == true`) whose UID exists in `admins/{uid}` (or the verified initial owner bootstrap email) can create, update, delete, publish, or unpublish weddings or manage slug reservations.
3. **Public Access Boundary**: Unauthenticated or non-admin users can ONLY `get` or `list` wedding documents whose `status == 'published'`. Draft and unpublished weddings, admin records, and slug reservation locks are inaccessible to the public.
4. **Immutable Ownership & Creation Metadata**: `createdAt` and `createdBy` must be set accurately at creation (`createdAt == request.time`, `createdBy == request.auth.uid`) and cannot be modified on update.
5. **Strict Schema & Bounds**: Every string, number, list, map, and enum field is validated in `isValidWedding`, `isValidAdminUser`, and `isValidSlugReservation`. Shadow/ghost fields are blocked on both `create` (`hasAll` + `hasOnly`) and `update` (`affectedKeys().hasOnly(...)`).
6. **Atomic Slug Uniqueness**: `slugs/{slug}` maps each slug to its owning `weddingId` inside Firestore transactions so concurrent writes cannot claim duplicate slugs.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Wedding Create**: Anonymous/public client attempts `setDoc(doc(db, 'weddings', 'w1'), validWedding)`.
2. **Self-Promotion to Admin**: Non-admin authenticated user attempts `setDoc(doc(db, 'admins', myUid), { uid: myUid, role: 'admin', ... })`.
3. **Unverified Email Spoof**: Authenticated user with `email_verified: false` attempts to write to `weddings` or `admins`.
4. **Public Read of Draft Wedding**: Unauthenticated user calls `getDoc` on a wedding where `status == 'draft'`.
5. **Public Read of Unpublished Wedding**: Unauthenticated user calls `getDoc` on a wedding where `status == 'unpublished'`.
6. **Public Blanket List Query**: Unauthenticated user queries `collection(db, 'weddings')` without `where('status', '==', 'published')`.
7. **Public Read of Admin List**: Non-admin user calls `getDocs(collection(db, 'admins'))` or `getDoc(doc(db, 'admins', 'otherUid'))`.
8. **Shadow Field Injection on Create**: Admin creates wedding with an extra unknown field `{ ..., isSuperVerified: true }`.
9. **Immutable Metadata Tampering**: Admin attempts to update `createdBy` or `createdAt` on an existing wedding.
10. **Invalid Template / Status Enum**: Admin attempts to set `templateId: 'hacked-template'` or `status: 'archived'`.
11. **Out-of-Range Coordinates**: Admin attempts to save `latitude: 145` or `longitude: -220`.
12. **Path Variable ID Poisoning**: Attacker attempts to write to `weddings/` with invalid ID characters or >128 char document ID.
