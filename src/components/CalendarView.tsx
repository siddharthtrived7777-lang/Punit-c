import { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cloud,
  LogOut,
  Search,
  X,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { CateringOrder } from '../types/order';
import {
  CalendarCell,
  formatFullDate,
  formatMonthYear,
  formatOrderCountLabel,
  getMonthOrderCount,
  getOrderCountsByDate,
  WEEKDAY_HEADERS,
} from '../utils/dateUtils';
import {
  filterOrdersByQuery,
  getMatchingMenuSnippet,
  sortSearchResults,
} from '../utils/orderSearch';
import { MonthYearPicker } from './MonthYearPicker';

interface AuthAccountInfo {
  displayName: string;
  email: string;
}

interface CalendarViewProps {
  year: number;
  monthIndex: number;
  todayYear: number;
  todayMonthIndex: number;
  orders: CateringOrder[];
  cells: CalendarCell[];
  orderCountsByDate: Record<string, number>;
  monthOrderCount: number;
  account: AuthAccountInfo | null;
  authReady: boolean;
  authBusy: boolean;
  syncingCloud: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectMonthYear: (year: number, monthIndex: number) => void;
  onGoToToday: () => void;
  onSelectDate: (dateKey: string) => void;
  onOpenKhatabook: () => void;
}

export function CalendarView({
  year,
  monthIndex,
  todayYear,
  todayMonthIndex,
  orders,
  cells,
  orderCountsByDate,
  monthOrderCount,
  account,
  authReady,
  authBusy,
  syncingCloud,
  onSignIn,
  onSignOut,
  onPrevMonth,
  onNextMonth,
  onSelectMonthYear,
  onGoToToday,
  onSelectDate,
  onOpenKhatabook,
}: CalendarViewProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [logoError, setLogoError] = useState(false);

  const trimmedQuery = searchQuery.trim();
  const isSearching = trimmedQuery.length > 0;

  const filteredOrders = useMemo(
    () => (isSearching ? filterOrdersByQuery(orders, trimmedQuery) : orders),
    [isSearching, orders, trimmedQuery]
  );

  const sortedMatches = useMemo(
    () => (isSearching ? sortSearchResults(filteredOrders) : []),
    [isSearching, filteredOrders]
  );

  const visibleCountsByDate = useMemo(
    () => (isSearching ? getOrderCountsByDate(filteredOrders) : orderCountsByDate),
    [isSearching, filteredOrders, orderCountsByDate]
  );

  const visibleMonthOrderCount = useMemo(
    () =>
      isSearching
        ? getMonthOrderCount(filteredOrders, year, monthIndex)
        : monthOrderCount,
    [isSearching, filteredOrders, year, monthIndex, monthOrderCount]
  );

  const monthLabel = formatMonthYear(year, monthIndex);
  const monthCountText = formatOrderCountLabel(visibleMonthOrderCount);

  return (
    <div className="min-h-dvh flex flex-col bg-[#FAF7F2]">
      {/* Compact top app bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E7DFD3]">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {logoError ? (
              <span
                className="w-9 h-9 rounded-lg bg-amber-700 text-white font-bold text-sm flex items-center justify-center shrink-0 select-none"
                aria-hidden="true"
              >
                PC
              </span>
            ) : (
              <img
                src="/assets/aistudio/file_00000000e9cc820bba634741bad73985_c0e5d0db.png"
                alt="Punit Caterers logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-9 h-9 sm:w-10 sm:h-10 object-contain shrink-0 select-none"
              />
            )}
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#1F1A14] truncate">
              Punit Caterers
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenKhatabook}
              data-testid="open-khatabook-btn"
              className="min-h-[40px] px-3 sm:px-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Khatabook</span>
            </button>

            {authReady &&
              (account ? (
                <div className="flex items-center gap-2">
                  <span
                    className="hidden sm:inline text-xs font-medium text-[#6B5F52] max-w-[140px] truncate"
                    title={account.email}
                  >
                    {syncingCloud ? 'Syncing...' : account.displayName}
                  </span>
                  <button
                    type="button"
                    onClick={onSignOut}
                    disabled={authBusy}
                    aria-label="Sign out"
                    className="min-h-[40px] px-2.5 sm:px-3 rounded-xl border border-[#DFD5C6] bg-white hover:bg-amber-50 text-xs sm:text-sm font-semibold text-[#2C241B] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    <LogOut className="w-4 h-4 text-[#6B5F52] shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">Sign out</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={authBusy}
                  className="min-h-[40px] px-2.5 sm:px-3.5 rounded-xl border border-[#DFD5C6] bg-white hover:bg-amber-50 text-xs sm:text-sm font-semibold text-[#2C241B] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
                >
                  <Cloud className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">{authBusy ? '...' : 'Sync'}</span>
                  <span className="hidden sm:inline">
                    {authBusy ? 'Signing in...' : 'Sign in to Sync'}
                  </span>
                </button>
              ))}
          </div>
        </div>
      </header>

      {/* Main calendar canvas */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-8">
        {/* Search bar for filtering orders by customer name or menu keywords */}
        <div className="mb-5">
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 w-4 h-4 text-[#786D5F]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search orders by customer name or menu dish..."
              aria-label="Search orders by customer name or menu keywords"
              data-testid="calendar-search-input"
              className="w-full min-h-[46px] pl-10 pr-11 py-2.5 rounded-xl bg-white border border-[#DFD5C6] text-sm sm:text-[15px] text-[#1F1A14] placeholder:text-[#9A8E7F] shadow-[0_1px_2px_rgba(31,26,20,0.03)] focus:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-700/20 transition-colors [&::-webkit-search-cancel-button]:hidden"
            />
            {isSearching && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search input"
                className="absolute right-1 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#6B5F52] hover:bg-amber-50 hover:text-[#1F1A14] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {isSearching && (
            <section
              aria-label="Matching orders"
              data-testid="search-results-panel"
              className="mt-3 bg-white rounded-2xl border border-[#E7DFD3] shadow-[0_1px_3px_rgba(31,26,20,0.04)] overflow-hidden"
            >
              <div className="px-4 py-2.5 bg-[#FCF9F4] border-b border-[#EFE8DC] flex items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-semibold text-[#4A3F33] tabular-nums">
                  {sortedMatches.length === 0
                    ? `No orders match "${trimmedQuery}"`
                    : `${sortedMatches.length} matching ${sortedMatches.length === 1 ? 'order' : 'orders'}`}
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs font-semibold text-amber-800 hover:text-amber-950 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Clear search
                </button>
              </div>

              {sortedMatches.length === 0 ? (
                <div className="px-4 py-6 text-center text-sm text-[#6B5F52]">
                  Try another customer name or dish keyword.
                </div>
              ) : (
                <ul className="divide-y divide-[#EFE8DC] max-h-72 overflow-y-auto">
                  {sortedMatches.map((order) => {
                    const snippet = getMatchingMenuSnippet(order.menuItems, trimmedQuery);
                    return (
                      <li key={order.id}>
                        <button
                          type="button"
                          onClick={() => onSelectDate(order.date)}
                          data-testid="search-result-item"
                          className="w-full px-4 py-3.5 text-left hover:bg-amber-50/75 transition-colors flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-amber-700"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-sm sm:text-[15px] font-semibold text-[#1F1A14] truncate">
                              {order.customerName}
                            </p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#6B5F52] tabular-nums">
                              <span className="font-medium text-amber-800">
                                {formatFullDate(order.date)}
                              </span>
                              <span aria-hidden="true" className="text-[#C4B8A8]">
                                ·
                              </span>
                              <span>{order.mealSlot}</span>
                              {typeof order.guests === 'number' && order.guests > 0 && (
                                <>
                                  <span aria-hidden="true" className="text-[#C4B8A8]">
                                    ·
                                  </span>
                                  <span>{order.guests} guests</span>
                                </>
                              )}
                            </div>
                            {snippet && (
                              <p className="mt-1 text-xs sm:text-sm text-[#5C5145] truncate">
                                {snippet}
                              </p>
                            )}
                          </div>
                          <ChevronRight
                            className="w-4 h-4 text-[#8C7E6E] shrink-0"
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}
        </div>

        {/* Month navigation & order count summary */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div className="flex items-center flex-wrap gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsPickerOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={isPickerOpen}
              aria-label={`Change month and year, currently ${monthLabel}`}
              className="group min-h-[44px] -ml-2 px-2.5 py-1.5 rounded-xl inline-flex items-center gap-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#1F1A14] hover:bg-amber-100/60 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              <span>{monthLabel}</span>
              <ChevronDown
                className="w-5 h-5 sm:w-6 sm:h-6 text-[#6B5F52] group-hover:text-amber-800 transition-colors shrink-0"
                aria-hidden="true"
              />
            </button>
            <span
              data-testid="month-order-count"
              className="inline-flex items-center rounded-md bg-amber-100/90 border border-amber-200/90 px-2.5 py-1 text-xs sm:text-sm font-semibold text-amber-900 tabular-nums whitespace-nowrap"
              aria-label={`${monthCountText} in ${monthLabel}`}
            >
              {monthCountText}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrevMonth}
              aria-label="Previous month"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#DFD5C6] bg-white text-[#2C241B] hover:bg-amber-50 active:scale-[0.98] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onGoToToday}
              className="min-h-[44px] px-4 sm:px-5 inline-flex items-center justify-center rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              Today
            </button>

            <button
              type="button"
              onClick={onNextMonth}
              aria-label="Next month"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#DFD5C6] bg-white text-[#2C241B] hover:bg-amber-50 active:scale-[0.98] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Monthly Calendar Grid */}
        <section
          aria-label={`${monthLabel} Calendar`}
          className="bg-white rounded-2xl border border-[#E7DFD3] shadow-[0_1px_3px_rgba(31,26,20,0.04)] overflow-hidden"
        >
          {/* Weekday headers */}
          <div className="grid grid-cols-7 border-b border-[#EFE8DC] bg-[#FCF9F4]">
            {WEEKDAY_HEADERS.map((day) => (
              <div
                key={day}
                className="py-3 text-center text-xs sm:text-sm font-semibold text-[#6B5F52]"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Date cells */}
          <div
            data-testid="calendar-grid"
            className="grid grid-cols-7 divide-x divide-y divide-[#EFE8DC] border-t border-transparent"
          >
            {cells.map((cell) => {
              const count = visibleCountsByDate[cell.dateKey] ?? 0;
              const hasOrders = count > 0;
              const fullDateLabel = formatFullDate(cell.dateKey);
              const ariaParts = [fullDateLabel];
              if (cell.isToday) ariaParts.push('Today');
              if (hasOrders) ariaParts.push(formatOrderCountLabel(count));
              else ariaParts.push('No orders');

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => onSelectDate(cell.dateKey)}
                  data-date={cell.dateKey}
                  aria-label={ariaParts.join(', ')}
                  className={[
                    'group relative flex flex-col items-start justify-between p-1.5 sm:p-2.5 min-h-[76px] sm:min-h-[104px] md:min-h-[116px] text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-amber-700 focus-visible:z-10',
                    hasOrders
                      ? 'bg-amber-50/75 hover:bg-amber-100/80'
                      : cell.isCurrentMonth
                        ? 'bg-white hover:bg-[#FAF6EF]'
                        : 'bg-[#FBF9F5] hover:bg-[#F5EFE6]',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'inline-flex items-center justify-center text-xs sm:text-sm font-semibold tabular-nums leading-none',
                      cell.isToday
                        ? 'w-7 h-7 rounded-full bg-amber-700 text-white'
                        : cell.isCurrentMonth
                          ? 'w-7 h-7 rounded-full text-[#1F1A14] group-hover:bg-amber-100/70'
                          : 'w-7 h-7 rounded-full text-[#ADA294]',
                    ].join(' ')}
                  >
                    {cell.dayNumber}
                  </span>

                  {hasOrders && (
                    <span
                      className={[
                        'mt-auto w-full sm:w-auto inline-flex flex-col sm:flex-row items-center justify-center sm:gap-1 rounded-md px-1 sm:px-2 py-1 sm:py-0.5 font-semibold tabular-nums leading-none whitespace-nowrap',
                        cell.isCurrentMonth
                          ? 'bg-amber-200/85 text-amber-950 border border-amber-300/80'
                          : 'bg-amber-100/75 text-amber-900/80 border border-amber-200/70',
                      ].join(' ')}
                    >
                      <span className="text-[11px] sm:text-xs font-bold sm:font-semibold">
                        {count}
                      </span>
                      <span className="text-[9px] sm:text-xs font-medium sm:font-semibold mt-0.5 sm:mt-0">
                        {count === 1 ? 'order' : 'orders'}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <p className="mt-4 text-xs sm:text-sm text-[#786D5F] text-center">
          Tap any date to view, add, or share that day&apos;s catering menus.
        </p>
      </main>

      <footer className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-4 border-t border-[#ECE4D8] text-xs text-[#786D5F] flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>Punit Caterers</span>
        <div className="flex items-center gap-3 flex-wrap justify-center">
          <PWAInstallButton compact label="Install App" />
          <span className="tabular-nums">Maitrik Raval — 88663 38535, 9687409615</span>
        </div>
      </footer>

      <MonthYearPicker
        isOpen={isPickerOpen}
        currentYear={year}
        currentMonthIndex={monthIndex}
        todayYear={todayYear}
        todayMonthIndex={todayMonthIndex}
        orders={orders}
        onClose={() => setIsPickerOpen(false)}
        onSelectMonthYear={onSelectMonthYear}
      />
    </div>
  );
}
