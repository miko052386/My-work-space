describe('Delete targeting', () => {
  const targetingName = 'Delete targeting';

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
    cy.fixture('targetingSelector.json').then((targeting) => {
      this.targeting = targeting;

      cy.visit(this.path.targeting);
      cy.get(targeting.addBtn).click();
      cy.get(targeting.tarSet.name.input).type(targetingName);

      cy.get(targeting.tarSet.submitBtn).click();
      cy.get(targeting.tarSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(targeting.tarSet.successMsg).should('exist').and('have.text', 'SuccessAdd Targeting');
    });
  });
  beforeEach(function() {
    cy.visit(this.path.targeting);
  });
  after(function() {
    cy.logout();
  });
  context('If no targeting is checked', function() {
    it('Trash can button is disabled', function() {
      cy.get(this.targeting.deleteBtn).should('be.disabled');
    });
  });
  context('Check a targeting list', function() {
    it('Trash can button should be clickable', function() {
      const targeting = this.targeting;
      cy.get(targeting.pageList.checkboxTd).first().check({ force:true });
      cy.get(targeting.deleteBtn).should('be.enabled');
    });
  });
  context('Click trash can button', function() {
    it('Should be popped up a window "Delete Targeting"', function() {
      const targeting = this.targeting;

      cy.get(targeting.pageList.checkboxTd).first().check({ force:true });
      cy.get(targeting.deleteBtn).should('be.enabled').click();
      cy.get(targeting.popUpWindow.window).should('exist');
      cy.get(targeting.popUpWindow.message).should('have.text', 'Delete TargetingDo you want to confirm whether to delete the Targeting?');
    });
  });
  context('Click "Ok" button in window', function() {
    it('The targeting list should be removed', function() {
      const targeting = this.targeting;

      cy.deleteAssets(this.path.targeting, targeting, targetingName);
      cy.get(targeting.tarSet.successMsg).should('exist').and('have.text', 'SuccessDelete_Targeting');
      cy.get(targeting.pageList.checkboxTd).should('not.exist');
    });
  });
});