import { IsUUID } from 'class-validator';

export class GetRunesForTomDto {
  @IsUUID()
  tomId!: string;
}
