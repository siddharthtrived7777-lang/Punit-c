import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { KhatabookTranslations } from '../i18n';
import { KHATABOOK_LIMITS } from '../ledgerUtils';
import { KhatabookParty, PartyType } from '../types';

interface PartyFormModalProps {
  isOpen: boolean;
  defaultType: PartyType;
  editingParty: KhatabookParty | null;
  t: KhatabookTranslations;
  onClose: () => void;
  onSubmit: (data: { name: string; phone: string; type: PartyType }) => void;
}

export function PartyFormModal({
  isOpen,
  defaultType,
  editingParty,
  t,
  onClose,
  onSubmit,
}: PartyFormModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [type, setType] = useState<PartyType>(defaultType);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingParty) {
      setName(editingParty.name);
      setPhone(editingParty.phone);
      setType(editingParty.type);
    } else {
      setName('');
      setPhone('');
      setType(defaultType);
    }
    setError(null);
  }, [isOpen, editingParty, defaultType]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const title = editingParty
    ? t.editPartyTitle
    : type === 'customer'
      ? t.addPartyTitleCustomer
      : t.addPartyTitleSupplier;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.replace(/[^\d+\s-]/g, '').trim();

    if (!trimmedName) {
      setError('Please enter party name.');
      return;
    }
    if (trimmedPhone.length > KHATABOOK_LIMITS.PHONE_MAX) {
      setError('Phone number is too long.');
      return;
    }

    onSubmit({
      name: trimmedName.slice(0, KHATABOOK_LIMITS.NAME_MAX),
      phone: trimmedPhone.slice(0, KHATABOOK_LIMITS.PHONE_MAX),
      type,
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
        aria-labelledby="party-modal-title"
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-xl border border-slate-200 overflow-hidden"
      >
        <div className="px-5 py-4 bg-blue-700 text-white flex items-center justify-between">
          <h2 id="party-modal-title" className="text-base sm:text-lg font-bold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[38px] min-w-[38px] rounded-xl hover:bg-blue-600/80 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Party Type Toggle */}
          <div>
            <span className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">
              {t.partyTypeLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType('customer')}
                className={[
                  'min-h-[44px] rounded-xl border text-sm font-bold transition-colors cursor-pointer',
                  type === 'customer'
                    ? 'bg-blue-50 border-blue-600 text-blue-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50',
                ].join(' ')}
              >
                {t.customers}
              </button>
              <button
                type="button"
                onClick={() => setType('supplier')}
                className={[
                  'min-h-[44px] rounded-xl border text-sm font-bold transition-colors cursor-pointer',
                  type === 'supplier'
                    ? 'bg-blue-50 border-blue-600 text-blue-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50',
                ].join(' ')}
              >
                {t.suppliers}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="party-name-input"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              {t.partyNameLabel} <span className="text-red-600">*</span>
            </label>
            <input
              id="party-name-input"
              data-testid="party-name-input"
              type="text"
              required
              maxLength={KHATABOOK_LIMITS.NAME_MAX}
              value={name}
              onChange={(e) => {
                setError(null);
                setName(e.target.value);
              }}
              placeholder={t.partyNamePlaceholder}
              className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
            />
          </div>

          <div>
            <label
              htmlFor="party-phone-input"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              {t.phoneLabel}
            </label>
            <input
              id="party-phone-input"
              data-testid="party-phone-input"
              type="tel"
              inputMode="numeric"
              maxLength={KHATABOOK_LIMITS.PHONE_MAX}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s-]/g, ''))}
              placeholder={t.phonePlaceholder}
              className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 tabular-nums"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] px-4 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              data-testid="party-save-btn"
              className="min-h-[46px] px-6 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold cursor-pointer"
            >
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
