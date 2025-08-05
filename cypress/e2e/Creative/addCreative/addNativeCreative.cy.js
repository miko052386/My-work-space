describe('Add Native creative', () => {
  const headlinesInput = 'We need you';
  const filePath = 'cypress/fixtures/creatives/';
  const imageFile = 'native_1200x627.jpg';
  const imageFile2 = 'native_600x600.jpg';
  const imageSize = '1200x627';
  const bodyInput = 'We are hiring!!';
  const advertiserInput = 'Groundhog';
  const logoFile = 'logo02_129x129.png';
  const actionInput = 'Go';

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
    cy.selectCreativeType(this.creative.type.native);
  });
  afterEach(function() {
    cy.url().then((url) => {
      try {
        if (url.includes('add/native')) {
          cy.get(this.creative.creativePage.cancelBtn).click();
          cy.get(this.creative.addBtn).should('be.visible');
          cy.url().should('not.include', 'add/native');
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
  context('Click "Native" option in dropdown menu', function() {
    it('Should be navigated to "Add Native Creative" page', function() {
      cy.url().should('include', 'add/native');
      cy.get(this.creative.creativePage.path).should('have.text', 'CreativeAdd Native Creative');
      cy.get(this.creative.creativePage.pageTitle).should('have.text', 'Add Native Creative');
    });
  });
  context('Input creative and landing url', function() {
    it('Name should be able to input', function() {
      const name = this.creative.creativePage.name;

      cy.get(name.title).should('have.text', 'Creative Name');
      cy.get(name.input).type('Test123');
      cy.get(name.input).should('have.value', 'Test123');
    });
    it('Url should be able to input and has placeholder - https://', function() {
      const url = this.creative.creativePage.landingPageUrl;

      cy.get(url.title).should('have.text', 'Landing Page URL');
      cy.get(url.textarea).should('have.attr', 'placeholder', 'https://');
      cy.get(url.textarea).type(this.path.MI);
      cy.get(url.textarea).should('have.value', this.path.MI);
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
  context('Style Native Creative Setting - Headlines', function() {
    it('Title is "Headlines", input includes placeholder:"Show your headline!" and 25 character limit', function() {
      const headlines = this.creative.creativePage.native.headlines;
      cy.verifynativeSetSettingsTextField(headlines.title, 'Headlines', headlines.input, 'Show your headline!', headlines.textLimit, '25');
    });
    it('Input Headlines should have value and the length of Headlines is correct', function() {
      const headlines = this.creative.creativePage.native.headlines;
      cy.verifynativeSetSettingsInput(headlines.input, headlinesInput, headlines.textLimit, '25');
    });
    it('Preview section should be shown immediately when inputting Headlines', function() {
      const headlines = this.creative.creativePage.native.headlines;
      const preview = this.creative.creativePage.native.preview;
      cy.verifynativeSetSettingsPreview(headlines.input, headlinesInput, preview.head);
    });
  });
  context('Style Native Creative Setting - Image', function() {
    it('Title is "Upload Main Images", fields includes "Browse" button can upload file', function() {
      const image = this.creative.creativePage.native.image;
      cy.get(image.title).should('have.text', 'Upload Main Images');
      cy.get(image.browse).should('have.text', 'browse');
    });
    it('Upload image should be shown on list and preview section', function() {
      const image = this.creative.creativePage.native.image;
      const preview = this.creative.creativePage.native.preview;
      const imagePath = filePath + imageFile;

      cy.get(image.input).selectFile(imagePath, { force:true });
      cy.get(image.uploadList).find('div[role="listitem"]').should('have.text', `${imageFile}The file pasted`);
      cy.get(preview.img).then((img) => {
        cy.get(img).should('be.visible');
      });
    });
    it('Upload multiple images should be shown on list and preview section', function() {
      const image = this.creative.creativePage.native.image;
      const preview = this.creative.creativePage.native.preview;
      const fileArr = [imageFile, imageFile2];

      cy.wrap(fileArr).each(function(file) {
        cy.get(image.input).selectFile(filePath + file, { action: 'select', force: true });
        cy.get(image.uploadList).find('div[role="listitem"]').eq(0).should('have.text', `${file}The file pasted`);
      });
      cy.get(preview.img).then((img) => {
        cy.get(img).should('be.visible');
        cy.get(img).invoke('attr', 'title').should('equal', imageFile2);
        cy.get(preview.rightRow).click();
        cy.get(img).invoke('attr', 'title').should('equal', imageFile);
      });
    });
    it('Format info should be shown under upload button', function() {
      const image = this.creative.creativePage.native.image;
      cy.get(image.info).should('have.text', 'Supported files type : JPG / PNG / GIFMaximum file size : 1 MBImage size: 1200x627px or 600x600px* Ad sizes will be adjusted to fit various layouts by publishers.');
    });
  });
  context('Style Native Creative Setting - Body', function() {
    it('Title is "Body Content Descriptions", textarea has placeholder:"Describe your amazing idea and show it to your audience!" and 90 character limit', function() {
      const body = this.creative.creativePage.native.body;
      cy.verifynativeSetSettingsTextField(body.title, 'Body Content Descriptions', body.textarea, 'Describe your amazing idea and show it to your audience!', body.textLimit, '90');
    });
    it('Input Body should have value and the length of Body is correct', function() {
      const body = this.creative.creativePage.native.body;
      cy.verifynativeSetSettingsInput(body.textarea, bodyInput, body.textLimit, '90');
    });
    it('Preview section should be shown immediately when inputting Body', function() {
      const body = this.creative.creativePage.native.body;
      const preview = this.creative.creativePage.native.preview;
      cy.verifynativeSetSettingsPreview(body.textarea, bodyInput, preview.body);
    });
  });
  context('Style Native Creative Setting - Advertiser', function() {
    it('Title is "Advertiser", input has placeholder:"This Business Advertiser" and 25 character limit', function() {
      const advertiser = this.creative.creativePage.native.advertiser;
      cy.verifynativeSetSettingsTextField(advertiser.title, 'Advertiser', advertiser.input, 'This Business Advertiser', advertiser.textLimit, '25');
    });
    it('Input Advertiser should have value and the length of Advertiser is correct', function() {
      const advertiser = this.creative.creativePage.native.advertiser;
      cy.verifynativeSetSettingsInput(advertiser.input, advertiserInput, advertiser.textLimit, '25');
    });
    it('Preview section should be shown immediately when inputting Headlines', function() {
      const advertiser = this.creative.creativePage.native.advertiser;
      const preview = this.creative.creativePage.native.preview;
      cy.verifynativeSetSettingsPreview(advertiser.input, advertiserInput, preview.advertiser);
    });
  });
  context('Style Native Creative Setting - Logo', function() {
    it('Title is "Upload Logo", and upload button exists', function() {
      const logo = this.creative.creativePage.native.logo;

      cy.get(logo.title).should('have.text', 'Upload Logo');
      cy.get(logo.uploadBtn).should('exist').and('have.text', 'Upload');
    });
    it('Upload logo should be shown on preview section and size is correct', function() {
      const logo = this.creative.creativePage.native.logo;
      const preview = this.creative.creativePage.native.preview;
      const logoPath = filePath + logoFile;

      cy.get(logo.input).selectFile(logoPath, { force:true });
      cy.get(preview.logo).then((logo) => {
        cy.get(logo).should('be.visible');
      });
    });
    it('Format info should be shown under upload button', function() {
      const logo = this.creative.creativePage.native.logo;
      cy.get(logo.info).should('have.text', 'Supported files type : JPG / PNG / GIFMaximum file size : 200 KBMinimum image size: 128x128 px (must be square)');
    });
  });
  context('Style Native Creative Setting - Call to action', function() {
    it('Title is "Call to action Descriptions", input has placeholder:"Call to action Descriptions" and 15 character limit', function() {
      const action = this.creative.creativePage.native.callToAction;

      cy.verifynativeSetSettingsTextField(action.title, 'Call to action Content', action.input, 'Call to action Descriptions', action.textLimit, '15');
    });
    it('Input action content should have value and the length of action content is correct', function() {
      const action = this.creative.creativePage.native.callToAction;

      cy.verifynativeSetSettingsInput(action.input, actionInput, action.textLimit, '15');
    });
    it('Preview section should be shown immediately when inputting action content', function() {
      const action = this.creative.creativePage.native.callToAction;
      const preview = this.creative.creativePage.native.preview;

      cy.verifynativeSetSettingsPreview(action.input, actionInput, preview.actionBtn);
    });
  });
  context('Click "OK" button after adding creative', function() {
    it('Should be Popped up success message and new creative should be displayed on listpage', function() {
      const creativeName = `${Cypress.dayjs().format('YYYYMMDD')}Native`;
      const landingUrl = this.path.MI;
      const imagePath = filePath + imageFile;
      const logoPath = filePath + logoFile;
      const creativePage = this.creative.creativePage;
      const native = this.creative.creativePage.native;

      cy.get(creativePage.name.input).type(creativeName);
      cy.get(creativePage.landingPageUrl.textarea).type(landingUrl);

      cy.inputAllRequiredNativeSettungs(headlinesInput, imagePath, bodyInput, advertiserInput, logoPath);
      cy.get(native.callToAction.input).type(actionInput);
      cy.get(native.preview.img).should('be.visible');
      cy.get(native.preview.logo).should('be.visible');

      cy.get(creativePage.submitBtn).realClick();
      cy.url().should('not.include', 'add/native');
      cy.get(creativePage.successMsg).should('exist').and('have.text', 'SuccessAdd Creative');
      cy.verifyCreativeOnListPage('1', creativeName, landingUrl, 'Native Img', imageSize);
    });
  });
});