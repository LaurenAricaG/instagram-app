import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({
    example: '¡Qué buena foto! 🔥',
    maxLength: 500,
  })
  @IsString()
  @MinLength(1, { message: 'El comentario no puede estar vacío' })
  @MaxLength(500, {
    message: 'El comentario no puede superar los 500 caracteres',
  })
  content!: string;
}
