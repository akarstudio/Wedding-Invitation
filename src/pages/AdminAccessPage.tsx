import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  addAdminRecord,
  listAdminsAdmin,
  removeAdminRecord,
} from '../services/weddingService';
import type { AdminUserRecord } from '../types/wedding';
import { AdminLayout } from '../components/admin/AdminLayout';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

export const AdminAccessPage: React.FC = () => {
  const { user } = useAuth();
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [removeTarget, setRemoveTarget] = useState<AdminUserRecord | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  const loadAdmins = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await listAdminsAdmin();
      setAdmins(list);
    } catch {
      setError('Could not load administrator records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAdmins();
  }, [loadAdmins]);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!newUid.trim() || !newEmail.trim()) {
      setError('Both Firebase UID and Google account email are required.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      await addAdminRecord(newUid, newEmail, newName, user.uid);
      setNewUid('');
      setNewEmail('');
      setNewName('');
      setSuccess('Administrator authorized successfully.');
      await loadAdmins();
    } catch {
      setError('Failed to authorize administrator. Verify the UID format and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    setError(null);
    try {
      await removeAdminRecord(removeTarget.uid);
      setSuccess(`Removed administrator access for ${removeTarget.email}.`);
      setRemoveTarget(null);
      await loadAdmins();
    } catch {
      setError('Failed to remove administrator.');
    }
  };

  const handleCopyMyUid = async () => {
    if (!user?.uid) return;
    await navigator.clipboard.writeText(user.uid);
    setCopiedUid(true);
    window.setTimeout(() => setCopiedUid(false), 2000);
  };

  return (
    <AdminLayout
      title="Administrator Access & Security"
      breadcrumbs={['Wedding Way', 'Admin Access']}
    >
      {error && (
        <div className="mb-5 p-3.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-xs text-[#991B1B] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-5 p-3.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] text-xs text-[#166534] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Current Session Card */}
          <div className="bg-white border border-[#E4DDD0] rounded-xl p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1B4332] mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Your Active Administrator Record</span>
            </div>
            <p className="text-xs text-[#6E6558] mb-3">
              Signed in as <strong>{user?.email}</strong>
            </p>
            <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#FAF8F4] border border-[#E5DFD2]">
              <code className="text-xs font-mono text-[#1F2933] truncate">{user?.uid}</code>
              <button
                type="button"
                onClick={() => void handleCopyMyUid()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#D8CDB8] bg-white text-xs font-medium text-[#1B4332] hover:bg-[#F4EFE4] cursor-pointer shrink-0"
              >
                {copiedUid ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedUid ? 'Copied' : 'Copy UID'}
              </button>
            </div>
          </div>

          {/* Authorized Admins List */}
          <div className="bg-white border border-[#E4DDD0] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EFEAE0]">
              <h2 className="text-sm font-semibold text-[#1F2933]">
                Authorized Administrators ({admins.length})
              </h2>
            </div>

            {loading ? (
              <div className="p-5 space-y-3">
                <div className="h-12 bg-[#F7F4EC] rounded animate-pulse" />
                <div className="h-12 bg-[#F7F4EC] rounded animate-pulse" />
              </div>
            ) : admins.length === 0 ? (
              <div className="p-6 text-xs text-[#6E6558]">
                No explicit documents in <code className="font-mono">admins</code> yet.
              </div>
            ) : (
              <div className="divide-y divide-[#EFEAE0]">
                {admins.map((admin) => (
                  <div
                    key={admin.uid}
                    className="px-5 py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#1F2933] truncate">
                        {admin.displayName}
                      </div>
                      <div className="text-xs text-[#6E6558] truncate">
                        {admin.email} · <span className="font-mono">{admin.uid}</span>
                      </div>
                    </div>
                    {admin.uid !== user?.uid ? (
                      <button
                        type="button"
                        onClick={() => setRemoveTarget(admin)}
                        className="p-1.5 rounded-md border border-[#FECACA] text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer shrink-0"
                        title="Revoke admin access"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-[#1B4332] shrink-0">Current</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Add New Admin Form */}
        <div className="lg:col-span-5 bg-white border border-[#E4DDD0] rounded-xl p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-[#1F2933] mb-1">
            Authorize Another Administrator
          </h2>
          <p className="text-xs text-[#6E6558] mb-5 leading-relaxed">
            Ask the team member to attempt sign-in at <code className="font-mono">/admin/login</code> to copy their verified Firebase UID, then add it here.
          </p>

          <form onSubmit={handleAddAdmin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                Firebase UID *
              </label>
              <input
                type="text"
                value={newUid}
                onChange={(e) => setNewUid(e.target.value)}
                placeholder="Paste Firebase Auth UID"
                className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm font-mono text-[#1F2933]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                Google Account Email *
              </label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm text-[#1F2933]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] text-sm text-[#1F2933]"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B4332] text-[#FBF9F4] text-sm font-medium hover:bg-[#143326] disabled:opacity-60 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{submitting ? 'Authorizing...' : 'Authorize Administrator'}</span>
            </button>
          </form>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Revoke Administrator Access"
        message={
          removeTarget
            ? `Remove administrator access for ${removeTarget.email}? They will immediately lose access to the Admin Panel.`
            : ''
        }
        confirmLabel="Revoke Access"
        destructive
        onConfirm={() => void handleConfirmRemove()}
        onCancel={() => setRemoveTarget(null)}
      />
    </AdminLayout>
  );
};
