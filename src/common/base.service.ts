import { NotFoundException } from '@nestjs/common';

/**
 * Базовый сервис с готовыми CRUD-методами.
 * Конкретный сервис (например, BrandService) наследуется от BaseService
 * и только описывает, откуда брать коллекцию, как выдать id и как сохранить.
 */
export abstract class BaseService<
  T extends { id: number; createdAt: string; updatedAt: string },
  CreateDto,
  UpdateDto,
> {
  /** Название сущности для текста ошибок. */
  protected abstract readonly entityName: string;

  /** Коллекция записей в хранилище. */
  protected abstract get items(): T[];

  /** Следующий id (автоинкремент). */
  protected abstract nextId(): number;

  /** Сохранить изменения в хранилище. */
  protected abstract persist(): void;

  /** Создать сущность из CreateDto (без добавления в коллекцию). */
  protected abstract instantiate(dto: CreateDto): T;

  findAll(): T[] {
    return this.items;
  }

  findOne(id: number): T {
    const item = this.items.find((x) => x.id === id);
    if (!item) {
      throw new NotFoundException(`${this.entityName} с id=${id} не найден(а)`);
    }
    return item;
  }

  create(dto: CreateDto): T {
    const item = this.instantiate(dto);
    this.items.push(item);
    this.persist();
    return item;
  }

  update(id: number, dto: UpdateDto): T {
    const item = this.findOne(id);
    Object.assign(item, dto);
    item.updatedAt = new Date().toISOString();
    this.persist();
    return item;
  }

  remove(id: number): T {
    const index = this.items.findIndex((x) => x.id === id);
    if (index === -1) {
      throw new NotFoundException(`${this.entityName} с id=${id} не найден(а)`);
    }
    const [removed] = this.items.splice(index, 1);
    this.persist();
    return removed;
  }
}
