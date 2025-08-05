describe('Error settings for uploading the Html file', () => {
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
    cy.selectCreativeType(this.creative.type.html5);
    cy.get(creativePage.name.input).type('Test');
    cy.get(creativePage.landingPageUrl.textarea).type(this.path.MI);
  });
  afterEach(function() {
    cy.url().then((url) => {
      try {
        if (url.includes('/add/richmedia')) {
          cy.get(this.creative.creativePage.cancelBtn).realClick();
          cy.get(this.creative.addBtn).should('be.visible');
          cy.url().should('not.include', 'add/richmedia');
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
  context('Click submit button without uploading html file', function() {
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
      const errorFile = 'overLimitSizeHtml.zip';

      cy.uploadErrorCreative(filePath + errorFile, errorFile, 'The file size exceeds the upload limit.');
      cy.get(creativePage.upload.errorStatus).should('exist');
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Upload unsupported file type', function() {
    it('Show an error message "The file format is not supported for upload."', function() {
      const creativePage = this.creative.creativePage;
      const filePath = 'cypress/fixtures/creatives/';
      const errorFile = '160x600.jpg';

      cy.uploadErrorCreative(filePath + errorFile, errorFile, 'The file format is not supported for upload.');
      cy.get(creativePage.upload.errorStatus).should('exist');
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Upload the file type Zip without HTML', function() {
    it('Show an error message "No matched file in the zip"', function() {
      const creativePage = this.creative.creativePage;
      const filePath = 'cypress/fixtures/creatives/';
      const errorFile = 'NoIndexHtml.zip';

      cy.uploadErrorCreative(filePath + errorFile, errorFile, 'No matched file in the zip');
      cy.get(creativePage.upload.errorStatus).should('exist');
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
});