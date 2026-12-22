import { PartialType } from '@nestjs/swagger';
import { CreateBrandDto } from './create-brand.dto';

/** Для редактирования все поля CreateBrandDto становятся необязательными. */
export class UpdateBrandDto extends PartialType(CreateBrandDto) {}
