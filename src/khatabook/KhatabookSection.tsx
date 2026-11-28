import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { BookOpen, Settings, Users } from 'lucide-react';
import { getTodayKey } from '../utils/dateUtils';
import { ensureUserProfile } from '../utils/firestoreOrders';
import { DaybookView } from './components/DaybookView';
import { EntryFormModal } from './components/EntryFormModal';
import { MoreSettingsView } from './components/MoreSettingsView';
import { PartyFormModal } from './components/PartyFormModal';
import { PartyLedgerView } from './components/PartyLedgerView';
import { PartyListHome } from './components/PartyListHome';
import { PinLockScreen } from './components/PinLockScreen';
import {
  createFirestoreEntry,
  createFirestoreParty,
  deleteFirestoreEntry,
  deleteFirestoreParty,
  subscribeToKhatabookEntries,
  subscribeToKhatabookParties,
  updateFirestoreParty,
  uploadKhatabookToCloud,
} from './firestoreKhatabook';
import { KHATABOOK_STRINGS } from './i18n';
import {
  buildLedgerCsv,
  computePartiesWithBalances,
  createBackupJson,
  getPartyEntriesWithRunningBalance,
  parseBackupJson,
} from './ledgerUtils';
import { shareOrDownloadPartyStatementPdf } from './pdfExport';
import {
  createKhatabookId,
  KHATABOOK_STORAGE_KEYS,
  loadKhatabookData,
  loadKhatabookLang,
  loadLockProfile,
  saveKhatabookData,
  saveKhatabookLang,
  saveLockProfile,
} from './storage';
import {
  EntryType,
  KhatabookEntry,
  KhatabookLang,
  KhatabookLockProfile,
  KhatabookParty,
  PartyType,
} from './types';

type BottomTab = 'parties' | 'daybook' | 'more';

interface KhatabookSectionProps {
  user: User | null;
  authReady: boolean;
  authBusy: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onShowToast: (message: string) => void;
  onFatalError: (err: Error) => void;
  onBackToOrderBook: () => void;
}

function triggerFileDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function KhatabookSection({
  user,
  authReady,
  authBusy,
  onSignIn,
  onSignOut,
  onShowToast,
  onFatalError,
  onBackToOrderBook,
}: KhatabookSectionProps) {
  const todayKey = useMemo(() => getTodayKey(), []);

  const [lang, setLang] = useState<KhatabookLang>(() =>
    loadKhatabookLang(typeof window !== 'undefined' ? window.localStorage : null)
  );
  const t = KHATABOOK_STRINGS[lang];

  const [lockProfile, setLockProfile] = useState<KhatabookLockProfile | null>(() =>
    loadLockProfile(typeof window !== 'undefined' ? window.localStorage : null)
  );
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const existingProfile = loadLockProfile(window.localStorage);
      if (!existingProfile) return false;
      return window.sessionStorage.getItem(KHATABOOK_STORAGE_KEYS.UNLOCKED_SESSION) === '1';
    } catch {
      return false;
    }
  });

  // Local device data (offline-first)
  const initialData = useMemo(
    () => loadKhatabookData(typeof window !== 'undefined' ? window.localStorage : null, todayKey),
    [todayKey]
  );
  const [localParties, setLocalParties] = useState<KhatabookParty[]>(initialData.parties);
  const [localEntries, setLocalEntries] = useState<KhatabookEntry[]>(initialData.entries);

  // Cloud Firestore state when signed in
  const [cloudParties, setCloudParties] = useState<KhatabookParty[] | null>(null);
  const [cloudEntries, setCloudEntries] = useState<KhatabookEntry[] | null>(null);
  const [syncingCloud, setSyncingCloud] = useState(false);

  const localPartiesRef = useRef(localParties);
  const localEntriesRef = useRef(localEntries);

  useEffect(() => {
    localPartiesRef.current = localParties;
  }, [localParties]);

  useEffect(() => {
    localEntriesRef.current = localEntries;
  }, [localEntries]);

  // Persist local data automatically
  useEffect(() => {
    if (typeof window !== 'undefined') {
      saveKhatabookData(window.localStorage, localParties, localEntries);
    }
  }, [localParties, localEntries]);

  // Persist selected language
  const handleChangeLang = useCallback((nextLang: KhatabookLang) => {
    setLang(nextLang);
    if (typeof window !== 'undefined') {
      saveKhatabookLang(window.localStorage, nextLang);
    }
  }, []);

  // Firestore real-time sync strictly gated on authReady && user
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setCloudParties(null);
      setCloudEntries(null);
      setSyncingCloud(false);
      return;
    }

    let cancelled = false;
    let unsubParties: (() => void) | null = null;
    let unsubEntries: (() => void) | null = null;
    let seededCloud = false;

    setSyncingCloud(true);

    (async () => {
      try {
        await ensureUserProfile(user);
        if (cancelled) return;

        unsubParties = subscribeToKhatabookParties(
          user.uid,
          (incomingParties) => {
            if (cancelled) return;
            setCloudParties(incomingParties);
            setSyncingCloud(false);

            if (!seededCloud && incomingParties.length === 0) {
              seededCloud = true;
              const seedParties = localPartiesRef.current;
              const seedEntries = localEntriesRef.current;
              if (seedParties.length > 0) {
                void uploadKhatabookToCloud(user.uid, seedParties, seedEntries).catch((err) => {
                  if (!cancelled) {
                    onFatalError(err instanceof Error ? err : new Error(String(err)));
                  }
                });
              }
            }
          },
          (err) => {
            if (!cancelled) {
              setSyncingCloud(false);
              onFatalError(err);
            }
          }
        );

        unsubEntries = subscribeToKhatabookEntries(
          user.uid,
          (incomingEntries) => {
            if (cancelled) return;
            setCloudEntries(incomingEntries);
          },
          (err) => {
            if (!cancelled) {
              onFatalError(err);
            }
          }
        );
      } catch (err) {
        if (!cancelled) {
          setSyncingCloud(false);
          onFatalError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    })();

    return () => {
      cancelled = true;
      if (unsubParties) unsubParties();
      if (unsubEntries) unsubEntries();
    };
  }, [authReady, user, onFatalError]);

  const parties = user && cloudParties !== null ? cloudParties : localParties;
  const entries = user && cloudEntries !== null ? cloudEntries : localEntries;

  // Navigation & Modal UI State
  const [bottomTab, setBottomTab] = useState<BottomTab>('parties');
  const [activePartyTab, setActivePartyTab] = useState<PartyType>('customer');
  const [selectedPartyId, setSelectedPartyId] = useState<string | null>(null);

  const [partyModalOpen, setPartyModalOpen] = useState(false);
  const [partyModalDefaultType, setPartyModalDefaultType] = useState<PartyType>('customer');
  const [editingParty, setEditingParty] = useState<KhatabookParty | null>(null);

  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [entryModalType, setEntryModalType] = useState<EntryType>('gave');

  const { enriched: partiesWithBalances, totalWillGet, totalWillGive } = useMemo(
    () => computePartiesWithBalances(parties, entries),
    [parties, entries]
  );

  const selectedParty = useMemo(
    () => partiesWithBalances.find((p) => p.id === selectedPartyId) ?? null,
    [partiesWithBalances, selectedPartyId]
  );

  const selectedPartyEntries = useMemo(
    () => (selectedParty ? getPartyEntriesWithRunningBalance(entries, selectedParty.id) : []),
    [entries, selectedParty]
  );

  // PIN Lock handlers
  const handleSetupPinComplete = useCallback(
    (profile: KhatabookLockProfile) => {
      setLockProfile(profile);
      setIsUnlocked(true);
      if (typeof window !== 'undefined') {
        saveLockProfile(window.localStorage, profile);
        try {
          window.sessionStorage.setItem(KHATABOOK_STORAGE_KEYS.UNLOCKED_SESSION, '1');
        } catch {
          // Ignore
        }
      }
      onShowToast(t.toastPinCreated);
    },
    [onShowToast, t.toastPinCreated]
  );

  const handleUnlockSuccess = useCallback(() => {
    setIsUnlocked(true);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(KHATABOOK_STORAGE_KEYS.UNLOCKED_SESSION, '1');
      } catch {
        // Ignore
      }
    }
  }, []);

  const handleLockNow = useCallback(() => {
    setIsUnlocked(false);
    setSelectedPartyId(null);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(KHATABOOK_STORAGE_KEYS.UNLOCKED_SESSION);
      } catch {
        // Ignore
      }
    }
    onShowToast(t.toastLocked);
  }, [onShowToast, t.toastLocked]);

  const handleResetPin = useCallback(() => {
    setLockProfile(null);
    setIsUnlocked(false);
    if (typeof window !== 'undefined') {
      saveLockProfile(window.localStorage, null);
      try {
        window.sessionStorage.removeItem(KHATABOOK_STORAGE_KEYS.UNLOCKED_SESSION);
      } catch {
        // Ignore
      }
    }
  }, []);

  // Party CRUD
  const handleOpenAddParty = useCallback((defaultType: PartyType) => {
    setEditingParty(null);
    setPartyModalDefaultType(defaultType);
    setPartyModalOpen(true);
  }, []);

  const handleSubmitParty = useCallback(
    async (data: { name: string; phone: string; type: PartyType }) => {
      if (user) {
        try {
          if (editingParty) {
            await updateFirestoreParty(editingParty.id, data);
            onShowToast(t.toastPartyUpdated);
          } else {
            await createFirestoreParty(user.uid, data);
            onShowToast(t.toastPartyAdded);
          }
          setPartyModalOpen(false);
          setEditingParty(null);
          setActivePartyTab(data.type);
        } catch (err) {
          onFatalError(err instanceof Error ? err : new Error(String(err)));
        }
        return;
      }

      const now = Date.now();
      if (editingParty) {
        setLocalParties((prev) =>
          prev.map((p) =>
            p.id === editingParty.id
              ? { ...p, name: data.name, phone: data.phone, type: data.type, updatedAt: now }
              : p
          )
        );
        onShowToast(t.toastPartyUpdated);
      } else {
        const created: KhatabookParty = {
          id: createKhatabookId('pty'),
          name: data.name,
          phone: data.phone,
          type: data.type,
          createdAt: now,
          updatedAt: now,
        };
        setLocalParties((prev) => [...prev, created]);
        onShowToast(t.toastPartyAdded);
      }
      setPartyModalOpen(false);
      setEditingParty(null);
      setActivePartyTab(data.type);
    },
    [editingParty, onFatalError, onShowToast, t.toastPartyAdded, t.toastPartyUpdated, user]
  );

  const handleDeleteSelectedParty = useCallback(async () => {
    if (!selectedParty) return;
    const partyId = selectedParty.id;

    if (user) {
      try {
        const associatedIds = entries.filter((e) => e.partyId === partyId).map((e) => e.id);
        await deleteFirestoreParty(partyId, associatedIds);
        setSelectedPartyId(null);
        onShowToast(t.toastPartyDeleted);
      } catch (err) {
        onFatalError(err instanceof Error ? err : new Error(String(err)));
      }
      return;
    }

    setLocalParties((prev) => prev.filter((p) => p.id !== partyId));
    setLocalEntries((prev) => prev.filter((e) => e.partyId !== partyId));
    setSelectedPartyId(null);
    onShowToast(t.toastPartyDeleted);
  }, [entries, onFatalError, onShowToast, selectedParty, t.toastPartyDeleted, user]);

  // Entry CRUD
  const handleSubmitEntry = useCallback(
    async (data: {
      type: EntryType;
      amount: number;
      note: string;
      date: string;
      billPhoto?: string;
    }) => {
      if (!selectedParty) return;

      if (user) {
        try {
          await createFirestoreEntry(user.uid, {
            partyId: selectedParty.id,
            ...data,
          });
          setEntryModalOpen(false);
          onShowToast(t.toastEntrySaved);
        } catch (err) {
          onFatalError(err instanceof Error ? err : new Error(String(err)));
        }
        return;
      }

      const now = Date.now();
      const created: KhatabookEntry = {
        id: createKhatabookId('ent'),
        partyId: selectedParty.id,
        type: data.type,
        amount: data.amount,
        note: data.note,
        date: data.date,
        ...(data.billPhoto ? { billPhoto: data.billPhoto } : {}),
        createdAt: now,
        updatedAt: now,
      };
      setLocalEntries((prev) => [...prev, created]);
      setEntryModalOpen(false);
      onShowToast(t.toastEntrySaved);
    },
    [onFatalError, onShowToast, selectedParty, t.toastEntrySaved, user]
  );

  const handleDeleteEntry = useCallback(
    async (entryId: string) => {
      if (user) {
        try {
          await deleteFirestoreEntry(entryId);
          onShowToast(t.toastEntryDeleted);
        } catch (err) {
          onFatalError(err instanceof Error ? err : new Error(String(err)));
        }
        return;
      }

      setLocalEntries((prev) => prev.filter((e) => e.id !== entryId));
      onShowToast(t.toastEntryDeleted);
    },
    [onFatalError, onShowToast, t.toastEntryDeleted, user]
  );

  // PDF, CSV, Backup & Restore
  const handleSharePdf = useCallback(async () => {
    if (!selectedParty) return;
    try {
      const result = await shareOrDownloadPartyStatementPdf(
        selectedParty,
        selectedPartyEntries,
        selectedParty.balance
      );
      onShowToast(result === 'shared' ? t.toastPdfShared : t.toastPdfDownloaded);
    } catch {
      onShowToast('Could not generate PDF statement.');
    }
  }, [onShowToast, selectedParty, selectedPartyEntries, t.toastPdfDownloaded, t.toastPdfShared]);

  const handleExportCsv = useCallback(() => {
    const csv = buildLedgerCsv(parties, entries);
    triggerFileDownload(csv, `khatabook-ledger-${todayKey}.csv`, 'text/csv;charset=utf-8;');
    onShowToast(t.toastCsvExported);
  }, [entries, onShowToast, parties, t.toastCsvExported, todayKey]);

  const handleDownloadBackup = useCallback(() => {
    const json = createBackupJson(parties, entries);
    triggerFileDownload(
      json,
      `khatabook-backup-${todayKey}.json`,
      'application/json;charset=utf-8;'
    );
    onShowToast(t.toastBackupSaved);
  }, [entries, onShowToast, parties, t.toastBackupSaved, todayKey]);

  const handleRestoreBackupFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onerror = () => onShowToast('Could not read backup file.');
      reader.onload = async () => {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const result = parseBackupJson(text);
        if (!result.ok) {
          onShowToast(result.error);
          return;
        }

        if (user) {
          try {
            await uploadKhatabookToCloud(user.uid, result.parties, result.entries);
            onShowToast(t.toastBackupRestored);
          } catch (err) {
            onFatalError(err instanceof Error ? err : new Error(String(err)));
          }
          return;
        }

        setLocalParties(result.parties);
        setLocalEntries(result.entries);
        onShowToast(t.toastBackupRestored);
      };
      reader.readAsText(file);
    },
    [onFatalError, onShowToast, t.toastBackupRestored, user]
  );

  // Lock screen gate
  if (!lockProfile || !isUnlocked) {
    return (
      <PinLockScreen
        profile={lockProfile}
        lang={lang}
        t={t}
        onChangeLang={handleChangeLang}
        onSetupComplete={handleSetupPinComplete}
        onUnlockSuccess={handleUnlockSuccess}
        onResetProfile={handleResetPin}
        onBackToOrderBook={onBackToOrderBook}
      />
    );
  }

  const accountInfo = user
    ? {
        displayName: user.displayName || user.email?.split('@')[0] || 'Account',
        email: user.email || '',
      }
    : null;

  return (
    <>
      {selectedParty ? (
        <PartyLedgerView
          party={selectedParty}
          entries={selectedPartyEntries}
          balance={selectedParty.balance}
          lang={lang}
          t={t}
          onBack={() => setSelectedPartyId(null)}
          onAddEntry={(type) => {
            setEntryModalType(type);
            setEntryModalOpen(true);
          }}
          onDeleteEntry={(id) => void handleDeleteEntry(id)}
          onEditParty={() => {
            setEditingParty(selectedParty);
            setPartyModalDefaultType(selectedParty.type);
            setPartyModalOpen(true);
          }}
          onDeleteParty={() => void handleDeleteSelectedParty()}
          onSharePdf={() => void handleSharePdf()}
          onWhatsAppRemind={() => onShowToast(t.toastWhatsAppOpening)}
        />
      ) : (
        <>
          {bottomTab === 'parties' && (
            <PartyListHome
              parties={partiesWithBalances}
              totalWillGet={totalWillGet}
              totalWillGive={totalWillGive}
              activePartyTab={activePartyTab}
              lang={lang}
              t={t}
              onChangePartyTab={setActivePartyTab}
              onChangeLang={handleChangeLang}
              onSelectParty={(id) => {
                setSelectedPartyId(id);
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onAddParty={handleOpenAddParty}
              onLock={handleLockNow}
              onBackToOrderBook={onBackToOrderBook}
            />
          )}

          {bottomTab === 'daybook' && (
            <DaybookView
              parties={parties}
              entries={entries}
              todayKey={todayKey}
              t={t}
              onSelectParty={(id) => {
                setSelectedPartyId(id);
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
            />
          )}

          {bottomTab === 'more' && (
            <MoreSettingsView
              lang={lang}
              t={t}
              lockProfile={lockProfile}
              account={accountInfo}
              authReady={authReady}
              authBusy={authBusy}
              syncingCloud={syncingCloud}
              onChangeLang={handleChangeLang}
              onExportCsv={handleExportCsv}
              onDownloadBackup={handleDownloadBackup}
              onRestoreBackupFile={handleRestoreBackupFile}
              onSignIn={onSignIn}
              onSignOut={onSignOut}
              onLockNow={handleLockNow}
              onResetPin={handleResetPin}
              onBackToOrderBook={onBackToOrderBook}
            />
          )}

          {/* Fixed Bottom Navigation (compact 64px height) */}
          <nav
            aria-label="Khatabook navigation"
            data-testid="khatabook-bottom-nav"
            className="fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-t border-slate-200"
          >
            <div className="max-w-3xl mx-auto h-full grid grid-cols-3">
              <button
                type="button"
                onClick={() => setBottomTab('parties')}
                data-testid="nav-parties"
                className={[
                  'flex flex-col items-center justify-center gap-0.5 text-xs font-bold transition-colors cursor-pointer',
                  bottomTab === 'parties'
                    ? 'text-blue-700'
                    : 'text-slate-500 hover:text-slate-800',
                ].join(' ')}
              >
                <Users className="w-5 h-5" aria-hidden="true" />
                <span>{t.navParties}</span>
              </button>

              <button
                type="button"
                onClick={() => setBottomTab('daybook')}
                data-testid="nav-daybook"
                className={[
                  'flex flex-col items-center justify-center gap-0.5 text-xs font-bold transition-colors cursor-pointer',
                  bottomTab === 'daybook'
                    ? 'text-blue-700'
                    : 'text-slate-500 hover:text-slate-800',
                ].join(' ')}
              >
                <BookOpen className="w-5 h-5" aria-hidden="true" />
                <span>{t.navDaybook}</span>
              </button>

              <button
                type="button"
                onClick={() => setBottomTab('more')}
                data-testid="nav-more"
                className={[
                  'flex flex-col items-center justify-center gap-0.5 text-xs font-bold transition-colors cursor-pointer',
                  bottomTab === 'more'
                    ? 'text-blue-700'
                    : 'text-slate-500 hover:text-slate-800',
                ].join(' ')}
              >
                <Settings className="w-5 h-5" aria-hidden="true" />
                <span>{t.navMore}</span>
              </button>
            </div>
          </nav>
        </>
      )}

      <PartyFormModal
        isOpen={partyModalOpen}
        defaultType={partyModalDefaultType}
        editingParty={editingParty}
        t={t}
        onClose={() => {
          setPartyModalOpen(false);
          setEditingParty(null);
        }}
        onSubmit={(data) => void handleSubmitParty(data)}
      />

      {selectedParty && (
        <EntryFormModal
          isOpen={entryModalOpen}
          entryType={entryModalType}
          partyName={selectedParty.name}
          defaultDate={todayKey}
          t={t}
          onClose={() => setEntryModalOpen(false)}
          onSubmit={(data) => void handleSubmitEntry(data)}
        />
      )}
    </>
  );
}
