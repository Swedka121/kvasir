import { defineEntity, p, type InferEntity } from '@mikro-orm/core';
import { RuneTestSch } from './runeTest';

export enum RuneTestQuestionType {
  TrueFalse = 'true_false',
  SingleChoice = 'single_choice',
}

export type RuneTestQuestionAnswer =
  | {
      type: RuneTestQuestionType.TrueFalse;
      correctAnswer: boolean;
    }
  | {
      type: RuneTestQuestionType.SingleChoice;
      options: string[];
      correctAnswerIndex: number;
    };

export const RuneTestQuestionSch = defineEntity({
  name: 'RuneTestQuestion',
  tableName: 'rune_test_question',
  properties: {
    id: p.type('uuid').primary().defaultRaw('gen_random_uuid()'),
    question: p.text(),
    type: p.enum(RuneTestQuestionType),
    answer: p.type('jsonb').$type<RuneTestQuestionAnswer>(),
    open: p.boolean(),
    createdAt: p.datetime(),
    updatedAt: p.datetime(),
    runeTestId: p
      .manyToOne(RuneTestSch)
      .mapToPk()
      .deleteRule('cascade')
      .index(),
  },
});

export type RuneTestQuestion = InferEntity<typeof RuneTestQuestionSch>;
