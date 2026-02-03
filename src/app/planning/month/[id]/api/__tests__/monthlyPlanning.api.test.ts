import {
  toMonthIsoString,
  toSortField,
  getMonthlyPlanningData,
  upsertMonthlyPlanning,
} from '../monthlyPlanning.api';
import { AbcCategory } from '../../model/AbcCategory';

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
      const rows = [{ nm_id: 1, product_title: 'A' }, { nm_id: 2, product_title: 'B' }];
      handleResponse.mockResolvedValue(rows);

      const result = await getMonthlyPlanningData(workspaceId);

      expect(result).toEqual({ data: rows });
    });

    it('returns response as-is when API returns object with data', async () => {
      const response = { data: [{ nm_id: 1 }], pagination: { total: 1 } };
      handleResponse.mockResolvedValue(response);

      const result = await getMonthlyPlanningData(workspaceId);

      expect(result).toEqual(response);
    });

    it('merges clusters into each row when response has clusters', async () => {
      const rows = [{ nm_id: 1, main_cluster: null }];
      const clusters = ['Cluster A', 'Cluster B'];
      handleResponse.mockResolvedValue({ data: rows, clusters });

      const result = await getMonthlyPlanningData(workspaceId);

      expect(result.data).toHaveLength(1);
      expect(result.data[0]).toMatchObject({ nm_id: 1, clusters });
    });

    it('calls handleResponse with fetch result', async () => {
      const mockRes = { ok: true, json: () => Promise.resolve({ data: [] }) } as unknown as Response;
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
      { nmId: 2, abcCategory: 'Развивать', strategy: 'В ТОП' },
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
        plan_month: 100,
        main_cluster: 'A',
      });
      expect(body.data[1]).toMatchObject({
        nmId: 2,
        abc_category: 'Развивать',
        strategy: 'В ТОП',
      });
    });

    it('converts camelCase fields to snake_case in payload', async () => {
      handleResponse.mockResolvedValue(undefined);

      await upsertMonthlyPlanning(workspaceId, monthNum, [
        {
          nmId: 1,
          planMonthW1: 10,
          planMonthW2: 20,
          fromSeasonPlan: true,
          isDetailedByWeeks: true,
        },
      ]);

      const body = JSON.parse((fetch as jest.Mock).mock.calls[0][1].body);
      expect(body.data[0]).toMatchObject({
        nmId: 1,
        plan_month_w1: 10,
        plan_month_w2: 20,
        from_season_plan: true,
        is_detailed_by_weeks: true,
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

      await expect(upsertMonthlyPlanning(workspaceId, monthNum, items)).rejects.toThrow('API error');
    });
  });
});
