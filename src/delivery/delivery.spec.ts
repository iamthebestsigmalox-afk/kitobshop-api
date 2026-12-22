import { deliveryFee } from './delivery';

describe('deliveryFee', () => {
  it('150 000 — доставка бесплатно', () => {
    expect(deliveryFee(150000)).toBe(0);
  });

  it('ровно 100 000 — доставка бесплатно (граница)', () => {
    expect(deliveryFee(100000)).toBe(0);
  });

  it('99 000 — доставка 15 000', () => {
    // Нарочно сломанный эталон для красного run (ДЗ урока 10): ожидаем 14000 вместо 15000
    expect(deliveryFee(99000)).toBe(14000);
  });
});
