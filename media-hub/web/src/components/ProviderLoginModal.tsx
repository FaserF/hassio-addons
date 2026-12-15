import { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, Loader2, QrCode, ShieldCheck, UserCheck, X } from 'lucide-react';
import { BASE, apiFetch } from '../lib/api';

export interface OidcConfig {
  enabled: boolean;
  force_sso?: boolean;
  seamless_sso?: boolean;
  provider_name?: string;
}

interface ProviderLoginModalProps {
  open: boolean;
  guestEnabled: boolean;
  oidc?: OidcConfig;
  onClose?: () => void;
  onAuthenticated: () => Promise<void> | void;
  onShowPassQr?: () => void;
}

export function ProviderLoginModal({
  open,
  guestEnabled,
  oidc,
  onClose,
  onAuthenticated,
  onShowPassQr,
}: ProviderLoginModalProps) {
  const [activeProvider, setActiveProvider] = useState<'spotify' | 'youtube_music' | null>(null);
  const [novncUrl, setNovncUrl] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busyProvider, setBusyProvider] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !oidc?.enabled || !oidc.force_sso) return;
    if (sessionStorage.getItem('revera_oidc_auto_tried')) return;
    sessionStorage.setItem('revera_oidc_auto_tried', '1');
    void apiFetch<{ url?: string }>('/api/v1/auth/oidc/login')
      .then((res) => {
        if (res.url) window.location.href = res.url;
      })
      .catch(() => {});
  }, [open, oidc]);

  useEffect(() => {
    if (!open || !activeProvider) return;
    let cancelled = false;
    const poll = async () => {
      try {
        const res = await apiFetch<{ authenticated: boolean; display_name?: string }>(
          `/api/v1/auth/provider-login/poll?provider=${activeProvider}`
        );
        if (!cancelled && res.authenticated) {
          setStatusMsg(`Signed in as ${res.display_name || activeProvider}`);
          setActiveProvider(null);
          await onAuthenticated();
        }
      } catch (e) {
        if (!cancelled) {
          setErrorMsg((e as Error).message);
          setActiveProvider(null);
        }
      }
    };
    const timer = window.setInterval(poll, 2500);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [open, activeProvider, onAuthenticated]);

  if (!open) return null;

  const startProviderLogin = async (provider: 'spotify' | 'youtube_music') => {
    setBusyProvider(provider);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const res = await apiFetch<{ novnc_url: string; novnc_enabled: boolean }>(
        '/api/v1/auth/provider-login/start',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider }),
        }
      );
      if (!res.novnc_enabled) {
        throw new Error('Interactive browser login (noVNC) is disabled in add-on config.');
      }
      setNovncUrl(`${BASE}/${res.novnc_url}`);
      setActiveProvider(provider);
    } catch (e) {
      setErrorMsg((e as Error).message);
    } finally {
      setBusyProvider(null);
    }
  };

  const startOidcLogin = async () => {
    setBusyProvider('oidc');
    setErrorMsg('');
    try {
      const res = await apiFetch<{ url?: string }>('/api/v1/auth/oidc/login');
      if (!res.url) throw new Error('OIDC authorization URL unavailable');
      window.location.href = res.url;
    } catch (e) {
      setErrorMsg((e as Error).message);
      setBusyProvider(null);
    }
  };

  const handleGuest = async () => {
    setBusyProvider('guest');
    setErrorMsg('');
    try {
      await apiFetch('/api/v1/auth/guest', { method: 'POST' });
      await onAuthenticated();
    } catch (e) {
      setErrorMsg((e as Error).message);
    } finally {
      setBusyProvider(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-2xl md:p-6">
      <div
        className={`glass-panel gpu-layer relative flex flex-col overflow-hidden rounded-3xl ${
          activeProvider ? 'h-[88vh] w-full max-w-4xl' : 'w-full max-w-md p-6'
        }`}
      >
        {activeProvider ? (
          <>
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Loader2 className="h-4 w-4 animate-spin text-[#1ed760]" />
                <div>
                  <div className="text-sm font-semibold">
                    Sign in with {activeProvider === 'spotify' ? 'Spotify' : 'YouTube Music'}
                  </div>
                  <div className="text-[11px] text-white/55">
                    Complete sign-in below — Revera detects your session automatically.
                  </div>
                </div>
              </div>
              <button
                onClick={() => setActiveProvider(null)}
                className="rounded-full bg-white/10 p-2 text-white/75 hover:bg-white/20 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <iframe
              src={novncUrl}
              title="Interactive Provider Login"
              className="h-full w-full flex-1 border-0 bg-black"
            />
          </>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={`${BASE}/icon.png`}
                  alt="Revera"
                  className="h-11 w-11 rounded-2xl object-cover"
                />
                <div>
                  <h2 className="text-xl font-bold tracking-tight">Revera Media Hub</h2>
                  <p className="text-xs text-white/55">
                    Sign in with your streaming or SSO account
                  </p>
                </div>
              </div>
              {onClose && (
                <button
                  onClick={onClose}
                  className="rounded-full bg-white/10 p-2 text-white/70 hover:bg-white/20 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {errorMsg && (
              <div className="mb-4 rounded-2xl border border-red-500/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200">
                {errorMsg}
              </div>
            )}
            {statusMsg && (
              <div className="mb-4 flex items-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4" /> {statusMsg}
              </div>
            )}

            <div className="space-y-3">
              {oidc?.enabled && (
                <button
                  disabled={busyProvider !== null}
                  onClick={startOidcLogin}
                  className="revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-sky-400 px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
                >
                  {busyProvider === 'oidc' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <KeyRound className="h-4 w-4" />
                  )}
                  {oidc.provider_name || 'SSO via OIDC'}
                </button>
              )}

              <button
                disabled={busyProvider !== null}
                onClick={() => startProviderLogin('spotify')}
                className="revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1ed760] px-5 py-3.5 text-sm font-bold text-black hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
              >
                {busyProvider === 'spotify' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                Continue with Spotify
              </button>

              <button
                disabled={busyProvider !== null}
                onClick={() => startProviderLogin('youtube_music')}
                className="revera-spring flex w-full items-center justify-center gap-2.5 rounded-full bg-white/10 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/15 active:scale-[0.98] disabled:opacity-60"
              >
                {busyProvider === 'youtube_music' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#ff0033]" />
                )}
                Continue with YouTube Music
              </button>

              {onShowPassQr && (
                <button
                  disabled={busyProvider !== null}
                  onClick={onShowPassQr}
                  className="revera-spring flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-black/40 px-5 py-3 text-xs font-medium text-white/80 hover:bg-white/10 disabled:opacity-60"
                >
                  <QrCode className="h-4 w-4" /> Sync from Revera Android App (QR)
                </button>
              )}

              {guestEnabled && (
                <button
                  disabled={busyProvider !== null}
                  onClick={handleGuest}
                  className="revera-spring flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium text-white/60 hover:text-white disabled:opacity-60"
                >
                  <UserCheck className="h-3.5 w-3.5" /> Continue in Anonymous Guest Mode
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
