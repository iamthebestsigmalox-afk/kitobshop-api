import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Brand } from '../brand/brand.entity';

export interface Category {
  id: number;
  name: string;
  description: string | null;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  price: number;
  categoryId: number;
  stock: number;
  description: string | null;
  featured: boolean;
  createdAt: string;
}

export interface OrderItem {
  bookId: number;
  title: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number;
  customerName: string;
  phone: string;
  address: string | null;
  items: OrderItem[];
  total: number;
  status: string;
  createdAt: string;
}

/**
 * Отзыв о книге (Review).
 * Связь ManyToOne: много отзывов Review → одна книга Book (поле bookId).
 */
export interface Review {
  id: number;
  text: string;
  rating: number; // 1..5
  bookId: number; // @ManyToOne(() => Book)
  createdAt: string;
}

export interface Db {
  categories: Category[];
  books: Book[];
  orders: Order[];
  reviews: Review[];
  brands: Brand[];
  seq: { category: number; book: number; order: number; review: number; brand: number };
}

/** Простое хранилище в JSON-файле (db.json в корне проекта). */
@Injectable()
export class StoreService {
  private readonly file = path.join(process.cwd(), 'db.json');
  readonly db: Db = {
    categories: [],
    books: [],
    orders: [],
    reviews: [],
    brands: [],
    seq: { category: 0, book: 0, order: 0, review: 0, brand: 0 },
  };

  constructor() {
    if (fs.existsSync(this.file)) {
      try {
        Object.assign(this.db, JSON.parse(fs.readFileSync(this.file, 'utf8')));
      } catch {
        /* битый файл — начинаем с пустой базы */
      }
    }
    // Совместимость со старым db.json, созданным до появления отзывов и марок
    if (!Array.isArray(this.db.reviews)) this.db.reviews = [];
    if (!Array.isArray(this.db.brands)) this.db.brands = [];
    const seq: Partial<Db['seq']> = this.db.seq || {};
    this.db.seq = {
      category: seq.category ?? 0,
      book: seq.book ?? 0,
      order: seq.order ?? 0,
      review: seq.review ?? 0,
      brand: seq.brand ?? 0,
    };
  }

  save(): void {
    fs.writeFileSync(this.file, JSON.stringify(this.db, null, 2));
  }
}
