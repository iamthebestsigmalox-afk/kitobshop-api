import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Book, Order, StoreService } from '../store/store.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrderService {
  constructor(private readonly store: StoreService) {}

  create(dto: CreateOrderDto): Order {
    const { db } = this.store;

    // 1) проверяем все позиции, ничего не списывая
    const lines: { book: Book; quantity: number }[] = [];
    for (const item of dto.items) {
      const book = db.books.find((b) => b.id === item.bookId);
      if (!book) throw new NotFoundException(`Книга ${item.bookId} не найдена`);
      const alreadyTaken = lines
        .filter((l) => l.book.id === book.id)
        .reduce((sum, l) => sum + l.quantity, 0);
      if (book.stock < alreadyTaken + item.quantity) {
        throw new ConflictException(`Недостаточно "${book.title}" на складе (есть ${book.stock})`);
      }
      lines.push({ book, quantity: item.quantity });
    }

    // 2) всё в порядке — списываем остатки и считаем сумму
    let total = 0;
    const items = lines.map(({ book, quantity }) => {
      book.stock -= quantity;
      total += book.price * quantity;
      return { bookId: book.id, title: book.title, price: book.price, quantity };
    });

    const order: Order = {
      id: ++db.seq.order,
      customerName: dto.customerName.trim(),
      phone: dto.phone.trim(),
      address: dto.address ?? null,
      items,
      total: Math.round(total * 100) / 100,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    db.orders.push(order);
    this.store.save();
    return order;
  }

  findAll(): Order[] {
    return this.store.db.orders;
  }
}
