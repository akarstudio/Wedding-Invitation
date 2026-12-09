/**
 * Security Rules Specification & Verification Matrix for Wedding Way
 * Covers the "Dirty Dozen" adversarial payloads against firestore.rules.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: 'admins' | 'slugs' | 'weddings';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  description: string;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Wedding Create',
    collection: 'weddings',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Anonymous user cannot create a wedding document.'
  },
  {
    id: 2,
    name: 'Self-Promotion to Admin',
    collection: 'admins',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Standard verified user cannot create their own admins/{uid} record.'
  },
  {
    id: 3,
    name: 'Unverified Email Spoof',
    collection: 'weddings',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'User with email_verified=false is blocked by isVerifiedUser().'
  },
  {
    id: 4,
    name: 'Public Read of Draft Wedding',
    collection: 'weddings',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Unauthenticated guest cannot read a wedding with status=draft.'
  },
  {
    id: 5,
    name: 'Public Read of Unpublished Wedding',
    collection: 'weddings',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Unauthenticated guest cannot read a wedding with status=unpublished.'
  },
  {
    id: 6,
    name: 'Public Blanket List Query',
    collection: 'weddings',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'Unauthenticated list without status==published filter is rejected.'
  },
  {
    id: 7,
    name: 'Public Read of Admin List',
    collection: 'admins',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'Non-admin cannot list admin documents.'
  },
  {
    id: 8,
    name: 'Shadow Field Injection on Create',
    collection: 'weddings',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Extra ghost field isSuperVerified=true is blocked by keys().hasOnly().'
  },
  {
    id: 9,
    name: 'Immutable Metadata Tampering',
    collection: 'weddings',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Modifying createdBy or createdAt on update is rejected.'
  },
  {
    id: 10,
    name: 'Invalid Template or Status Enum',
    collection: 'weddings',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Unsupported templateId or status value is rejected by enum guards.'
  },
  {
    id: 11,
    name: 'Out-of-Range Coordinates',
    collection: 'weddings',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Latitude > 90 or Longitude < -180 is rejected.'
  },
  {
    id: 12,
    name: 'Path Variable ID Poisoning',
    collection: 'weddings',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Document ID containing invalid characters or exceeding 128 chars is rejected.'
  }
];
