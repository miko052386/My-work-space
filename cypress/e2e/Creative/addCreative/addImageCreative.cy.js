describe('Add image creative', () => {
  const imageName = ['160x600', '300x250', '300x600', '320x50', '320x100', '320x480', '728x90'];
  const imageType = ['.jpg', '.png'];
  const filePath = 'cypress/fixtures/creatives/';
  const fileName = '160x600';
  const fileType = '.jpg';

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
    cy.selectCreativeType(this.creative.type.image);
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
    cy.deleteAssets(this.path.creative, this.creative, Cypress.dayjs().format('YYYYMMDD'));
    cy.logout();
  });
  context('Click "Image" option in dropdown menu', function() {
    it('Should be navigated "Add Image Creative" page', function() {
      cy.verifycreativePageTitle('CreativeAdd Creative Image', 'Add Creative Image');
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
  context('Upload image creative', function() {
    it('Should be shown on upload list and success message "<file name.jpg/png/gif>" ; "The file pasted"', function() {
      const creativePath = filePath + fileName + fileType;
      const creativeFile = fileName + fileType;

      cy.uploadCreative(creativePath, 'select', creativeFile);
    });
  });
  context('Click "x" on uploaded image list', function() {
    it('Uploaded image file should be removed', function() {
      const creativePath = filePath + fileName + fileType;
      const creativeFile = fileName + fileType;
      const upload = this.creative.creativePage.upload;

      cy.uploadCreative(creativePath, 'select', creativeFile);
      cy.get(upload.uploadList).find('div[role="listitem"]').eq(0).find(upload.cancel).click();
      cy.get(upload.uploadList).find('div[role="listitem"]').should('not.exist');
    });
  });
  context('If drag file and drop to upload field', function() {
    it('Should be uploaded success and displayed on upload list', function() {
      const creativePath = filePath + fileName + fileType;
      const creativeFile = fileName + fileType;

      cy.uploadCreative(creativePath, 'drag-drop', creativeFile);
    });
  });
  context('Verify format info under upload field', function() {
    it('Should be displayed "Supported files type : JPG / PNG / GIF" ; "Maximum file size : 200 KB"', function() {
      const upload = this.creative.creativePage.upload;

      cy.get(upload.info).should('have.text', 'Supported files type : JPG / PNG / GIFMaximum file size : 200 KB');
    });
  });
  context('Click "Detailed Guide Help" words', function() {
    it('Should be displayed image format table', function() {
      const adSize = this.creative.creativePage.adSizeTable;

      cy.get(adSize.abbr).click().then(() => {
        cy.get(adSize.open).should('exist');
      });
    });
  });
  context('Click "OK" button after adding creative', function() {
    it('Should be Popped up success message and new creative should be displayed on listpage', function() {
      const creativeName = `${Cypress.dayjs().format('YYYYMMDD')}Image`;
      const landingUrl = this.path.MI;
      const creativePath = filePath + fileName + fileType;
      const creativeFile = fileName + fileType;
      const creativeSize = fileName;

      cy.creativeSetName('Creative Name', creativeName);
      cy.addLandingUrl('Landing Page URL', landingUrl);
      cy.uploadCreative(creativePath, 'select', creativeFile);

      cy.clickOkToVerifySuccess('1', 'SuccessAdd Creative');
      cy.url().should('not.include', '/add/image');
      cy.verifyCreativeOnListPage('1', creativeName, landingUrl, 'Image', creativeSize);
    });
  });
  context('If upload multiple image creatives', function() {
    it('Should be uploaded success and displayed on preview section, click "OK" button then all creatives should be displayed on listpage', function() {
      const upload = this.creative.creativePage.upload;
      const landingUrl = this.path.MI;
      const creativeName = `${Cypress.dayjs().format('YYYYMMDD')}Image-multiple`;
      const list = this.creative.pageList;

      cy.creativeSetName('Creative Name', creativeName);
      cy.addLandingUrl('Landing Page URL', landingUrl);

      cy.wrap(imageType).each(function(type) {
        cy.wrap(imageName).each(function(name) {
          cy.get(upload.input).selectFile(filePath + name + type, { force: true });
          cy.get(upload.uploadList).find('div[role="listitem"]').eq(0).should('have.text', `${name + type}The file pasted`);
        });
      });

      cy.clickOkToVerifySuccess('14', 'SuccessAdd Creative');
      cy.url().should('not.include', '/add/image');
      cy.wrap(Array.from({ length:14 }, (v, k) => k + 1)).each((index) => {
        cy.get(list.table).then(($table) => {
          cy.get($table).find(`tr:nth-child(${index})>${list.nameTd}`).should('have.text', creativeName);
          cy.get($table).find(`tr:nth-child(${index})>${list.statusTd}`).should('have.text', 'Reviewing');
          cy.get($table).find(`tr:nth-child(${index})>${list.typeTd}`).should('have.text', 'Image');
          cy.get($table).find(`tr:nth-child(${index})>${list.landingUrlTd}`).should('have.text', landingUrl);
          cy.get($table).find(`tr:nth-child(${index})>${list.uploadedTimeTd}`).should('have.text', Cypress.dayjs().format('DD-MMM-YYYY'));
        });
      });
    });
  });
});