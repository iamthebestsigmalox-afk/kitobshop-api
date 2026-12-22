import { BaseEntity } from '../common/base.entity';

/**
 * Entity: марка автомобиля (таблица brand).
 * Поля: name — название марки, country — страна.
 */
export class Brand extends BaseEntity {
  name: string;
  country: string;
}
