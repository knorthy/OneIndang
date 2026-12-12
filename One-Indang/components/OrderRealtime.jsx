import { useEffect } from 'react';
import { supabase } from '../services/supabase';
import { queryClient } from '../services/queryClient';
import { showToast } from './Toast';

// Listens for changes to the signed-in user's orders (row security means they only receive their own),
// refreshes every screen that shows orders, and tells the user when the status changes.
export default function OrderRealtime() {
  useEffect(() => {
    let channel = null;
    const subscribe = (userId) => {
      if (channel) { supabase.removeChannel(channel); channel = null; }
      if (!userId) return;
      channel = supabase
        .channel(`orders:${userId}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders', filter: `user_id=eq.${userId}` }, (payload) => {
          queryClient.invalidateQueries({ queryKey: ['orders'] });
          if (payload.eventType === 'UPDATE') showToast(`Your order is now: ${payload.new.status}`);
        })
        .subscribe();
    };
    supabase.auth.getSession().then(({ data }) => subscribe(data.session?.user?.id));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => subscribe(session?.user?.id));
    return () => { data.subscription.unsubscribe(); subscribe(null); };
  }, []);
  return null;
}
