describe('Error settings for Style Native Creative Setting', () => {
  const headlinesInput = 'We need you';
  const filePath = 'cypress/fixtures/creatives/';
  const imageFile = 'native_1200x627.jpg';
  const overLimitSizeImage = 'overLimitNativeImage.gif';
  const unsupportedImage = 'videoUrl.json';
  const bodyInput = 'We are hiring!!';
  const advertiserInput = 'Groundhog';
  const logoFile = 'logo02_129x129.png';
  const smallerSizeLogo = 'smallerSizeLogo.png';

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

    cy.window().then((win) => {
      cy.stub(win, 'confirm').returns(true);
    });

    cy.visit(this.path.creative);
    cy.selectCreativeType(creative.type.native);
    cy.get(creative.creativePage.name.input).type('Test');
    cy.get(creative.creativePage.landingPageUrl.textarea).type(this.path.MI);
  });
  afterEach(function() {
    cy.url().then((url) => {
      try {
        if (url.includes('add/native')) {
          cy.get(this.creative.creativePage.cancelBtn).click();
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
    cy.logout();
  });
  context('Required fields without inputting value and Click "Ok" button', function() {
    it('Show error message "Required" under field and pop up error message "Fill Error in the form" after clicking "Ok" button', function() {
      const creativePage = this.creative.creativePage;
      const native = this.creative.creativePage.native;
      const requiredError = [native.headlines.errorStatus, native.body.errorStatus, native.advertiser.errorStatus];
      const requiredMsg = [native.headlines.errorMsg, native.body.errorMsg, native.advertiser.errorMsg];

      cy.get(creativePage.submitBtn).realClick();
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');

      cy.wrap(requiredError).each((req) => {
        cy.get(req).should('exist');
      });
      cy.wrap(requiredMsg).each((msg) => {
        cy.get(msg).should('have.text', 'Is required');
      });
    });
  });
  context('Input over text limit in Headline', function() {
    it('Show error message "Exceeds maximum character limit"', function() {
      const creativePage = this.creative.creativePage;
      const headlines = this.creative.creativePage.native.headlines;
      const imagePath = filePath + imageFile;
      const logoPath = filePath + logoFile;
      const limitText = 'Exceeds maximum character limit';

      cy.inputAllRequiredNativeSettungs(limitText, imagePath, bodyInput, advertiserInput, logoPath);
      cy.get(creativePage.submitBtn).realClick();

      cy.get(headlines.errorStatus).should('exist');
      cy.get(headlines.errorMsg).should('have.text', limitText);
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Input over text limit in Body', function() {
    it('Show error message "Exceeds maximum character limit"', function() {
      const creativePage = this.creative.creativePage;
      const imagePath = filePath + imageFile;
      const body = this.creative.creativePage.native.body;
      const logoPath = filePath + logoFile;
      const limitText = 'Exceeds maximum character limit';

      cy.inputAllRequiredNativeSettungs(headlinesInput, imagePath, limitText + limitText + limitText + limitText, advertiserInput, logoPath);
      cy.get(creativePage.submitBtn).realClick();

      cy.get(body.errorStatus).should('exist');
      cy.get(body.errorMsg).should('have.text', limitText);
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Input over text limit in Advertiser', function() {
    it('Show error message "Exceeds maximum character limit"', function() {
      const creativePage = this.creative.creativePage;
      const imagePath = filePath + imageFile;
      const advertiser = this.creative.creativePage.native.advertiser;
      const logoPath = filePath + logoFile;
      const limitText = 'Exceeds maximum character limit';

      cy.inputAllRequiredNativeSettungs(headlinesInput, imagePath, bodyInput, limitText, logoPath);
      cy.get(creativePage.submitBtn).realClick();

      cy.get(advertiser.errorStatus).should('exist');
      cy.get(advertiser.errorMsg).should('have.text', limitText);
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Input over text limit in Call to action', function() {
    it('Show error message "Exceeds maximum character limit"', function() {
      const creativePage = this.creative.creativePage;
      const imagePath = filePath + imageFile;
      const logoPath = filePath + logoFile;
      const action = this.creative.creativePage.native.callToAction;
      const limitText = 'Exceeds maximum character limit';

      cy.inputAllRequiredNativeSettungs(headlinesInput, imagePath, bodyInput, advertiserInput, logoPath);
      cy.get(action.input).type(limitText);
      cy.get(creativePage.submitBtn).realClick();

      cy.get(action.errorStatus).should('exist');
      cy.get(action.errorMsg).should('have.text', limitText);
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Without uploading image file', function() {
    it('Pop up a message "Fill Error in the form", upload field is Highlighted in red', function() {
      const creativePage = this.creative.creativePage;
      const native = this.creative.creativePage.native;
      const headlines = this.creative.creativePage.native.headlines;
      const body = this.creative.creativePage.native.body;
      const advertiser = this.creative.creativePage.native.advertiser;
      const logo = this.creative.creativePage.native.logo;
      const logoPath = filePath + logoFile;

      cy.get(headlines.input).type(headlinesInput);
      cy.get(body.textarea).type(bodyInput);
      cy.get(advertiser.input).type(advertiserInput);
      cy.get(logo.input).selectFile(logoPath, { force:true });
      cy.get(creativePage.submitBtn).realClick();

      cy.get(native.image.errorStatus).should('exist');
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Upload over limit file size', function() {
    it('Show an error message "The file size exceeds the upload limit."', function() {
      const creativePage = this.creative.creativePage;
      const image = this.creative.creativePage.native.image;
      const imagePath = filePath + overLimitSizeImage;
      const logoPath = filePath + logoFile;

      cy.inputAllRequiredNativeSettungs(headlinesInput, imagePath, bodyInput, advertiserInput, logoPath);
      cy.get(image.errorMsg).should('have.text', 'The file size exceeds the upload limit.');

      cy.get(creativePage.submitBtn).realClick();
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Upload unsupported file type', function() {
    it('Show a error message "The file format is not supported for upload."', function() {
      const creativePage = this.creative.creativePage;
      const image = this.creative.creativePage.native.image;
      const imagePath = filePath + unsupportedImage;
      const logoPath = filePath + logoFile;

      cy.inputAllRequiredNativeSettungs(headlinesInput, imagePath, bodyInput, advertiserInput, logoPath);
      cy.get(image.errorMsg).should('have.text', 'The file format is not supported for upload.');

      cy.get(creativePage.submitBtn).realClick();
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Without uploading logo file', function() {
    it('Pop up a message "Fill Error in the form", Upload field is Highlighted in red"', function() {
      const creativePage = this.creative.creativePage;
      const native = this.creative.creativePage.native;
      const headlines = this.creative.creativePage.native.headlines;
      const image = this.creative.creativePage.native.image;
      const imagePath = filePath + unsupportedImage;
      const body = this.creative.creativePage.native.body;
      const advertiser = this.creative.creativePage.native.advertiser;

      cy.get(headlines.input).type(headlinesInput);
      cy.get(image.input).selectFile(imagePath, { force:true });
      cy.get(body.textarea).type(bodyInput);
      cy.get(advertiser.input).type(advertiserInput);
      cy.get(creativePage.submitBtn).realClick();

      cy.get(native.logo.errorStatus).should('exist');
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Upload not square logo file', function() {
    it('Show an error message "Logo must be square"', function() {
      const creativePage = this.creative.creativePage;
      const imagePath = filePath + imageFile;
      const logo = this.creative.creativePage.native.logo;
      const logoPath = filePath + imageFile;

      cy.inputAllRequiredNativeSettungs(headlinesInput, imagePath, bodyInput, advertiserInput, logoPath);
      cy.get(logo.errorText).should('have.text', 'Upload the file must be square');

      cy.get(creativePage.submitBtn).click();
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Upload lower limit file size (lower than 100x100)', function() {
    it('Show a message "height must be greater than 100" ; "width must be greater than 100"', function() {
      const creativePage = this.creative.creativePage;
      const imagePath = filePath + imageFile;
      const logo = this.creative.creativePage.native.logo;
      const logoPath = filePath + smallerSizeLogo;

      cy.inputAllRequiredNativeSettungs(headlinesInput, imagePath, bodyInput, advertiserInput, logoPath);
      cy.get(logo.errorText).should('have.text', 'Upload the file height must be greater than 100');

      cy.get(creativePage.submitBtn).realClick();
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Upload unsupported logo file type', function() {
    it('Show a error message "The file format is not supported for upload."', function() {
      const creativePage = this.creative.creativePage;
      const imagePath = filePath + imageFile;
      const logo = this.creative.creativePage.native.logo;
      const logoPath = filePath + unsupportedImage;

      cy.inputAllRequiredNativeSettungs(headlinesInput, imagePath, bodyInput, advertiserInput, logoPath);
      cy.get(logo.errorText).should('have.text', 'The file format is not supported for upload.');

      cy.get(creativePage.submitBtn).realClick();
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Upload over limit logo file size', function() {
    it('Show a error message "The file size exceeds the upload limit."', function() {
      const creativePage = this.creative.creativePage;
      const imagePath = filePath + imageFile;
      const logo = this.creative.creativePage.native.logo;
      const logoPath = filePath + overLimitSizeImage;

      cy.inputAllRequiredNativeSettungs(headlinesInput, imagePath, bodyInput, advertiserInput, logoPath);
      cy.get(logo.errorText).should('have.text', 'The file size exceeds the upload limit.');

      cy.get(creativePage.submitBtn).realClick();
      cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
});
