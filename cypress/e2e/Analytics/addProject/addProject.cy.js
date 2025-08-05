describe('Add project', () => {
  const projectName = 'New Project';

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
  });
  beforeEach(function() {
    cy.visit(this.path.analytics);
    cy.get(this.analytics.addBtn).click();
  });
  after(function() {
    cy.deleteForSingle(this.path.analytics, this.analytics, projectName);
    cy.logout();
  });
  context('Click "Add Project" button', function() {
    it('Should be open "Add Project" drawer', function() {
      const ana = this.analytics;

      cy.get(ana.addBtn).should('have.text', 'Add Project');
      cy.get(ana.proSet.drawer).should('exist');
      cy.get(ana.proSet.drawerTitle).should('have.text', 'Add Project');
    });
  });
  context('Input project name', function() {
    it('Name should be able to input', function() {
      const name = this.analytics.proSet.name;

      cy.get(name.title).should('have.text', 'Name');
      cy.get(name.input).should('have.attr', 'placeholder', 'Project Name');
      cy.get(name.input).type('Test123').then(($el) => {
        expect($el).to.have.value('Test123');
      });
    });
  });
  context('Input project name and click "OK" button', function() {
    it('Popup a message "Success Add Project" and the new project is created on pagelist', function() {
      const pro = this.analytics.proSet;
      const pageList = this.analytics.pageList;

      cy.get(pro.name.input).type(projectName);
      cy.get(pro.submitBtn).click();

      cy.get(pro.drawer, { timeout:10000 }).should('not.exist');
      cy.get(pro.successMsg).should('exist').and('have.text', 'SuccessAdd Project');

      cy.get(pageList.table).then(() => {
        cy.get(pageList.nameTd).eq(0).should('have.text', projectName);
      });
    });
  });
  context('No input name and submit', function() {
    it('Show error message "Required" and pop up error message "Fill Error in the form"', function() {
      const pro = this.analytics.proSet;

      cy.get(pro.submitBtn).click();

      cy.get(pro.name.errorStatus).should('exist');
      cy.get(pro.name.errorMsg).should('have.text', 'Is required');
      cy.get(pro.errorMsg).should('exist').and('have.text', 'Fill Error in the form');
    });
  });
});