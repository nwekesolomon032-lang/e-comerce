import React, {useMemo, useState} from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {PopupBlockedRecovery} from '../components/PopupBlockedRecovery';
import {StudioImage} from '../components/StudioImage';
import {useStore} from '../context/StoreContext';
import {ASSET_ACOUSTIC, ASSET_HERO} from '../data/catalogData';

function resolveSafeRedirect(currentPath: string, fallback = '/account'): string {
  const idx = currentPath.indexOf('?');
  const params = new URLSearchParams(idx >= 0 ? currentPath.slice(idx) : '');
  const raw = params.get('redirect') || '';
  if (raw.startsWith('/') && !raw.startsWith('//')) {
    return raw;
  }
  return fallback;
}

export function LoginPage() {
  const {
    currentPath,
    navigate,
    user,
    authReady,
    isAdmin,
    popupBlockedNotice,
    signInWithGoogle,
    signOutUser,
    customerOrders,
    wishlistIds,
  } = useStore();

  const redirectTarget = useMemo(() => resolveSafeRedirect(currentPath, '/account'), [currentPath]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      const signedIn = await signInWithGoogle({redirectTo: redirectTarget});
      if (signedIn) {
        navigate(redirectTarget);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or blocked by popup settings.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 lg:py-16">
      <Breadcrumbs items={[{label: 'Client Sign In'}]} className="mb-8" />

      <div className="grid grid-cols-1 border border-[#E2DDD3] bg-white lg:grid-cols-12">
        {/* Left Editorial Column */}
        <div className="flex flex-col justify-between border-b border-[#E2DDD3] bg-[#EFECE4] p-7 sm:p-10 lg:col-span-6 lg:border-b-0 lg:border-r">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
              VEYORA Client Portal
            </p>
            <h1 className="mt-3 font-serif text-3xl font-medium text-[#161513] sm:text-4xl">
              Welcome Back to the Studio
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#59544C]">
              Access insured shipment tracking, saved architectural delivery destinations, verified purchase reviews, and your synchronized wishlist.
            </p>
          </div>

          <div className="mt-8 aspect-[16/10] border border-[#D4CEC2]">
            <StudioImage
              src={ASSET_HERO}
              alt="VEYORA listening room and architectural objects"
              containerClassName="h-full w-full"
            />
          </div>

          <ul className="mt-7 space-y-2.5 text-xs text-[#59544C]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1E4638]" />
              <span>Real-time courier tracking for every VEYORA edition</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1E4638]" />
              <span>Encrypted Stripe checkout & saved address book</span>
            </li>
          </ul>
        </div>

        {/* Right Auth Panel */}
        <div className="flex flex-col justify-center p-7 sm:p-12 lg:col-span-6">
          {!authReady ? (
            <div className="py-12 text-center text-sm text-[#59544C]">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#8B5E34]" />
              <p className="mt-3">Checking authentication session...</p>
            </div>
          ) : user ? (
            <div>
              <div className="flex items-center gap-2.5 text-[#1E4638]">
                <UserCheck className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-[0.14em]">
                  Signed In
                </span>
              </div>
              <h2 className="mt-3 font-serif text-3xl font-medium text-[#161513]">
                {user.displayName || 'VEYORA Client'}
              </h2>
              <p className="mt-1 text-sm text-[#59544C]">{user.email}</p>

              <div className="mt-6 grid grid-cols-2 gap-3 border-y border-[#E2DDD3] py-4 text-xs">
                <div>
                  <span className="block text-[#8B8478]">Orders</span>
                  <span className="mt-0.5 block font-mono text-base font-semibold text-[#161513]">
                    {customerOrders.length}
                  </span>
                </div>
                <div>
                  <span className="block text-[#8B8478]">Wishlist</span>
                  <span className="mt-0.5 block font-mono text-base font-semibold text-[#161513]">
                    {wishlistIds.length}
                  </span>
                </div>
              </div>

              <div className="mt-7 space-y-3">
                <button
                  type="button"
                  onClick={() => navigate(redirectTarget)}
                  className="flex w-full items-center justify-center gap-2 bg-[#161513] py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
                >
                  <span>Continue to Portal</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => navigate('/admin')}
                    className="flex w-full items-center justify-center gap-2 border border-[#1E4638] bg-[#1E4638] py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Open Store Admin</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="w-full border border-[#CFC8BA] py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#59544C] hover:border-[#161513] hover:text-[#161513]"
                >
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="font-serif text-3xl font-medium text-[#161513]">
                Sign In
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#59544C]">
                Sign in securely using your verified Google account. No separate password is required.
              </p>

              {popupBlockedNotice ? (
                <PopupBlockedRecovery
                  authOptions={{redirectTo: redirectTarget}}
                  className="mt-5"
                />
              ) : (
                error && (
                  <div className="mt-5 flex items-start gap-2.5 border border-[#DC2626] bg-[#FEF2F2] p-3.5 text-xs text-[#991B1B]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{error}</p>
                  </div>
                )
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleGoogleSignIn()}
                className="mt-7 flex w-full items-center justify-center gap-3 bg-[#161513] py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] transition-colors hover:bg-[#1E4638] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              <div className="mt-8 border-t border-[#E2DDD3] pt-6 text-xs text-[#59544C]">
                <p>
                  First time ordering from VEYORA?{' '}
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        redirectTarget !== '/account'
                          ? `/register?redirect=${encodeURIComponent(redirectTarget)}`
                          : '/register',
                      )
                    }
                    className="font-semibold text-[#161513] underline underline-offset-4 hover:text-[#8B5E34]"
                  >
                    Create your client profile
                  </button>
                </p>
                <p className="mt-3 text-[#8B8478]">
                  Need help locating an existing order? Visit{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/track-order')}
                    className="underline hover:text-[#161513]"
                  >
                    Track Order
                  </button>{' '}
                  or{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/contact')}
                    className="underline hover:text-[#161513]"
                  >
                    Contact Concierge
                  </button>
                  .
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const {
    currentPath,
    navigate,
    user,
    popupBlockedNotice,
    signInWithGoogle,
    updateCustomerProfile,
    subscribeNewsletter,
  } = useStore();

  const redirectTarget = useMemo(() => resolveSafeRedirect(currentPath, '/account'), [currentPath]);

  const [fullName, setFullName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [joinDispatches, setJoinDispatches] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const pendingProfile = useMemo(
    () => ({
      displayName: fullName.trim(),
      phone: phone.trim(),
      joinDispatches,
    }),
    [fullName, phone, joinDispatches],
  );

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name to personalize your studio profile.');
      return;
    }

    setSubmitting(true);
    try {
      const authedUser =
        user ||
        (await signInWithGoogle({
          redirectTo: redirectTarget,
          pendingProfile,
        }));
      if (!authedUser) {
        setSubmitting(false);
        return;
      }

      await updateCustomerProfile({
        displayName: fullName.trim(),
        phone: phone.trim(),
      });

      if (joinDispatches && authedUser.email) {
        try {
          await subscribeNewsletter(authedUser.email);
        } catch {
          // Non-blocking if newsletter opt-in fails
        }
      }

      navigate(redirectTarget);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete account onboarding.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 lg:py-16">
      <Breadcrumbs items={[{label: 'Create Account'}]} className="mb-8" />

      <div className="grid grid-cols-1 border border-[#E2DDD3] bg-white lg:grid-cols-12">
        {/* Left Visual Column */}
        <div className="flex flex-col justify-between border-b border-[#E2DDD3] bg-[#EFECE4] p-7 sm:p-10 lg:col-span-5 lg:border-b-0 lg:border-r">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
              Client Onboarding
            </p>
            <h1 className="mt-3 font-serif text-3xl font-medium text-[#161513] sm:text-4xl">
              Create Your VEYORA Profile
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#59544C]">
              Establish your verified studio client profile for expedited dispatch, address book storage, and priority access to numbered editions.
            </p>
          </div>

          <div className="mt-8 aspect-[4/3] border border-[#D4CEC2]">
            <StudioImage
              src={ASSET_ACOUSTIC}
              alt="Audium Monolith acoustic monitor"
              containerClassName="h-full w-full"
            />
          </div>
        </div>

        {/* Right Form Column */}
        <div className="p-7 sm:p-12 lg:col-span-7">
          <h2 className="font-serif text-3xl font-medium text-[#161513]">
            Personalize & Connect
          </h2>
          <p className="mt-2 text-sm text-[#59544C]">
            Enter your preferred recipient details below, then confirm with Google Authentication to activate your account.
          </p>

          <form onSubmit={handleRegister} className="mt-7 space-y-5">
            <div>
              <label htmlFor="reg-fullname" className="block text-xs font-medium text-[#59544C]">
                Full Name (for courier labels & studio invoices)
              </label>
              <input
                id="reg-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Clara Lindqvist"
                className="mt-1.5 h-11 w-full border border-[#CFC8BA] px-3.5 text-sm focus:border-[#161513] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-xs font-medium text-[#59544C]">
                Courier Contact Phone (Optional)
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 212 555 0199"
                className="mt-1.5 h-11 w-full border border-[#CFC8BA] px-3.5 text-sm focus:border-[#161513] focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-start gap-3 border border-[#E2DDD3] bg-[#FAF9F6] p-4 text-xs leading-relaxed text-[#59544C]">
              <input
                type="checkbox"
                checked={joinDispatches}
                onChange={(e) => setJoinDispatches(e.target.checked)}
                className="mt-0.5 accent-[#161513]"
              />
              <span>
                Send occasional Studio Dispatches when small-batch ceramic firings, bronze lamp runs, and acoustic editions open.
              </span>
            </label>

            {popupBlockedNotice ? (
              <PopupBlockedRecovery
                authOptions={{
                  redirectTo: redirectTarget,
                  pendingProfile,
                }}
              />
            ) : (
              error && (
                <div className="flex items-start gap-2.5 border border-[#DC2626] bg-[#FEF2F2] p-3.5 text-xs text-[#991B1B]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{error}</p>
                </div>
              )
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 bg-[#161513] py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] transition-colors hover:bg-[#1E4638] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Activating Profile...</span>
                </>
              ) : (
                <>
                  <span>
                    {user ? 'Save Profile & Continue' : 'Create Profile with Google'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-7 border-t border-[#E2DDD3] pt-5 text-xs text-[#59544C]">
            Already registered with VEYORA?{' '}
            <button
              type="button"
              onClick={() =>
                navigate(
                  redirectTarget !== '/account'
                    ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
                    : '/login',
                )
              }
              className="font-semibold text-[#161513] underline underline-offset-4 hover:text-[#8B5E34]"
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
