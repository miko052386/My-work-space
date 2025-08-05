describe('Add Html5 creative', () => {
  const htmlFile = 'GT_creative.zip';
  const htmlFile2 = 'GT_creative_cover.zip';
  const filePath = 'cypress/fixtures/creatives/';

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
    cy.window().then((win) => {
      cy.stub(win, 'confirm').returns(true);
    });
    cy.visit(this.path.creative);
    cy.selectCreativeType(this.creative.type.html5);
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
    cy.deleteAssets(this.path.creative, this.creative, Cypress.dayjs().format('YYYYMMDD'));
    cy.logout();
  });
  context('Click "Html5" option in dropdown menu', function() {
    it('Should be navigated "Add Html5 Creative" page', function() {
      cy.verifycreativePageTitle('CreativeAdd Creative HTML5', 'Add Creative HTML5');
    });
  });
  context('Input creative and landing url', function() {
    it('Name should be able to input', function() {
      cy.creativeSetName('Creative Name', 'Test123');
    });
    it('Url should be able to input and has placeholder - https://', function() {
      cy.addLandingUrl('Landing Page URL', this.path.MI);
    });
  });
  context('Click "+" button under 3-Party Tracking Tag', function() {
    it('Should be displayed one or more textareas based on click counts and be able to input', function() {
      cy.add3PartyTrackingTag('3-Party Tracking Tag', 'Test123');
    });
  });
  context('Click "trash can" button after adding 3-Party Tracking Tag', function() {
    it('Should be removed textarea', function() {
      cy.delete3PartyTrackingTagWhenAdding();
    });
  });
  context('Verify "Upload Creative" section', function() {
    it('Title is "Upload Creative", fields includes "Browse" button can upload file', function() {
      cy.verifyUploadSection();
    });
  });
  context('Upload html5 creative', function() {
    it('Should be shown on upload list and success message "<file name.zip>" ; "The file pasted"', function() {
      const creativePath = filePath + htmlFile;

      cy.uploadCreative(creativePath, 'select', htmlFile);
    });
  });
  context('Click "x" on uploaded html list', function() {
    it('Uploaded html file should be removed', function() {
      const creativePath = filePath + htmlFile;
      const upload = this.creative.creativePage.upload;

      cy.uploadCreative(creativePath, 'select', htmlFile);
      cy.get(upload.uploadList).find('div[role="listitem"]').eq(0).find(upload.cancel).click();
      cy.get(upload.uploadList).find('div[role="listitem"]').should('not.exist');
    });
  });
  context('If drag file and drop to upload field', function() {
    it('Should be uploaded successfully', function() {
      const creativePath = filePath + htmlFile;

      cy.uploadCreative(creativePath, 'drag-drop', htmlFile);
    });
  });
  context('If upload multiple html5 files', function() {
    it('Should be uploaded successfully', function() {
      const upload = this.creative.creativePage.upload;
      const fileArr = [htmlFile, htmlFile2];

      cy.wrap(fileArr).each(function(file) {
        cy.get(upload.input).selectFile(filePath + file, { action: 'select', force: true });
        cy.get(upload.uploadList).find('div[role="listitem"]').eq(0).should('have.text', `${file}The file pasted`);
      });
    });
  });
  context('Verify format info under upload field', function() {
    it('Should be displayed "Supported files type : Html5 Zip File ; Maximum file size : 5 MB"', function() {
      const upload = this.creative.creativePage.upload;

      cy.get(upload.info).should('have.text', 'Supported files type : Html5 ZIP FileMaximum file size : 5 MB');
    });
  });
  context('Click "OK" button after adding creative', function() {
    it('Should be Popped up success message and new creative should be displayed on listpage', function() {
      const landingUrl = this.path.MI;
      const creativeName = `${Cypress.dayjs().format('YYYYMMDD')}Html`;
      const creativePath = filePath + htmlFile;

      cy.creativeSetName('Creative Name', creativeName);
      cy.addLandingUrl('Landing Page URL', landingUrl);
      cy.uploadCreative(creativePath, 'select', htmlFile);

      cy.clickOkToVerifySuccess('1', 'SuccessAdd Creative');
      cy.url().should('not.include', '/add/richmedia');
      cy.verifyCreativeOnListPage('1', creativeName, landingUrl, 'HTML5', '300x250');
    });
  });
});