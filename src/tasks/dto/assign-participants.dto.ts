import { ArrayNotEmpty, ArrayUnique, IsArray, IsMongoId } from 'class-validator';

export class AssignParticipantsDto {
  @IsArray({ message: 'participantIds deve ser uma lista de IDs.' })
  @ArrayNotEmpty({ message: 'Informe pelo menos um participante.' })
  @ArrayUnique({ message: 'Não informe participantes duplicados.' })
  @IsMongoId({
    each: true,
    message: 'Cada participante deve ter um ID de usuário válido.',
  })
  participantIds!: string[];
}