import { Module } from '@nestjs/common';
import { StoreModule } from './store/store.module';
import { CategoryModule } from './category/category.module';
import { BookModule } from './book/book.module';
import { OrderModule } from './order/order.module';
import { ReviewModule } from './review/review.module';

@Module({
  imports: [StoreModule, CategoryModule, BookModule, OrderModule, ReviewModule],
})
export class AppModule {}
