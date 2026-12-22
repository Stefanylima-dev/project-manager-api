import {
  ArrayUnique,
  IsArray,
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { TaskPriority } from '../enums/task-priority.enum';
import { TaskStatus } from '../enums/task-status.enum';

export class CreateTaskDto {
  @IsString({ message: 'O título deve ser um texto.' })
  @IsNotEmpty({ message: 'O título é obrigatório.' })
  @MinLength(2, { message: 'O título deve ter pelo menos 2 caracteres.' })
  @MaxLength(150, { message: 'O título deve ter no máximo 150 caracteres.' })
  title!: string;

  @IsOptional()
  @IsString({ message: 'A descrição deve ser um texto.' })
  @MaxLength(1000, { message: 'A descrição deve ter no máximo 1000 caracteres.' })
  description?: string;

  @IsOptional()
  @IsEnum(TaskStatus, {
    message: 'Status inválido. Valores permitidos: To Do, In Progress, Done.',
  })
  status?: TaskStatus;

  @IsOptional()
  @IsNumber({}, { message: 'O progresso deve ser um número.' })
  @Min(0, { message: 'O progresso mínimo é 0.' })
  @Max(100, { message: 'O progresso máximo é 100.' })
  progress?: number;

  @IsMongoId({ message: 'createdBy deve ser um ID de usuário válido.' })
  @IsNotEmpty({ message: 'O usuário criador (createdBy) é obrigatório.' })
  createdBy!: string;

  @IsOptional()
  @IsArray({ message: 'participants deve ser uma lista de IDs.' })
  @ArrayUnique({ message: 'Não informe participantes duplicados.' })
  @IsMongoId({
    each: true,
    message: 'Cada participante deve ser um ID de usuário válido.',
  })
  participants?: string[];

  @IsOptional()
  @IsEnum(TaskPriority, {
    message: 'Prioridade inválida. Valores permitidos: Low, Medium, High.',
  })
  priority?: TaskPriority;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'startDate deve ser uma data válida no formato ISO.' },
  )
  startDate?: string;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'endDate deve ser uma data válida no formato ISO.' },
  )
  endDate?: string;
}