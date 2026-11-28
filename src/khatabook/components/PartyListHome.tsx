import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Lock,
  Plus,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { KhatabookTranslations, LANG_OPTIONS } from '../i18n';
import { filterParties, formatINR } from '../ledgerUtils';
import { KhatabookLang, PartyType, PartyWithBalance } from '../types';

interface PartyListHomeProps {
  parties: PartyWithBalance[];
  totalWillGet: number;
  totalWillGive: number;
  activePartyTab: PartyType;
  lang: KhatabookLang;
  t: KhatabookTranslations;
  onChangePartyTab: (tab: PartyType) => void;
  onChangeLang: (lang: KhatabookLang) => void;
  onSelectParty: (partyId: string) => void;
  onAddParty: (defaultType: PartyType) => void;
  onLock: () => void;
  onBackToOrderBook: () => void;
}

export function PartyListHome({
  parties,
  totalWillGet,
  totalWillGive,
  activePartyTab,
  lang,
  t,
  onChangePartyTab,
  onChangeLang,
  onSelectParty,
  onAddParty,
  onLock,
  onBackToOrderBook,
}: PartyListHomeProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const customerCount = useMemo(
    () => parties.filter((p) => p.type === 'customer').length,
    [parties]
  );
  const supplierCount = useMemo(
    () => parties.filter((p) => p.type === 'supplier').length,
    [parties]
  );

  const visibleParties = useMemo(
    () => filterParties(parties, activePartyTab, searchQuery),
    [parties, activePartyTab, searchQuery]
  );

  return (
    <div className="flex flex-col min-h-dvh bg-[#F4F7FB] pb-24">
      {/* Blue Primary Header */}
      <header className="sticky top-0 z-20 bg-blue-700 text-white shadow-xs">
        <div className="max-w-3xl mx-auto px-3.5 sm:px-5 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBackToOrderBook}
              aria-label={t.backToOrderBook}
              className="min-h-[40px] min-w-[40px] -ml-1.5 rounded-xl hover:bg-blue-600/80 inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight leading-tight truncate">
                {t.appName}
              </h1>
              <p className="text-[11px] text-blue-100/90 leading-tight truncate hidden sm:block">
                Punit Caterers · {t.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center rounded-xl bg-blue-800/85 p-0.5"
            >
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onChangeLang(opt.code)}
                  className={[
                    'min-h-[30px] px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap',
                    lang === opt.code
                      ? 'bg-white text-blue-800'
                      : 'text-blue-100 hover:text-white',
                  ].join(' ')}
                >
                  {opt.shortLabel}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onLock}
              aria-label={t.lockNow}
              title={t.lockNow}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-blue-800/70 hover:bg-blue-800 inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Blue backdrop band overlapping summary card */}
      <div className="bg-blue-700 pb-12 pt-2 px-3.5 sm:px-5">
        <div className="max-w-3xl mx-auto">
          {/* Summary Card: You will get (Green) & You will give (Red) */}
          <section
            aria-label="Account summary"
            data-testid="khatabook-summary-card"
            className="bg-white rounded-2xl shadow-sm border border-slate-200/80 grid grid-cols-2 divide-x divide-slate-200 overflow-hidden"
          >
            <div className="p-4 sm:p-5 text-center">
              <p className="text-xs sm:text-sm font-semibold text-slate-600">{t.youWillGet}</p>
              <p
                data-testid="total-will-get"
                className="mt-1.5 text-xl sm:text-2xl font-extrabold text-emerald-700 tabular-nums tracking-tight"
              >
                {formatINR(totalWillGet)}
              </p>
            </div>
            <div className="p-4 sm:p-5 text-center">
              <p className="text-xs sm:text-sm font-semibold text-slate-600">{t.youWillGive}</p>
              <p
                data-testid="total-will-give"
                className="mt-1.5 text-xl sm:text-2xl font-extrabold text-red-600 tabular-nums tracking-tight"
              >
                {formatINR(totalWillGive)}
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-3.5 sm:px-5 -mt-7 space-y-4">
        {/* Customers / Suppliers Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Party category"
          className="bg-white rounded-2xl p-1.5 border border-slate-200/90 shadow-xs grid grid-cols-2 gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activePartyTab === 'customer'}
            data-testid="tab-customers"
            onClick={() => onChangePartyTab('customer')}
            className={[
              'min-h-[44px] rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap',
              activePartyTab === 'customer'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100',
            ].join(' ')}
          >
            <span>{t.customers}</span>
            <span
              className={[
                'text-xs px-2 py-0.5 rounded-md tabular-nums font-bold',
                activePartyTab === 'customer'
                  ? 'bg-blue-800 text-blue-100'
                  : 'bg-slate-100 text-slate-600',
              ].join(' ')}
            >
              {customerCount}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activePartyTab === 'supplier'}
            data-testid="tab-suppliers"
            onClick={() => onChangePartyTab('supplier')}
            className={[
              'min-h-[44px] rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap',
              activePartyTab === 'supplier'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100',
            ].join(' ')}
          >
            <span>{t.suppliers}</span>
            <span
              className={[
                'text-xs px-2 py-0.5 rounded-md tabular-nums font-bold',
                activePartyTab === 'supplier'
                  ? 'bg-blue-800 text-blue-100'
                  : 'bg-slate-100 text-slate-600',
              ].join(' ')}
            >
              {supplierCount}
            </span>
          </button>
        </div>

        {/* Search bar + Add CTA row */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1 flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 w-4 h-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              data-testid="khatabook-search-input"
              className="w-full min-h-[48px] pl-10 pr-11 rounded-xl bg-white border border-slate-200/90 text-sm sm:text-[15px] text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t.clearSearch}
                className="absolute right-1 min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => onAddParty(activePartyTab)}
            data-testid="add-party-btn"
            className="min-h-[48px] px-4 rounded-xl bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{activePartyTab === 'customer' ? t.addCustomer : t.addSupplier}</span>
          </button>
        </div>

        {/* Party List */}
        {visibleParties.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 mx-auto flex items-center justify-center">
              <Users className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="mt-3 text-base font-bold text-slate-900">
              {searchQuery.trim() ? t.noSearchMatches : t.noPartiesTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-500 max-w-xs mx-auto">
              {searchQuery.trim() ? `"${searchQuery.trim()}"` : t.noPartiesHint}
            </p>
            {searchQuery.trim() ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-4 min-h-[42px] px-4 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {t.clearSearch}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onAddParty(activePartyTab)}
                className="mt-4 min-h-[46px] px-5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{activePartyTab === 'customer' ? t.addCustomer : t.addSupplier}</span>
              </button>
            )}
          </div>
        ) : (
          <ul
            data-testid="khatabook-party-list"
            className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 overflow-hidden shadow-xs"
          >
            {visibleParties.map((party) => {
              const initials = party.name
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase() ?? '')
                .join('');
              const isGet = party.balance > 0;
              const isGive = party.balance < 0;

              return (
                <li key={party.id}>
                  <button
                    type="button"
                    onClick={() => onSelectParty(party.id)}
                    data-testid={`party-row-${party.id}`}
                    className="w-full min-h-[72px] px-4 py-3.5 text-left hover:bg-blue-50/50 active:bg-blue-50 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span
                        className={[
                          'w-11 h-11 rounded-full font-bold text-sm flex items-center justify-center shrink-0 select-none',
                          party.type === 'customer'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-indigo-100 text-indigo-800',
                        ].join(' ')}
                        aria-hidden="true"
                      >
                        {initials || '?'}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] font-bold text-slate-900 truncate">
                          {party.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 truncate tabular-nums">
                          {party.phone ? `+91 ${party.phone}` : t.noEntriesYet}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <p
                          className={[
                            'text-[15px] sm:text-base font-extrabold tabular-nums',
                            isGet
                              ? 'text-emerald-700'
                              : isGive
                                ? 'text-red-600'
                                : 'text-slate-500',
                          ].join(' ')}
                        >
                          {formatINR(Math.abs(party.balance))}
                        </p>
                        <p
                          className={[
                            'text-[11px] font-semibold',
                            isGet
                              ? 'text-emerald-700/85'
                              : isGive
                                ? 'text-red-600/85'
                                : 'text-slate-400',
                          ].join(' ')}
                        >
                          {isGet ? t.youWillGet : isGive ? t.youWillGive : t.settled}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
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
