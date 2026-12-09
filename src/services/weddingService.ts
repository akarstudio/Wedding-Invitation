import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { normalizeTypography } from '../constants/templates';
import { deleteStorageFile } from './storageService';
import { sanitizeFormValuesForSave } from '../utils/validation';
import type { AdminUserRecord, Wedding, WeddingFormValues, WeddingStatus } from '../types/wedding';

function mapWeddingDoc(id: string, data: Record<string, unknown>): Wedding {
  const templateId = (data.templateId as Wedding['templateId']) || 'classic-elegant';
  return {
    id,
    slug: String(data.slug || ''),
    brideName: String(data.brideName || ''),
    groomName: String(data.groomName || ''),
    invitationHeading:
      typeof data.invitationHeading === 'string' && data.invitationHeading.trim()
        ? data.invitationHeading
        : 'Together with their families',
    coupleSeparator:
      typeof data.coupleSeparator === 'string' && data.coupleSeparator.trim()
        ? data.coupleSeparator
        : '&',
    directionsButtonText:
      typeof data.directionsButtonText === 'string' && data.directionsButtonText.trim()
        ? data.directionsButtonText
        : 'Get Directions',
    weddingDate: String(data.weddingDate || ''),
    weddingTime: String(data.weddingTime || ''),
    venueName: String(data.venueName || ''),
    venueAddress: String(data.venueAddress || ''),
    mapsShareUrl: String(data.mapsShareUrl || ''),
    mapsDirectionsUrl: String(data.mapsDirectionsUrl || ''),
    latitude: typeof data.latitude === 'number' ? data.latitude : null,
    longitude: typeof data.longitude === 'number' ? data.longitude : null,
    contactNumber: String(data.contactNumber || ''),
    invitationMessage: String(data.invitationMessage || ''),
    closingMessage: String(data.closingMessage || ''),
    coverImageUrl: String(data.coverImageUrl || ''),
    coverImagePath: String(data.coverImagePath || ''),
    galleryImageUrls: Array.isArray(data.galleryImageUrls) ? (data.galleryImageUrls as string[]) : [],
    galleryImagePaths: Array.isArray(data.galleryImagePaths) ? (data.galleryImagePaths as string[]) : [],
    templateId,
    typography: normalizeTypography(data.typography as Partial<Wedding['typography']>, templateId),
    status: (data.status as WeddingStatus) || 'draft',
    createdAt: (data.createdAt as Timestamp) || null,
    updatedAt: (data.updatedAt as Timestamp) || null,
    publishedAt: (data.publishedAt as Timestamp) || null,
    createdBy: String(data.createdBy || ''),
  };
}

export async function listAllWeddingsAdmin(): Promise<Wedding[]> {
  const path = 'weddings';
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapWeddingDoc(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getWeddingByIdAdmin(id: string): Promise<Wedding | null> {
  const path = `weddings/${id}`;
  try {
    const snap = await getDoc(doc(db, 'weddings', id));
    if (!snap.exists()) return null;
    return mapWeddingDoc(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getPublishedWeddingBySlug(slug: string): Promise<Wedding | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;
  const path = 'weddings';
  try {
    const q = query(
      collection(db, path),
      where('slug', '==', cleanSlug),
      where('status', '==', 'published'),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const docSnap = snap.docs[0];
    return mapWeddingDoc(docSnap.id, docSnap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getLatestPublishedWedding(): Promise<Wedding | null> {
  const path = 'weddings';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(20)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const list = snap.docs.map((d) => mapWeddingDoc(d.id, d.data() as Record<string, unknown>));
    list.sort((a, b) => {
      const aTime = a.publishedAt?.toMillis() ?? a.updatedAt?.toMillis() ?? 0;
      const bTime = b.publishedAt?.toMillis() ?? b.updatedAt?.toMillis() ?? 0;
      return bTime - aTime;
    });
    return list[0] || null;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function checkSlugAvailability(slug: string, currentWeddingId?: string): Promise<boolean> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return false;
  const path = `slugs/${cleanSlug}`;
  try {
    const slugSnap = await getDoc(doc(db, 'slugs', cleanSlug));
    if (!slugSnap.exists()) return true;
    if (currentWeddingId && slugSnap.data()?.weddingId === currentWeddingId) return true;
    return false;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function generateWeddingDocumentId(): string {
  return doc(collection(db, 'weddings')).id;
}

export async function createWedding(
  rawValues: WeddingFormValues,
  adminUid: string,
  preallocatedWeddingId?: string
): Promise<string> {
  const values = sanitizeFormValuesForSave(rawValues);
  const weddingId = preallocatedWeddingId || generateWeddingDocumentId();
  const weddingRef = doc(db, 'weddings', weddingId);
  const slugRef = doc(db, 'slugs', values.slug);

  try {
    await runTransaction(db, async (tx) => {
      const existingSlug = await tx.get(slugRef);
      if (existingSlug.exists()) {
        throw new Error('SLUG_TAKEN: This URL slug is already in use by another wedding.');
      }

      const now = serverTimestamp();
      tx.set(slugRef, {
        weddingId,
        createdBy: adminUid,
        updatedAt: now,
      });

      tx.set(weddingRef, {
        ...values,
        typography: normalizeTypography(values.typography, values.templateId),
        createdAt: now,
        updatedAt: now,
        publishedAt: values.status === 'published' ? now : null,
        createdBy: adminUid,
      });
    });

    return weddingId;
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('SLUG_TAKEN:')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, `weddings/${weddingId}`);
  }
}

export async function updateWedding(
  weddingId: string,
  rawValues: WeddingFormValues,
  previousSlug: string,
  adminUid: string
): Promise<void> {
  const values = sanitizeFormValuesForSave(rawValues);
  const weddingRef = doc(db, 'weddings', weddingId);
  const newSlugRef = doc(db, 'slugs', values.slug);
  const oldSlugRef = doc(db, 'slugs', previousSlug);

  try {
    await runTransaction(db, async (tx) => {
      const existingWeddingSnap = await tx.get(weddingRef);
      if (!existingWeddingSnap.exists()) {
        throw new Error('Wedding record no longer exists.');
      }
      const existingData = existingWeddingSnap.data();

      if (values.slug !== previousSlug) {
        const newSlugSnap = await tx.get(newSlugRef);
        if (newSlugSnap.exists() && newSlugSnap.data()?.weddingId !== weddingId) {
          throw new Error('SLUG_TAKEN: This URL slug is already in use by another wedding.');
        }
        tx.delete(oldSlugRef);
        tx.set(newSlugRef, {
          weddingId,
          createdBy: adminUid,
          updatedAt: serverTimestamp(),
        });
      }

      const now = serverTimestamp();
      const publishedAtValue =
        values.status === 'published'
          ? existingData.publishedAt || now
          : existingData.publishedAt || null;

      tx.update(weddingRef, {
        slug: values.slug,
        brideName: values.brideName,
        groomName: values.groomName,
        invitationHeading: values.invitationHeading,
        coupleSeparator: values.coupleSeparator,
        directionsButtonText: values.directionsButtonText,
        weddingDate: values.weddingDate,
        weddingTime: values.weddingTime,
        venueName: values.venueName,
        venueAddress: values.venueAddress,
        mapsShareUrl: values.mapsShareUrl,
        mapsDirectionsUrl: values.mapsDirectionsUrl,
        latitude: values.latitude,
        longitude: values.longitude,
        contactNumber: values.contactNumber,
        invitationMessage: values.invitationMessage,
        closingMessage: values.closingMessage,
        coverImageUrl: values.coverImageUrl,
        coverImagePath: values.coverImagePath,
        galleryImageUrls: values.galleryImageUrls,
        galleryImagePaths: values.galleryImagePaths,
        templateId: values.templateId,
        typography: normalizeTypography(values.typography, values.templateId),
        status: values.status,
        updatedAt: now,
        publishedAt: publishedAtValue,
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('SLUG_TAKEN:')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, `weddings/${weddingId}`);
  }
}

export async function updateWeddingStatus(weddingId: string, status: WeddingStatus): Promise<void> {
  const weddingRef = doc(db, 'weddings', weddingId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(weddingRef);
      if (!snap.exists()) {
        throw new Error('Wedding record not found.');
      }
      const existingData = snap.data();
      const now = serverTimestamp();
      tx.update(weddingRef, {
        status,
        updatedAt: now,
        publishedAt: status === 'published' ? now : existingData.publishedAt || null,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `weddings/${weddingId}`);
  }
}

export async function deleteWedding(wedding: Wedding): Promise<void> {
  // Clean up Storage assets first (best-effort)
  const pathsToDelete = [wedding.coverImagePath, ...wedding.galleryImagePaths].filter(Boolean);
  await Promise.allSettled(pathsToDelete.map((p) => deleteStorageFile(p)));

  const weddingRef = doc(db, 'weddings', wedding.id);
  const slugRef = doc(db, 'slugs', wedding.slug);

  try {
    await runTransaction(db, async (tx) => {
      tx.delete(weddingRef);
      if (wedding.slug) {
        tx.delete(slugRef);
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `weddings/${wedding.id}`);
  }
}

export async function listAdminsAdmin(): Promise<AdminUserRecord[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AdminUserRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminRecord(
  targetUid: string,
  email: string,
  displayName: string,
  addedByUid: string
): Promise<void> {
  const cleanUid = targetUid.trim();
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: email.trim(),
      displayName: displayName.trim() || email.trim(),
      role: 'admin',
      addedBy: addedByUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminRecord(targetUid: string): Promise<void> {
  const path = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
