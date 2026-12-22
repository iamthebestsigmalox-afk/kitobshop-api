import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Max, Min, MaxLength } from 'class-validator';

export class CreateReviewDto {
  @ApiProperty({ description: 'Текст отзыва', example: 'Отличная книга, читается на одном дыхании!' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  text: string;

  @ApiProperty({ description: 'Оценка от 1 до 5', minimum: 1, maximum: 5, example: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({ description: 'ID книги, к которой относится отзыв (ManyToOne Review → Book)', example: 1 })
  @IsInt()
  bookId: number;
}
