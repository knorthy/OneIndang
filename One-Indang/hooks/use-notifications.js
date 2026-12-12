import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auth } from '../services/supabase';
import { ordersQuery } from '../services/api';

const ORDER_ICONS = {
  Preparing: 'chef-hat',
  'On the way': 'moped-outline',
  Delivered: 'check-circle-outline',
  Cancelled: 'close-circle-outline',
};

export function timeAgo(date) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(date).getTime()) / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  return new Date(date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Everything the app can tell the signed-in user, newest first: their account and order updates.
// Read state is saved on the account (user_metadata.notifications_seen_at), so it follows the user.
// shortcut: there is no notifications table yet; add one server-side and merge it in here.
export function useNotifications() {
  const [user, setUser] = useState(undefined); // undefined = still checking
  const [markedAt, setMarkedAt] = useState(null); // set when the user taps "mark all as read"

  useEffect(() => {
    let alive = true;
    auth.getCurrentUser().then(({ user: u }) => alive && setUser(u ?? null)).catch(() => alive && setUser(null));
    const { data } = auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => { alive = false; data?.subscription?.unsubscribe(); };
  }, []);
  const seenAt = markedAt ?? user?.user_metadata?.notifications_seen_at ?? null;

  // Shares one request and one cache entry with the orders screen; live status changes invalidate it.
  const orders = useQuery({ ...ordersQuery(user?.id), enabled: Boolean(user?.id) });

  const items = [];
  if (user) {
    items.push({ id: 'welcome', kind: 'account', icon: 'account-check-outline', title: 'Welcome to One Indang', body: 'Your account is ready. Browse services, order food and plan your trips.', date: user.created_at });
    for (const o of orders.data ?? []) {
      items.push({
        id: `order-${o.id}`,
        kind: 'order',
        icon: ORDER_ICONS[o.status] ?? 'receipt-text-outline',
        title: `Order ${String(o.status).toLowerCase()}`,
        body: `${o.restaurant_name} · ₱${Number(o.total_amount).toFixed(2)}`,
        date: o.updated_at ?? o.order_date,
      });
    }
    items.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  const refresh = useCallback(() => orders.refetch(), [orders]);
  const isUnread = (item, seenAt) => !seenAt || new Date(item.date) > new Date(seenAt);
  const markAllRead = async () => {
    const at = new Date().toISOString();
    setMarkedAt(at);
    await auth.updateMetadata({ notifications_seen_at: at });
  };

  return {
    user: user ?? null,
    items,
    seenAt,
    loading: user === undefined || (Boolean(user) && orders.isLoading),
    error: orders.isError,
    refresh,
    markAllRead,
    isUnread: (item) => isUnread(item, seenAt),
    unreadCount: items.filter((i) => isUnread(i, seenAt)).length,
  };
}
