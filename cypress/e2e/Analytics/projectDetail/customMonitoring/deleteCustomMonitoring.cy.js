describe('Delete Custom Monitoring', () => {
  const projectName = 'customMonitoring';
  const customName = 'deleteCustomMonitoring';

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
      const cusSet = analytics.customMonitoring.set;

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
      cy.get(analytics.detail.customMonitoringTab).click();
      cy.get(analytics.customMonitoring.addBtn).click();
      cy.get(cusSet.name.input).type(customName);
      cy.get(cusSet.submitBtn).click();

      cy.get(cusSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(cusSet.successMsg).should('exist').and('have.text', 'SuccessAdd Monitoring');
      cy.get(cusSet.successMsg).should('not.exist');
    });
  });
  beforeEach(function() {
    const ana = this.analytics;

    cy.visit(this.eventUrl);
    cy.get(ana.detail.customMonitoringTab).click();
    cy.get(ana.pageList.nameTd).eq(0).realHover();
  });
  after(function() {
    cy.deleteForSingle(this.path.analytics, this.analytics, projectName);
    cy.logout();
  });
  context('Hover and click "Delete" under monitoring name', function() {
    it('Pop up a window "Delete Monitoring"', function() {
      const ana = this.analytics;

      cy.get(ana.customMonitoring.deleteBtn).should('be.visible');
      cy.get(ana.customMonitoring.deleteBtn).eq(0).click();
      cy.get(ana.popUpWindow.window).should('exist');
      cy.get(ana.popUpWindow.message).should('have.text', 'Delete MonitoringDo you want to confirm whether to delete the Monitoring?');
    });
  });
  context('Click Ok button in delete window', function() {
    it('Pop up message "Success Delete", the monitoring is removed', function() {
      const ana = this.analytics;

      cy.get(ana.customMonitoring.deleteBtn).eq(0).click();
      cy.get(ana.popUpWindow.submitBtn).click();
      cy.get(ana.customMonitoring.set.successMsg).should('have.text', 'SuccessDelete');
      cy.get(ana.pageList.table).find('tr').should('not.exist');
    });
  });
});