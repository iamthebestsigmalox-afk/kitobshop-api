import { Injectable } from '@nestjs/common';
import { BaseService } from '../common/base.service';
import { StoreService } from '../store/store.service';
import { Brand } from './brand.entity';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';

@Injectable()
export class BrandService extends BaseService<Brand, CreateBrandDto, UpdateBrandDto> {
  protected readonly entityName = 'Марка';

  constructor(private readonly store: StoreService) {
    super();
  }

  protected get items(): Brand[] {
    return this.store.db.brands;
  }

  protected nextId(): number {
    return ++this.store.db.seq.brand;
  }

  protected persist(): void {
    this.store.save();
  }

  protected instantiate(dto: CreateBrandDto): Brand {
    const now = new Date().toISOString();
    const brand = new Brand();
    brand.id = this.nextId();
    brand.name = dto.name.trim();
    brand.country = dto.country.trim();
    brand.createdAt = now;
    brand.updatedAt = now;
    return brand;
  }
}
