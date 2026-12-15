import { R2StorageAdapter } from './r2-storage.adapter';

// Real SDK (no mocks): the browser PUTs the file body to these URLs, so any
// checksum signed into them at presign time (computed over no body) breaks the upload.
describe('R2StorageAdapter presigned URLs (real SDK)', () => {
  const values: Record<string, string | number> = {
    R2_ENDPOINT: 'https://acct.r2.cloudflarestorage.com',
    R2_BUCKET: 'abdcshare-uploads',
    R2_ACCESS_KEY_ID: 'test-key',
    R2_SECRET_ACCESS_KEY: 'test-secret',
    R2_OBJECT_PREFIX: 'abdcshare',
    STORAGE_UPLOAD_TTL: 900,
  };
  const adapter = new R2StorageAdapter({ get: (k: string, d?: unknown) => values[k] ?? d } as never);
  const checksumParams = (url: string) =>
    [...new URL(url).searchParams.keys()].filter((k) => /checksum/i.test(k));

  it('single PUT URL carries no checksum', async () => {
    const { uploadUrl } = await adapter.presignUpload({
      keyPrefix: 'library/x',
      fileName: 'report.pdf',
      contentType: 'application/pdf',
    });
    expect(checksumParams(uploadUrl)).toEqual([]);
  });

  it('multipart part URL carries no checksum', async () => {
    const { url } = await adapter.presignPart('abdcshare/library/x/report.pdf', 'upload-1', 1);
    expect(checksumParams(url)).toEqual([]);
  });
});
