import { useState } from 'react';
import { Check, Copy, Pencil, Trash2 } from 'lucide-react';
import { CateringOrder } from '../types/order';
import { buildWhatsAppUrl, isMobileUserAgent } from '../utils/whatsappFormatter';

interface OrderCardProps {
  order: CateringOrder;
  onEdit: (order: CateringOrder) => void;
  onDelete: (orderId: string) => void;
  onCopyMenu: (order: CateringOrder) => Promise<void>;
  onWhatsAppClick: (order: CateringOrder) => void;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

export function OrderCard({
  order,
  onEdit,
  onDelete,
  onCopyMenu,
  onWhatsAppClick,
}: OrderCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [justCopied, setJustCopied] = useState(false);

  const mobile = isMobileUserAgent();
  const whatsappUrl = buildWhatsAppUrl(order, mobile);

  const handleCopy = async () => {
    await onCopyMenu(order);
    setJustCopied(true);
    window.setTimeout(() => setJustCopied(false), 1800);
  };

  return (
    <article
      data-testid="order-card"
      className="bg-white rounded-2xl border border-[#E7DFD3] shadow-[0_1px_2px_rgba(31,26,20,0.04)] p-5 sm:p-6 flex flex-col gap-4"
    >
      {/* Header: Event Title + Edit/Delete */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-[#1F1A14] leading-snug break-words">
            {order.customerName}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-[#6B5F52]">
            <span className="font-medium text-amber-800">{order.mealSlot}</span>
            {typeof order.guests === 'number' && order.guests > 0 && (
              <>
                <span aria-hidden="true" className="text-[#C4B8A8]">
                  ·
                </span>
                <span className="tabular-nums">{order.guests} guests</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(order)}
            aria-label={`Edit ${order.customerName}`}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#6B5F52] hover:text-amber-800 hover:bg-amber-50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          >
            <Pencil className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            aria-label={`Delete ${order.customerName}`}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#6B5F52] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Menu Items */}
      <div className="border-t border-[#F0E9DE] pt-3.5">
        <p className="text-xs font-semibold text-[#786D5F] mb-2">Menu Items</p>
        <p className="whitespace-pre-line text-[15px] leading-relaxed text-[#2A231C] break-words">
          {order.menuItems}
        </p>
      </div>

      {/* In-page delete confirmation */}
      {confirmingDelete ? (
        <div
          role="region"
          aria-label={`Confirm deletion of ${order.customerName}`}
          className="mt-auto rounded-xl bg-[#FDF2F2] border border-[#F3CECE] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p className="text-sm font-medium text-[#8B1E1E]">
            Delete this order?
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="min-h-[40px] px-3.5 rounded-lg bg-white border border-[#DFD5C6] text-[#2C241B] text-sm font-medium hover:bg-[#FAF7F2] transition-colors whitespace-nowrap cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onDelete(order.id)}
              aria-label={`Confirm delete ${order.customerName}`}
              className="min-h-[40px] px-3.5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Delete Order
            </button>
          </div>
        </div>
      ) : (
        /* Action Footer: Exclusive Green WhatsApp button + Copy Menu button */
        <div className="grid grid-cols-2 gap-3 pt-1 mt-auto">
          <a
            href={whatsappUrl}
            target={mobile ? undefined : '_blank'}
            rel={mobile ? undefined : 'noopener noreferrer'}
            onClick={() => onWhatsAppClick(order)}
            aria-label={`Share ${order.customerName} on WhatsApp`}
            className="min-h-[44px] px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy menu for ${order.customerName}`}
            className="min-h-[44px] px-4 rounded-xl bg-[#FAF7F2] hover:bg-amber-50 border border-[#DFD5C6] text-[#2C241B] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          >
            {justCopied ? (
              <>
                <Check className="w-4 h-4 shrink-0 text-amber-800" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 shrink-0 text-[#6B5F52]" aria-hidden="true" />
                <span>Copy Menu</span>
              </>
            )}
          </button>
        </div>
      )}
    </article>
  );
}
