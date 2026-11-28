import { FormEvent, useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Delete, Lock, Phone, ShieldCheck } from 'lucide-react';
import { KhatabookTranslations, LANG_OPTIONS } from '../i18n';
import {
  hashPin,
  isValidIndianPhone,
  isValidPin,
  maskPhoneNumber,
  normalizeIndianPhone,
} from '../ledgerUtils';
import { KhatabookLang, KhatabookLockProfile } from '../types';

interface PinLockScreenProps {
  profile: KhatabookLockProfile | null;
  lang: KhatabookLang;
  t: KhatabookTranslations;
  onChangeLang: (lang: KhatabookLang) => void;
  onSetupComplete: (profile: KhatabookLockProfile) => void;
  onUnlockSuccess: () => void;
  onResetProfile: () => void;
  onBackToOrderBook: () => void;
}

export function PinLockScreen({
  profile,
  lang,
  t,
  onChangeLang,
  onSetupComplete,
  onUnlockSuccess,
  onResetProfile,
  onBackToOrderBook,
}: PinLockScreenProps) {
  // Setup form state (when no PIN profile exists yet)
  const [phoneInput, setPhoneInput] = useState('');
  const [setupPin, setSetupPin] = useState('');
  const [setupError, setSetupError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Unlock keypad state (when PIN profile exists)
  const [enteredPin, setEnteredPin] = useState('');
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const verifyEnteredPin = useCallback(
    async (candidatePin: string) => {
      if (!profile) return;
      setSubmitting(true);
      try {
        const candidateHash = await hashPin(profile.phone, candidatePin);
        if (candidateHash === profile.pinHash) {
          setUnlockError(null);
          setEnteredPin('');
          onUnlockSuccess();
        } else {
          setUnlockError(t.wrongPinError);
          setEnteredPin('');
        }
      } finally {
        setSubmitting(false);
      }
    },
    [onUnlockSuccess, profile, t.wrongPinError]
  );

  const handleKeypadDigit = useCallback(
    (digit: string) => {
      if (submitting) return;
      setUnlockError(null);
      setEnteredPin((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          void verifyEnteredPin(next);
        }
        return next;
      });
    },
    [submitting, verifyEnteredPin]
  );

  const handleKeypadBackspace = useCallback(() => {
    if (submitting) return;
    setUnlockError(null);
    setEnteredPin((prev) => prev.slice(0, -1));
  }, [submitting]);

  // Allow keyboard numeric entry on desktop in unlock mode
  useEffect(() => {
    if (!profile) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleKeypadDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleKeypadBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKeypadBackspace, handleKeypadDigit, profile]);

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanPhone = normalizeIndianPhone(phoneInput);
    if (!isValidIndianPhone(cleanPhone)) {
      setSetupError(t.invalidPhoneError);
      return;
    }
    if (!isValidPin(setupPin)) {
      setSetupError(t.invalidPinError);
      return;
    }
    setSetupError(null);
    setSubmitting(true);
    try {
      const pinHash = await hashPin(cleanPhone, setupPin);
      onSetupComplete({
        phone: cleanPhone,
        pinHash,
        createdAt: Date.now(),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F4F7FB]">
      {/* Top blue header bar */}
      <header className="bg-blue-700 text-white">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToOrderBook}
            className="min-h-[40px] px-2.5 -ml-2 rounded-xl hover:bg-blue-600/80 text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.orderBook}</span>
          </button>

          <div
            role="group"
            aria-label="Language"
            className="inline-flex items-center rounded-xl bg-blue-800/80 p-0.5"
          >
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLang(opt.code)}
                className={[
                  'min-h-[32px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
                  lang === opt.code
                    ? 'bg-white text-blue-800 shadow-xs'
                    : 'text-blue-100 hover:text-white',
                ].join(' ')}
              >
                {opt.shortLabel}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-7">
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center">
              {profile ? (
                <Lock className="w-7 h-7" aria-hidden="true" />
              ) : (
                <ShieldCheck className="w-7 h-7" aria-hidden="true" />
              )}
            </div>
            <h1 className="mt-4 text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {profile ? t.unlockTitle : t.setupTitle}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed max-w-xs">
              {profile ? t.unlockSubtitle : t.setupSubtitle}
            </p>
          </div>

          {!profile ? (
            <form onSubmit={(e) => void handleSetupSubmit(e)} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="kb-setup-phone"
                  className="block text-sm font-semibold text-slate-700 mb-1.5"
                >
                  {t.mobileNumberLabel}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-sm font-semibold text-slate-500 inline-flex items-center gap-1 select-none">
                    <Phone className="w-4 h-4 text-blue-600" aria-hidden="true" />
                    +91
                  </span>
                  <input
                    id="kb-setup-phone"
                    data-testid="khatabook-phone-input"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={14}
                    value={phoneInput}
                    onChange={(e) => {
                      setSetupError(null);
                      setPhoneInput(e.target.value.replace(/[^\d\s+-]/g, ''));
                    }}
                    placeholder="98250 11223"
                    className="w-full min-h-[48px] pl-16 pr-4 rounded-xl border border-slate-300 bg-white text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="kb-setup-pin"
                  className="block text-sm font-semibold text-slate-700 mb-1.5"
                >
                  {t.createPinLabel}
                </label>
                <input
                  id="kb-setup-pin"
                  data-testid="khatabook-pin-input"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={setupPin}
                  onChange={(e) => {
                    setSetupError(null);
                    setSetupPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                  }}
                  placeholder="• • • •"
                  className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-center text-xl font-bold tracking-[0.55em] text-slate-900 placeholder:text-slate-400 placeholder:tracking-[0.4em] focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 tabular-nums"
                />
              </div>

              {setupError && (
                <p
                  role="alert"
                  className="text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
                >
                  {setupError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                data-testid="khatabook-setup-submit"
                className="w-full min-h-[50px] rounded-xl bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white text-base font-semibold transition-all cursor-pointer disabled:opacity-60"
              >
                {t.createPinBtn}
              </button>
            </form>
          ) : (
            <div className="mt-5">
              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                  {maskPhoneNumber(profile.phone)}
                </span>
              </div>

              {/* 4-dot PIN indicator */}
              <div
                className="mt-5 flex items-center justify-center gap-4"
                aria-label={`${enteredPin.length} of 4 PIN digits entered`}
              >
                {[0, 1, 2, 3].map((idx) => {
                  const filled = idx < enteredPin.length;
                  return (
                    <span
                      key={idx}
                      className={[
                        'w-4 h-4 rounded-full border-2 transition-all',
                        filled
                          ? 'bg-blue-700 border-blue-700 scale-110'
                          : 'bg-white border-slate-300',
                      ].join(' ')}
                    />
                  );
                })}
              </div>

              {unlockError && (
                <p
                  role="alert"
                  className="mt-4 text-center text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2"
                >
                  {unlockError}
                </p>
              )}

              {/* Big touch numeric keypad */}
              <div className="mt-6 grid grid-cols-3 gap-3 max-w-[260px] mx-auto">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleKeypadDigit(digit)}
                    data-testid={`pin-key-${digit}`}
                    className="h-14 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 active:scale-95 text-xl font-bold text-slate-900 tabular-nums transition-all cursor-pointer"
                  >
                    {digit}
                  </button>
                ))}
                <div aria-hidden="true" />
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleKeypadDigit('0')}
                  data-testid="pin-key-0"
                  className="h-14 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 active:scale-95 text-xl font-bold text-slate-900 tabular-nums transition-all cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleKeypadBackspace}
                  aria-label="Backspace"
                  className="h-14 rounded-2xl border border-slate-200 bg-white hover:bg-slate-100 active:scale-95 text-slate-700 flex items-center justify-center transition-all cursor-pointer"
                >
                  <Delete className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {/* In-page reset PIN confirmation */}
              <div className="mt-6 text-center">
                {!confirmingReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(true)}
                    className="text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                  >
                    {t.forgotPin}
                  </button>
                ) : (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-left">
                    <p className="text-xs text-amber-950 leading-relaxed">{t.resetPinPrompt}</p>
                    <div className="mt-3 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmingReset(false)}
                        className="min-h-[36px] px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        {t.cancel}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmingReset(false);
                          setEnteredPin('');
                          onResetProfile();
                        }}
                        className="min-h-[36px] px-3 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-semibold text-white cursor-pointer"
                      >
                        {t.resetPinConfirm}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
