describe('Verify Brand page list by superAdmin', () => {
  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      cy.login(account.autotestSA.email, account.autotestSA.password);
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
    it('Columns are displayed correctly on pagelist and "Action" column', function() {
      const list = this.brand.pageList;
      const columns = [list.nameColumn, list.ownerColumn, list.adQuotaColumn, list.campQuotaColumn, list.budgetLimitColumn];
      const colText = ['Brand Name', 'Owner Manager', 'Advertiser Quota', 'Campaign Quota per Advertiser', 'Budget Limit Per Campaign'];
      cy.wrap(columns).each(function(col, index) {
        cy.get(col).should('have.text', colText[index]);
      });
      cy.get(list.actionColumn).should('not.have.text');
      cy.get(list.actionTd).should('not.have.text');
    });
  });
  context('Verify "Add Brand" button', function() {
    it('Shoud not view the "Add Brand" button', function() {
      cy.get(this.brand.addBtn).should('not.exist');
    });
  });
});

describe('Verify Owner Manager by superAdmin', () => {
  const maList = [];

  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotest.email, account.autotest.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('brandSelector.json').then((brand) => {
      this.brand = brand;

      cy.visit(this.path.brand);
      cy.url().should('include', this.path.brand);
      cy.get(brand.pageList.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${brand.pageList.nameTd}`).should('have.text', this.ad.brand.autoTest);
        cy.get($table).find(`tr:first-child>${brand.pageList.ownerTd}`).find('div[class="mt-1 mr-2"]').its('length').as('ownerLen');
        cy.get($table).find(`tr:first-child>${brand.pageList.ownerTd}`).find('div[class="mt-1 mr-2"]').then((owner) => {
          for (let i = 0; i < this.ownerLen; i++) {
            cy.get(owner).eq(i).click();
            cy.get(brand.pageList.ownerTooltip).find('b').invoke('text').then((text) => {
              maList.push(text);
            });
          }
        });
      });
    });
    cy.logout();
  });
  after(function() {
    cy.logout();
  });
  context('Verify Owner Manager by superAdmin', function() {
    it('Super admin can view owner managers', function() {
      const list = this.brand.pageList;

      cy.login(this.account.autotestSA.email, this.account.autotestSA.password);
      cy.selectAd(this.ad.brand.autoTest, this.ad.advertiser.autoTest);

      cy.visit(this.path.brand);
      cy.get(list.table).then(() => {
        cy.get(list.nameTd).should('have.text', this.ad.brand.autoTest);
        cy.get(list.ownerTd).find('div[class="mt-1 mr-2"]').its('length').as('userLen');
        cy.get(list.ownerTd).find('div[class="mt-1 mr-2"]').then((user) => {
          for (let i = 0; i < this.userLen; i++) {
            cy.get(user).eq(i).realHover();
            cy.get(list.ownerTooltip).find('b').invoke('text').then((userName) => {
              cy.wrap(maList).should('include', userName);
            });
          }
        });
      });
    });
  });
});