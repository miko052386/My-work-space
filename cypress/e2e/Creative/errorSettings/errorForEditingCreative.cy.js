describe('Error required settings for editing creative', () => {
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
    cy.fixture('creativeSelector.json').as('creative');
  });
  beforeEach(function() {
    cy.visit(this.path.creative);
  });
  after(function() {
    cy.logout();
  });
  context('Without inputting required field and click submit button', function() {
    it('Should be shown error message "Required" under field and pop up a message "Fill Error in the form"', function() {
      const creative = this.creative;
      const creativePage = this.creative.creativePage;
      const type = [creative.filter.imageBtn, creative.filter.videoBtn, creative.filter.htmlBtn, creative.filter.nativeBtn];

      cy.wrap(type).each((t) => {
        cy.get(creative.filter.typeBtn).click();
        cy.get(t).click();
        cy.get(creative.editBtn).first().click();

        cy.get(creativePage.name.input).clear();
        cy.get(creativePage.submitBtn).click({ multiple:true });
        cy.get(creative.popUpWindow.window).should('exist');
        cy.get(creative.popUpWindow.submitBtn).click({ force:true });
        cy.get(creativePage.name.errorStatus).should('exist');
        cy.get(creativePage.name.errorMsg).should('have.text', 'Is required');
        cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');

        cy.get(creativePage.name.input).type('Test');
        cy.get(creativePage.landingPageUrl.textarea).clear();
        cy.get(creativePage.submitBtn).click({ multiple:true });
        cy.get(creative.popUpWindow.window).should('exist');
        cy.get(creative.popUpWindow.submitBtn).click({ force:true });
        cy.get(creativePage.landingPageUrl.errorStatus).should('exist');
        cy.get(creativePage.landingPageUrl.errorMsg).should('have.text', 'Is required');
        cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');

        cy.get(creativePage.cancelBtn).click({ force:true, multiple: true });
      });
    });
  });
  context('Input incorrect Landing Page URL and click submit button', function() {
    it('Should be shown error message "Input error URL" under field and pop up a message "Fill Error in the form"', function() {
      const creative = this.creative;
      const creativePage = this.creative.creativePage;
      const type = [creative.filter.imageBtn, creative.filter.videoBtn, creative.filter.htmlBtn, creative.filter.nativeBtn];

      cy.wrap(type).each((t) => {
        cy.get(this.creative.filter.typeBtn).click();
        cy.get(t).realClick();
        cy.get(creative.editBtn).first().click();
        cy.get(creativePage.landingPageUrl.textarea).clear();
        cy.get(creativePage.landingPageUrl.textarea).type('Test');
        cy.get(creativePage.landingPageUrl.errorStatus).should('exist');
        cy.get(creativePage.landingPageUrl.errorMsg).should('have.text', 'The URL is error');

        cy.get(creativePage.submitBtn).click({ multiple:true });
        cy.get(creative.popUpWindow.window).should('exist');
        cy.get(creative.popUpWindow.submitBtn).click({ force:true });
        cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
        cy.get(creativePage.errorMsg).should('not.exist');
        cy.get(creativePage.cancelBtn).click({ force:true, multiple: true });
      });
    });
  });
});