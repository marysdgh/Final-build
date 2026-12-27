import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, KeyRound, Lock, Sparkles, UserCheck, UserPlus, X } from 'lucide-react';
import { AvatarAppearance } from '../game/types';
import { AVATAR_PRESETS, DEFAULT_AVATAR } from '../game/worldData';
import { patchAvatarField } from '../game/avatarLogic';
import { WardrobePreview } from './WardrobePreview';
import type { MailboxSessionState } from './MailboxModal';

interface PlayerProfileResponse {
  handle: string;
  displayName: string;
  avatarConfig: Record<string, unknown> | null;
  onboardingCompleted: boolean;
}

const ONBOARDING_OUTFIT_PRESETS: Array<{ label: string; patch: Partial<AvatarAppearance> }> = [
  {
    label: 'Classic Victorian',
    patch: {
      coatColor: '#681d2a',
      trimColor: '#efe6d5',
      scarfColor: '#183b32',
      hatStyle: 'beret',
      hatColor: '#681d2a',
      gloveColor: '#39251f',
      bootColor: '#2a1a15',
    },
  },
  {
    label: 'Forest Caroler',
    patch: {
      coatColor: '#183b32',
      trimColor: '#d9c5a0',
      scarfColor: '#8c2836',
      hatStyle: 'beanie',
      hatColor: '#183b32',
      gloveColor: '#b89b72',
      bootColor: '#4b2f23',
    },
  },
  {
    label: 'Starlight Gala',
    patch: {
      coatColor: '#263850',
      trimColor: '#efe6d5',
      scarfColor: '#c99d5a',
      hatStyle: 'earmuffs',
      hatColor: '#263850',
      gloveColor: '#232833',
      bootColor: '#1c1d22',
    },
  },
  {
    label: 'Cozy Cocoa',
    patch: {
      coatColor: '#4f3529',
      trimColor: '#efe6d5',
      scarfColor: '#efe6d5',
      hatStyle: 'beanie',
      hatColor: '#dfd3bf',
      gloveColor: '#39251f',
      bootColor: '#634332',
    },
  },
];

interface SwatchGroupProps {
  label: string;
  colors: string[];
  value: string;
  onChange: (c: string) => void;
}

const SwatchGroup: React.FC<SwatchGroupProps> = ({ label, colors, value, onChange }) => (
  <div>
    <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#681d2a]">{label}</div>
    <div className="flex flex-wrap gap-1.5">
      {colors.map((c) => {
        const active = value.toLowerCase() === c.toLowerCase();
        return (
          <button
            key={c}
            type="button"
            aria-label={`${label} ${c}`}
            onClick={() => onChange(c)}
            className={`h-6 w-6 rounded-full border transition ${
              active ? 'scale-110 border-[#244a38] ring-2 ring-[#c5a267]' : 'border-[#391c22]/25 hover:scale-105'
            }`}
            style={{ backgroundColor: c }}
          />
        );
      })}
    </div>
  </div>
);

interface PlayerOnboardingModalProps {
  open: boolean;
  initialStep: 'account' | 'character';
  existingSession: MailboxSessionState | null;
  appearance: AvatarAppearance;
  notice?: string | null;
  onClose: () => void;
  onSessionReady: (session: MailboxSessionState, profile: PlayerProfileResponse | null) => void;
  onAppearanceChange: (next: AvatarAppearance) => void;
  onComplete: (savedAppearance: AvatarAppearance, displayName: string) => void;
  onContinueAsGuest: () => void;
}

export const PlayerOnboardingModal: React.FC<PlayerOnboardingModalProps> = ({
  open,
  initialStep,
  existingSession,
  appearance,
  notice,
  onClose,
  onSessionReady,
  onAppearanceChange,
  onComplete,
  onContinueAsGuest,
}) => {
  const [step, setStep] = useState<'account' | 'character'>(initialStep);
  const [authMode, setAuthMode] = useState<'signin' | 'create'>('signin');
  const [handle, setHandle] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [draftAppearance, setDraftAppearance] = useState<AvatarAppearance>(appearance);
  const [session, setSession] = useState<MailboxSessionState | null>(existingSession);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wasOpenRef = React.useRef(false);
  React.useEffect(() => {
    if (!open) {
      wasOpenRef.current = false;
      return;
    }
    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      setStep(existingSession && initialStep === 'character' ? 'character' : initialStep);
      setSession(existingSession);
      setDraftAppearance(appearance);
      setError(null);
    }
  }, [open, initialStep, existingSession, appearance]);

  if (!open) return null;

  const updateDraft = (next: AvatarAppearance) => {
    setDraftAppearance(next);
    onAppearanceChange(next);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanHandle = handle.trim().toLowerCase().replace(/^@+/, '');
    if (cleanHandle.length < 2 || cleanHandle.length > 20 || !/^[a-z0-9_-]+$/.test(cleanHandle)) {
      setError('Handle must be 2–20 letters, numbers, dashes, or underscores.');
      return;
    }
    if (passphrase.length < 4 || passphrase.length > 64) {
      setError('Passphrase must be 4–64 characters.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/mailbox/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          handle: cleanHandle,
          displayName: authMode === 'create' ? displayName.trim() || cleanHandle : undefined,
          passphrase,
          mode: authMode,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.token || !data?.account) {
        setError(data?.message || 'Could not access your Evermore account right now.');
        return;
      }

      const nextSession: MailboxSessionState = {
        token: data.token,
        handle: data.account.handle,
        displayName: data.account.displayName,
      };
      const profile: PlayerProfileResponse | null = data.profile ?? null;
      setSession(nextSession);
      onSessionReady(nextSession, profile);

      // Returning player with a completed saved character skips recreation!
      if (profile?.onboardingCompleted && profile.avatarConfig) {
        const restored: AvatarAppearance = {
          ...DEFAULT_AVATAR,
          ...(profile.avatarConfig as Partial<AvatarAppearance>),
          name:
            typeof profile.avatarConfig.name === 'string' && profile.avatarConfig.name.trim()
              ? profile.avatarConfig.name.trim()
              : profile.displayName,
        };
        onComplete(restored, profile.displayName);
        return;
      }

      // New account or account that has not yet created a character
      const seededName = (displayName.trim() || nextSession.displayName || nextSession.handle).slice(0, 20);
      const seeded: AvatarAppearance = { ...draftAppearance, name: seededName };
      setDraftAppearance(seeded);
      onAppearanceChange(seeded);
      setStep('character');
    } catch {
      setError('Network error while connecting to Evermore. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCharacter = async () => {
    setError(null);
    const cleanName = (draftAppearance.name || session?.displayName || 'Traveler').trim().slice(0, 20) || 'Traveler';
    const finalAppearance: AvatarAppearance = { ...draftAppearance, name: cleanName };

    if (!session) {
      onComplete(finalAppearance, cleanName);
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/player/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({
          displayName: cleanName,
          avatarConfig: finalAppearance,
          onboardingCompleted: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok || !data?.profile) {
        setError(data?.message || 'Could not save your character to your account.');
        return;
      }
      const saved: AvatarAppearance = {
        ...finalAppearance,
        ...(data.profile.avatarConfig as Partial<AvatarAppearance>),
      };
      onComplete(saved, data.profile.displayName || cleanName);
    } catch {
      setError('Could not save your character right now. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={step === 'account' ? 'Evermore Account Access' : 'Create Your Evermore Character'}
      data-testid="player-onboarding-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      style={{ background: 'radial-gradient(circle at center, rgba(14, 18, 30, 0.36) 0%, rgba(7, 10, 18, 0.68) 100%)' }}
    >
      <div
        className={`relative w-full overflow-hidden rounded-2xl border-2 border-[#c5a267] shadow-2xl ${
          step === 'character' ? 'max-w-4xl max-h-[92dvh] flex flex-col' : 'max-w-md'
        }`}
        style={{
          background: 'linear-gradient(160deg, #fffdf7 0%, #f7ebd5 60%, #eedbbf 100%)',
          color: '#391c22',
        }}
      >
        <div
          aria-hidden="true"
          className="h-1.5 w-full"
          style={{
            background: 'linear-gradient(90deg, #183b32 0%, #762638 35%, #c5a267 50%, #762638 65%, #183b32 100%)',
          }}
        />
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-3.5 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#c5a267]/70 bg-[#fffdf7]/90 text-[#762638] transition hover:bg-[#762638] hover:text-[#fffdf7]"
        >
          <X className="h-4 w-4" />
        </button>

        {step === 'account' ? (
          <div className="p-6 sm:p-7">
            <div className="pr-8">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#244a38]">
                <Sparkles className="h-3.5 w-3.5 text-[#c5a267]" />
                <span>Evermore Resident Pass</span>
              </div>
              <h2 className="mt-1 font-display text-3xl font-semibold leading-tight text-[#762638]">
                Welcome to Evermore
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5c4134]">
                A little world of Christmas magic awaits you. Sign in or create an account to save your character, mailbox letters, and keepsake gifts.
              </p>
            </div>

            {notice && (
              <div
                role="status"
                className="mt-4 rounded-lg border border-[#c5a267]/80 bg-[#fff4d8] px-3 py-2 text-xs font-medium text-[#5c3d1e]"
              >
                {notice}
              </div>
            )}

            {/* Mode Toggle */}
            <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-[#c5a267]/60 bg-[#fffdf7]/80 p-1">
              <button
                type="button"
                data-testid="onboarding-tab-signin"
                onClick={() => {
                  setAuthMode('signin');
                  setError(null);
                }}
                className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition ${
                  authMode === 'signin'
                    ? 'bg-[#762638] text-[#fffdf7] shadow-sm'
                    : 'text-[#5c4134] hover:bg-[#f7ebd5]'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                data-testid="onboarding-tab-create"
                onClick={() => {
                  setAuthMode('create');
                  setError(null);
                }}
                className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition ${
                  authMode === 'create'
                    ? 'bg-[#244a38] text-[#fffdf7] shadow-sm'
                    : 'text-[#5c4134] hover:bg-[#f7ebd5]'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Create Account</span>
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#681d2a]">
                  Evermore Handle
                </label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-semibold text-[#8a674d]">
                    @
                  </span>
                  <input
                    type="text"
                    required
                    value={handle}
                    onChange={(e) => setHandle(e.target.value.replace(/^@+/, '').slice(0, 20))}
                    placeholder="clara_winter"
                    autoComplete="username"
                    data-testid="onboarding-handle-input"
                    className="h-10 w-full rounded-lg border border-[#c5a267]/80 bg-[#fffdf7] pr-3 pl-7 text-sm text-[#2b1d17] focus:border-[#762638] focus:outline-none"
                  />
                </div>
              </div>

              {authMode === 'create' && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#681d2a]">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value.slice(0, 28))}
                    placeholder="Clara"
                    data-testid="onboarding-name-input"
                    className="mt-1 h-10 w-full rounded-lg border border-[#c5a267]/80 bg-[#fffdf7] px-3 text-sm text-[#2b1d17] focus:border-[#244a38] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#681d2a]">
                  Secret Passphrase
                </label>
                <div className="relative mt-1">
                  <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8a674d]" />
                  <input
                    type="password"
                    required
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value.slice(0, 64))}
                    placeholder="At least 4 characters"
                    autoComplete={authMode === 'create' ? 'new-password' : 'current-password'}
                    data-testid="onboarding-passphrase-input"
                    className="h-10 w-full rounded-lg border border-[#c5a267]/80 bg-[#fffdf7] pr-3 pl-8 text-sm text-[#2b1d17] focus:border-[#762638] focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#9e2538]/40 bg-[#9e2538]/10 px-3 py-2 text-xs font-medium text-[#762638]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                data-testid="onboarding-auth-submit"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#c5a267] bg-[#762638] text-sm font-semibold text-[#fffdf7] shadow-md transition hover:brightness-110 disabled:opacity-60"
              >
                <Lock className="h-4 w-4 text-[#f6d587]" />
                <span>
                  {busy
                    ? 'Opening village gates…'
                    : authMode === 'create'
                      ? 'Create Account & Customize Character'
                      : 'Sign In to Evermore'}
                </span>
              </button>
            </form>

            <div className="mt-4 flex items-center justify-between border-t border-[#c5a267]/45 pt-3 text-[11px] text-[#6b4e3f]">
              <span>Works with Post Office & Gifts</span>
              <button
                type="button"
                data-testid="onboarding-guest-btn"
                onClick={onContinueAsGuest}
                className="font-semibold text-[#244a38] underline underline-offset-2 hover:text-[#762638]"
              >
                Continue as Guest
              </button>
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c5a267]/45 pb-3 pr-10">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#244a38]">
                  {session ? `Signed in as @${session.handle}` : 'Your Winter Identity'}
                </div>
                <h2 className="font-display text-3xl font-semibold leading-tight text-[#762638]">
                  Create Your Character
                </h2>
              </div>
              {!session && (
                <button
                  type="button"
                  onClick={() => setStep('account')}
                  className="inline-flex items-center gap-1 rounded-full border border-[#c5a267] bg-[#fffdf7] px-3 py-1 text-xs font-semibold text-[#762638]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Account</span>
                </button>
              )}
            </div>

            <div className="mt-4 grid min-h-0 flex-1 gap-5 overflow-y-auto md:grid-cols-[260px_1fr]">
              <div className="space-y-3">
                <WardrobePreview appearance={draftAppearance} />
                <div className="rounded-xl border border-[#c5a267]/50 bg-[#fffdf7]/80 p-2.5 text-[11px] leading-snug text-[#5c4134]">
                  Your name and winter look are saved directly to your Evermore account and appear across the village, seated scenes, and first-person sleeves.
                </div>
              </div>

              <div className="space-y-3 pb-1">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#681d2a]">
                      Character Name
                    </label>
                    <input
                      type="text"
                      value={draftAppearance.name}
                      onChange={(e) => updateDraft(patchAvatarField(draftAppearance, 'name', e.target.value.slice(0, 20)))}
                      placeholder="Your name"
                      data-testid="onboarding-character-name"
                      className="mt-1 h-9 w-full rounded-lg border border-[#c5a267]/70 bg-[#fffdf7] px-3 text-sm text-[#2b1d17] focus:border-[#762638] focus:outline-none"
                    />
                  </div>
                  <div>
                    <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#681d2a]">
                      Presentation
                    </div>
                    <div className="flex gap-1.5">
                      {(['female', 'male'] as const).map((pres) => (
                        <button
                          key={pres}
                          type="button"
                          onClick={() => updateDraft(patchAvatarField(draftAppearance, 'presentation', pres))}
                          className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold capitalize transition ${
                            (draftAppearance.presentation ?? 'female') === pres
                              ? 'border-[#c5a267] bg-[#762638] text-[#fffdf7]'
                              : 'border-[#c5a267]/45 bg-[#fffdf7] text-[#391c22] hover:bg-[#f7ebd5]'
                          }`}
                        >
                          {pres}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#681d2a]">
                    Curated Winter Looks
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {ONBOARDING_OUTFIT_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => updateDraft({ ...draftAppearance, ...preset.patch })}
                        className="flex items-center gap-1.5 rounded-lg border border-[#c5a267]/50 bg-[#fffdf7] px-2 py-1.5 text-left text-[11px] font-medium text-[#391c22] hover:bg-[#eedbbf]"
                      >
                        <span className="flex shrink-0 -space-x-1">
                          <span
                            className="h-3 w-3 rounded-full border border-white/80"
                            style={{ backgroundColor: preset.patch.coatColor }}
                          />
                          <span
                            className="h-3 w-3 rounded-full border border-white/80"
                            style={{ backgroundColor: preset.patch.scarfColor }}
                          />
                        </span>
                        <span className="truncate">{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <SwatchGroup
                    label="Coat"
                    colors={AVATAR_PRESETS.coatColors}
                    value={draftAppearance.coatColor}
                    onChange={(c) => updateDraft(patchAvatarField(draftAppearance, 'coatColor', c))}
                  />
                  <SwatchGroup
                    label="Fur Trim"
                    colors={AVATAR_PRESETS.trimColors}
                    value={draftAppearance.trimColor}
                    onChange={(c) => updateDraft(patchAvatarField(draftAppearance, 'trimColor', c))}
                  />
                  <SwatchGroup
                    label="Scarf"
                    colors={AVATAR_PRESETS.scarfColors}
                    value={draftAppearance.scarfColor}
                    onChange={(c) => updateDraft(patchAvatarField(draftAppearance, 'scarfColor', c))}
                  />
                  <SwatchGroup
                    label="Hat Color"
                    colors={AVATAR_PRESETS.hatColors}
                    value={draftAppearance.hatColor}
                    onChange={(c) => updateDraft(patchAvatarField(draftAppearance, 'hatColor', c))}
                  />
                  <SwatchGroup
                    label="Mittens"
                    colors={AVATAR_PRESETS.gloveColors}
                    value={draftAppearance.gloveColor}
                    onChange={(c) => updateDraft(patchAvatarField(draftAppearance, 'gloveColor', c))}
                  />
                  <SwatchGroup
                    label="Boots"
                    colors={AVATAR_PRESETS.bootColors}
                    value={draftAppearance.bootColor}
                    onChange={(c) => updateDraft(patchAvatarField(draftAppearance, 'bootColor', c))}
                  />
                  <SwatchGroup
                    label="Skin Tone"
                    colors={AVATAR_PRESETS.skinTones}
                    value={draftAppearance.skinTone}
                    onChange={(c) => updateDraft(patchAvatarField(draftAppearance, 'skinTone', c))}
                  />
                  <SwatchGroup
                    label="Hair Color"
                    colors={AVATAR_PRESETS.hairColors}
                    value={draftAppearance.hairColor}
                    onChange={(c) => updateDraft(patchAvatarField(draftAppearance, 'hairColor', c))}
                  />
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#681d2a]">
                      Hair Style
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(['wavy', 'bob', 'long', 'braids', 'short'] as const).map((hs) => (
                        <button
                          key={hs}
                          type="button"
                          onClick={() => updateDraft(patchAvatarField(draftAppearance, 'hairStyle', hs))}
                          className={`rounded-md border px-2 py-1 text-[11px] capitalize ${
                            draftAppearance.hairStyle === hs
                              ? 'border-[#c5a267] bg-[#244a38] text-[#fffdf7]'
                              : 'border-[#c5a267]/45 bg-[#fffdf7] text-[#391c22]'
                          }`}
                        >
                          {hs}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#681d2a]">
                      Hat Style
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(['beret', 'beanie', 'earmuffs', 'tophat', 'none'] as const).map((hat) => (
                        <button
                          key={hat}
                          type="button"
                          onClick={() => updateDraft(patchAvatarField(draftAppearance, 'hatStyle', hat))}
                          className={`rounded-md border px-2 py-1 text-[11px] capitalize ${
                            draftAppearance.hatStyle === hat
                              ? 'border-[#c5a267] bg-[#244a38] text-[#fffdf7]'
                              : 'border-[#c5a267]/45 bg-[#fffdf7] text-[#391c22]'
                          }`}
                        >
                          {hat}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-3 rounded-lg border border-[#9e2538]/40 bg-[#9e2538]/10 px-3 py-2 text-xs font-medium text-[#762638]"
              >
                {error}
              </div>
            )}

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#c5a267]/45 pt-3">
              <button
                type="button"
                disabled={busy}
                data-testid="onboarding-save-enter"
                onClick={handleSaveCharacter}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#c5a267] bg-[#762638] px-6 text-sm font-semibold text-[#fffdf7] shadow-md transition hover:brightness-110 disabled:opacity-60"
              >
                <span>{busy ? 'Saving your look…' : 'Save & Enter Evermore'}</span>
                <ArrowRight className="h-4 w-4 text-[#f6d587]" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
