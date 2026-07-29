const baseUrl = import.meta.env.VITE_ASSET_BASE_URL

if (!baseUrl) {
  throw new Error('VITE_ASSET_BASE_URL is not configured')
}

export function assetUrl(filename: string) {
  return `${baseUrl.replace(/\/$/, '')}/${filename.replace(/^\//, '')}`
}