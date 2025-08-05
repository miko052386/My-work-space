describe('Verify Account page list by SA', () => {
  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotestSA.email, account.autotestSA.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('navBarSelector.json').as('nav');
  });
  beforeEach(function() {
    cy.visit(this.path.account);
  });
  after(function() {
    cy.logout();
  });
  context('When clicking on Account Management in page menu button', function() {
    it('Should navigate to Account Management page and displayed "Account Management" on button', function() {
      const page = this.nav.page;

      cy.get(page.btn).click();
      cy.get(page.panel).find(page.href.account).click();
      cy.get(page.btn).should('have.text', 'Account Management');
      cy.url().should('include', this.path.account);
    });
  });
  context('Verify all columns on pagelist', function() {
    it('Columns are displayed correctly on pagelist', function() {
      const list = this.accManagement.pageList;
      const columns = [list.nameColumn, list.emailColumn, list.roleColumn, list.brandColumn, list.adColumn, 'div[class="ght-table-header"] th[class="ght-table-cell"]:nth-child(6)', 'div[class="ght-table-header"] th[class="ght-table-cell"]:nth-child(7)', 'div[class="ght-table-header"] th[class="ght-table-cell"]:nth-child(8)'];
      const colText = ['User Name', 'Email', 'Role', 'Brand', 'Advertiser', 'Last Login', 'Join Date', 'Action'];
      cy.wrap(columns).each(function(col, index) {
        cy.get(col).should('have.text', colText[index]);
      });
    });
  });
  context('Verify brand and advertiser with SA account', function() {
    it('Brand and advertiser will not be shown with SA aacount', function() {
      const list = this.accManagement.pageList;

      cy.get(list.table).find('tr').its('length').as('len');
      cy.get(list.table).then(() => {
        for (let l = 0; l < this.len; l++) {
          cy.get(list.nameTd).eq(l).invoke('text').as('userName');
          cy.get(list.roleTd).eq(l).invoke('text').as('role');
          cy.get(list.table).then(() => {
            if (this.role === 'superAdmin' && this.userName !== this.account.autotestSA.name) {
              cy.get(list.brandTd).eq(l).find('div[class="ght-chip"]').should('not.exist');
              cy.get(list.adTd).eq(l).find('div[class="ght-chip"]').should('not.exist');
            } else {
              cy.get(list.brandTd).eq(l).find('div[class="ght-chip"]').should('exist');
              cy.get(list.adTd).eq(l).find('div[class="ght-chip"]').should('exist');
            }
          });
        }
      });
    });
  });
  context('Verify role visible by SA', function() {
    it('SA can not view root, manager account', function() {
      const list = this.accManagement.pageList;

      cy.get(list.table).find('tr').its('length').as('len');
      cy.get(list.table).then(() => {
        for (let l = 0; l < this.len; l++) {
          cy.get(list.roleTd).eq(l).should('not.have.text', 'root').and('not.have.text', 'manager');
        }
      });
    });
  });
});