describe('Error required settings for adding creative', () => {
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
  context('Without input required field', function() {
    it('Should be shown error message "Required" under field', function() {
      const creative = this.creative;
      const creativePage = this.creative.creativePage;
      const creativeSetBtn = [creative.type.image, creative.type.video, creative.type.html5, creative.type.native];

      cy.wrap(creativeSetBtn).each((type) => {
        cy.selectCreativeType(type);
        cy.get(creativePage.name.input).type('a');
        cy.get(creativePage.name.input).clear();
        cy.get(creativePage.landingPageUrl.textarea).type('a');
        cy.get(creativePage.landingPageUrl.textarea).clear();

        cy.get(creativePage.name.errorStatus).should('exist');
        cy.get(creativePage.name.errorMsg).should('have.text', 'Is required');
        cy.get(creativePage.landingPageUrl.errorStatus).should('exist');
        cy.get(creativePage.landingPageUrl.errorMsg).should('have.text', 'Is required');
        cy.get(creativePage.cancelBtn).click({ force:true, multiple: true });
      });
    });
  });
  context('Input incorrect Landing URL', function() {
    it('Should be shown error message "Input error URL" under field', function() {
      const creative = this.creative;
      const creativePage = this.creative.creativePage;
      const creativeSetBtn = [creative.type.image, creative.type.video, creative.type.html5, creative.type.native];

      cy.wrap(creativeSetBtn).each((type) => {
        cy.selectCreativeType(type);
        cy.get(creativePage.landingPageUrl.textarea).type('a');
        cy.get(creativePage.landingPageUrl.errorStatus).should('exist');
        cy.get(creativePage.landingPageUrl.errorMsg).should('have.text', 'The URL is error');
        cy.get(creativePage.submitBtn).realClick();
        cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
        cy.get(creativePage.errorMsg).should('not.exist');
        cy.get(creativePage.cancelBtn).click({ force:true, multiple: true });
      });
    });
  });
});