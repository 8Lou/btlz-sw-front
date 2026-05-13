import { mergeUser } from './mergeUser';
import { User } from '@/shared/types/types';

const baseUser = (overrides: Partial<User> = {}): User =>
  ({
    id: 1,
    email: 'a@a.com',
    name: 'A',
    hasCabinets: true,
    workspaceIds: [3, 7],
    ...overrides,
  }) as User;

describe('mergeUser', () => {
  it('keeps prev.workspaceIds when next.workspaceIds is missing', () => {
    const prev = baseUser({ workspaceIds: [3] });
    const next = baseUser({ name: 'B' });

    delete (next as unknown as { workspaceIds?: unknown }).workspaceIds;

    const merged = mergeUser(prev, next as unknown as User);

    expect(merged.workspaceIds).toEqual([3]);
    expect(merged.name).toBe('B');
  });

  it('keeps prev.workspaceIds when next.workspaceIds is not an array', () => {
    const prev = baseUser({ workspaceIds: [3] });
    const next = baseUser({ name: 'B' }) as unknown as User;

    (next as unknown as { workspaceIds: unknown }).workspaceIds = undefined;

    const merged = mergeUser(prev, next);

    expect(merged.workspaceIds).toEqual([3]);
  });

  it('uses next.workspaceIds when it is an array', () => {
    const prev = baseUser({ workspaceIds: [3] });
    const next = baseUser({ workspaceIds: [9], name: 'B' });

    const merged = mergeUser(prev, next);

    expect(merged.workspaceIds).toEqual([9]);
    expect(merged.name).toBe('B');
  });
});
