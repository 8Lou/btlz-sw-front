jest.mock('@/api/config', () => ({
  API_URL: 'https://api.test',
}));

jest.mock('@/api/client', () => ({
  apiJson: jest.fn(),
}));

import { getWbJamData, getWbJamFilters } from '../wb-jam.api';

const { apiJson } = jest.requireMock<{ apiJson: jest.Mock }>('@/api/client');

describe('wb-jam.api', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getWbJamData', () => {
    it('calls apiJson with GET and all query params', async () => {
      const response = { rows: [], summary: null };

      apiJson.mockResolvedValue(response);

      const result = await getWbJamData(77, 123456, '2026-04-01', '2026-04-24');

      expect(result).toEqual(response);
      expect(apiJson).toHaveBeenCalledTimes(1);

      const [url, init] = apiJson.mock.calls[0];
      const parsed = new URL(url as string);

      expect(parsed.pathname).toContain('/v1/wb-jam/data');
      expect(parsed.searchParams.get('workspaceId')).toBe('77');
      expect(parsed.searchParams.get('nmId')).toBe('123456');
      expect(parsed.searchParams.get('dateFrom')).toBe('2026-04-01');
      expect(parsed.searchParams.get('dateTo')).toBe('2026-04-24');
      expect(init).toEqual({ method: 'GET' });
    });
  });

  describe('getWbJamFilters', () => {
    it('calls apiJson with POST, workspaceId query param and serialized payload', async () => {
      const payload = {
        filters: {
          category: ['Category A'],
          tag: ['Tag A'],
          nmId: ['123456'],
          cabinet: ['f123-123-123'],
        },
      };
      const response = {
        filters: [],
        range: {
          firstDate: '2026-04-01',
          lastDate: '2026-04-24',
        },
      };

      apiJson.mockResolvedValue(response);

      const result = await getWbJamFilters(55, payload);

      expect(result).toEqual(response);
      expect(apiJson).toHaveBeenCalledTimes(1);

      const [url, init] = apiJson.mock.calls[0];
      const parsed = new URL(url as string);

      expect(parsed.pathname).toContain('/v1/wb-jam/filters');
      expect(parsed.searchParams.get('workspaceId')).toBe('55');
      expect(init?.method).toBe('POST');
      expect(JSON.parse(init?.body ?? '{}')).toEqual(payload);
    });
  });
});
