describe('Error required settings for editing native creative', () => {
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
    const creative = this.creative;

    cy.visit(this.path.creative);
    cy.get(creative.filter.typeBtn).click();
    cy.get(creative.filter.nativeBtn).click();
    cy.get(creative.editBtn).first().click();
  });
  after(function() {
    cy.logout();
  });
  context('Error settings in Headline', function() {
    it('Without inputting Headline, Show error message "Required"', function() {
      const headlines = this.creative.creativePage.native.headlines;
      cy.editErrorNativeSettings(headlines.input, '{Backspace}', headlines.errorStatus, headlines.errorMsg, 'Is required');
    });
    it('Input over text limit in Headline, Show error message "Exceeds maximum character limit"', function() {
      const headlines = this.creative.creativePage.native.headlines;
      const limit = 'Exceeds maximum character limit';

      cy.editErrorNativeSettings(headlines.input, limit, headlines.errorStatus, headlines.errorMsg, limit);
    });
  });
  context('Error settings in Body', function() {
    it('Without inputting Body, Show error message "Required"', function() {
      const body = this.creative.creativePage.native.body;
      cy.editErrorNativeSettings(body.textarea, '{Backspace}', body.errorStatus, body.errorMsg, 'Is required');
    });
    it('Input over text limit in Body, Show error message "Exceeds maximum character limit"', function() {
      const body = this.creative.creativePage.native.body;
      const limit = 'Exceeds maximum character limit';

      cy.editErrorNativeSettings(body.textarea, limit + limit + limit + limit + limit, body.errorStatus, body.errorMsg, limit,);
    });
  });
  context('Error settings in Advertiser', function() {
    it('Without inputting Advertiser, Show error message "Required"', function() {
      const advertiser = this.creative.creativePage.native.advertiser;
      cy.editErrorNativeSettings(advertiser.input, '{Backspace}', advertiser.errorStatus, advertiser.errorMsg, 'Is required');
    });
    it('Input over text limit in Advertiser, Show error message "Exceeds maximum character limit"', function() {
      const advertiser = this.creative.creativePage.native.advertiser;
      const limit = 'Exceeds maximum character limit';

      cy.editErrorNativeSettings(advertiser.input, limit, advertiser.errorStatus, advertiser.errorMsg, limit);
    });
  });
  context('Input over text limit in action', function() {
    it('Show error message "Exceeds maximum character limit"', function() {
      const action = this.creative.creativePage.native.callToAction;
      const limit = 'Exceeds maximum character limit';

      cy.editErrorNativeSettings(action.input, limit, action.errorStatus, action.errorMsg, limit);
    });
  });
});