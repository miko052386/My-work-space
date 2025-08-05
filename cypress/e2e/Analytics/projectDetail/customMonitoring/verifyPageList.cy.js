describe('Verify custom monitoring pagelist', () => {
  const projectName = 'verifyCustomMonitoring';
  const customName = 'New monitoring List_scrollToLoad';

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
    cy.fixture('analyticsSelector.json').then((analytics) => {
      this.analytics = analytics;
      const pro = analytics.proSet;

      cy.visit(this.path.analytics);
      cy.get(analytics.addBtn).click();
      cy.get(pro.name.input).type(projectName);
      cy.get(pro.submitBtn).click();

      cy.get(pro.drawer, { timeout:10000 }).should('not.exist');
      cy.get(pro.successMsg).should('exist').and('have.text', 'SuccessAdd Project');

      cy.get(analytics.viewBtn).eq(0).click();
      cy.url().should('include', '/event/').then(() => {
        cy.url().as('eventUrl');
      });
    });
    cy.fixture('navBarSelector.json').as('nav');
  });
  beforeEach(function() {
    cy.visit(this.eventUrl);
    cy.get(this.analytics.detail.customMonitoringTab).click();
  });
  after(function() {
    cy.deleteForSingle(this.path.analytics, this.analytics, projectName);
    cy.logout();
  });
  context('Verify all columns on pagelist', function() {
    it('Columns are displayed correctly on pagelist ', function() {
      const list = this.analytics.customMonitoring.pageList;
      const columns = [list.nameColumn, list.typesColumn, list.numberColumn];
      const colText = ['Monitoring Name', 'Condition Types', 'Triggered Number'];
      cy.wrap(columns).each(function(col, index) {
        cy.get(col).should('have.text', colText[index]);
      });
    });
  });
  context('If monitoring lists are more than the bounds of table', function() {
    it('Table should be scrolled to reloaded more monitoring lists', function() {
      const trLen = 11;
      const cusSet = this.analytics.customMonitoring.set;
      const list = this.analytics.customMonitoring.pageList;

      cy.get(list.table).then(() => {
        for (let l = 0; l <= trLen; l++) {
          cy.get(this.analytics.customMonitoring.addBtn).click();
          cy.get(cusSet.name.input).type(customName);
          cy.get(cusSet.submitBtn).click();

          cy.get(cusSet.drawer, { timeout:10000 }).should('not.exist');
          cy.get(cusSet.successMsg).should('exist').and('have.text', 'SuccessAdd Monitoring');
        }
        cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
        cy.get(list.table).find(`tr:nth-child(${trLen})`).should('be.visible');
      });
    });
  });
});