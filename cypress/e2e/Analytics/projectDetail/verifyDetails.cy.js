describe('Navigate to project detail', () => {
  const projectName = 'GoIntoDetail';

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
    });
  });
  beforeEach(function() {
    cy.visit(this.path.analytics);
    cy.get(this.analytics.viewBtn).eq(0).click();
  });
  after(function() {
    cy.deleteForSingle(this.path.analytics, this.analytics, projectName);
    cy.logout();
  });
  context('Click project name', function() {
    it('Should be naviagted to project insight to view details', function() {
      const detail = this.analytics.detail;

      cy.get(detail.allMonitoringTab).should('have.text', 'All Events Monitoring');
      cy.get(detail.customMonitoringTab).should('have.text', 'Custom Monitoring');
      cy.get(detail.trackingCodeTab).should('have.text', 'Tracking Code');
    });
    it('The path "Event > {projectName}" is shown on top of tabs', function() {
      const detail = this.analytics.detail;

      cy.get(detail.path).should('have.text', `Event${projectName}`);
    });
    it('Click "Event", will back to "Analytics" page', function() {
      const detail = this.analytics.detail;
      cy.get(detail.path).find('a[href]').click();
      cy.url().should('equal', `${Cypress.config('baseUrl')}/event`);
    });
  });
});