import axios from 'utils/axios';

function resolveApiUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  if (/^(blob:|data:|https?:\/\/)/i.test(rawUrl)) return rawUrl;
  const apiBase = String(axios.defaults.baseURL || '').replace(/\/$/, '');
  const normalizedPath = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
  return apiBase ? `${apiBase}${normalizedPath}` : normalizedPath;
}

async function fetchBlobUrl(url: string): Promise<string> {
  const resolvedUrl = resolveApiUrl(url);
  if (!resolvedUrl) throw new Error('URL de documento inválida.');
  const res = await axios.get<Blob>(resolvedUrl, { responseType: 'blob' });
  return URL.createObjectURL(res.data);
}

export async function openAuthenticatedPreview(url: string): Promise<void> {
  const blobUrl = await fetchBlobUrl(url);
  window.open(blobUrl, '_blank');
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
}

const urlAlreadyHasDownloadQuery = (absoluteOrPathUrl: string) => /[?&]download=/i.test(absoluteOrPathUrl);

/** Preview de documento de movimentação: GET …/preview ou …/preview?download=nome.pdf (sem outros flags). */
const isStorageMovementDocumentPreviewUrl = (absoluteOrPathUrl: string) =>
  /\/storage\/movements\/[^/]+\/documents\/[^/]+\/preview(?:\?|$|#)/i.test(absoluteOrPathUrl);

export async function downloadAuthenticatedPreview(url: string): Promise<void> {
  const resolvedUrl = resolveApiUrl(url);
  if (!resolvedUrl) throw new Error('URL de documento inválida.');
  let fetchUrl = resolvedUrl;
  if (!urlAlreadyHasDownloadQuery(resolvedUrl)) {
    if (isStorageMovementDocumentPreviewUrl(resolvedUrl)) {
      fetchUrl = resolvedUrl;
    } else {
      const joiner = resolvedUrl.includes('?') ? '&' : '?';
      fetchUrl = `${resolvedUrl}${joiner}download=1`;
    }
  }
  const blobUrl = await fetchBlobUrl(fetchUrl);
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = '';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
}

