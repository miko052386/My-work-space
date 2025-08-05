describe('Verify project pagelist', () => {
  const projectName = 'New Project List_scrollToLoad';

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
    cy.fixture('analyticsSelector.json').as('analytics');
    cy.fixture('navBarSelector.json').as('nav');
  });
  beforeEach(function() {
    cy.visit(this.path.analytics);
  });
  after(function() {
    cy.deleteForSingle(this.path.analytics, this.analytics, projectName);
    cy.logout();
  });
  context('Click "Analytics" in page menu button', function() {
    it('Should be navigated Project List page and displayed "Analytics" on button', function() {
      const page = this.nav.page;

      cy.get(page.btn).click();
      cy.get(page.panel).find(page.href.analytics).click();
      cy.get(page.btn).should('have.text', 'Event');
      cy.url().should('include', this.path.analytics);
    });
  });
  context('Verify all columns on pagelist', function() {
    it('Columns are displayed correctly on pagelist ', function() {
      const list = this.analytics.pageList;
      const columns = [list.nameColumn, list.actionColumn];
      const colText = ['Project Name', 'Action'];
      cy.wrap(columns).each(function(col, index) {
        cy.get(col).should('have.text', colText[index]);
      });
    });
  });
  context('If project lists are more than the bounds of table', function() {
    it('Table should be scrolled to reloaded more project lists', function() {
      const trLen = 11;
      const proSet = this.analytics.proSet;
      const list = this.analytics.pageList;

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
                cy.get(this.analytics.addBtn).click();
                cy.get(proSet.name.input).type(projectName);
                cy.get(proSet.submitBtn).realClick();
                cy.get(proSet.drawer, { timeout:10000 }).should('not.exist');
                cy.get(proSet.successMsg).should('exist').and('have.text', 'SuccessAdd Project');
                cy.get(proSet.successMsg).should('not.exist');
              }
              cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
              cy.get(list.table).find(`tr:nth-child(${trLen})`).should('be.visible');
            }
          });
        } else {
          for (let l = 0; l <= trLen; l++) {
            cy.get(this.targeting.addBtn).click();
            cy.get(proSet.name.input).type(projectName);
            cy.get(proSet.submitBtn).realClick();
            cy.get(proSet.drawer, { timeout:10000 }).should('not.exist');
            cy.get(proSet.successMsg).should('exist').and('have.text', 'SuccessAdd Targeting');
            cy.get(proSet.successMsg).should('not.exist');
          }
          cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
          cy.get(list.table).find(`tr:nth-child(${trLen})`).should('be.visible');
        }
      });
    });
  });
});