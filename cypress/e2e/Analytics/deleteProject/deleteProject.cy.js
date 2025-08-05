describe('Delete project', () => {
  const projectName = 'deleteProject';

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
  });
  after(function() {
    cy.logout();
  });
  context('Click "Delete" button on list', function() {
    it('Pop up a window "Delete Event"', function() {
      const win = this.analytics.popUpWindow;

      cy.get(this.analytics.deleteBtn).eq(0).click();
      cy.get(win.window).should('exist');
      cy.get(win.message).should('have.text', 'Delete EventDo you want to confirm whether to delete the Event?');
    });
  });
  context('Click Ok button in window', function() {
    it('Pop up message "Success Delete", the project is removed', function() {
      const list = this.analytics.pageList;

      cy.deleteForSingle(this.path.analytics, this.analytics, projectName);
      cy.get(list.table).find('tr').its('length').then((len) => {
        if (len > 0) {
          cy.get(this.analytics.pageList.nameTd).eq(0).invoke('text').should('not.equal', projectName);
        } else {
          cy.get(list.table).find('tr').should('not.exist');
        }
      });
    });
  });
});