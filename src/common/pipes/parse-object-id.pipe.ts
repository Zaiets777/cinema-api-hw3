import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { isValidObjectId } from 'mongoose';

@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!isValidObjectId(value) || !/^[0-9a-fA-F]{24}$/.test(value)) {
      throw new BadRequestException(
        `Некоректний формат ідентифікатора "${value}" (очікується 24-символьний hex ObjectId)`,
      );
    }
    return value;
  }
}