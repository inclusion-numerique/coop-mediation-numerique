describe('/health', () => {
  it('rend l’état et la version de l’application', () => {
    cy.request('/health').then((response) => {
      expect(response.body).to.have.all.keys('status', 'version')
    })
  })
})
