describe('Delete Adgp', () => {
  const campName = 'Delete Adgp under Campaign';
  const budget = '10';
  const adgpName = 'Delete Adgp';
  const adgpBudget = '10';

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
    cy.fixture('campSelector.json').then((camp) => {
      this.camp = camp;

      cy.visit(this.path.campaign);
      cy.get(camp.addBtn).click();
      cy.get(camp.campSet.name.input).type(campName);
      cy.get(camp.campSet.budget.input).type(budget);

      cy.get(camp.campSet.submitBtn).realClick();
      cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');

      cy.get(camp.searchBar).type(campName);
      cy.get(camp.pageList.loading).should('not.exist');
      cy.get(camp.adgpHref).eq(0).click();
      cy.url().should('include', 'adgroup').then(() => {
        cy.url().as('adgpURL');
      });
    });
    cy.fixture('adgpSelector.json').then((adgp) => {
      this.adgp = adgp;

      cy.visit(this.adgpURL);
      cy.get(adgp.addBtn).click();
      cy.get(adgp.adgpSet.name.input).type(adgpName);
      cy.get(adgp.adgpSet.dailyBudget.input).type(adgpBudget);
      cy.get(adgp.adgpSet.bidPrice.input).type(adgpBudget);
      cy.get(adgp.adgpSet.bidder.input).type(adgpBudget);

      cy.get(adgp.adgpSet.submitBtn).click();
      cy.get(adgp.adgpSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adgp.adgpSet.successMsg).should('exist').and('have.text', 'SuccessAdd Adgroup');
    });
  });
  beforeEach(function() {
    cy.visit(this.adgpURL);
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('If no adgp is checked', function() {
    it('Trash can button is disabled', function() {
      cy.get(this.adgp.deleteBtn).should('be.disabled');
    });
  });
  context('Check a adgp', function() {
    it('Trash can button should be clickable', function() {
      const adgp = this.adgp;
      cy.get(adgp.pageList.checkboxTd).first().check({ force:true });
      cy.get(adgp.deleteBtn).should('be.enabled');
    });
  });
  context('Click trash can button', function() {
    it('Should be popped up a window "Delete AdGroup"', function() {
      const adgp = this.adgp;
      const delWindow = this.adgp.popUpWindow;

      cy.get(adgp.pageList.checkboxTd).first().check({ force:true });
      cy.get(adgp.deleteBtn).should('be.enabled').click();
      cy.get(delWindow.window).should('exist');
      cy.get(delWindow.message).should('have.text', 'Delete AdGroupDo you want to confirm whether to delete the AdGroup?');
    });
  });
  context('Click "Ok" button in window', function() {
    it('The adgp should be removed', function() {
      const adgp = this.adgp;

      cy.get(adgp.pageList.checkboxTd).first().check({ force:true });
      cy.get(adgp.deleteBtn).should('be.enabled').click();
      cy.get(adgp.popUpWindow.submitBtn).click();

      cy.get(adgp.adgpSet.successMsg).should('exist').and('have.text', 'SuccessDelete_AdGroup');
      cy.get(adgp.pageList.checkboxTd).should('not.exist');
    });
  });
});