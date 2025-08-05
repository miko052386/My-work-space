describe('Review creative', () => {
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
  context('If no creative is checked', function() {
    it('Review button should be disabled', function() {
      cy.get(this.creative.reviewBtn).parents('button').should('have.text', 'Review').and('be.disabled');
    });
  });
  context('Review single creative', function() {
    it('Check single creative, review button should be clickable', function() {
      const creative = this.creative;
      cy.get(creative.pageList.checkboxTd).first().check({ force:true });
      cy.get(creative.reviewBtn).parents('button').should('be.enabled');
    });
    it('Click "Review" button should be popped up a window "Review Creative"', function() {
      const creative = this.creative;
      const review = this.creative.popUpWindow;

      cy.get(creative.pageList.checkboxTd).first().check({ force:true });
      cy.get(creative.reviewBtn).click();
      cy.get(review.window).should('exist');
      cy.get(review.message).should('have.text', 'Review CreativeDo you want to confirm whether to review the Creative?');
    });
  });
  context('Review multiple creatives', function() {
    it('Check multiple creatives, review button should be clickabled', function() {
      const creative = this.creative;
      cy.get(creative.pageList.checkboxTd).first().check({ force:true });
      cy.get(`${creative.pageList.checkboxTd}:nth(2)`).check({ force:true });
      cy.get(creative.reviewBtn).parents('button').should('be.enabled');
    });
    it('Click Review button, should be popped up a window "Review Creative"', function() {
      const creative = this.creative;
      const review = this.creative.popUpWindow;
      cy.get(creative.pageList.checkboxTd).first().check({ force:true });
      cy.get(`${creative.pageList.checkboxTd}:nth(2)`).check({ force:true });
      cy.get(creative.reviewBtn).click();
      cy.get(review.window).should('exist');
      cy.get(review.message).should('have.text', 'Review CreativeDo you want to confirm whether to review the Creative?');
    });
  });
  context('Review creative which status is "Reviewing"', function() {
    it('Pop up a message "Success Review", the creatvie status still remains "Reviewing"', function() {
      const creativeName = 'image_pending_resubmit';
      const landingUrl = this.path.MI;
      const filePath = 'cypress/fixtures/creatives/';
      const fileName = '160x600';
      const fileType = '.jpg';
      const creativePath = filePath + fileName + fileType;
      const creativeFile = fileName + fileType;

      cy.selectCreativeType(this.creative.type.image);
      cy.creativeSetName('Creative Name', creativeName);
      cy.addLandingUrl('Landing Page URL', landingUrl);
      cy.uploadCreative(creativePath, 'select', creativeFile);
      cy.clickOkToVerifySuccess('1', 'SuccessAdd Creative');
      cy.searchCreativeToResubmit(creativeName);
    });
  });
  context('Review creative which status is "Approved"', function() {
    it('Pop up a message "Success Resubmit", the creatvie status still remains "Reviewing"', function() {
      const creativeName = '_approved_resubmit';
      cy.searchCreativeToResubmit(creativeName);
    });
  });
  context('Review creative which status is "Conditionally Approved"', function() {
    it('Pop up a message "Success Resubmit", the creatvie status still remains "Reviewing"', function() {
      const creativeName = '_noApproved_resubmit';
      cy.searchCreativeToResubmit(creativeName);
    });
  });
});