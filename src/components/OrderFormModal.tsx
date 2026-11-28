import { FormEvent, useEffect, useRef, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import {
  CateringOrder,
  MEAL_SLOTS,
  MealSlot,
  OrderFormErrors,
  OrderFormValues,
} from '../types/order';
import { formatFullDate } from '../utils/dateUtils';
import { validateOrderForm } from '../utils/whatsappFormatter';

interface OrderFormModalProps {
  isOpen: boolean;
  dateKey: string;
  editingOrder: CateringOrder | null;
  onClose: () => void;
  onSubmit: (data: {
    customerName: string;
    mealSlot: MealSlot;
    guests?: number;
    menuItems: string;
  }) => void;
}

export function OrderFormModal({
  isOpen,
  dateKey,
  editingOrder,
  onClose,
  onSubmit,
}: OrderFormModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [mealSlot, setMealSlot] = useState<MealSlot>('Lunch');
  const [guests, setGuests] = useState('');
  const [menuItems, setMenuItems] = useState('');
  const [errors, setErrors] = useState<OrderFormErrors>({});

  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingOrder) {
      setCustomerName(editingOrder.customerName);
      setMealSlot(editingOrder.mealSlot);
      setGuests(
        typeof editingOrder.guests === 'number' ? String(editingOrder.guests) : ''
      );
      setMenuItems(editingOrder.menuItems);
    } else {
      setCustomerName('');
      setMealSlot('Lunch');
      setGuests('');
      setMenuItems('');
    }
    setErrors({});
    const timer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(timer);
  }, [isOpen, editingOrder]);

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const formValues: OrderFormValues = {
      customerName,
      mealSlot,
      guests,
      menuItems,
    };
    const result = validateOrderForm(formValues);
    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    onSubmit({
      customerName: customerName.trim(),
      mealSlot,
      guests: result.parsedGuests,
      menuItems: menuItems.trim(),
    });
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
        aria-labelledby="order-form-title"
        className="w-full sm:max-w-lg max-h-[92dvh] flex flex-col bg-white rounded-t-3xl sm:rounded-2xl border border-[#E7DFD3] shadow-xl overflow-hidden"
      >
        {/* Mobile sheet handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-[#DDD3C5]" />
        </div>

        {/* Modal Header */}
        <div className="px-5 sm:px-6 pt-3 sm:pt-5 pb-4 border-b border-[#EFE8DC] flex items-start justify-between gap-3">
          <div>
            <h2
              id="order-form-title"
              className="text-lg sm:text-xl font-bold text-[#1F1A14]"
            >
              {editingOrder ? 'Edit Order' : 'Add Order'}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-[#6B5F52]">
              {formatFullDate(dateKey)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order form"
            className="min-h-[40px] min-w-[40px] -mr-1 inline-flex items-center justify-center rounded-xl text-[#6B5F52] hover:bg-amber-50 hover:text-[#1F1A14] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1 overflow-hidden">
          <div className="px-5 sm:px-6 py-5 space-y-4 overflow-y-auto">
            {/* Customer / Event Name */}
            <div>
              <label
                htmlFor="order-customer-name"
                className="block text-sm font-semibold text-[#2C241B] mb-1.5"
              >
                Customer / Event Name <span className="text-amber-700">*</span>
              </label>
              <input
                ref={nameInputRef}
                id="order-customer-name"
                type="text"
                required
                maxLength={120}
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (errors.customerName) {
                    setErrors((prev) => ({ ...prev, customerName: undefined }));
                  }
                }}
                placeholder="e.g., Mehta Family Wedding Lunch"
                aria-invalid={Boolean(errors.customerName)}
                aria-describedby={errors.customerName ? 'customer-name-error' : undefined}
                className={[
                  'w-full min-h-[44px] rounded-xl border bg-white px-3.5 py-2.5 text-[15px] text-[#1F1A14] placeholder:text-[#A39889] focus:outline-none focus:ring-2 transition-colors',
                  errors.customerName
                    ? 'border-[#B91C1C] focus:ring-[#B91C1C]/20'
                    : 'border-[#DDD3C5] focus:border-amber-700 focus:ring-amber-700/20',
                ].join(' ')}
              />
              {errors.customerName && (
                <p
                  id="customer-name-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.customerName}
                </p>
              )}
            </div>

            {/* Meal Slot + Optional Guests Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="order-meal-slot"
                  className="block text-sm font-semibold text-[#2C241B] mb-1.5"
                >
                  Meal / Time Slot
                </label>
                <div className="relative">
                  <select
                    id="order-meal-slot"
                    value={mealSlot}
                    onChange={(e) => setMealSlot(e.target.value as MealSlot)}
                    className="w-full min-h-[44px] appearance-none rounded-xl border border-[#DDD3C5] bg-white pl-3.5 pr-10 py-2.5 text-[15px] text-[#1F1A14] focus:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-700/20 transition-colors cursor-pointer"
                  >
                    {MEAL_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B5F52]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="order-guests"
                  className="block text-sm font-semibold text-[#2C241B] mb-1.5"
                >
                  Guests <span className="font-normal text-[#786D5F]">(optional)</span>
                </label>
                <input
                  id="order-guests"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={100000}
                  value={guests}
                  onChange={(e) => {
                    setGuests(e.target.value);
                    if (errors.guests) {
                      setErrors((prev) => ({ ...prev, guests: undefined }));
                    }
                  }}
                  placeholder="e.g., 150"
                  aria-invalid={Boolean(errors.guests)}
                  aria-describedby={errors.guests ? 'guests-error' : undefined}
                  className={[
                    'w-full min-h-[44px] rounded-xl border bg-white px-3.5 py-2.5 text-[15px] text-[#1F1A14] placeholder:text-[#A39889] tabular-nums focus:outline-none focus:ring-2 transition-colors',
                    errors.guests
                      ? 'border-[#B91C1C] focus:ring-[#B91C1C]/20'
                      : 'border-[#DDD3C5] focus:border-amber-700 focus:ring-amber-700/20',
                  ].join(' ')}
                />
                {errors.guests && (
                  <p
                    id="guests-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                  >
                    {errors.guests}
                  </p>
                )}
              </div>
            </div>

            {/* Menu Items */}
            <div>
              <label
                htmlFor="order-menu-items"
                className="block text-sm font-semibold text-[#2C241B] mb-1.5"
              >
                Menu Items <span className="text-amber-700">*</span>
              </label>
              <textarea
                id="order-menu-items"
                rows={6}
                required
                maxLength={4000}
                value={menuItems}
                onChange={(e) => {
                  setMenuItems(e.target.value);
                  if (errors.menuItems) {
                    setErrors((prev) => ({ ...prev, menuItems: undefined }));
                  }
                }}
                placeholder={'Enter dishes (one per line)...\nPaneer Butter Masala\nDal Tadka & Jeera Rice\nButter Naan & Tandoori Roti\nGulab Jamun'}
                aria-invalid={Boolean(errors.menuItems)}
                aria-describedby={errors.menuItems ? 'menu-items-error' : undefined}
                className={[
                  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-[15px] leading-relaxed text-[#1F1A14] placeholder:text-[#A39889] focus:outline-none focus:ring-2 transition-colors resize-y',
                  errors.menuItems
                    ? 'border-[#B91C1C] focus:ring-[#B91C1C]/20'
                    : 'border-[#DDD3C5] focus:border-amber-700 focus:ring-amber-700/20',
                ].join(' ')}
              />
              {errors.menuItems && (
                <p
                  id="menu-items-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  {errors.menuItems}
                </p>
              )}
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="px-5 sm:px-6 py-4 border-t border-[#EFE8DC] bg-[#FCF9F4] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl border border-[#DFD5C6] bg-white hover:bg-[#FAF7F2] text-sm font-semibold text-[#2C241B] transition-colors whitespace-nowrap cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
            >
              {editingOrder ? 'Update Order' : 'Save Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
