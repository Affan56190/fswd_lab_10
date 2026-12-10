export interface PricedCartItem {
  price: number;
  qty: number;
}

export function calculateTotals(items: PricedCartItem[], promo?: string, shippingMethod?: string) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = promo?.toUpperCase() === 'FSWD10' ? Number((subtotal * 0.1).toFixed(2)) : 0;
  const shipping = items.length ? (shippingMethod === 'express' ? 350 : 150) : 0;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
