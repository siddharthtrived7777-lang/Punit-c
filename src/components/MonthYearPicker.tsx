import { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { CateringOrder } from '../types/order';
import {
  formatMonthYear,
  getMonthlyOrderCountsForYear,
  getYearRange,
  MONTH_NAMES_LONG,
} from '../utils/dateUtils';

interface MonthYearPickerProps {
  isOpen: boolean;
  currentYear: number;
  currentMonthIndex: number;
  todayYear: number;
  todayMonthIndex: number;
  orders: CateringOrder[];
  onClose: () => void;
  onSelectMonthYear: (year: number, monthIndex: number) => void;
}

export function MonthYearPicker({
  isOpen,
  currentYear,
  currentMonthIndex,
  todayYear,
  todayMonthIndex,
  orders,
  onClose,
  onSelectMonthYear,
}: MonthYearPickerProps) {
  const [draftYear, setDraftYear] = useState(currentYear);
  const [draftMonthIndex, setDraftMonthIndex] = useState(currentMonthIndex);

  const activeMonthRef = useRef<HTMLButtonElement | null>(null);
  const activeYearRef = useRef<HTMLButtonElement | null>(null);

  const years = useMemo(() => {
    const minAnchor = Math.min(todayYear, currentYear);
    const maxAnchor = Math.max(todayYear, currentYear);
    const list = getYearRange(todayYear, 10, 15);
    const start = Math.min(list[0], minAnchor - 2);
    const end = Math.max(list[list.length - 1], maxAnchor + 2);
    const result: number[] = [];
    for (let y = start; y <= end; y++) {
      result.push(y);
    }
    return result;
  }, [todayYear, currentYear]);

  const monthlyCounts = useMemo(
    () => getMonthlyOrderCountsForYear(orders, draftYear),
    [orders, draftYear]
  );

  useEffect(() => {
    if (!isOpen) return;
    setDraftYear(currentYear);
    setDraftMonthIndex(currentMonthIndex);
  }, [isOpen, currentYear, currentMonthIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const frame = window.requestAnimationFrame(() => {
      activeMonthRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
      activeYearRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isCurrentMonthSelected =
    draftYear === todayYear && draftMonthIndex === todayMonthIndex;

  const handleApply = () => {
    onSelectMonthYear(draftYear, draftMonthIndex);
    onClose();
  };

  const handleJumpCurrentMonth = () => {
    setDraftYear(todayYear);
    setDraftMonthIndex(todayMonthIndex);
    onSelectMonthYear(todayYear, todayMonthIndex);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#1F1A14]/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="month-year-picker-title"
        data-testid="month-year-picker"
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-[#E7DFD3] shadow-xl overflow-hidden flex flex-col"
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-[#DDD3C5]" />
        </div>

        {/* Header */}
        <div className="px-5 pt-3 sm:pt-5 pb-3.5 border-b border-[#EFE8DC] flex items-center justify-between gap-3">
          <div>
            <h2
              id="month-year-picker-title"
              className="text-base sm:text-lg font-bold text-[#1F1A14]"
            >
              Select Month &amp; Year
            </h2>
            <p className="text-xs sm:text-sm text-amber-800 font-medium tabular-nums mt-0.5">
              {formatMonthYear(draftYear, draftMonthIndex)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close month and year picker"
            className="min-h-[40px] min-w-[40px] -mr-1 inline-flex items-center justify-center rounded-xl text-[#6B5F52] hover:bg-amber-50 hover:text-[#1F1A14] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Two-Column Month & Year Lists */}
        <div className="grid grid-cols-2 divide-x divide-[#EFE8DC]">
          {/* Month Column */}
          <div className="flex flex-col">
            <div className="px-4 py-2.5 bg-[#FCF9F4] border-b border-[#EFE8DC] text-xs font-semibold text-[#6B5F52]">
              Month
            </div>
            <div
              role="listbox"
              aria-label="Select month"
              data-testid="month-scroll-list"
              className="h-64 overflow-y-auto overscroll-contain p-2 space-y-1"
            >
              {MONTH_NAMES_LONG.map((monthName, idx) => {
                const isSelected = idx === draftMonthIndex;
                const count = monthlyCounts[idx];
                return (
                  <button
                    key={monthName}
                    ref={isSelected ? activeMonthRef : undefined}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => setDraftMonthIndex(idx)}
                    className={[
                      'w-full min-h-[44px] px-3 rounded-xl text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700',
                      isSelected
                        ? 'bg-amber-700 text-white font-semibold'
                        : 'text-[#2C241B] font-medium hover:bg-amber-50',
                    ].join(' ')}
                  >
                    <span className="truncate">{monthName}</span>
                    {count > 0 && (
                      <span
                        className={[
                          'text-xs tabular-nums shrink-0',
                          isSelected ? 'text-amber-100' : 'text-amber-800 font-semibold',
                        ].join(' ')}
                        aria-label={`${count} ${count === 1 ? 'order' : 'orders'}`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Year Column */}
          <div className="flex flex-col">
            <div className="px-4 py-2.5 bg-[#FCF9F4] border-b border-[#EFE8DC] text-xs font-semibold text-[#6B5F52]">
              Year
            </div>
            <div
              role="listbox"
              aria-label="Select year"
              data-testid="year-scroll-list"
              className="h-64 overflow-y-auto overscroll-contain p-2 space-y-1"
            >
              {years.map((yearVal) => {
                const isSelected = yearVal === draftYear;
                return (
                  <button
                    key={yearVal}
                    ref={isSelected ? activeYearRef : undefined}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => setDraftYear(yearVal)}
                    className={[
                      'w-full min-h-[44px] px-3 rounded-xl text-sm tabular-nums flex items-center justify-between transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700',
                      isSelected
                        ? 'bg-amber-700 text-white font-semibold'
                        : 'text-[#2C241B] font-medium hover:bg-amber-50',
                    ].join(' ')}
                  >
                    <span>{yearVal}</span>
                    {yearVal === todayYear && (
                      <span
                        className={[
                          'text-[11px] font-medium',
                          isSelected ? 'text-amber-100' : 'text-[#8A7D6E]',
                        ].join(' ')}
                      >
                        Current
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-[#EFE8DC] bg-[#FCF9F4] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleJumpCurrentMonth}
            disabled={isCurrentMonthSelected}
            className="min-h-[44px] px-3 rounded-xl text-sm font-medium text-amber-800 hover:bg-amber-100/70 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap cursor-pointer"
          >
            Current Month
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl border border-[#DFD5C6] bg-white hover:bg-[#FAF7F2] text-sm font-semibold text-[#2C241B] transition-colors whitespace-nowrap cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="min-h-[44px] px-5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
