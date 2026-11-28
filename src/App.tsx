import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarView } from './components/CalendarView';
import { DayView } from './components/DayView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OrderFormModal } from './components/OrderFormModal';
import { Toast } from './components/Toast';
import { useFirebaseAuth } from './context/FirebaseContext';
import { KhatabookSection } from './khatabook/KhatabookSection';
import { CateringOrder, MealSlot, ToastItem } from './types/order';
import {
  addDays,
  getMonthGrid,
  getMonthOrderCount,
  getOrderCountsByDate,
  getOrdersForDate,
  getTodayKey,
  getYearMonthFromDateKey,
  stepMonth,
} from './utils/dateUtils';
import {
  createFirestoreOrder,
  deleteFirestoreOrder,
  ensureUserProfile,
  seedInitialCloudOrders,
  subscribeToUserOrders,
  updateFirestoreOrder,
} from './utils/firestoreOrders';
import { createOrderId, loadOrders, saveOrders } from './utils/storage';
import { formatOrderMessage } from './utils/whatsappFormatter';

type ActiveScreen = 'calendar' | 'day';
type AppSection = 'orders' | 'khatabook';

function getInitialSection(): AppSection {
  if (typeof window === 'undefined') return 'orders';
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('section') === 'khatabook' ? 'khatabook' : 'orders';
  } catch {
    return 'orders';
  }
}

export default function App() {
  const { user, authReady, authBusy, signInWithGoogle, signOutUser } = useFirebaseAuth();

  const todayKey = useMemo(() => getTodayKey(), []);
  const initialMonth = useMemo(() => getYearMonthFromDateKey(todayKey), [todayKey]);

  const [localOrders, setLocalOrders] = useState<CateringOrder[]>(() =>
    loadOrders(typeof window !== 'undefined' ? window.localStorage : null, todayKey)
  );
  const [cloudOrders, setCloudOrders] = useState<CateringOrder[] | null>(null);
  const [syncingCloud, setSyncingCloud] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [activeSection, setActiveSection] = useState<AppSection>(getInitialSection);
  const [screen, setScreen] = useState<ActiveScreen>('calendar');
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [viewYear, setViewYear] = useState<number>(initialMonth.year);
  const [viewMonthIndex, setViewMonthIndex] = useState<number>(initialMonth.monthIndex);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<CateringOrder | null>(null);
  const [toast, setToast] = useState<ToastItem | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const localOrdersRef = useRef<CateringOrder[]>(localOrders);

  useEffect(() => {
    localOrdersRef.current = localOrders;
  }, [localOrders]);

  if (fatalError) {
    throw fatalError;
  }

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: String(Date.now()), message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Persist local orders automatically when in local mode
  useEffect(() => {
    if (typeof window !== 'undefined') {
      saveOrders(window.localStorage, localOrders);
    }
  }, [localOrders]);

  // Attach Firestore listener strictly when auth is ready and user is signed in
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setCloudOrders(null);
      setSyncingCloud(false);
      return;
    }

    let cancelled = false;
    let unsubscribeOrders: (() => void) | null = null;

    setSyncingCloud(true);

    (async () => {
      try {
        const { isNewUser } = await ensureUserProfile(user);
        if (cancelled) return;

        let seededNewAccount = false;

        unsubscribeOrders = subscribeToUserOrders(
          user.uid,
          (incomingOrders) => {
            if (cancelled) return;
            setCloudOrders(incomingOrders);
            setSyncingCloud(false);

            if (isNewUser && !seededNewAccount && incomingOrders.length === 0) {
              seededNewAccount = true;
              const toSeed = localOrdersRef.current;
              if (toSeed.length > 0) {
                void seedInitialCloudOrders(user.uid, toSeed).catch((err) => {
                  if (!cancelled) {
                    setFatalError(err instanceof Error ? err : new Error(String(err)));
                  }
                });
              }
            }
          },
          (err) => {
            if (!cancelled) {
              setSyncingCloud(false);
              setFatalError(err);
            }
          }
        );
      } catch (err) {
        if (!cancelled) {
          setSyncingCloud(false);
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    })();

    return () => {
      cancelled = true;
      if (unsubscribeOrders) {
        unsubscribeOrders();
      }
    };
  }, [authReady, user]);

  // Active order list: Firestore when signed in and loaded, localStorage otherwise
  const orders = user && cloudOrders !== null ? cloudOrders : localOrders;

  const calendarCells = useMemo(
    () => getMonthGrid(viewYear, viewMonthIndex, todayKey),
    [viewYear, viewMonthIndex, todayKey]
  );

  const orderCountsByDate = useMemo(() => getOrderCountsByDate(orders), [orders]);

  const monthOrderCount = useMemo(
    () => getMonthOrderCount(orders, viewYear, viewMonthIndex),
    [orders, viewYear, viewMonthIndex]
  );

  const dayOrders = useMemo(
    () => getOrdersForDate(orders, selectedDateKey),
    [orders, selectedDateKey]
  );

  const handleSignIn = useCallback(async () => {
    const res = await signInWithGoogle();
    if (res.ok) {
      showToast('Signed in. Syncing orders with Firebase.');
    } else if (res.error) {
      showToast(res.error);
    }
  }, [signInWithGoogle, showToast]);

  const handleSignOut = useCallback(async () => {
    await signOutUser();
    showToast('Signed out. Using local device storage.');
  }, [signOutUser, showToast]);

  const openDateView = useCallback((dateKey: string) => {
    const { year, monthIndex } = getYearMonthFromDateKey(dateKey);
    setSelectedDateKey(dateKey);
    setViewYear(year);
    setViewMonthIndex(monthIndex);
    setScreen('day');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleGoToToday = useCallback(() => {
    openDateView(todayKey);
  }, [openDateView, todayKey]);

  const handlePrevMonth = useCallback(() => {
    const next = stepMonth(viewYear, viewMonthIndex, -1);
    setViewYear(next.year);
    setViewMonthIndex(next.monthIndex);
  }, [viewYear, viewMonthIndex]);

  const handleNextMonth = useCallback(() => {
    const next = stepMonth(viewYear, viewMonthIndex, 1);
    setViewYear(next.year);
    setViewMonthIndex(next.monthIndex);
  }, [viewYear, viewMonthIndex]);

  const handleSelectMonthYear = useCallback((year: number, monthIndex: number) => {
    setViewYear(year);
    setViewMonthIndex(monthIndex);
  }, []);

  const handleBackToCalendar = useCallback(() => {
    const { year, monthIndex } = getYearMonthFromDateKey(selectedDateKey);
    setViewYear(year);
    setViewMonthIndex(monthIndex);
    setScreen('calendar');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [selectedDateKey]);

  const handleStepDay = useCallback(
    (delta: number) => {
      const nextDateKey = addDays(selectedDateKey, delta);
      const { year, monthIndex } = getYearMonthFromDateKey(nextDateKey);
      setSelectedDateKey(nextDateKey);
      setViewYear(year);
      setViewMonthIndex(monthIndex);
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [selectedDateKey]
  );

  const handleOpenAddOrder = useCallback(() => {
    setEditingOrder(null);
    setIsFormOpen(true);
  }, []);

  const handleEditOrder = useCallback((order: CateringOrder) => {
    setEditingOrder(order);
    setIsFormOpen(true);
  }, []);

  const handleSubmitOrder = useCallback(
    async (data: {
      customerName: string;
      mealSlot: MealSlot;
      guests?: number;
      menuItems: string;
    }) => {
      if (user) {
        try {
          if (editingOrder) {
            await updateFirestoreOrder(editingOrder.id, data);
            setIsFormOpen(false);
            setEditingOrder(null);
            showToast('Order updated in cloud.');
          } else {
            await createFirestoreOrder(user.uid, {
              date: selectedDateKey,
              ...data,
            });
            setIsFormOpen(false);
            showToast('Order saved to cloud.');
          }
        } catch (err) {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        }
        return;
      }

      const now = Date.now();
      if (editingOrder) {
        setLocalOrders((prev) =>
          prev.map((item) =>
            item.id === editingOrder.id
              ? {
                  ...item,
                  customerName: data.customerName,
                  mealSlot: data.mealSlot,
                  guests: data.guests,
                  menuItems: data.menuItems,
                  updatedAt: now,
                }
              : item
          )
        );
        setIsFormOpen(false);
        setEditingOrder(null);
        showToast('Order updated.');
      } else {
        const newOrder: CateringOrder = {
          id: createOrderId(),
          date: selectedDateKey,
          customerName: data.customerName,
          mealSlot: data.mealSlot,
          guests: data.guests,
          menuItems: data.menuItems,
          createdAt: now,
          updatedAt: now,
        };
        setLocalOrders((prev) => [...prev, newOrder]);
        setIsFormOpen(false);
        showToast('Order saved to menu book.');
      }
    },
    [editingOrder, selectedDateKey, showToast, user]
  );

  const handleDeleteOrder = useCallback(
    async (orderId: string) => {
      if (user) {
        try {
          await deleteFirestoreOrder(orderId);
          showToast('Order deleted from cloud.');
        } catch (err) {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        }
        return;
      }

      setLocalOrders((prev) => prev.filter((item) => item.id !== orderId));
      showToast('Order deleted.');
    },
    [showToast, user]
  );

  const handleCopyMenu = useCallback(
    async (order: CateringOrder) => {
      const message = formatOrderMessage(order);
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(message);
        } else {
          const textarea = document.createElement('textarea');
          textarea.value = message;
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
        }
        showToast('Menu copied to clipboard.');
      } catch {
        showToast('Could not copy automatically. Try again.');
      }
    },
    [showToast]
  );

  const handleWhatsAppClick = useCallback(
    (order: CateringOrder) => {
      showToast(`Opening WhatsApp for ${order.customerName}...`);
    },
    [showToast]
  );

  const accountInfo = user
    ? {
        displayName: user.displayName || user.email?.split('@')[0] || 'Account',
        email: user.email || '',
      }
    : null;

  const handleSwitchSection = useCallback((next: AppSection) => {
    setActiveSection(next);
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        if (next === 'khatabook') {
          url.searchParams.set('section', 'khatabook');
        } else {
          url.searchParams.delete('section');
        }
        window.history.replaceState({}, '', url.toString());
      } catch {
        // Ignore history API restrictions
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  return (
    <>
      <OfflineIndicator />

      {activeSection === 'khatabook' ? (
        <KhatabookSection
          user={user}
          authReady={authReady}
          authBusy={authBusy}
          onSignIn={() => void handleSignIn()}
          onSignOut={() => void handleSignOut()}
          onShowToast={showToast}
          onFatalError={(err) => setFatalError(err)}
          onBackToOrderBook={() => handleSwitchSection('orders')}
        />
      ) : screen === 'calendar' ? (
        <CalendarView
          year={viewYear}
          monthIndex={viewMonthIndex}
          todayYear={initialMonth.year}
          todayMonthIndex={initialMonth.monthIndex}
          orders={orders}
          cells={calendarCells}
          orderCountsByDate={orderCountsByDate}
          monthOrderCount={monthOrderCount}
          account={accountInfo}
          authReady={authReady}
          authBusy={authBusy}
          syncingCloud={syncingCloud}
          onSignIn={() => void handleSignIn()}
          onSignOut={() => void handleSignOut()}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onSelectMonthYear={handleSelectMonthYear}
          onGoToToday={handleGoToToday}
          onSelectDate={openDateView}
          onOpenKhatabook={() => handleSwitchSection('khatabook')}
        />
      ) : (
        <DayView
          dateKey={selectedDateKey}
          isToday={selectedDateKey === todayKey}
          orders={dayOrders}
          onBackToCalendar={handleBackToCalendar}
          onPrevDay={() => handleStepDay(-1)}
          onNextDay={() => handleStepDay(1)}
          onOpenAddOrder={handleOpenAddOrder}
          onEditOrder={handleEditOrder}
          onDeleteOrder={(id) => void handleDeleteOrder(id)}
          onCopyMenu={handleCopyMenu}
          onWhatsAppClick={handleWhatsAppClick}
        />
      )}

      <OrderFormModal
        isOpen={isFormOpen}
        dateKey={selectedDateKey}
        editingOrder={editingOrder}
        onClose={() => {
          setIsFormOpen(false);
          setEditingOrder(null);
        }}
        onSubmit={(data) => void handleSubmitOrder(data)}
      />

      <Toast toast={toast} />
    </>
  );
}
