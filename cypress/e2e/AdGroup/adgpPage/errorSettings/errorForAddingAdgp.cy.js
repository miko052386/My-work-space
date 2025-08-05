describe('Add Adgp with error settings', () => {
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
    cy.fixture('adgpSelector.json').as('adgp');
  });
  beforeEach(function() {
    cy.visit(this.path.adGroup);
    cy.get(this.adgp.addBtn).click();
  });
  after(function() {
    cy.logout();
  });
  context('Without inputting required fields and submit', function() {
    it('Show error message "Required" and pop up error message "Fill Error in the form"', function() {
      const adgp = this.adgp.adgpSet;

      cy.get(adgp.name.input).type('Test');
      cy.get(adgp.dailyBudget.input).type('10');
      cy.get(adgp.bidder.input).type('10');
      cy.get(adgp.submitBtn).click();
      cy.get(adgp.camp.errorStatus).should('exist');
      cy.get(adgp.errorMsg).should('have.text', 'Fill Error in the form');

      cy.get(adgp.camp.selector).click();
      cy.get(adgp.camp.menu).find('label').eq(0).click();
      cy.get(adgp.name.input).clear();
      cy.get(adgp.submitBtn).click();
      cy.get(adgp.name.errorStatus).should('exist');
      cy.get(adgp.name.errorMsg).should('have.text', 'Is required');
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
      cy.get(adgp.dailyBudget.input).should('not.have.value');

      cy.get(adgp.bidPrice.input).type('Test');
      cy.get(adgp.bidPrice.input).should('not.have.value');

      cy.get(adgp.bidder.input).type('Test');
      cy.get(adgp.bidder.input).should('not.have.value');
    });
  });
  context('Input budget price 0 and submit', function() {
    it('Show error message "minimum" and pop up error message "Fill Error in the form"', function() {
      const adgp = this.adgp.adgpSet;

      cy.get(adgp.name.input).type('Test');
      cy.get(adgp.camp.selector).click();
      cy.get(adgp.camp.menu).find('label').eq(0).click();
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