/**
 * applyCoupon(total, percent) — скидка percent процентов от total.
 * Guard в начале функции:
 *  - percent меньше 0 или больше 100 → throw;
 *  - total не число (строка, NaN и т.п.) → throw.
 */
export function applyCoupon(total: number, percent: number): number {
  if (typeof total !== 'number' || !Number.isFinite(total)) {
    throw new Error('total должен быть числом');
  }
  if (typeof percent !== 'number' || !Number.isFinite(percent) || percent < 0 || percent > 100) {
    throw new Error('percent должен быть числом от 0 до 100');
  }
  const discount = (total * percent) / 100;
  return Math.round((total - discount) * 100) / 100;
}
