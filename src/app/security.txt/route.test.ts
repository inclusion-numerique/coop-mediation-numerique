describe('/security.txt', () => {
  it('redirige définitivement l’ancien emplacement', () =>
    cy
      .request({ url: '/security.txt', followRedirect: false })
      .then((response) => {
        expect(response.status).to.eq(308)
      }))

  it('redirige vers /.well-known/security.txt', () =>
    cy
      .request({ url: '/security.txt', followRedirect: false })
      .then((response) => {
        expect(response.redirectedToUrl).to.match(
          /\/\.well-known\/security\.txt$/,
        )
      }))
})
