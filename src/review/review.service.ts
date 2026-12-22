import { Injectable, NotFoundException } from '@nestjs/common';
import { Book, Review, StoreService } from '../store/store.service';
import { CreateReviewDto } from './dto/create-review.dto';

export type ReviewWithBook = Review & {
  /** Связанная книга — сторона ManyToOne (Review.bookId → Book.id). */
  book: Pick<Book, 'id' | 'title' | 'author'>;
};

@Injectable()
export class ReviewService {
  constructor(private readonly store: StoreService) {}

  private withBook(review: Review): ReviewWithBook {
    const book = this.store.db.books.find((b) => b.id === review.bookId);
    return {
      ...review,
      book: {
        id: review.bookId,
        title: book?.title ?? 'Книга удалена',
        author: book?.author ?? '',
      },
    };
  }

  create(dto: CreateReviewDto): ReviewWithBook {
    const { db } = this.store;
    const book = db.books.find((b) => b.id === dto.bookId);
    if (!book) {
      throw new NotFoundException(`Книга ${dto.bookId} не найдена`);
    }
    const review: Review = {
      id: ++db.seq.review,
      text: dto.text.trim(),
      rating: dto.rating,
      bookId: dto.bookId,
      createdAt: new Date().toISOString(),
    };
    db.reviews.push(review);
    this.store.save();
    return this.withBook(review);
  }

  findAll(bookId?: string): ReviewWithBook[] {
    let list = this.store.db.reviews;
    if (bookId) list = list.filter((r) => r.bookId === Number(bookId));
    return list.map((r) => this.withBook(r));
  }

  remove(id: number): ReviewWithBook {
    const { db } = this.store;
    const index = db.reviews.findIndex((r) => r.id === id);
    if (index === -1) {
      throw new NotFoundException(`Отзыв ${id} не найден`);
    }
    const [removed] = db.reviews.splice(index, 1);
    this.store.save();
    return this.withBook(removed);
  }
}
