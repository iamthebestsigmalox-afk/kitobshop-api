import { ConflictException, Injectable } from '@nestjs/common';
import { Category, StoreService } from '../store/store.service';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoryService {
  constructor(private readonly store: StoreService) {}

  create(dto: CreateCategoryDto): Category {
    const { db } = this.store;
    const name = dto.name.trim();
    if (db.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      throw new ConflictException('Категория с таким названием уже есть');
    }
    const category: Category = {
      id: ++db.seq.category,
      name,
      description: dto.description ?? null,
    };
    db.categories.push(category);
    this.store.save();
    return category;
  }

  findAll(): Category[] {
    return this.store.db.categories;
  }
}
