/**
 * Orders API. Talks to Supabase directly with the signed-in user's token; the database decides what
 * each user may see and does the pricing (see OneIndang-Backend/supabase/migrations).
 */
import { supabase } from './supabase';
import { queryClient } from './queryClient';
import { withRetry } from './http';

const ORDER_COLUMNS = '*, order_items(id, menu_item_id, item_name, item_price, quantity)';
export const ORDERS_PAGE_SIZE = 50;

const throwIfError = ({ data, error }) => {
  if (error) throw error;
  return data;
};

/** Query options shared by every screen that shows orders, so they share one request and one cache entry. */
export const ordersQuery = (userId) => ({
  queryKey: ['orders', userId],
  staleTime: 15_000,
  queryFn: async () =>
    throwIfError(
      await supabase
        .from('orders')
        .select(ORDER_COLUMNS)
        .eq('user_id', userId)
        .order('order_date', { ascending: false })
        .limit(ORDERS_PAGE_SIZE)
    ),
});

export const ordersAPI = {
  getByUser: (userId) => queryClient.fetchQuery(ordersQuery(userId)),

  /**
   * Places an order. Only ids and quantities are sent; the server prices the basket.
   * Safe to retry: the same idempotencyKey always returns the same order.
   */
  create: async ({ restaurantId, items, address, paymentMethod, note, idempotencyKey }) => {
    const order = await withRetry(async () =>
      throwIfError(
        await supabase.rpc('place_order', {
          p_restaurant_id: restaurantId,
          p_items: items.map((i) => ({ id: i.id, qty: i.qty })),
          p_address: address,
          p_payment: paymentMethod,
          p_note: note ?? null,
          p_idempotency_key: idempotencyKey,
        })
      ),
      { retries: 2 }
    );
    queryClient.invalidateQueries({ queryKey: ['orders'] });
    return order;
  },

  cancel: async (orderId) => {
    const order = throwIfError(await supabase.rpc('cancel_order', { p_order_id: orderId }));
    queryClient.invalidateQueries({ queryKey: ['orders'] });
    return order;
  },

  /** Most-ordered items for a restaurant: [{ menu_item_id, orders }] */
  popularItems: (restaurantId) =>
    queryClient.fetchQuery({
      queryKey: ['popular', restaurantId],
      staleTime: 5 * 60_000,
      queryFn: async () => throwIfError(await supabase.rpc('get_popular_items', { p_restaurant_id: restaurantId })),
    }),
};
