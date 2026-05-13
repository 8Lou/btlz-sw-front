import { createExternalCost, getExternalCostsData, updateExternalCost } from '../externalCosts.api';

jest.mock('@/api/api', () => ({
  API_URL: 'https://api.test',
  getAuthHeaders: jest.fn(() => ({ Authorization: 'Bearer token' })),
  handleResponse: jest.fn(),
}));

const { handleResponse } = jest.requireMock<{ handleResponse: jest.Mock }>('@/api/api');

describe('externalCosts.api', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('getExternalCostsData', () => {
    it('calls GET with workspaceId query param', async () => {
      handleResponse.mockResolvedValue({ items: [], total: 0, page: 1, limit: 20 });

      await getExternalCostsData(77);

      expect(fetch).toHaveBeenCalledTimes(1);
      const [url, options] = (fetch as jest.Mock).mock.calls[0];

      expect(url).toContain('/wb-external-costs');
      expect(url).toContain('workspaceId=77');
      expect(options?.method).toBe('GET');
    });

    it('normalizes array response into paginated shape', async () => {
      const rows = [
        { id: '1', source: 'A' },
        { id: '2', source: 'B' },
      ];

      handleResponse.mockResolvedValue(rows);

      const result = await getExternalCostsData(77);

      expect(result).toEqual({ items: rows, total: 2, page: 1, limit: 2 });
    });

    it('returns object response as-is', async () => {
      const response = { items: [{ id: '1' }], total: 1, page: 1, limit: 20 };

      handleResponse.mockResolvedValue(response);

      const result = await getExternalCostsData(77);

      expect(result).toEqual(response);
    });
  });

  describe('createExternalCost', () => {
    it('sends POST with serialized payload', async () => {
      handleResponse.mockResolvedValue({ item: { id: '1' } });

      await createExternalCost(10, {
        nmId: 1,
        source: 'Telegram',
        dateIntegration: '2026-01-01',
        dateEnd: '2026-01-31',
        costs: 1000,
        comment: null,
      });

      const [url, options] = (fetch as jest.Mock).mock.calls[0];

      expect(url).toContain('/wb-external-costs');
      expect(url).toContain('workspaceId=10');
      expect(options?.method).toBe('POST');
      expect(JSON.parse(options?.body ?? '{}')).toMatchObject({
        nmId: 1,
        source: 'Telegram',
        dateIntegration: '2026-01-01',
      });
    });
  });

  describe('updateExternalCost', () => {
    it('sends PATCH with content-type and payload', async () => {
      const mockRes = {
        id: '11',
        source: 'Updated',
      };

      handleResponse.mockResolvedValue(mockRes);

      const result = await updateExternalCost('11', 15, {
        source: 'Updated',
        costs: 900,
      });

      expect(result).toEqual(mockRes);
      const [url, options] = (fetch as jest.Mock).mock.calls[0];

      expect(url).toContain('/wb-external-costs/11');
      expect(url).toContain('workspaceId=15');
      expect(options?.method).toBe('PATCH');
      expect(options?.headers).toMatchObject({
        'Content-Type': 'application/json',
        accept: 'application/json',
      });
      expect(JSON.parse(options?.body ?? '{}')).toEqual({ source: 'Updated', costs: 900 });
    });
  });
});
