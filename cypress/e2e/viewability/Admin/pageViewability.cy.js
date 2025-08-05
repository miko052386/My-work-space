describe('Page viewability for Admin', () => {
  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      cy.login(account.autotestAdmin.email, account.autotestAdmin.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('navBarSelector.json').as('navBar');
  });
  beforeEach(function() {
    cy.get(this.navBar.page.btn).click();
  });
  after(function() {
    cy.logout();
  });
  context('Verify page panel', function() {
    it('Should not view "Creative Management"', function() {
      cy.get(this.navBar.page.href.creativeManagement).should('not.exist');
    });
  });
});