import { ChangeEvent, useRef, useState } from 'react';
import {
  ArrowLeft,
  Cloud,
  Download,
  FileSpreadsheet,
  Globe,
  Lock,
  LogOut,
  RotateCcw,
  Settings,
  Shield,
  Upload,
} from 'lucide-react';
import { PWAInstallButton } from '../../components/PWAInstallButton';
import { KhatabookTranslations, LANG_OPTIONS } from '../i18n';
import { maskPhoneNumber } from '../ledgerUtils';
import { KhatabookLang, KhatabookLockProfile } from '../types';

interface AccountInfo {
  displayName: string;
  email: string;
}

interface MoreSettingsViewProps {
  lang: KhatabookLang;
  t: KhatabookTranslations;
  lockProfile: KhatabookLockProfile | null;
  account: AccountInfo | null;
  authReady: boolean;
  authBusy: boolean;
  syncingCloud: boolean;
  onChangeLang: (lang: KhatabookLang) => void;
  onExportCsv: () => void;
  onDownloadBackup: () => void;
  onRestoreBackupFile: (file: File) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onLockNow: () => void;
  onResetPin: () => void;
  onBackToOrderBook: () => void;
}

export function MoreSettingsView({
  lang,
  t,
  lockProfile,
  account,
  authReady,
  authBusy,
  syncingCloud,
  onChangeLang,
  onExportCsv,
  onDownloadBackup,
  onRestoreBackupFile,
  onSignIn,
  onSignOut,
  onLockNow,
  onResetPin,
  onBackToOrderBook,
}: MoreSettingsViewProps) {
  const restoreInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmResetPin, setConfirmResetPin] = useState(false);

  const handleRestoreChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onRestoreBackupFile(file);
    if (restoreInputRef.current) {
      restoreInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F4F7FB] pb-24">
      <header className="sticky top-0 z-20 bg-blue-700 text-white shadow-xs">
        <div className="max-w-3xl mx-auto px-4 sm:px-5 h-14 flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-100 shrink-0" aria-hidden="true" />
          <h1 className="text-base sm:text-lg font-bold tracking-tight truncate">{t.moreTitle}</h1>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-3.5 sm:px-5 pt-4 space-y-4">
        {/* Language Toggle Card */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
            <h2 className="text-sm sm:text-base font-bold text-slate-900">{t.languageTitle}</h2>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">{t.languageDesc}</p>

          <div className="mt-3.5 grid grid-cols-3 gap-2">
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLang(opt.code)}
                data-testid={`lang-btn-${opt.code}`}
                className={[
                  'min-h-[46px] rounded-xl border text-sm font-bold transition-colors cursor-pointer',
                  lang === opt.code
                    ? 'bg-blue-700 border-blue-700 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-blue-50',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        {/* Export CSV, Backup & Restore Card */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-3.5">
          <h2 className="text-sm sm:text-base font-bold text-slate-900">{t.reportsAndBackup}</h2>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900">{t.exportCsvTitle}</p>
              <p className="text-xs text-slate-500 mt-0.5">{t.exportCsvDesc}</p>
            </div>
            <button
              type="button"
              onClick={onExportCsv}
              data-testid="export-csv-btn"
              className="min-h-[44px] px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.exportCsvBtn}</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900">{t.backupJsonTitle}</p>
              <p className="text-xs text-slate-500 mt-0.5">{t.backupJsonDesc}</p>
            </div>
            <button
              type="button"
              onClick={onDownloadBackup}
              data-testid="backup-json-btn"
              className="min-h-[44px] px-4 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 text-blue-800 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.backupJsonBtn}</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900">{t.restoreJsonTitle}</p>
              <p className="text-xs text-slate-500 mt-0.5">{t.restoreJsonDesc}</p>
            </div>
            <input
              ref={restoreInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleRestoreChange}
              className="hidden"
              data-testid="restore-json-input"
            />
            <button
              type="button"
              onClick={() => restoreInputRef.current?.click()}
              data-testid="restore-json-btn"
              className="min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.restoreJsonBtn}</span>
            </button>
          </div>
        </section>

        {/* Firebase Cloud Sync Card */}
        {authReady && (
          <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs">
            <div className="flex items-center gap-2">
              <Cloud className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
              <h2 className="text-sm sm:text-base font-bold text-slate-900">{t.cloudSyncTitle}</h2>
            </div>

            {account ? (
              <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {syncingCloud ? 'Syncing...' : account.displayName}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{account.email}</p>
                  <p className="text-xs font-medium text-emerald-700 mt-0.5">
                    {t.cloudSyncConnected}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  disabled={authBusy}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-bold text-slate-700 inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.signOut}</span>
                </button>
              </div>
            ) : (
              <div className="mt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-slate-600">{t.cloudSyncLocal}</p>
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={authBusy}
                  className="min-h-[44px] px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <Cloud className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{authBusy ? 'Signing in...' : t.signInSync}</span>
                </button>
              </div>
            )}
          </section>
        )}

        {/* Security & PIN Lock Card */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
            <h2 className="text-sm sm:text-base font-bold text-slate-900">{t.securityTitle}</h2>
          </div>

          {lockProfile && (
            <p className="text-xs sm:text-sm text-slate-600 tabular-nums">
              {t.registeredPhone}:{' '}
              <strong className="text-slate-900">{maskPhoneNumber(lockProfile.phone)}</strong>
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onLockNow}
              data-testid="more-lock-btn"
              className="min-h-[46px] px-4 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.lockNow}</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetPin((v) => !v)}
              className="min-h-[46px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.changePin}</span>
            </button>
          </div>

          {confirmResetPin && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5">
              <p className="text-xs text-amber-950">{t.resetPinPrompt}</p>
              <div className="mt-2.5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmResetPin(false)}
                  className="min-h-[36px] px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmResetPin(false);
                    onResetPin();
                  }}
                  className="min-h-[36px] px-3.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold text-white cursor-pointer"
                >
                  {t.resetPinConfirm}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Install PWA + Switch back to Order Book */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-3">
          <PWAInstallButton label={t.installAppTitle} />

          <button
            type="button"
            onClick={onBackToOrderBook}
            data-testid="back-to-order-book-btn"
            className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.backToOrderBook}</span>
          </button>
        </section>
      </main>
    </div>
  );
}
