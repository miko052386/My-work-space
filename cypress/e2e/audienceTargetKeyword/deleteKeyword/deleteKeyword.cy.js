describe('Delete keyword', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('audienceSelector.json').as('audience');
    cy.fixture('brandSelector.json').as('brand');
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
    cy.fixture('audienceSelector.json').then((audience) => {
      this.audience = audience;
      cy.visit(this.path.audience);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When deleting keyword', function() {
    it('keyword should be deleted', function() {
      const audience = this.audience;
      const audSet = this.audience.audSet;
      const keywordChip = 'test';

      cy.get(audience.addBtn).click();
      cy.get(audSet.type.radio).find('label').eq(3).click();
      cy.get(audSet.keyword.viewKeywords.textArea).click().then((textArea) => {
        cy.get(textArea).type(`${keywordChip}{enter}`);
      });
      cy.get(audSet.keyword.viewKeywords.chip).eq(0).should('have.text', `${keywordChip}`).and('exist');
      cy.get(audSet.keyword.viewKeywords.chip).find('label>span>svg').click(); // click X button
      cy.get(audSet.keyword.viewKeywords.chip).should('not.exist');
    });
  });
});