export const FREE_DELIVERY_FROM = 100_000;
export const DELIVERY_FEE = 15_000;

/**
 * Стоимость доставки для KitobShop.
 * Заказ от 100 000 сум и больше — доставка бесплатно (0),
 * меньше 100 000 сум — 15 000 сум.
 */
export function deliveryFee(total: number): number {
  if (total >= FREE_DELIVERY_FROM) return 0;
  return DELIVERY_FEE;
}
