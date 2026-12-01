/**
 * Mídia do site (vídeos e imagens) servida pelo Vercel Blob (store pública `nodo-website-blob`),
 * fora do deploy. Os arquivos mantêm no Blob o mesmo caminho que tinham em `public/`
 * (`media('/videos/flor.mp4')` → `<base>/videos/flor.mp4`).
 *
 * Para trocar ou adicionar um arquivo: `vercel blob put <arquivo> --access public
 * --pathname <caminho> --cache-control-max-age 31536000 --force` (o token de escrita só existe no
 * ambiente development: `vercel env pull .env.local`). Cache de 1 ano: ao substituir um arquivo,
 * prefira um nome novo para não servir a versão antiga.
 */
export const MEDIA_BASE_URL = 'https://jqasq1wltwcisilt.public.blob.vercel-storage.com';

export function media(path: `/${string}`): string {
  return `${MEDIA_BASE_URL}${path}`;
}
