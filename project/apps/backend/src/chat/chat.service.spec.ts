import type { EntityManager } from '@mikro-orm/core';
import { NotFoundException } from '@nestjs/common';
import { EmbeddingService } from '../ai/embedding.service';
import { GenAiService } from '../ai/genAi.service';
import { RuneSch } from '../entities/rune';
import { TomSch } from '../entities/tom';
import { ChatService } from './chat.service';

describe('ChatService', () => {
  const rune = { id: 'rune-1', title: 'Cell biology', tomId: 'tom-1' };
  const tom = { id: 'tom-1' };
  const ragItems = [
    {
      id: 'chunk-1',
      type: 'text',
      content: 'Cells are the basic unit of life.',
      similarity: 0.91,
    },
  ];

  function createService(
    responseText = JSON.stringify({
      body: 'Why do you think cells are the basic unit of life?',
      understandingConfidence: 72,
      complete: false,
    }),
    ownsRune = true,
  ) {
    const findOne = vi
      .fn()
      .mockResolvedValueOnce(rune)
      .mockResolvedValueOnce(ownsRune ? tom : null);
    const execute = vi.fn().mockResolvedValue(ragItems);
    const entityManager = {
      findOne,
      getConnection: () => ({ execute }),
    } as unknown as EntityManager;
    const createEmbedding = vi.fn().mockResolvedValue([0.1, 0.2]);
    const generateContent = vi.fn().mockResolvedValue(responseText);
    const embeddingService = {
      createEmbedding,
    } as unknown as EmbeddingService;
    const genAiService = {
      generateContent,
    } as unknown as GenAiService;

    return {
      service: new ChatService(
        entityManager,
        embeddingService,
        genAiService,
      ),
      findOne,
      execute,
      createEmbedding,
      generateContent,
    };
  }

  it('embeds the message, retrieves selected-rune evidence, and returns it with the learner response', async () => {
    const { service, execute, createEmbedding, generateContent } =
      createService(
        JSON.stringify({
          body: 'That explanation makes sense. What is one example?',
          understandingConfidence: 94,
          complete: true,
        }),
      );

    const result = await service.respond({
      userId: 'user-1',
      runeId: rune.id,
      body: 'Cells make up living things.',
      history: [{ sender: 'ai', body: 'What are cells?' }],
    });

    expect(createEmbedding).toHaveBeenCalledWith(
      'Cell biology',
      'Cells make up living things.',
    );
    expect(execute).toHaveBeenCalledWith(
      expect.stringContaining('WHERE text_chunk.rune_id = ?'),
      ['[0.1,0.2]', rune.id, '[0.1,0.2]', rune.id, 6],
      'all',
    );
    expect(generateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        contents: expect.arrayContaining([
          expect.objectContaining({
            role: 'user',
            parts: [
              {
                text: JSON.stringify({
                  learnerMessage: 'Cells make up living things.',
                  studyEvidence: [
                    {
                      type: 'text',
                      content: 'Cells are the basic unit of life.',
                    },
                  ],
                }),
              },
            ],
          }),
        ]),
      }),
      'Feynman chat response',
    );
    expect(result).toEqual({
      message: {
        sender: 'ai',
        body: 'That explanation makes sense. What is one example?',
        usedRagItems: ragItems,
        understandingConfidence: 94,
      },
      complete: true,
    });
  });

  it('does not complete the chat below the confidence threshold', async () => {
    const { service } = createService(
      JSON.stringify({
        body: 'Can you explain how that works?',
        understandingConfidence: 84,
        complete: true,
      }),
    );

    const result = await service.respond({
      userId: 'user-1',
      runeId: rune.id,
      body: 'I think I understand it.',
      history: [],
    });

    expect(result.complete).toBe(false);
  });

  it('does not embed or search a rune owned by another user', async () => {
    const { service, findOne, execute, createEmbedding, generateContent } =
      createService(undefined, false);

    await expect(
      service.respond({
        userId: 'user-2',
        runeId: rune.id,
        body: 'Explain this theme.',
        history: [],
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(findOne).toHaveBeenNthCalledWith(1, RuneSch, { id: rune.id });
    expect(findOne).toHaveBeenNthCalledWith(2, TomSch, {
      id: rune.tomId,
      userId: 'user-2',
    });
    expect(createEmbedding).not.toHaveBeenCalled();
    expect(execute).not.toHaveBeenCalled();
    expect(generateContent).not.toHaveBeenCalled();
  });
});
