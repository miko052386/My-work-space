describe('Browse campaign quota column', () => {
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
    cy.fixture('brandSelector.json').then((brand) => {
      this.brand = brand;
      cy.visit(this.path.brand);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When browsing campaign quota column in brand management', function() {
    it('should show "campaign quota per advertiser" column', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;

      cy.get(brand.addBtn).click();
      cy.get(brandSet.campQuotaColumn.title).should('have.attr', 'title', 'Campaign Quota per Advertiser');
    });
  });

  context('When browsing info icon', function() {
    it('should show message: "The maximum amount of allowed campaigns within each advertiser under this brand.", "The number should not lower than the amount of existed campaigns within each advertiser."', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;

      cy.get(brand.addBtn).click();
      cy.get(brandSet.campQuotaColumn.infoIcon).click().then(() => {
        cy.get(brandSet.campQuotaColumn.tooltip).eq(0).should('have.text', 'The maximum amount of allowed campaigns within each advertiser under this brand.');
        cy.get(brandSet.campQuotaColumn.tooltip).eq(1).should('have.text', 'The number should not lower than the amount of existed campaigns within each advertiser.');
      });
    });
  });
});