describe('Add Adgp with error settings', () => {
  const campName = 'New adgp with error under campaign';
  const budget = '10';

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
    cy.fixture('adgpSelector.json').as('adgp');
  });
  beforeEach(function() {
    cy.visit(this.adgpURL);
    cy.get(this.adgp.addBtn).click();
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Without inputting required fields and submit', function() {
    it('Show error message "Required" and pop up error message "Fill Error in the form"', function() {
      const adgp = this.adgp.adgpSet;

      cy.get(adgp.dailyBudget.input).type('10');
      cy.get(adgp.bidder.input).type('10');
      cy.get(adgp.submitBtn).click();
      cy.get(adgp.name.errorStatus).should('exist');
      cy.get(adgp.errorMsg).should('have.text', 'Fill Error in the form');

      cy.get(adgp.name.input).type('Test');
      cy.get(adgp.dailyBudget.input).clear();
      cy.get(adgp.submitBtn).click();
      cy.get(adgp.dailyBudget.errorStatus).should('exist');
      cy.get(adgp.dailyBudget.errorMsg).should('have.text', 'Is required');
      cy.get(adgp.errorMsg).should('have.text', 'Fill Error in the form');

      cy.get(adgp.dailyBudget.input).type('10');
      cy.get(adgp.bidder.input).clear();
      cy.get(adgp.submitBtn).click();
      cy.get(adgp.bidder.errorStatus).should('exist');
      cy.get(adgp.bidder.errorMsg).should('have.text', 'Is required');
      cy.get(adgp.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Input budget price without number', function() {
    it('Should not be typed in input field', function() {
      const adgp = this.adgp.adgpSet;

      cy.get(adgp.dailyBudget.input).type('Test');
      cy.get(adgp.bidPrice.input).click();
      cy.get(adgp.dailyBudget.input).should('not.have.value');

      cy.get(adgp.bidPrice.input).type('Test');
      cy.get(adgp.bidder.input).click();
      cy.get(adgp.bidPrice.input).should('not.have.value');

      cy.get(adgp.bidder.input).type('Test');
      cy.get(adgp.dailyBudget.input).click();
      cy.get(adgp.bidder.input).should('not.have.value');
    });
  });
  context('Input budget price 0 and submit', function() {
    it('Show error message "{Price} must be greater than 0"', function() {
      const adgp = this.adgp.adgpSet;

      cy.get(adgp.name.input).type('Test');
      cy.get(adgp.dailyBudget.input).type('0');
      cy.get(adgp.bidder.input).type('10');
      cy.get(adgp.submitBtn).click();
      cy.get(adgp.dailyBudget.errorStatus).should('exist');
      cy.get(adgp.dailyBudget.errorMsg).should('have.text', 'number minimum the limit(0.01)');
      cy.get(adgp.errorMsg).should('have.text', 'Fill Error in the form');

      cy.get(adgp.dailyBudget.input).clear();
      cy.get(adgp.dailyBudget.input).type('10');
      cy.get(adgp.bidder.input).clear();
      cy.get(adgp.bidder.input).type('0');
      cy.get(adgp.submitBtn).click();
      cy.get(adgp.bidder.errorStatus).should('exist');
      cy.get(adgp.bidder.errorMsg).should('have.text', 'number minimum the limit(0.01)');
      cy.get(adgp.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
});