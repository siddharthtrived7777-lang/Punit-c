import { useMemo, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, formatFullDate } from '../../utils/dateUtils';
import { KhatabookTranslations } from '../i18n';
import { formatINR, getDaybookSummary } from '../ledgerUtils';
import { KhatabookEntry, KhatabookParty } from '../types';

interface DaybookViewProps {
  parties: KhatabookParty[];
  entries: KhatabookEntry[];
  todayKey: string;
  t: KhatabookTranslations;
  onSelectParty: (partyId: string) => void;
}

export function DaybookView({
  parties,
  entries,
  todayKey,
  t,
  onSelectParty,
}: DaybookViewProps) {
  const [selectedDate, setSelectedDate] = useState(todayKey);

  const summary = useMemo(
    () => getDaybookSummary(entries, parties, selectedDate),
    [entries, parties, selectedDate]
  );

  const isToday = selectedDate === todayKey;

  return (
    <div className="min-h-dvh flex flex-col bg-[#F4F7FB] pb-24">
      <header className="sticky top-0 z-20 bg-blue-700 text-white shadow-xs">
        <div className="max-w-3xl mx-auto px-4 sm:px-5 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-5 h-5 text-blue-100 shrink-0" aria-hidden="true" />
            <h1 className="text-base sm:text-lg font-bold tracking-tight truncate">
              {t.daybookTitle}
            </h1>
          </div>

          {!isToday && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayKey)}
              className="min-h-[34px] px-3 rounded-lg bg-white text-blue-800 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              {t.today}
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-3.5 sm:px-5 pt-4 space-y-4">
        {/* Date switcher */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-2.5 flex items-center justify-between gap-2 shadow-xs">
          <button
            type="button"
            onClick={() => setSelectedDate((d) => addDays(d, -1))}
            aria-label="Previous day"
            className="min-h-[42px] min-w-[42px] rounded-xl border border-slate-200 hover:bg-slate-50 inline-flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="text-center min-w-0 flex-1">
            <p className="text-sm sm:text-base font-bold text-slate-900 truncate">
              {formatFullDate(selectedDate)}
            </p>
            <p className="text-xs font-medium text-slate-500 tabular-nums">
              {isToday ? `${t.today} · ` : ''}
              {summary.rows.length} {t.entriesCount}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSelectedDate((d) => addDays(d, 1))}
            aria-label="Next day"
            className="min-h-[42px] min-w-[42px] rounded-xl border border-slate-200 hover:bg-slate-50 inline-flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Today's Gave & Got Totals */}
        <section
          aria-label="Daybook totals"
          data-testid="daybook-totals"
          className="bg-white rounded-2xl border border-slate-200/90 shadow-xs grid grid-cols-2 divide-x divide-slate-200 overflow-hidden"
        >
          <div className="p-4 text-center">
            <p className="text-xs font-semibold text-slate-500">{t.totalGave}</p>
            <p
              data-testid="daybook-total-gave"
              className="mt-1 text-lg sm:text-xl font-extrabold text-red-600 tabular-nums"
            >
              {formatINR(summary.totalGave)}
            </p>
          </div>
          <div className="p-4 text-center">
            <p className="text-xs font-semibold text-slate-500">{t.totalGot}</p>
            <p
              data-testid="daybook-total-got"
              className="mt-1 text-lg sm:text-xl font-extrabold text-emerald-700 tabular-nums"
            >
              {formatINR(summary.totalGot)}
            </p>
          </div>
        </section>

        {/* Entries list */}
        {summary.rows.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-8 text-center">
            <p className="text-base font-bold text-slate-800">{t.noDaybookEntries}</p>
            <p className="mt-1 text-sm text-slate-500 max-w-xs mx-auto">{t.noDaybookHint}</p>
          </div>
        ) : (
          <ul
            data-testid="daybook-entries-list"
            className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 overflow-hidden shadow-xs"
          >
            {summary.rows.map((row) => {
              const isGave = row.type === 'gave';
              return (
                <li key={row.id}>
                  <button
                    type="button"
                    onClick={() => onSelectParty(row.partyId)}
                    className="w-full min-h-[68px] px-4 py-3.5 text-left hover:bg-blue-50/50 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-bold text-slate-900 truncate">
                        {row.partyName}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 truncate">
                        {row.note || (isGave ? t.youGave : t.youGot)}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p
                        className={[
                          'text-[15px] font-extrabold tabular-nums',
                          isGave ? 'text-red-600' : 'text-emerald-700',
                        ].join(' ')}
                      >
                        {formatINR(row.amount)}
                      </p>
                      <p
                        className={[
                          'text-[11px] font-bold',
                          isGave ? 'text-red-600/80' : 'text-emerald-700/80',
                        ].join(' ')}
                      >
                        {isGave ? t.youGave : t.youGot}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
