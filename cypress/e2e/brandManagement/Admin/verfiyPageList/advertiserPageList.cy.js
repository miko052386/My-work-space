describe('Verify advertiser pagelist under brand by admin', () => {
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
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('brandSelector.json').as('brand');
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('navBarSelector.json').as('nav');
  });
  beforeEach(function() {
    const brand = this.brand;

    cy.visit(this.path.brand);
    cy.get(brand.searchBar).type(this.ad.brand.autoTest);
    cy.get(brand.pageList.loading).should('not.exist');
    cy.get(brand.pageList.nameTd).find('a').eq(0).click();
    cy.url().should('include', 'brand/');
  });
  after(function() {
    cy.logout();
  });
  context('Click Brand Name', function() {
    it('Should navigate to advertiser page under brand and show brand path', function() {
      cy.get(this.advertiser.brandPath).should('have.text', `Brand${this.ad.brand.autoTest}`);
    });
  });
  context('Verify all columns on pagelist', function() {
    it('Columns are displayed correctly on pagelist', function() {
      const list = this.advertiser.pageList;
      const columns = [list.nameColumn, list.userColumn, list.actionColumn];
      const colText = ['Advertiser Name', 'User', 'Action'];
      cy.wrap(columns).each(function(col, index) {
        cy.get(col).should('have.text', colText[index]);
      });
    });
  });
  context('Verify delete button', function() {
    it('Shoud not view the delete button', function() {
      cy.get(this.advertiser.pageList.actionTd).find(this.advertiser.deleteBtn).should('not.exist');
    });
  });
});