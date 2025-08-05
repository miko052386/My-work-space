describe('Edit creative', () => {
  const creativeName = 'creativeEdit';
  const creativeFile = '160x600.jpg';
  const filePath = `cypress/fixtures/creatives/${creativeFile}`;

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
    cy.fixture('creativeSelector.json').then((creative) => {
      this.creative = creative;
      cy.visit(this.path.creative);
      cy.selectCreativeType(this.creative.type.image);
      cy.creativeSetName('Creative Name', creativeName);
      cy.addLandingUrl('Landing Page URL', this.path.MI);
      cy.uploadCreative(filePath, 'select', creativeFile);
      cy.clickOkToVerifySuccess('1', 'SuccessAdd Creative');
    });
  });
  beforeEach(function() {
    const creative = this.creative;
    cy.visit(this.path.creative);

    cy.get(creative.searchBar).type(creativeName);
    cy.get(creative.pageList.loading).should('not.exist');
    cy.get(creative.pageList.nameTd).eq(0).should('have.text', creativeName);
  });
  after(function() {
    cy.deleteAssets(this.path.creative, this.creative, creativeName);
    cy.logout();
  });
  context('Hover on creative name', function() {
    it('Should be shown "Edit" button under creative name', function() {
      cy.get(this.creative.pageList.nameTd).parent().first().realHover();
      cy.get(this.creative.editBtn).should('be.visible');
    });
  });
  context('If click "Edit" button', function() {
    it('Should be navigated to "Edit Creative" page', function() {
      const creative = this.creative;
      cy.get(creative.editBtn).first().click();
      cy.url().should('include', '/creatives/edit');
      cy.get(creative.creativePage.pageTitle).should('include', 'Edit Creative');
    });
  });
});