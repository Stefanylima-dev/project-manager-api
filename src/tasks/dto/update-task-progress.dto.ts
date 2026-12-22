import { IsNumber, Max, Min } from 'class-validator';

export class UpdateTaskProgressDto {
  @IsNumber({}, { message: 'O progresso deve ser um número.' })
  @Min(0, { message: 'O progresso mínimo é 0.' })
  @Max(100, { message: 'O progresso máximo é 100.' })
  progress!: number;
}