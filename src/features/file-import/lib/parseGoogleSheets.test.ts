import { extractSheetGid, extractSheetId, fetchGoogleSheetData } from './parseGoogleSheets';
import { FileImportError } from './FileImportError';

describe('extractSheetId', () => {
  it('extracts id from standard URL', () => {
    expect(extractSheetId('https://docs.google.com/spreadsheets/d/abc_123-XYZ/edit')).toBe(
      'abc_123-XYZ',
    );
  });

  it('throws on invalid URL', () => {
    expect(() => extractSheetId('https://example.com/foo')).toThrow(FileImportError);
  });
});

describe('extractSheetGid', () => {
  it('reads gid from hash', () => {
    expect(extractSheetGid('https://docs.google.com/spreadsheets/d/abc/edit#gid=123')).toBe('123');
  });

  it('reads gid from query', () => {
    expect(extractSheetGid('https://docs.google.com/spreadsheets/d/abc/edit?gid=456')).toBe('456');
  });

  it('returns null when gid is absent', () => {
    expect(extractSheetGid('https://docs.google.com/spreadsheets/d/abc/edit')).toBeNull();
  });

  it('does not match gid inside other tokens', () => {
    expect(
      extractSheetGid('https://docs.google.com/spreadsheets/d/abc/edit#sheetgid=999'),
    ).toBeNull();
  });

  it('returns null for invalid URL', () => {
    expect(extractSheetGid('not a url')).toBeNull();
  });
});

describe('fetchGoogleSheetData', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  function mockFetch(responses: Array<Partial<Response> | Error>) {
    let call = 0;
    global.fetch = jest.fn(() => {
      const r = responses[call++];
      if (r instanceof Error) return Promise.reject(r);
      return Promise.resolve(r as Response);
    }) as unknown as typeof fetch;
  }

  it('returns CSV from first successful endpoint', async () => {
    mockFetch([
      { ok: true, status: 200, text: () => Promise.resolve('a,b\n1,2') } as Partial<Response>,
    ]);
    await expect(fetchGoogleSheetData('sheet1', '0')).resolves.toBe('a,b\n1,2');
  });

  it('falls back to next endpoint on non-ok status', async () => {
    mockFetch([
      { ok: false, status: 500 } as Partial<Response>,
      { ok: true, status: 200, text: () => Promise.resolve('ok') } as Partial<Response>,
    ]);
    await expect(fetchGoogleSheetData('sheet1')).resolves.toBe('ok');
  });

  it('throws access error for 401/403', async () => {
    mockFetch([
      { ok: false, status: 403 } as Partial<Response>,
      { ok: false, status: 403 } as Partial<Response>,
      { ok: false, status: 403 } as Partial<Response>,
    ]);
    await expect(fetchGoogleSheetData('sheet1')).rejects.toThrow(/HTTP 403/);
  });

  it('throws not-found error for 404', async () => {
    mockFetch([
      { ok: false, status: 404 } as Partial<Response>,
      { ok: false, status: 404 } as Partial<Response>,
      { ok: false, status: 404 } as Partial<Response>,
    ]);
    await expect(fetchGoogleSheetData('sheet1')).rejects.toThrow(/HTTP 404/);
  });

  it('falls back on network error (fetch rejects)', async () => {
    mockFetch([
      new Error('network down'),
      { ok: true, status: 200, text: () => Promise.resolve('recovered') } as Partial<Response>,
    ]);
    await expect(fetchGoogleSheetData('sheet1')).resolves.toBe('recovered');
  });

  it('throws generic error when all endpoints fail with network errors', async () => {
    const err = new Error('network down');
    mockFetch([err, err, err]);
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    await expect(fetchGoogleSheetData('sheet1')).rejects.toThrow(
      'Не удалось загрузить данные из Google Таблицы',
    );
  });

  it('handles timeout via AbortController', async () => {
    jest.useFakeTimers();
    global.fetch = jest.fn(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          const signal = (init as RequestInit | undefined)?.signal;
          signal?.addEventListener('abort', () => {
            const abortErr = new Error('aborted');
            abortErr.name = 'AbortError';
            reject(abortErr);
          });
        }),
    ) as unknown as typeof fetch;
    jest.spyOn(console, 'warn').mockImplementation(() => {});

    const promise = fetchGoogleSheetData('sheet1');
    const assertion = expect(promise).rejects.toThrow(
      'Не удалось загрузить данные из Google Таблицы',
    );
    await jest.advanceTimersByTimeAsync(8000 * 3 + 10);
    await assertion;
    jest.useRealTimers();
  });

  it('throws empty-table error when all responses are empty', async () => {
    const empty = { ok: true, status: 200, text: () => Promise.resolve('') } as Partial<Response>;
    mockFetch([empty, empty, empty]);
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    await expect(fetchGoogleSheetData('sheet1')).rejects.toThrow(
      'Таблица пуста или не содержит данных',
    );
  });
});
