import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Loader2,
  LogOut,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const AdminLoginPage: React.FC = () => {
  const {
    user,
    authReady,
    adminChecking,
    isAdmin,
    authError,
    signInWithGoogle,
    signOutUser,
    refreshAdminStatus,
  } = useAuth();
  const [signingIn, setSigningIn] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);

  if (authReady && !adminChecking && user && isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    await navigator.clipboard.writeText(user.uid);
    setCopiedUid(true);
    window.setTimeout(() => setCopiedUid(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#F7F4EC] flex flex-col items-center justify-center p-5">
      <div className="w-full max-w-md bg-white border border-[#DED5C3] rounded-xl p-7 sm:p-9 shadow-sm">
        <div className="text-center mb-7">
          <div className="w-11 h-11 rounded-lg bg-[#F4EFE4] border border-[#C5A869]/60 text-[#1B4332] flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h1
            className="text-2xl font-semibold text-[#1B4332] mb-1.5"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Wedding Way Admin
          </h1>
          <p className="text-sm text-[#5C544B]">
            Authorized administrators only. Public registration is disabled.
          </p>
        </div>

        {(!authReady || adminChecking) && (
          <div className="py-8 flex flex-col items-center justify-center text-sm text-[#5C544B]">
            <Loader2 className="w-6 h-6 animate-spin text-[#1B4332] mb-2" />
            <span>Checking authorization...</span>
          </div>
        )}

        {authReady && !adminChecking && authError && (
          <div className="mb-5 p-3.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-xs text-[#991B1B] flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        {/* Signed in but NOT authorized */}
        {authReady && !adminChecking && user && !isAdmin && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]">
              <div className="flex items-center gap-2 font-semibold text-sm mb-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Access Not Authorized</span>
              </div>
              <p className="text-xs leading-relaxed">
                Your account (<strong>{user.email}</strong>) is signed in, but this Firebase UID is not listed in the authorized <code className="font-mono">admins</code> collection.
              </p>
            </div>

            <div className="p-3.5 rounded-lg border border-[#E4DDD0] bg-[#FAF8F4]">
              <div className="text-xs font-medium text-[#5C544B] mb-1">Your Firebase UID</div>
              <div className="flex items-center justify-between gap-2">
                <code className="text-xs font-mono text-[#1F2933] truncate">{user.uid}</code>
                <button
                  type="button"
                  onClick={() => void handleCopyUid()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#D8CDB8] bg-white text-xs font-medium text-[#1B4332] hover:bg-[#F4EFE4] cursor-pointer shrink-0"
                >
                  {copiedUid ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedUid ? 'Copied' : 'Copy UID'}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => void refreshAdminStatus()}
                className="flex-1 px-4 py-2.5 rounded-lg bg-[#1B4332] text-[#FBF9F4] text-xs font-medium hover:bg-[#143326] cursor-pointer"
              >
                Re-check Access
              </button>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#D8CDB8] text-xs font-medium text-[#3B3935] hover:bg-[#FAF8F4] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Not signed in */}
        {authReady && !adminChecking && !user && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => void handleGoogleSignIn()}
              disabled={signingIn}
              className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 rounded-lg bg-[#1B4332] text-[#FBF9F4] text-sm font-medium hover:bg-[#143326] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {signingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                  />
                </svg>
              )}
              <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>
          </div>
        )}

        <div className="mt-7 pt-5 border-t border-[#EFEAE0] text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6558] hover:text-[#1B4332]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Public Invitation Lookup</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
