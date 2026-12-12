import {
  IsArray,
  ArrayNotEmpty,
  IsInt,
  Min,
} from 'class-validator';

export class CreateBorrowRequestDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  @Min(1, { each: true })
  bookIds: number[];
}