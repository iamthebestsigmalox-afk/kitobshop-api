/**
 * Базовые поля любой Entity (аналог BaseEntity из NestJS + PostgreSQL boilerplate):
 * id, createdAt, updatedAt.
 */
export abstract class BaseEntity {
  id: number;
  createdAt: string;
  updatedAt: string;
}
