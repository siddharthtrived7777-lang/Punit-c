import { CateringOrder, OrderFormErrors, OrderFormValues } from '../types/order';
import { formatFullDate } from './dateUtils';

export const WHATSAPP_HEADER_LINE = '*Punit Caterers*';
export const WHATSAPP_FOOTER_LINE = 'Maitrik Raval - 88663 38535 , 9687409615';

/**
 * Formats an order into the exact required WhatsApp & Clipboard message structure:
 * - Always starts on the top line with: *Punit Caterers*
 * - Includes Date, Event/Customer Name, Meal Slot, Guests (if entered), and typed Menu items
 * - Always ends on the last line with: Maitrik Raval - 88663 38535 , 9687409615
 */
export function formatOrderMessage(order: CateringOrder): string {
  const lines: string[] = [
    WHATSAPP_HEADER_LINE,
    '',
    `Date: ${formatFullDate(order.date)}`,
    `Event: ${order.customerName.trim()}`,
    `Meal Slot: ${order.mealSlot}`,
  ];

  if (typeof order.guests === 'number' && Number.isFinite(order.guests) && order.guests > 0) {
    lines.push(`Guests: ${order.guests}`);
  }

  lines.push('');
  lines.push('Menu:');
  lines.push(order.menuItems.trim());
  lines.push('');
  lines.push(WHATSAPP_FOOTER_LINE);

  return lines.join('\n');
}

export function isMobileUserAgent(userAgent?: string): boolean {
  const ua =
    userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
}

export function buildWhatsAppUrl(order: CateringOrder, isMobile?: boolean): string {
  const mobile = isMobile ?? isMobileUserAgent();
  const encodedText = encodeURIComponent(formatOrderMessage(order));
  return mobile
    ? `whatsapp://send?text=${encodedText}`
    : `https://api.whatsapp.com/send?text=${encodedText}`;
}

export function validateOrderForm(values: OrderFormValues): {
  isValid: boolean;
  errors: OrderFormErrors;
  parsedGuests?: number;
} {
  const errors: OrderFormErrors = {};
  const trimmedName = values.customerName.trim();
  const trimmedMenu = values.menuItems.trim();

  if (!trimmedName) {
    errors.customerName = 'Please enter a customer or event name.';
  } else if (trimmedName.length > 120) {
    errors.customerName = 'Customer or event name must be 120 characters or fewer.';
  }

  let parsedGuests: number | undefined;
  const trimmedGuests = values.guests.trim();
  if (trimmedGuests !== '') {
    if (!/^\d+$/.test(trimmedGuests)) {
      errors.guests = 'Enter a whole number of guests.';
    } else {
      const num = Number(trimmedGuests);
      if (num <= 0 || num > 100000) {
        errors.guests = 'Guests count must be between 1 and 100,000.';
      } else {
        parsedGuests = num;
      }
    }
  }

  if (!trimmedMenu) {
    errors.menuItems = 'Please enter the menu items for this order.';
  } else if (trimmedMenu.length > 4000) {
    errors.menuItems = 'Menu items must be 4,000 characters or fewer.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    parsedGuests,
  };
}
