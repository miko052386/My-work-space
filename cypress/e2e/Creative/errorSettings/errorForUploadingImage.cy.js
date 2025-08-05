describe('Error settings for uploading the image file', () => {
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
    const creativePage = this.creative.creativePage;

    cy.window().then((win) => {
      cy.stub(win, 'confirm').returns(true);
    });
    cy.visit(this.path.creative);
    cy.selectCreativeType(this.creative.type.image);
    cy.get(creativePage.name.input).type('Test');
    cy.get(creativePage.landingPageUrl.textarea).type(this.path.MI);
  });
  afterEach(function() {
    cy.url().then((url) => {
      try {
        if (url.includes('/add/image')) {
          cy.get(this.creative.creativePage.cancelBtn).realClick();
          cy.get(this.creative.addBtn).should('be.visible');
          cy.url().should('not.include', 'add/image');
        }
      } catch (error) {
        if (url === this.path.creative) {
          return;
        }
      }
    });
  });
  after(function() {
    cy.logout();
  });
  context('Click submit button without uploading image file', function() {
    it('Pop up a message "Fill Error in the form" and upload file is highlight in red', function() {
      const creativePage = this.creative.creativePage;

      cy.get(creativePage.submitBtn).realClick();
      cy.get(creativePage.upload.errorStatus).should('exist');
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Upload over limit file size', function() {
    it('Show an error message "The file size exceeds the upload limit."', function() {
      const creativePage = this.creative.creativePage;
      const filePath = 'cypress/fixtures/creatives/';
      const errorFile = 'overLimitSizeImage.gif';

      cy.uploadErrorCreative(filePath + errorFile, errorFile, 'The file size exceeds the upload limit.');
      cy.get(creativePage.upload.errorStatus).should('exist');
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Upload unsupported file type', function() {
    it('Show an error message "The file format is not supported for upload."', function() {
      const creativePage = this.creative.creativePage;
      const filePath = 'cypress/fixtures/creatives/';
      const errorFile = 'videoUrl.json';

      cy.uploadErrorCreative(filePath + errorFile, errorFile, 'The file format is not supported for upload.');
      cy.get(creativePage.upload.errorStatus).should('exist');
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Upload unsupported file size', function() {
    it('Show an error message "The file dimension is unsupported."', function() {
      const creativePage = this.creative.creativePage;
      const filePath = 'cypress/fixtures/creatives/';
      const errorFile = 'errorSizeImage.png';

      cy.uploadErrorCreative(filePath + errorFile, errorFile, 'The file dimension is unsupported.');
      cy.get(creativePage.upload.errorStatus).should('exist');
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
});