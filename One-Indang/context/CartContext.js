import React, { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Alert } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { ordersAPI, ordersQuery } from '../services/api';
import { auth } from '../services/supabase';
import { friendlyError } from '../services/errors';
import { reportError } from '../services/monitoring';
import { restaurantByName } from '../constants/foodData';

const CartContext = createContext();

// A fresh key per distinct basket. The server returns the first order for a repeated key, so a retry
// after a dropped connection can never create a duplicate order.
const newKey = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

const formatOrder = (order) => ({
  id: order.id,
  date: new Date(order.order_date).toLocaleString(),
  status: order.status,
  statusNote: order.status_note,
  restaurantName: order.restaurant_name,
  total: Number(order.total_amount).toFixed(2),
  address: order.delivery_address,
  paymentMethod: order.payment_method,
  items: (order.order_items ?? []).map((item) => ({
    id: item.id,
    name: item.item_name,
    price: Number(item.item_price),
    qty: item.quantity,
  })),
});

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [isPlacing, setIsPlacing] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const attempt = useRef({ key: null, signature: null });

  // Follow sign-in / sign-out without anyone having to call updateUser().
  useEffect(() => {
    let alive = true;
    auth.getCurrentUser().then(({ user }) => alive && setCurrentUser(user)).catch(() => {});
    const { data } = auth.onAuthStateChange((_event, session) => setCurrentUser(session?.user ?? null));
    return () => { alive = false; data?.subscription?.unsubscribe(); };
  }, []);

  const userId = currentUser?.id;
  const ordersResult = useQuery({ ...ordersQuery(userId), enabled: Boolean(userId), select: (rows) => rows.map(formatOrder) });
  const orders = ordersResult.data ?? [];

  const restaurantName = cartItems[0]?.restaurant ?? null;
  const restaurant = restaurantName ? restaurantByName(restaurantName) : null;

  const addToCart = (item, name) => {
    const add = (prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { ...item, qty: 1, restaurant: name }];
    };
    if (restaurantName && name !== restaurantName) {
      // One basket, one restaurant: ask before throwing the old basket away.
      Alert.alert(
        'Start a new basket?',
        `Your basket has items from ${restaurantName}. Adding from ${name} will clear it.`,
        [
          { text: 'Keep my basket', style: 'cancel' },
          { text: 'Start new basket', style: 'destructive', onPress: () => setCartItems(add([])) },
        ]
      );
      return;
    }
    setCartItems(add);
  };

  const removeFromCart = (itemId) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing?.qty > 1) return prev.map((i) => (i.id === itemId ? { ...i, qty: i.qty - 1 } : i));
      return prev.filter((i) => i.id !== itemId);
    });
  };

  const clearCart = () => setCartItems([]);

  // Sends ids and quantities only; the server prices the basket. Throws an Error with a plain-language message.
  const placeOrder = async ({ address, paymentMethod, note }) => {
    if (!restaurant) throw new Error('This restaurant is not taking orders right now.');
    setIsPlacing(true);
    try {
      const signature = JSON.stringify([restaurant.id, cartItems.map((i) => [i.id, i.qty]).sort(), address, note, paymentMethod]);
      if (attempt.current.signature !== signature) attempt.current = { key: newKey(), signature };
      const order = await ordersAPI.create({
        restaurantId: restaurant.id,
        items: cartItems,
        address,
        paymentMethod,
        note,
        idempotencyKey: attempt.current.key,
      });
      attempt.current = { key: null, signature: null };
      clearCart();
      return { success: true, order: formatOrder(order) };
    } catch (error) {
      reportError(error, 'placeOrder');
      throw new Error(friendlyError(error, 'We could not place your order. Please try again.'));
    } finally {
      setIsPlacing(false);
    }
  };

  const refreshOrders = useCallback(() => ordersResult.refetch(), [ordersResult]);
  const updateUser = async () => {
    const { user } = await auth.getCurrentUser();
    setCurrentUser(user);
  };

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const deliveryFee = restaurant?.deliveryFee ?? 0;
  const serviceFee = restaurant?.serviceFee ?? 0;

  const value = useMemo(
    () => ({
      cartItems, orders, isLoading: ordersResult.isLoading || isPlacing, restaurant, restaurantName,
      addToCart, removeFromCart, clearCart, placeOrder, refreshOrders, updateUser,
      cartTotal, cartCount, deliveryFee, serviceFee, grandTotal: cartTotal + deliveryFee + serviceFee,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cartItems, ordersResult.data, ordersResult.isLoading, isPlacing, restaurant]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => useContext(CartContext);
