const baseUrl = import.meta.env.VITE_ASSET_BASE_URL
const imageTransformationBaseUrl = 'https://maximaumn.com'

if (!baseUrl) {
  throw new Error('VITE_ASSET_BASE_URL is not configured')
}

export function assetUrl(filename: string) {
  return `${baseUrl.replace(/\/$/, '')}/${filename.replace(/^\//, '')}`
}

export function transformedAssetUrl(filename: string, width: number) {
  const options = `width=${width},quality=80,format=auto,fit=scale-down`

  return `${imageTransformationBaseUrl}/cdn-cgi/image/${options}/${assetUrl(filename)}`
}
