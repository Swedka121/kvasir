import { validate } from 'class-validator';
import { GetRunesForTomDto } from './get-runes-for-tom.dto';

describe('GetRunesForTomDto', () => {
  it('accepts a UUID tom ID', async () => {
    const dto = Object.assign(new GetRunesForTomDto(), {
      tomId: '550e8400-e29b-41d4-a716-446655440000',
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('rejects a malformed tom ID', async () => {
    const dto = Object.assign(new GetRunesForTomDto(), {
      tomId: 'not-a-uuid',
    });

    await expect(validate(dto)).resolves.toHaveLength(1);
  });
});
