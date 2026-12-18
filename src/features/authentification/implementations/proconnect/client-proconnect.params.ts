export const reglagesDuClientProConnect = {
  token_endpoint_auth_method: 'client_secret_post',
  id_token_signed_response_alg: 'RS256',
  userinfo_signed_response_alg: 'RS256',
} as const

export const verificationsDuRetourProConnect = ['state', 'nonce'] as const
