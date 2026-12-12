// Turns whatever a failed call threw into one sentence a resident can act on.
const BY_CODE = {
  not_authenticated: 'Please sign in again to continue.',
  restaurant_unavailable: 'This restaurant is not taking orders right now.',
  invalid_items: 'Some items in your basket are no longer available. Please review your basket.',
  payment_unavailable: 'Only Cash on Delivery is available for now.',
  invalid_address: 'Please enter a delivery address.',
  too_many_orders: 'You have placed several orders recently. Please try again in a while.',
  cannot_cancel: 'This order can no longer be cancelled.',
  slow_down: 'Too many requests. Please wait a minute and try again.',
};

export function friendlyError(error, fallback = 'Something went wrong. Please try again.') {
  const text = `${error?.message ?? ''} ${error?.body?.error ?? ''}`;
  for (const [code, message] of Object.entries(BY_CODE)) if (text.includes(code)) return message;
  if (error?.status === 401) return BY_CODE.not_authenticated;
  if (error?.status === 429) return BY_CODE.slow_down;
  if (/network request failed|failed to fetch|timeout|aborted/i.test(text) || error?.status >= 500) {
    return "Can't reach One Indang right now. Check your connection and try again.";
  }
  return fallback;
}
