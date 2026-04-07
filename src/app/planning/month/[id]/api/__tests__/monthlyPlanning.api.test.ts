import {
  toMonthIsoString,
  toSortField,
  getMonthlyPlanningData,
  getSkuSelectorData,
  upsertMonthlyPlanning,
} from '../monthlyPlanning.api';
import { AbcCategory } from '@/app/planning/month/[id]/model/AbcCategory';

jest.mock('@/api/api', () => ({
  API_URL: 'https://api.test',
  getAuthHeaders: jest.fn(() => ({ Authorization: 'Bearer token' })),
  handleResponse: jest.fn(),
}));

const { handleResponse } = jest.requireMock<{ handleResponse: jest.Mock }>('@/api/api');

describe('monthlyPlanning.api', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  describe('toMonthIsoString', () => {
    it('formats month number with leading zero', () => {
      const year = new Date().getFullYear();
      expect(toMonthIsoString(1)).toBe(`${year}-01-01`);
      expect(toMonthIsoString(9)).toBe(`${year}-09-01`);
      expect(toMonthIsoString(12)).toBe(`${year}-12-01`);
    });

    it('pads single digit month with zero', () => {
      const year = new Date().getFullYear();
      expect(toMonthIsoString(5)).toBe(`${year}-05-01`);
    });
  });

  describe('toSortField', () => {
    it('converts snake_case to camelCase', () => {
      expect(toSortField('nm_id')).toBe('nmId');
      expect(toSortField('abc_category')).toBe('abcCategory');
      expect(toSortField('main_cluster')).toBe('mainCluster');
    });

    it('handles multiple underscores', () => {
      expect(toSortField('plan_month_w1')).toBe('planMonthW1');
    });

    it('returns same string when no underscores', () => {
      expect(toSortField('id')).toBe('id');
    });
  });

  describe('getMonthlyPlanningData', () => {
    const workspaceId = 100;

    it('calls fetch with correct URL and POST body', async () => {
      handleResponse.mockResolvedValue({ data: [] });

      await getMonthlyPlanningData(workspaceId);

      expect(fetch).toHaveBeenCalledTimes(1);
      const [url, options] = (fetch as jest.Mock).mock.calls[0];
      expect(url).toContain('/wb-plan-month/data');
      expect(url).toContain('workspaceId=100');
      expect(options?.method).toBe('POST');
      expect(options?.headers).toMatchObject({ 'Content-Type': 'application/json' });
      const body = JSON.parse(options?.body ?? '{}');
      expect(body).toHaveProperty('month');
      expect(body).toHaveProperty('filters');
      expect(body).toHaveProperty('sort');
    });

    it('sends filters in body when provided', async () => {
      handleResponse.mockResolvedValue({ data: [] });

      await getMonthlyPlanningData(workspaceId, {
        month: 3,
        nmId: ['1', '2'],
        abcCategory: AbcCategory.TOP,
        strategy: 'В ТОП',
        fromSeasonPlan: true,
        mainCluster: 'Cluster A',
      });

      const body = JSON.parse((fetch as jest.Mock).mock.calls[0][1].body);
      expect(body.month).toMatch(/-03-01$/);
      expect(body.filters).toEqual(
        expect.arrayContaining([
          { type: 'nmId', values: ['1', '2'] },
          { type: 'abcCategory', values: ['ТОП Развивать'] },
          { type: 'strategy', values: ['В ТОП'] },
          { type: 'fromSeasonPlan', values: ['true'] },
          { type: 'mainCluster', values: ['Cluster A'] },
        ]),
      );
    });

    it('sends sort in body when provided', async () => {
      handleResponse.mockResolvedValue({ data: [] });

      await getMonthlyPlanningData(workspaceId, undefined, {
        field: 'nmId',
        direction: 'DESC',
      });

      const body = JSON.parse((fetch as jest.Mock).mock.calls[0][1].body);
      expect(body.sort).toEqual({ field: 'nmId', direction: 'DESC' });
    });

    it('returns data wrapped in object when API returns array', async () => {
      const rows = [
        { nmId: 1, productTitle: 'A' },
        { nmId: 2, productTitle: 'B' },
      ];
      handleResponse.mockResolvedValue(rows);

      const result = await getMonthlyPlanningData(workspaceId);

      expect(result).toEqual({ data: rows });
    });

    it('returns response as-is when API returns object with data', async () => {
      const response = { data: [{ nmId: 1 }], pagination: { total: 1 } };
      handleResponse.mockResolvedValue(response);

      const result = await getMonthlyPlanningData(workspaceId);

      expect(result).toEqual(response);
    });

    it('merges clusters into each row when response has clusters', async () => {
      const rows = [{ nmId: 1, mainCluster: null }];
      const clusters = ['Cluster A', 'Cluster B'];
      handleResponse.mockResolvedValue({ data: rows, clusters });

      const result = await getMonthlyPlanningData(workspaceId);

      expect(result.data).toHaveLength(1);
      expect(result.data[0]).toMatchObject({ nmId: 1, clusters });
    });

    it('calls handleResponse with fetch result', async () => {
      const mockRes = {
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      } as unknown as Response;
      (fetch as jest.Mock).mockResolvedValue(mockRes);
      handleResponse.mockResolvedValue({ data: [] });

      await getMonthlyPlanningData(workspaceId);

      expect(handleResponse).toHaveBeenCalledWith(mockRes);
    });
  });

  describe('upsertMonthlyPlanning', () => {
    const workspaceId = 100;
    const monthNum = 6;
    const items = [
      { nmId: 1, planMonth: 100, mainCluster: 'A' as const },
      { nmId: 2, strategy: 'В ТОП' },
    ];

    it('calls fetch with correct URL and POST body', async () => {
      handleResponse.mockResolvedValue(undefined);

      await upsertMonthlyPlanning(workspaceId, monthNum, items);

      expect(fetch).toHaveBeenCalledTimes(1);
      const [url, options] = (fetch as jest.Mock).mock.calls[0];
      expect(url).toContain('/wb-plan-month/upsert-many');
      expect(url).toContain('workspaceId=100');
      expect(options?.method).toBe('POST');
      expect(options?.headers).toMatchObject({ 'Content-Type': 'application/json' });
      const body = JSON.parse(options?.body ?? '{}');
      expect(body.data).toHaveLength(2);
      expect(body.data[0]).toMatchObject({
        nmId: 1,
        date: expect.stringMatching(/-06-01$/),
        planMonth: 100,
        mainCluster: 'A',
      });
      expect(body.data[1]).toMatchObject({
        nmId: 2,
        strategy: 'В ТОП',
      });
    });

    it('includes optional fields in payload as camelCase', async () => {
      handleResponse.mockResolvedValue(undefined);

      await upsertMonthlyPlanning(workspaceId, monthNum, [
        {
          nmId: 1,
          planMonthW1: 10,
          planMonthW2: 20,
          fromSeasonPlan: true,
        },
      ]);

      const body = JSON.parse((fetch as jest.Mock).mock.calls[0][1].body);
      expect(body.data[0]).toMatchObject({
        nmId: 1,
        planMonthW1: 10,
        planMonthW2: 20,
        fromSeasonPlan: true,
      });
    });

    it('calls handleResponse with fetch result', async () => {
      const mockRes = { ok: true, json: () => Promise.resolve({}) } as unknown as Response;
      (fetch as jest.Mock).mockResolvedValue(mockRes);
      handleResponse.mockResolvedValue(undefined);

      await upsertMonthlyPlanning(workspaceId, monthNum, items);

      expect(handleResponse).toHaveBeenCalledWith(mockRes);
    });

    it('propagates error when handleResponse throws', async () => {
      handleResponse.mockRejectedValue(new Error('API error'));

      await expect(upsertMonthlyPlanning(workspaceId, monthNum, items)).rejects.toThrow(
        'API error',
      );
    });
  });

  describe('getSkuSelectorData', () => {
    it('calls GET sku-selector with query params', async () => {
      const workspaceId = 5;
      const monthNum = 4;
      const year = new Date().getFullYear();
      const mockPayload = {
        categories: ['A'],
        tradeMarks: [],
        tags: [],
        splices: [],
        cabinets: [],
        items: [],
      };
      handleResponse.mockResolvedValue(mockPayload);
      (fetch as jest.Mock).mockResolvedValue({ ok: true });

      const result = await getSkuSelectorData(workspaceId, monthNum, {
        mode: 'filter',
        category: 'A',
        tradeMark: 'B',
      });

      expect(result).toEqual(mockPayload);
      const [url] = (fetch as jest.Mock).mock.calls[0];
      const parsed = new URL(url);
      expect(parsed.pathname).toContain('/wb-plan-month/sku-selector');
      expect(parsed.searchParams.get('workspaceId')).toBe('5');
      expect(parsed.searchParams.get('month')).toBe(`${year}-04-01`);
      expect(parsed.searchParams.get('mode')).toBe('filter');
      expect(parsed.searchParams.get('category')).toBe('A');
      expect(parsed.searchParams.get('tradeMark')).toBe('B');
    });

    it('maps productImageUrl from API into item.imageUrl', async () => {
      handleResponse.mockResolvedValue({
        categories: [],
        tradeMarks: [],
        tags: [],
        splices: [],
        cabinets: [],
        items: [
          {
            nmId: 1,
            title: 'T',
            vendorCode: 'V',
            basket: '',
            category: '',
            tradeMark: '',
            splice: '',
            cabinet: '',
            tags: [],
            productImageUrl: 'https://basket.example/vol/part/1/',
          },
        ],
      });
      (fetch as jest.Mock).mockResolvedValue({ ok: true });

      const result = await getSkuSelectorData(1, 2, { mode: 'filter' });

      expect(result.items[0].imageUrl).toBe('https://basket.example/vol/part/1/');
    });
  });
});
