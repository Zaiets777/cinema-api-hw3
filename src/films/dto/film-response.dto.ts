import { ApiProperty } from '@nestjs/swagger';
import { FilmDocument } from '../schemas/film.schema';

export class FilmResponseDto {
  @ApiProperty({ example: '665f1a2b3c4d5e6f7a8b9c0d', description: 'ObjectId' })
  id: string;

  @ApiProperty({ example: 'Інтерстеллар' })
  title: string;

  @ApiProperty({ example: 169 })
  durationMinutes: number;

  @ApiProperty({ example: 2014 })
  releaseYear: number;

  static fromDocument(doc: FilmDocument): FilmResponseDto {
    return {
      id: doc._id.toString(),
      title: doc.title,
      durationMinutes: doc.durationMinutes,
      releaseYear: doc.releaseYear,
    };
  }
}