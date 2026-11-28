import { ArrowLeft, ChevronLeft, ChevronRight, Plus, UtensilsCrossed } from 'lucide-react';
import { CateringOrder } from '../types/order';
import { formatDateParts, formatOrderCountLabel } from '../utils/dateUtils';
import { OrderCard } from './OrderCard';

interface DayViewProps {
  dateKey: string;
  isToday: boolean;
  orders: CateringOrder[];
  onBackToCalendar: () => void;
  onPrevDay: () => void;
  onNextDay: () => void;
  onOpenAddOrder: () => void;
  onEditOrder: (order: CateringOrder) => void;
  onDeleteOrder: (orderId: string) => void;
  onCopyMenu: (order: CateringOrder) => Promise<void>;
  onWhatsAppClick: (order: CateringOrder) => void;
}

export function DayView({
  dateKey,
  isToday,
  orders,
  onBackToCalendar,
  onPrevDay,
  onNextDay,
  onOpenAddOrder,
  onEditOrder,
  onDeleteOrder,
  onCopyMenu,
  onWhatsAppClick,
}: DayViewProps) {
  const { weekday, dateLabel } = formatDateParts(dateKey);
  const totalGuests = orders.reduce((sum, order) => sum + (order.guests ?? 0), 0);

  return (
    <div className="min-h-dvh flex flex-col bg-[#FAF7F2]">
      {/* Sticky Day Navigation Bar (compact 56px height) */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E7DFD3]">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToCalendar}
            className="min-h-[44px] px-2.5 sm:px-3 -ml-1 inline-flex items-center gap-1.5 rounded-xl text-sm font-semibold text-[#2C241B] hover:bg-amber-50 hover:text-amber-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to Calendar</span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onPrevDay}
              aria-label="Previous day"
              className="min-h-[40px] px-2.5 sm:px-3.5 inline-flex items-center gap-1 rounded-xl border border-[#DFD5C6] bg-white hover:bg-amber-50 text-xs sm:text-sm font-medium text-[#2C241B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Prev Day</span>
            </button>

            <button
              type="button"
              onClick={onNextDay}
              aria-label="Next day"
              className="min-h-[40px] px-2.5 sm:px-3.5 inline-flex items-center gap-1 rounded-xl border border-[#DFD5C6] bg-white hover:bg-amber-50 text-xs sm:text-sm font-medium text-[#2C241B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              <span>Next Day</span>
              <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Full-Screen Day Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Date Heading & Primary Add Order Action */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E7DFD3]">
          <div>
            <p className="text-sm font-semibold text-amber-800 flex items-center gap-2">
              <span>{weekday}</span>
              {isToday && (
                <>
                  <span aria-hidden="true" className="text-amber-400">
                    ·
                  </span>
                  <span>Today</span>
                </>
              )}
            </p>
            <h1
              data-testid="day-view-heading"
              className="mt-0.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#1F1A14] tabular-nums"
            >
              {dateLabel}
            </h1>
            <p
              data-testid="day-order-summary"
              className="mt-1.5 text-sm text-[#6B5F52] tabular-nums flex flex-wrap items-center gap-x-2"
            >
              <span>{formatOrderCountLabel(orders.length)}</span>
              {totalGuests > 0 && (
                <>
                  <span aria-hidden="true" className="text-[#C4B8A8]">
                    ·
                  </span>
                  <span>{totalGuests} total guests</span>
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAddOrder}
            className="w-full sm:w-auto min-h-[46px] px-5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Add Order</span>
          </button>
        </div>

        {/* Orders Grid or Empty State */}
        <section aria-label="Orders for this date" className="mt-6">
          {orders.length === 0 ? (
            <div
              data-testid="empty-day-state"
              className="bg-white rounded-2xl border border-[#E7DFD3] px-6 py-12 sm:py-16 text-center max-w-xl mx-auto"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-800 flex items-center justify-center mx-auto mb-4">
                <UtensilsCrossed className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-semibold text-[#1F1A14]">
                No orders saved for {dateLabel}
              </h2>
              <p className="mt-1.5 text-sm text-[#6B5F52] max-w-sm mx-auto">
                Add an order to record the event menu and share it directly on WhatsApp.
              </p>
              <button
                type="button"
                onClick={onOpenAddOrder}
                className="mt-6 min-h-[44px] px-5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Add Order</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
              {orders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onEdit={onEditOrder}
                  onDelete={onDeleteOrder}
                  onCopyMenu={onCopyMenu}
                  onWhatsAppClick={onWhatsAppClick}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
