describe('Edit project', () => {
  const projectName = 'editProject';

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
    const ana = this.analytics;
    cy.visit(this.path.analytics);
    cy.get(ana.pageList.nameTd).eq(0).realHover();
    cy.get(ana.editBtn).eq(0).should('be.visible').and('have.text', 'Edit');
    cy.get(ana.editBtn).eq(0).click();
  });
  after(function() {
    cy.deleteForSingle(this.path.analytics, this.analytics, projectName);
    cy.logout();
  });
  context('Hover and click "Edit" button', function() {
    it('Open "Edit Project" drawer', function() {
      const ana = this.analytics;

      cy.get(ana.proSet.drawer).should('exist');
      cy.get(ana.proSet.drawerTitle).should('have.text', 'Edit Project');
    });
  });
  context('Verify Project Name', function() {
    it('Name should be able to input', function() {
      const name = this.analytics.proSet.name;

      cy.get(name.title).should('have.text', 'Name');
      cy.get(name.input).should('have.value', projectName);
    });
  });
  context('Click "Ok" button after editing', function() {
    it('Name should be able to input', function() {
      const pro = this.analytics.proSet;
      const editProject = 'editProject_Edit';

      cy.get(pro.name.input).clear();
      cy.get(pro.name.input).type(editProject);
      cy.get(pro.submitBtn).click();

      cy.get(pro.drawer, { timeout:10000 }).should('not.exist');
      cy.get(pro.successMsg).should('exist').and('have.text', 'SuccessEdit Project');

      cy.get(this.analytics.pageList.nameTd).eq(0).should('have.text', editProject);
    });
  });
  context('No input name and submit', function() {
    it('Show error message "Required" and pop up error message "Fill Error in the form"', function() {
      const pro = this.analytics.proSet;

      cy.get(pro.name.input).clear();
      cy.get(pro.submitBtn).click();

      cy.get(pro.name.errorStatus).should('exist');
      cy.get(pro.name.errorMsg).should('have.text', 'Is required');
      cy.get(pro.errorMsg).should('exist').and('have.text', 'Fill Error in the form');
    });
  });
});