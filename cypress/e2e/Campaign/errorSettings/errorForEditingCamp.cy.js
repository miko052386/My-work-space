describe('Edit campaign with error settings', () => {
  const campName = 'errorCampaign';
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
    });
  });
  beforeEach(function() {
    cy.visit(this.path.campaign);
    cy.get(this.camp.searchBar).type(campName);
    cy.get(this.camp.pageList.loading).should('not.exist');
    cy.get(this.camp.editHref).eq(0).click();
    cy.get(this.camp.editBtn).click();
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Without inputting required fields and submit', function() {
    it('Show error message "Required" and pop up error message "Fill Error in the form"', function() {
      const camp = this.camp.campSet;

      cy.get(camp.name.input).clear();
      cy.get(camp.budget.input).type('10');
      cy.get(camp.submitBtn).click();
      cy.get(camp.name.errorStatus).should('exist');
      cy.get(camp.name.errorMsg).should('have.text', 'Is required');
      cy.get(camp.errorMsg).should('have.text', 'Fill Error in the form');

      cy.get(camp.name.input).type('Test');
      cy.get(camp.budget.input).clear();
      cy.get(camp.submitBtn).click();
      cy.get(camp.budget.errorStatus).should('exist');
      cy.get(camp.budget.errorMsg).should('have.text', 'Is required');
      cy.get(camp.errorMsg).should('have.text', 'Fill Error in the form');

      cy.get(camp.budget.input).type('10');
      cy.get(camp.capping.input).clear();
      cy.get(camp.submitBtn).click();
      cy.get(camp.capping.errorStatus).should('exist');
      cy.get(camp.capping.errorMsg).should('have.text', 'Is required');
      cy.get(camp.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Input Total Budget/Frequency Capping/Markup without number', function() {
    it('Should not be typed in input field', function() {
      const camp = this.camp.campSet;

      cy.get(camp.budget.input).clear();
      cy.get(camp.budget.input).type('Test');
      cy.get(camp.budget.input).should('not.have.value');

      cy.get(camp.capping.input).clear();
      cy.get(camp.capping.input).type('Test');
      cy.get(camp.capping.input).should('not.have.value');

      cy.get(camp.telcoMarkup.input).clear();
      cy.get(camp.telcoMarkup.input).type('Test');
      cy.get(camp.telcoMarkup.input).should('not.have.value');

      cy.get(camp.markup.input).eq(1).clear();
      cy.get(camp.markup.input).eq(1).type('Test');
      cy.get(camp.markup.input).eq(1).should('not.have.value');
    });
  });
  context('Input Markup lower than 0', function() {
    it('Price will be changed to 1', function() {
      const camp = this.camp.campSet;

      cy.get(camp.telcoMarkup.input).clear();
      cy.get(camp.telcoMarkup.input).type('0.1');
      cy.get(camp.telcoMarkup.input).should('have.value', '1');

      cy.get(camp.markup.input).eq(1).clear();
      cy.get(camp.markup.input).eq(1).type('0.1');
      cy.get(camp.markup.input).eq(1).should('have.value', '1');
    });
  });
  context('Input Budget/Frequency Capping/Markup 0 and submit', function() {
    it('Show error message "{Price} must be greater than 0"', function() {
      const camp = this.camp.campSet;

      cy.get(camp.budget.input).clear();
      cy.get(camp.budget.input).type('0');
      cy.get(camp.submitBtn).click();
      cy.get(camp.budget.errorStatus).should('exist');
      cy.get(camp.budget.errorMsg).should('have.text', 'number minimum the limit(0.01)');
      cy.get(camp.errorMsg).should('have.text', 'Fill Error in the form');

      cy.get(camp.budget.input).clear();
      cy.get(camp.budget.input).type('1');
      cy.get(camp.capping.input).clear();
      cy.get(camp.capping.input).type('0');
      cy.get(camp.submitBtn).click();
      cy.get(camp.capping.errorStatus).should('exist');
      cy.get(camp.capping.errorMsg).should('have.text', 'number minimum the limit(1)');
      cy.get(camp.errorMsg).should('have.text', 'Fill Error in the form');

      cy.get(camp.capping.input).clear();
      cy.get(camp.capping.input).type('1');
      cy.get(camp.telcoMarkup.input).clear();
      cy.get(camp.telcoMarkup.input).type('0');
      cy.get(camp.submitBtn).click();
      cy.get(camp.errorNoti).should('have.text', 'FailEdit Campaign: "markup" failed custom validation because "value" must be greater than or equal to 1');

      cy.get(camp.telcoMarkup.input).clear();
      cy.get(camp.telcoMarkup.input).type('1');
      cy.get(camp.markup.input).eq(1).clear();
      cy.get(camp.markup.input).eq(1).type('0');
      cy.get(camp.submitBtn).click();
      cy.get(camp.errorNoti).should('have.text', 'FailEdit Campaign: "agencyMarkup" failed custom validation because "value" must be greater than or equal to 1');
    });
  });
});