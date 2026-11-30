import { describe, test, expect } from 'bun:test';
import {
  isAuthorized, readCappedText, timingSafeEqual, PayloadTooLarge, SECRET_HEADER,
} from '../supabase/functions/telemetry-ingest/auth.ts';

const req = (headers: Record<string, string> = {}, body?: BodyInit) =>
  new Request('https://x/ingest', { method: 'POST', headers, body });

describe('telemetry-ingest auth', () => {
  test('fails closed when the secret env var is missing or empty', async () => {
    expect(await isAuthorized(req({ [SECRET_HEADER]: 's3cret' }), undefined)).toBe(false);
    expect(await isAuthorized(req({ [SECRET_HEADER]: '' }), '')).toBe(false);
  });
  test('rejects missing and wrong headers', async () => {
    expect(await isAuthorized(req(), 's3cret')).toBe(false);
    expect(await isAuthorized(req({ [SECRET_HEADER]: 's3creT' }), 's3cret')).toBe(false);
    expect(await isAuthorized(req({ [SECRET_HEADER]: 's3cret-longer' }), 's3cret')).toBe(false);
  });
  test('accepts the correct secret', async () => {
    expect(await isAuthorized(req({ [SECRET_HEADER]: 's3cret' }), 's3cret')).toBe(true);
  });
  test('timingSafeEqual is exact', async () => {
    expect(await timingSafeEqual('a', 'a')).toBe(true);
    expect(await timingSafeEqual('a', 'b')).toBe(false);
    expect(await timingSafeEqual('', 'a')).toBe(false);
  });
});

describe('telemetry-ingest payload cap', () => {
  test('passes bodies under the cap', async () => {
    expect(await readCappedText(req({}, '{"v":1}'), 100)).toBe('{"v":1}');
  });
  test('rejects declared oversize Content-Length', async () => {
    await expect(readCappedText(req({ 'content-length': '999' }, 'x'), 10)).rejects.toBeInstanceOf(PayloadTooLarge);
  });
  test('rejects oversize streamed body without Content-Length', async () => {
    const stream = new ReadableStream({
      start(c) { for (let i = 0; i < 5; i++) c.enqueue(new Uint8Array(10)); c.close(); },
    });
    const r = new Request('https://x/ingest', { method: 'POST', body: stream, duplex: 'half' } as RequestInit);
    await expect(readCappedText(r, 20)).rejects.toBeInstanceOf(PayloadTooLarge);
  });
});
