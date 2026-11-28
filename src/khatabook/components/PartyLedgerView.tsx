import { useState } from 'react';
import {
  ArrowLeft,
  FileText,
  Image as ImageIcon,
  MessageCircle,
  Pencil,
  Phone,
  Trash2,
  X,
} from 'lucide-react';
import { formatDateParts } from '../../utils/dateUtils';
import { KhatabookTranslations } from '../i18n';
import { buildWhatsAppReminderUrl, formatINR } from '../ledgerUtils';
import {
  EntryType,
  KhatabookEntryWithBalance,
  KhatabookLang,
  KhatabookParty,
} from '../types';

interface PartyLedgerViewProps {
  party: KhatabookParty;
  entries: KhatabookEntryWithBalance[];
  balance: number;
  lang: KhatabookLang;
  t: KhatabookTranslations;
  onBack: () => void;
  onAddEntry: (type: EntryType) => void;
  onDeleteEntry: (entryId: string) => void;
  onEditParty: () => void;
  onDeleteParty: () => void;
  onSharePdf: () => void;
  onWhatsAppRemind: () => void;
}

export function PartyLedgerView({
  party,
  entries,
  balance,
  lang,
  t,
  onBack,
  onAddEntry,
  onDeleteEntry,
  onEditParty,
  onDeleteParty,
  onSharePdf,
  onWhatsAppRemind,
}: PartyLedgerViewProps) {
  const [confirmDeleteParty, setConfirmDeleteParty] = useState(false);
  const [confirmDeleteEntryId, setConfirmDeleteEntryId] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);

  const isGet = balance > 0;
  const isGive = balance < 0;
  const waUrl = buildWhatsAppReminderUrl(party, balance, lang);

  return (
    <div className="min-h-dvh flex flex-col bg-[#F4F7FB] pb-28">
      {/* Blue Ledger Header */}
      <header className="sticky top-0 z-20 bg-blue-700 text-white shadow-xs">
        <div className="max-w-3xl mx-auto px-3 sm:px-5 h-15 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              onClick={onBack}
              aria-label={t.back}
              data-testid="ledger-back-btn"
              className="min-h-[42px] min-w-[42px] -ml-1.5 rounded-xl hover:bg-blue-600/80 inline-flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="text-base sm:text-lg font-bold leading-tight truncate">
                {party.name}
              </h1>
              <p className="text-xs text-blue-100 truncate flex items-center gap-1 tabular-nums">
                <Phone className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{party.phone ? `+91 ${party.phone}` : party.type}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onEditParty}
              aria-label={t.editParty}
              title={t.editParty}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-blue-800/70 hover:bg-blue-800 inline-flex items-center justify-center cursor-pointer"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteParty((prev) => !prev)}
              aria-label={t.deleteParty}
              title={t.deleteParty}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-blue-800/70 hover:bg-red-600 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-3.5 sm:px-5 pt-4 space-y-4">
        {/* In-page party delete confirmation */}
        {confirmDeleteParty && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-semibold text-red-900">{t.confirmDeleteParty}</p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmDeleteParty(false)}
                className="min-h-[40px] px-3.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteParty(false);
                  onDeleteParty();
                }}
                className="min-h-[40px] px-4 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-bold text-white cursor-pointer"
              >
                {t.delete}
              </button>
            </div>
          </div>
        )}

        {/* Balance + Action Strip (WhatsApp Reminder & PDF Statement) */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 flex items-center justify-between gap-3 border-b border-slate-100">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                {isGet ? t.youWillGet : isGive ? t.youWillGive : t.netBalance}
              </p>
              <p
                data-testid="party-net-balance"
                className={[
                  'mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums tracking-tight',
                  isGet ? 'text-emerald-700' : isGive ? 'text-red-600' : 'text-slate-600',
                ].join(' ')}
              >
                {formatINR(Math.abs(balance))}
              </p>
            </div>

            <span
              className={[
                'px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap',
                isGet
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : isGive
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-slate-100 text-slate-600',
              ].join(' ')}
            >
              {isGet ? t.youWillGet : isGive ? t.youWillGive : t.settled}
            </span>
          </div>

          <div className="p-3 bg-slate-50/70 grid grid-cols-2 gap-2.5">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onWhatsAppRemind}
              data-testid="whatsapp-remind-btn"
              className="min-h-[46px] px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.remind}</span>
            </a>

            <button
              type="button"
              onClick={onSharePdf}
              data-testid="share-pdf-btn"
              className="min-h-[46px] px-3 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 text-blue-800 text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.pdfStatement}</span>
            </button>
          </div>
        </section>

        {/* Entries Table Header */}
        <div className="px-2 flex items-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
          <span className="flex-1">{t.entriesHeader}</span>
          <span className="w-24 sm:w-28 text-right text-red-600">{t.youGave}</span>
          <span className="w-24 sm:w-28 text-right text-emerald-700">{t.youGot}</span>
        </div>

        {/* Date-wise Entries List */}
        {entries.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-8 text-center">
            <p className="text-base font-bold text-slate-800">{t.noEntriesYet}</p>
            <p className="mt-1 text-sm text-slate-500 max-w-xs mx-auto">{t.noEntriesHint}</p>
          </div>
        ) : (
          <ul data-testid="party-entries-list" className="space-y-2.5">
            {entries.map((entry) => {
              const { dateLabel } = formatDateParts(entry.date);
              const isDeletingThis = confirmDeleteEntryId === entry.id;
              const rb = entry.runningBalance;

              return (
                <li
                  key={entry.id}
                  data-testid={`entry-row-${entry.id}`}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden"
                >
                  <div className="px-3.5 py-3.5 flex items-stretch gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-700 tabular-nums">{dateLabel}</p>
                      {entry.note && (
                        <p className="mt-1 text-sm text-slate-800 break-words leading-snug">
                          {entry.note}
                        </p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-semibold text-slate-600 tabular-nums">
                          {t.balShort} {formatINR(Math.abs(rb))}{' '}
                          {rb > 0 ? '↑' : rb < 0 ? '↓' : ''}
                        </span>

                        {entry.billPhoto && (
                          <button
                            type="button"
                            onClick={() => setLightboxPhoto(entry.billPhoto!)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 hover:bg-blue-100 text-[11px] font-semibold text-blue-700 cursor-pointer"
                          >
                            <ImageIcon className="w-3 h-3" aria-hidden="true" />
                            <span>{t.viewBill}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDeleteEntryId(isDeletingThis ? null : entry.id)
                          }
                          aria-label={`Delete entry ${entry.note || dateLabel}`}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-medium text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* You Gave (Red) column */}
                    <div className="w-24 sm:w-28 bg-red-50/60 rounded-xl px-2 py-2 flex items-center justify-end shrink-0">
                      {entry.type === 'gave' ? (
                        <span className="text-sm sm:text-[15px] font-extrabold text-red-600 tabular-nums text-right">
                          {formatINR(entry.amount)}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </div>

                    {/* You Got (Green) column */}
                    <div className="w-24 sm:w-28 bg-emerald-50/60 rounded-xl px-2 py-2 flex items-center justify-end shrink-0">
                      {entry.type === 'got' ? (
                        <span className="text-sm sm:text-[15px] font-extrabold text-emerald-700 tabular-nums text-right">
                          {formatINR(entry.amount)}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </div>
                  </div>

                  {isDeletingThis && (
                    <div className="px-3.5 py-2.5 bg-red-50 border-t border-red-100 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-red-800">
                        {t.confirmDeleteEntry}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteEntryId(null)}
                          className="min-h-[34px] px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          {t.cancel}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteEntryId(null);
                            onDeleteEntry(entry.id);
                          }}
                          className="min-h-[34px] px-3 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold text-white cursor-pointer"
                        >
                          {t.delete}
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </main>

      {/* Sticky Bottom Action Bar: YOU GAVE (Red) & YOU GOT (Green) */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-sm border-t border-slate-200 px-3.5 sm:px-5 py-3">
        <div className="max-w-3xl mx-auto grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onAddEntry('gave')}
            data-testid="btn-you-gave"
            className="min-h-[52px] rounded-xl bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white text-sm sm:text-base font-extrabold tracking-wide shadow-xs transition-all cursor-pointer"
          >
            {t.youGave} ₹
          </button>

          <button
            type="button"
            onClick={() => onAddEntry('got')}
            data-testid="btn-you-got"
            className="min-h-[52px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-sm sm:text-base font-extrabold tracking-wide shadow-xs transition-all cursor-pointer"
          >
            {t.youGot} ₹
          </button>
        </div>
      </div>

      {/* Bill Photo Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.billPhoto}
            className="relative max-w-lg w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">{t.billPhoto}</h3>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close photo"
                className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-600" aria-hidden="true" />
              </button>
            </div>
            <div className="p-3 bg-slate-100 flex items-center justify-center">
              <img
                src={lightboxPhoto}
                alt={t.billPhoto}
                className="max-h-[70vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
