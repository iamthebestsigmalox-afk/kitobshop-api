import { Injectable, NotFoundException } from '@nestjs/common';
import { Book, StoreService } from '../store/store.service';
import { CreateBookDto } from './dto/create-book.dto';

@Injectable()
export class BookService {
  constructor(private readonly store: StoreService) {}

  create(dto: CreateBookDto): Book {
    const { db } = this.store;
    if (!db.categories.some((c) => c.id === dto.categoryId)) {
      throw new NotFoundException('Категория не найдена');
    }
    const book: Book = {
      id: ++db.seq.book,
      title: dto.title.trim(),
      author: dto.author.trim(),
      price: dto.price,
      categoryId: dto.categoryId,
      stock: dto.stock ?? 0,
      description: dto.description ?? null,
      featured: dto.featured ?? false,
      createdAt: new Date().toISOString(),
    };
    db.books.push(book);
    this.store.save();
    return book;
  }

  findAll(categoryId?: string, search?: string): Book[] {
    let list = this.store.db.books;
    if (categoryId) list = list.filter((b) => b.categoryId === Number(categoryId));
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(
        (b) => b.title.toLowerCase().includes(s) || b.author.toLowerCase().includes(s),
      );
    }
    return list;
  }

  findFeatured(): Book[] {
    return this.store.db.books.filter((b) => b.featured);
  }
}
