import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { auth } from '../services/supabase';
import { ordersAPI } from '../services/api';

const ORDER_ICONS = {
  Preparing: 'chef-hat',
  'Out for Delivery': 'moped-outline',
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
  const [state, setState] = useState({ user: null, items: [], seenAt: null, loading: true, error: false });

  const refresh = useCallback(async () => {
    try {
      const { user } = await auth.getCurrentUser();
      if (!user) {
        setState({ user: null, items: [], seenAt: null, loading: false, error: false });
        return;
      }
      const items = [{ id: 'welcome', kind: 'account', icon: 'account-check-outline', title: 'Welcome to One Indang', body: 'Your account is ready. Browse services, order food and find places in Indang.', date: user.created_at }];
      let error = false;
      try {
        const res = await ordersAPI.getByUser(user.id);
        if (res?.success) {
          for (const o of res.data) {
            items.push({
              id: `order-${o.id}`,
              kind: 'order',
              icon: ORDER_ICONS[o.status] ?? 'receipt-text-outline',
              title: `Order ${String(o.status).toLowerCase()}`,
              body: `${o.restaurant_name} · ₱${Number(o.total_amount).toFixed(2)}`,
              date: o.updated_at ?? o.order_date,
            });
          }
        } else error = true;
      } catch {
        error = true; // the account item still shows; orders just could not be loaded
      }
      items.sort((a, b) => new Date(b.date) - new Date(a.date));
      setState({ user, items, seenAt: user.user_metadata?.notifications_seen_at ?? null, loading: false, error });
    } catch {
      setState((s) => ({ ...s, loading: false, error: true }));
    }
  }, []);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const isUnread = (item, seenAt) => !seenAt || new Date(item.date) > new Date(seenAt);
  const markAllRead = async () => {
    const at = new Date().toISOString();
    setState((s) => ({ ...s, seenAt: at }));
    await auth.updateMetadata({ notifications_seen_at: at });
  };

  return {
    ...state,
    refresh,
    markAllRead,
    isUnread: (item) => isUnread(item, state.seenAt),
    unreadCount: state.items.filter((i) => isUnread(i, state.seenAt)).length,
  };
}
