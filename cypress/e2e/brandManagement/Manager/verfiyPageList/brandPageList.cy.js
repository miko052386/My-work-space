describe('Verify Brand page list', () => {
  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      cy.login(account.autotest.email, account.autotest.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('brandSelector.json').as('brand');
    cy.fixture('navBarSelector.json').as('nav');
  });
  beforeEach(function() {
    cy.visit(this.path.brand);
  });
  after(function() {
    cy.logout();
  });
  context('When clicking on Brand Management in page menu button', function() {
    it('Should navigate to Brand Management page and displayed "Brand Management" on button', function() {
      const page = this.nav.page;

      cy.get(page.btn).click();
      cy.get(page.panel).find(page.href.brand).click();
      cy.get(page.btn).should('have.text', 'Brand Management');
      cy.url().should('include', this.path.brand);
    });
  });
  context('Verify all columns on pagelist', function() {
    it('Columns are displayed correctly on pagelist', function() {
      const list = this.brand.pageList;
      const columns = [list.nameColumn, list.ownerColumn, list.adQuotaColumn, list.campQuotaColumn, list.budgetLimitColumn, list.actionColumn];
      const colText = ['Brand Name', 'Owner Manager', 'Advertiser Quota', 'Campaign Quota per Advertiser', 'Budget Limit Per Campaign', 'Action'];
      cy.wrap(columns).each(function(col, index) {
        cy.get(col).should('have.text', colText[index]);
      });
    });
  });
  context('Verify delete button', function() {
    it('Shoud not view the delete button', function() {
      const brand = this.brand;

      cy.get(brand.pageList.actionTd).find(brand.deleteBtn).should('not.exist');
    });
  });
});