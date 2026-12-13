import { ArgumentMetadata, ValidationPipe } from '@nestjs/common';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { AppException } from './app.exception';
import { validationExceptionFactory } from './validation-exception.factory';

class ItemDto {
  @IsNotEmpty()
  @IsString()
  id: string;
}

class SampleDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(3)
  name: string;

  @Min(1)
  price: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemDto)
  items: ItemDto[];
}

describe('validationExceptionFactory', () => {
  const pipe = new ValidationPipe({
    exceptionFactory: validationExceptionFactory,
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
  const metadata: ArgumentMetadata = { type: 'body', metatype: SampleDto };
  const valid = { name: 'abc', price: 1, items: [] };

  async function errorsOf(body: object) {
    try {
      await pipe.transform(body, metadata);
    } catch (error) {
      const response = (error as AppException).getResponse();
      return (response as { errors: object[] }).errors;
    }
    throw new Error('Expected the validation to fail');
  }

  it('should report one element per invalid field', async () => {
    const errors = await errorsOf({ ...valid, name: 'abcd', price: 0 });

    expect(errors).toEqual([
      expect.objectContaining({
        field: 'name',
        code: 'MAX_LENGTH',
        params: { max: 3 },
      }),
      expect.objectContaining({
        field: 'price',
        code: 'MIN_VALUE',
        params: { min: 1 },
      }),
    ]);
  });

  it('should report a missing field only once', async () => {
    const errors = await errorsOf({ price: 1, items: [] });

    expect(errors).toEqual([
      expect.objectContaining({ field: 'name', code: 'REQUIRED' }),
    ]);
  });

  it('should report the full path of a nested field', async () => {
    const errors = await errorsOf({ ...valid, items: [{}] });

    expect(errors).toEqual([
      expect.objectContaining({ field: 'items.0.id', code: 'REQUIRED' }),
    ]);
  });

  it('should report a field that is not allowed', async () => {
    const errors = await errorsOf({ ...valid, extra: true });

    expect(errors).toEqual([
      expect.objectContaining({ field: 'extra', code: 'UNKNOWN_FIELD' }),
    ]);
  });
});
