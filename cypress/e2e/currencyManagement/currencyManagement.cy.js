describe('Currency management', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('announcement.json').as('announcement');
    cy.fixture('campSelector.json').as('campaign');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotest.email, account.autotest.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
  });
  after(function() {
    cy.logout();
  });

  context.skip('When browsing currency management in menu list by Root', function() {
    it('Should be able to see currency management in settings section', function() {
      const menu = this.nav.page;
      const currencyManagement = this.nav.page.href.currencyManagement;

      cy.get(menu.btn).click();
      cy.get(currencyManagement).should('exist');
    });
  });
});