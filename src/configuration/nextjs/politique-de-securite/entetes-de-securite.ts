export const avecLesEntetesDeSecurite = <
  Reponse extends { readonly headers: Headers },
>(
  response: Reponse,
): Reponse => {
  response.headers.append('X-Content-Type-Options', 'nosniff')
  response.headers.append('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.append(
    'Permissions-Policy',
    'camera=(), microphone=(), payment=(), usb=(), geolocation=(self)',
  )
  response.headers.append('Strict-Transport-Security', 'max-age=63072000')
  return response
}
