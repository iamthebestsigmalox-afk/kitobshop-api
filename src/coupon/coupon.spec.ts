import { applyCoupon } from './coupon';

describe('applyCoupon', () => {
  it('happy path: 100 000 и 10% → 90 000', () => {
    expect(applyCoupon(100000, 10)).toBe(90000);
  });

  it('граница 0% — скидки нет, 100 000', () => {
    expect(applyCoupon(100000, 0)).toBe(100000);
  });

  it('граница 100% — бесплатно, 0', () => {
    expect(applyCoupon(100000, 100)).toBe(0);
  });

  it('101% — бросает ошибку', () => {
    expect(() => applyCoupon(100000, 101)).toThrow();
  });

  it('−1% — бросает ошибку', () => {
    expect(() => applyCoupon(100000, -1)).toThrow();
  });

  it('total не число ("ikki") — бросает ошибку', () => {
    expect(() => applyCoupon('ikki' as unknown as number, 10)).toThrow();
  });
});
