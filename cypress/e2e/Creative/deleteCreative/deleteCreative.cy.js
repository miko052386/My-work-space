describe('Delete creative', () => {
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
    it('Trash can button should be disabled', function() {
      cy.get(this.creative.deleteBtn).should('be.disabled');
    });
  });
  context('Delete single creative', function() {
    it('Check single creative, "trash can" button should be clickable', function() {
      const creative = this.creative;
      cy.get(creative.pageList.checkboxTd).first().check({ force:true });
      cy.get(creative.deleteBtn).should('be.enabled');
    });
    it('Click "trash can" button should be popped up a window "Delete Creative"', function() {
      const creative = this.creative;
      const deleteWindow = this.creative.popUpWindow;

      cy.get(creative.pageList.checkboxTd).first().check({ force:true });
      cy.get(creative.deleteBtn).should('be.enabled').click();

      cy.get(deleteWindow.window).should('exist');
      cy.get(deleteWindow.message).should('have.text', 'Delete CreativeDo you want to confirm whether to delete the Creative?');
    });
    it('Click "Ok" button in window, the creative should be removed', function() {
      const creative = this.creative;
      const creativeName = `${Cypress.dayjs().format('YYYYMMDD')}Image-delete`;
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


      cy.deleteAssets(this.path.creative, this.creative, creativeName);
      cy.get(creative.creativePage.successMsg).should('exist').and('have.text', 'SuccessDelete_Creative');
      cy.get(creative.pageList.checkboxTd).should('not.exist');
    });
  });
  context('Delete multiple creatives', function() {
    it('Check multiple creatives, "trash can" button should be clickable', function() {
      const creative = this.creative;
      cy.get(creative.pageList.checkboxTd).first().check({ force:true });
      cy.get(`${creative.pageList.checkboxTd}:nth(2)`).check({ force:true });
      cy.get(creative.deleteBtn).should('be.enabled');
    });
    it('Click "trash can" button to delete multiple creatives, the creatives should be removed', function() {
      const creative = this.creative;
      const creativeName = `${Cypress.dayjs().format('YYYYMMDD')}multipleImages-delete`;
      const landingUrl = this.path.MI;
      const filePath = 'cypress/fixtures/creatives/';
      const imageArr = ['160x600.jpg', '300x250.png'];

      cy.selectCreativeType(this.creative.type.image);
      cy.creativeSetName('Creative Name', creativeName);
      cy.addLandingUrl('Landing Page URL', landingUrl);
      cy.wrap(imageArr).each(function(file) {
        cy.uploadCreative(filePath + file, 'select', file);
      });
      cy.clickOkToVerifySuccess('2', 'SuccessAdd Creative');

      cy.deleteAssets(this.path.creative, this.creative, creativeName);
      cy.get(creative.creativePage.successMsg).should('exist').and('have.text', 'SuccessDelete_Creative');
      cy.get(creative.pageList.checkboxTd).should('not.exist');
    });
  });
});
