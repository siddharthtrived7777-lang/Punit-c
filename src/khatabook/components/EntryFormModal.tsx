import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { Calendar, Camera, Trash2, X } from 'lucide-react';
import { KhatabookTranslations } from '../i18n';
import { KHATABOOK_LIMITS, roundMoney } from '../ledgerUtils';
import { compressBillPhoto } from '../storage';
import { EntryType } from '../types';

interface EntryFormModalProps {
  isOpen: boolean;
  entryType: EntryType;
  partyName: string;
  defaultDate: string;
  t: KhatabookTranslations;
  onClose: () => void;
  onSubmit: (data: {
    type: EntryType;
    amount: number;
    note: string;
    date: string;
    billPhoto?: string;
  }) => void;
}

export function EntryFormModal({
  isOpen,
  entryType,
  partyName,
  defaultDate,
  t,
  onClose,
  onSubmit,
}: EntryFormModalProps) {
  const [amountStr, setAmountStr] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [billPhoto, setBillPhoto] = useState<string | undefined>(undefined);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setAmountStr('');
    setNote('');
    setDate(defaultDate);
    setBillPhoto(undefined);
    setPhotoBusy(false);
    setError(null);
  }, [isOpen, entryType, defaultDate]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isGave = entryType === 'gave';

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoBusy(true);
    setError(null);
    try {
      const compressed = await compressBillPhoto(file);
      setBillPhoto(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not attach bill photo.');
    } finally {
      setPhotoBusy(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountStr);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Enter a valid amount greater than ₹0.');
      return;
    }
    if (numeric > KHATABOOK_LIMITS.AMOUNT_MAX) {
      setError('Amount exceeds maximum limit.');
      return;
    }
    if (!KHATABOOK_LIMITS.DATE_PATTERN.test(date)) {
      setError('Please select a valid date.');
      return;
    }

    onSubmit({
      type: entryType,
      amount: roundMoney(numeric),
      note: note.trim().slice(0, KHATABOOK_LIMITS.NOTE_MAX),
      date,
      billPhoto,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="entry-modal-title"
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-xl border border-slate-200 overflow-hidden max-h-[92dvh] flex flex-col"
      >
        <div
          className={[
            'px-5 py-4 text-white flex items-center justify-between shrink-0',
            isGave ? 'bg-red-600' : 'bg-emerald-600',
          ].join(' ')}
        >
          <div className="min-w-0">
            <h2 id="entry-modal-title" className="text-base sm:text-lg font-bold truncate">
              {isGave ? t.addGaveTitle : t.addGotTitle}
            </h2>
            <p className="text-xs text-white/85 truncate">{partyName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[38px] min-w-[38px] rounded-xl hover:bg-white/15 inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label
              htmlFor="entry-amount-input"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              {t.amountLabel} <span className="text-red-600">*</span>
            </label>
            <div className="relative flex items-center">
              <span
                className={[
                  'absolute left-3.5 text-xl font-extrabold select-none',
                  isGave ? 'text-red-600' : 'text-emerald-700',
                ].join(' ')}
              >
                ₹
              </span>
              <input
                id="entry-amount-input"
                data-testid="entry-amount-input"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                max={KHATABOOK_LIMITS.AMOUNT_MAX}
                required
                value={amountStr}
                onChange={(e) => {
                  setError(null);
                  setAmountStr(e.target.value);
                }}
                placeholder={t.amountPlaceholder}
                className="w-full min-h-[54px] pl-10 pr-4 rounded-xl border border-slate-300 text-2xl font-extrabold text-slate-900 placeholder:text-slate-400 placeholder:text-base placeholder:font-medium focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 tabular-nums"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="entry-note-input"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              {t.noteLabel}
            </label>
            <textarea
              id="entry-note-input"
              data-testid="entry-note-input"
              rows={2}
              maxLength={KHATABOOK_LIMITS.NOTE_MAX}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.notePlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 resize-none"
            />
          </div>

          <div>
            <label
              htmlFor="entry-date-input"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              {t.dateLabel}
            </label>
            <div className="relative flex items-center">
              <Calendar
                className="pointer-events-none absolute left-3.5 w-4 h-4 text-slate-500"
                aria-hidden="true"
              />
              <input
                id="entry-date-input"
                data-testid="entry-date-input"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl border border-slate-300 text-sm sm:text-base font-medium text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 tabular-nums"
              />
            </div>
          </div>

          {/* Optional Bill Photo */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handlePhotoChange(e)}
              className="hidden"
              id="entry-bill-photo-input"
            />

            {billPhoto ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 flex items-center gap-3">
                <img
                  src={billPhoto}
                  alt={t.billPhoto}
                  className="w-16 h-16 rounded-lg object-cover border border-slate-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800">{t.billPhoto}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                    >
                      {t.changeBillPhoto}
                    </button>
                    <button
                      type="button"
                      onClick={() => setBillPhoto(undefined)}
                      className="text-xs font-semibold text-red-600 hover:text-red-800 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      {t.removePhoto}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={photoBusy}
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[46px] px-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-blue-50/60 hover:border-blue-300 text-sm font-semibold text-slate-700 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Camera className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                <span>{photoBusy ? t.compressingPhoto : t.attachBillPhoto}</span>
              </button>
            )}
          </div>

          {error && (
            <p
              role="alert"
              className="text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2"
            >
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={photoBusy}
              data-testid="entry-save-btn"
              className={[
                'min-h-[48px] px-6 rounded-xl text-white text-sm font-extrabold transition-colors cursor-pointer disabled:opacity-60',
                isGave ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700',
              ].join(' ')}
            >
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
