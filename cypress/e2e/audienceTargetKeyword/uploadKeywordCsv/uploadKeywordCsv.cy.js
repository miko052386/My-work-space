describe('Upload keyword csv file', () => {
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

  context('When uploading keyword from csv file', function() {
    it('keyword will be added as chips', function() {
      const audience = this.audience;
      const audSet = this.audience.audSet;
      const filePath = 'cypress/fixtures/audience/110_keywords.csv';

      cy.get(audience.addBtn).click();
      cy.get(audSet.type.radio).find('label').eq(3).click();
      cy.get(audSet.keyword.viewKeywords.uploadInput).selectFile(filePath, { force: true });
      // assert max chip is 100
      cy.get(audSet.keyword.viewKeywords.chip).should('have.length', 100).then((chip) => {
        cy.get(chip).eq(100).should('not.exist'); // index 101 = 100, assert element 101 is not exist
      });
    });
  });
});