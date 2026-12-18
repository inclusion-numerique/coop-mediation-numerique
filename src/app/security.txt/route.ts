export const GET = () =>
  new Response(null, {
    status: 308,
    headers: { Location: '/.well-known/security.txt' },
  })
