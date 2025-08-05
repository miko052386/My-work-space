describe('Verify Targeting pagelist', () => {
  const targetingName = 'New Targeting List_scrollToLoad';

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
    cy.fixture('targetingSelector.json').as('targeting');
    cy.fixture('navBarSelector.json').as('nav');
  });
  beforeEach(function() {
    cy.visit(this.path.targeting);
  });
  after(function() {
    cy.deleteAssets(this.path.targeting, this.targeting, targetingName);
    cy.logout();
  });
  context('Click "Targeting List" in page menu button', function() {
    it('Should be navigated Targeting List page and displayed "Targeting List" on button', function() {
      const page = this.nav.page;

      cy.get(page.btn).click();
      cy.get(page.panel).find(page.href.targeting).click();
      cy.get(page.btn).should('have.text', 'Targeting');
      cy.url().should('include', this.path.targeting);
    });
  });
  context('Verify all columns on pagelist', function() {
    it('Columns are displayed correctly on pagelist ', function() {
      const list = this.targeting.pageList;
      const columns = [list.nameColumn, list.createByColumn, list.modificationColumn];
      const colText = ['Targeting Name', 'Create By', 'Last Modification'];
      cy.wrap(columns).each(function(col, index) {
        cy.get(col).should('have.text', colText[index]);
      });
    });
  });
  context('If targeting lists are more than the bounds of table', function() {
    it('Table should be scrolled to reloaded more targeting lists', function() {
      const trLen = 11;
      const tarSet = this.targeting.tarSet;
      const list = this.targeting.pageList;

      cy.get(list.table).find('table div').should('be.visible');
      cy.get(list.table).then((el) => {
        cy.get(list.loading).should('not.exist');
        if (el.find('tr').length > 0) {
          cy.get(list.table).find('tr').its('length').then((len) => {
            if (len > 10) {
              cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
              cy.get(list.table).find(`tr:nth-child(${len})`).should('be.visible');
            } else {
              for (let l = len; l <= trLen; l++) {
                cy.get(this.targeting.addBtn).click();
                cy.get(tarSet.name.input).type(targetingName);
                cy.get(tarSet.submitBtn).realClick();
                cy.get(tarSet.drawer, { timeout:10000 }).should('not.exist');
                cy.get(tarSet.successMsg).should('exist').and('have.text', 'SuccessAdd Targeting');
                cy.get(tarSet.successMsg).should('not.exist');
              }
              cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
              cy.get(list.table).find(`tr:nth-child(${trLen})`).should('be.visible');
            }
          });
        } else {
          for (let l = 0; l <= trLen; l++) {
            cy.get(this.targeting.addBtn).click();
            cy.get(tarSet.name.input).type(targetingName);
            cy.get(tarSet.submitBtn).realClick();
            cy.get(tarSet.drawer, { timeout:10000 }).should('not.exist');
            cy.get(tarSet.successMsg).should('exist').and('have.text', 'SuccessAdd Targeting');
            cy.get(tarSet.successMsg).should('not.exist');
          }
          cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
          cy.get(list.table).find(`tr:nth-child(${trLen})`).should('be.visible');
        }
      });
    });
  });
});