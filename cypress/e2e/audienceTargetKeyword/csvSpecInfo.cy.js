describe('Browsing csv spec info', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('audienceSelector.json').as('audience');
    cy.fixture('campSelector.json').as('campaign');
    cy.fixture('adgpSelector.json').as('adgroup');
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

  context('When browsing csv spec info', function() {
    it('should show info', function() {
      const audience = this.audience;
      const audSet = this.audience.audSet;

      cy.get(audience.addBtn).click();
      cy.get(audSet.type.radio).find('label').eq(3).click();
      cy.get(audSet.keyword.viewKeywords.description).find('p').eq(0).should('have.text', 'Support file type : CSV ');
      cy.get(audSet.keyword.viewKeywords.description).find('p').eq(1).should('have.text', 'The file content must not be larger than 1MB');
      cy.get(audSet.keyword.viewKeywords.description).find('p').eq(2).should('have.text', 'The file content must not be larger than 100 fields');
      cy.get(audSet.keyword.viewKeywords.description).find('p').eq(3).should('have.text', 'The maximum keyword length is 100 characters.');
    });
  });
});