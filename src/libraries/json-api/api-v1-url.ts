export const apiV1Url = (
  urlDeBase: string,
  path: string,
  params?: string | URLSearchParams | string[][] | Record<string, string>,
): string => {
  const queryParams = new URLSearchParams(params).toString()
  return queryParams === ''
    ? `${urlDeBase}/api/v1${path}`
    : `${urlDeBase}/api/v1${path}?${queryParams}`
}
