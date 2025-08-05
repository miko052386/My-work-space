describe('Add Video creative', () => {
  const fileName = '300x250-26 s.mp4';
  const fileName2 = '1280x720-18 s.mp4';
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
    cy.selectCreativeType(this.creative.type.video);
  });
  afterEach(function() {
    cy.url().then((url) => {
      try {
        if (url.includes('/add/video')) {
          cy.get(this.creative.creativePage.cancelBtn).realClick();
          cy.get(this.creative.addBtn).should('be.visible');
          cy.url().should('not.include', 'add/video');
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
  context('Click "Video" option in dropdown menu', function() {
    it('Should be navigated "Add Video Creative" page', function() {
      cy.verifycreativePageTitle('CreativeAdd Creative Video', 'Add Creative Video');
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
    it('Has a drag and drop field and a upload button', function() {
      cy.verifyUploadSection();
    });
  });
  context('Upload video creative', function() {
    it('Should be shown on upload list and success message "<file name.mp4>" ; "The file pasted"', function() {
      const creativePath = filePath + fileName;
      const creativeFile = fileName;

      cy.uploadCreative(creativePath, 'select', creativeFile);
    });
  });
  context('Click "x" on uploaded video list', function() {
    it('Uploaded video file should be removed', function() {
      const creativePath = filePath + fileName;
      const creativeFile = fileName;
      const upload = this.creative.creativePage.upload;

      cy.uploadCreative(creativePath, 'select', creativeFile);
      cy.get(upload.uploadList).find('div[role="listitem"]').eq(0).find(upload.cancel).click();
      cy.get(upload.uploadList).find('div[role="listitem"]').should('not.exist');
    });
  });
  context('If drag file and drop to upload field', function() {
    it('Should be uploaded successfully', function() {
      const creativePath = filePath + fileName;
      const creativeFile = fileName;

      cy.uploadCreative(creativePath, 'drag-drop', creativeFile);
    });
  });
  context('If upload multiple video files', function() {
    it('Should be uploaded successfully', function() {
      const upload = this.creative.creativePage.upload;
      const fileArr = [fileName, fileName2];

      cy.wrap(fileArr).each(function(file) {
        cy.get(upload.input).selectFile(filePath + file, { action: 'select', force: true });
        cy.get(upload.uploadList).find('div[role="listitem"]').eq(0).should('have.text', `${file}The file pasted`);
      });
    });
  });
  context('Verify format info under upload field', function() {
    it('Should be displayed "Supported files type : MP4" ; "Maximum file size : 10 MB"', function() {
      const upload = this.creative.creativePage.upload;

      cy.get(upload.info).should('have.text', 'Supported files type : MP4Maximum file size : 10 MB');
    });
  });
  context('Click "OK" button after adding creative', function() {
    it('Should be Popped up success message and new creative should be displayed on listpage', function() {
      const creativeName = `${Cypress.dayjs().format('YYYYMMDD')}Video_upload`;
      const landingUrl = this.path.MI;

      const creativePath = filePath + fileName;
      const videoSize = fileName.substring(0, fileName.indexOf('-'));
      const creativeFile = fileName;
      const videoLength = fileName.substring(fileName.indexOf('-') + 1, fileName.indexOf('.'));
      const creativeSize = videoSize + videoLength;

      cy.creativeSetName('Creative Name', creativeName);
      cy.addLandingUrl('Landing Page URL', landingUrl);
      cy.uploadCreative(creativePath, 'select', creativeFile);

      cy.clickOkToVerifySuccess('1', 'SuccessAdd Creative');
      cy.url().should('not.include', '/add/video');
      cy.verifyCreativeOnListPage('1', creativeName, landingUrl, 'Video', creativeSize);
    });
  });
});
