import React, {useState} from 'react';
import {AlertCircle, ArrowUpRight, Loader2, RefreshCw} from 'lucide-react';
import {useStore, type GoogleAuthOptions} from '../context/StoreContext';

interface PopupBlockedRecoveryProps {
  authOptions?: GoogleAuthOptions;
  className?: string;
  compact?: boolean;
}

export function PopupBlockedRecovery({
  authOptions,
  className = '',
  compact = false,
}: PopupBlockedRecoveryProps) {
  const {signInWithGoogleRedirect} = useStore();
  const [redirecting, setRedirecting] = useState(false);

  const openHref =
    typeof window !== 'undefined' ? window.location.href : '/login';

  const handleRedirect = async () => {
    setRedirecting(true);
    try {
      await signInWithGoogleRedirect(authOptions);
    } catch {
      setRedirecting(false);
    }
  };

  return (
    <div
      className={`border border-[#8B5E34]/40 bg-[#FAF7F2] text-left text-xs text-[#161513] ${
        compact ? 'p-3.5' : 'p-4'
      } ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5E34]" />
        <div className="flex-1 space-y-2">
          <p className="font-medium leading-relaxed text-[#161513]">
            Popup blocked in this view. Choose an alternative way to complete Google sign-in:
          </p>
          <p className="leading-relaxed text-[#59544C]">
            Open this page in a standalone browser tab (recommended), allow popups for this site in your browser bar, or continue with a full-page redirect.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <a
              href={openHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-[#161513] px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#F8F6F2] transition-colors hover:bg-[#1E4638]"
            >
              <span>Open in New Tab</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              disabled={redirecting}
              onClick={() => void handleRedirect()}
              className="inline-flex items-center gap-1.5 border border-[#CFC8BA] bg-white px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#161513] transition-colors hover:border-[#161513] disabled:opacity-60"
            >
              {redirecting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Redirecting...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Try Redirect Sign-In</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
