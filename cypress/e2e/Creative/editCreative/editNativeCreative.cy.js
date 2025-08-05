describe('Edit Native creative', () => {
  const nativeName = 'nativeEdit';
  const editName = 'nativeEdited';
  const headlineInput = 'We need you';
  const editHeadline = 'We need you_edited';
  const bodyInput = 'We are hiring!!';
  const editBody = 'We are hiring!!_edited';
  const advertiserInput = 'Groundhog';
  const editAdvertiser = 'Groundhog_edited';
  const actionInput = 'Go';
  const editAction = 'Go_edited';
  const imageFile = 'native_1200x627.jpg';
  const logoFile = 'logo02_129x129.png';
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
    cy.fixture('creativeSelector.json').then((creative) => {
      this.creative = creative;
      cy.visit(this.path.creative);
      cy.selectCreativeType(this.creative.type.native);
      cy.get(creative.creativePage.name.input).type(nativeName);
      cy.get(creative.creativePage.landingPageUrl.textarea).type(this.path.MI);

      cy.inputAllRequiredNativeSettungs(headlineInput, filePath + imageFile, bodyInput, advertiserInput, filePath + logoFile);
      cy.get(creative.creativePage.native.callToAction.input).type(actionInput);
      cy.get(creative.creativePage.native.preview.img).should('be.visible');
      cy.get(creative.creativePage.native.preview.logo).should('be.visible');

      cy.get(creative.creativePage.submitBtn).realClick();
      cy.url().should('not.include', '/add/native');
    });
  });
  beforeEach(function() {
    cy.visit(this.path.creative);
    cy.opencreativeSetDrawer(nativeName);
  });
  after(function() {
    cy.deleteAssets(this.path.creative, this.creative, nativeName);
    cy.logout();
  });
  context('Verify page title', function() {
    it('Title is "Edit Creative Native"', function() {
      const creative = this.creative.creativePage;

      cy.get(creative.path).should('have.text', 'CreativeEdit Creative Native');
      cy.get(creative.pageTitle).should('have.text', 'Edit Creative Native');
    });
  });
  context('Edit name', function() {
    it('Name field should shows the value that user set before and editable', function() {
      const name = this.creative.creativePage.name;
      cy.verifyCreativeOriginalSetting(name.title, 'Creative Name', name.input, nativeName, 'be.enabled');
    });
  });
  context('Edit landing url', function() {
    it('Url field should shows the value that user set before and editable', function() {
      const landingUrl = this.creative.creativePage.landingPageUrl;
      cy.verifyCreativeOriginalSetting(landingUrl.title, 'Landing Page URL', landingUrl.textarea, this.path.MI, 'be.enabled');
    });
  });
  context('Click "+" button under 3-Party Tracking Tags', function() {
    it('Should be displayed one or more textareas based on click counts and be able to input', function() {
      cy.add3PartyTrackingTag('3-Party Tracking Tag', 'Test123');
    });
  });
  context('Click "trash can" button after adding 3-Party Tracking Tag', function() {
    it('Should be removed textarea', function() {
      cy.delete3PartyTrackingTagWhenAdding();
    });
  });
  context('Edit Style Native Creative Setting', function() {
    it('Headline should shows the value that user set before and editable', function() {
      const headlines = this.creative.creativePage.native.headlines;
      cy.get(headlines.input).should('have.value', headlineInput).and('be.enabled');
    });
    it('Body should shows the value that user set before and editable', function() {
      const body = this.creative.creativePage.native.body;
      cy.get(body.textarea).should('have.value', bodyInput).and('be.enabled');
    });
    it('Advertiser should shows the value that user set before and editable', function() {
      const advertiser = this.creative.creativePage.native.advertiser;
      cy.get(advertiser.input).should('have.value', advertiserInput).and('be.enabled');
    });
    it('Action should shows the value that user set before and editable', function() {
      const action = this.creative.creativePage.native.callToAction;
      cy.get(action.input).should('have.value', actionInput).and('be.enabled');
    });
  });
  context('Verify preview after editting "Style Native Creative Setting"', function() {
    it('Should be shown on immediately', function() {
      const preview = this.creative.creativePage.native.preview;

      cy.editNativeSettings(editHeadline, editBody, editAdvertiser, editAction);

      cy.get(preview.editTitle).should('have.text', 'Preview');
      // cy.get(preview.image).toMatchImageSnapshot();
      cy.get(preview.head).should('have.text', editHeadline);
      cy.get(preview.body).should('have.text', editBody);
      cy.get(preview.advertiser).should('have.text', editAdvertiser);
      // cy.get(preview.logo).toMatchImageSnapshot();
      cy.get(preview.actionBtn).should('have.text', editAction);
    });
  });
  context('Alert window after submitting', function() {
    it('Popup message dialog window', function() {
      const creative = this.creative;
      cy.get(creative.creativePage.submitBtn).click({ force:true });
      cy.get(creative.popUpWindow.window).should('exist');

      cy.get(creative.popUpWindow.message).find('h3').should('have.text', '!! Edit caution !!');
      cy.get(creative.popUpWindow.message).find('div').should('have.text', 'Your creatives will be resubmitted for review. Confirm to proceed.');
    });
  });
  context('Click "Ok" button after editting creative', function() {
    it('Should be edited successfully and creative settings are updated on pagelist', function() {
      const preview = this.creative.creativePage.native.preview;

      cy.editNativeSettings(editHeadline, editBody, editAdvertiser, editAction);
      cy.creativeSetAndSubmit(editName, this.path.GH);
      cy.verifyCreativeOnListPage('1', editName, this.path.GH, 'Native Img', '1200x627');

      cy.get(this.creative.editBtn).realClick();
      cy.get(preview.head).should('have.text', editHeadline);
      cy.get(preview.body).should('have.text', editBody);
      cy.get(preview.advertiser).should('have.text', editAdvertiser);
      cy.get(preview.actionBtn).should('have.text', editAction);
    });
  });
});
describe('Only edit Native creative name', () => {
  const nativeName = 'Native_preAdded';
  const editName = 'Native_preAddedEdit';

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
    const creative = this.creative;

    cy.visit(this.path.creative);
    cy.get(creative.searchBar).type(nativeName);
    cy.get(creative.pageList.nameTd).eq(0).invoke('text').should('include', nativeName);
    cy.get(creative.pageList.nameTd).realHover();
    cy.get(creative.editBtn).eq(0).click({ force:true });
    cy.get(creative.creativePage.name.input).clear();
    cy.get(creative.creativePage.name.input).type(nativeName);
    cy.get(creative.creativePage.submitBtn).click({ force:true });
    cy.get(creative.popUpWindow.window).should('exist');
    cy.get(creative.popUpWindow.submitBtn).click({ force:true });

    cy.get(creative.creativePage.successMsg).should('exist').and('have.text', 'SuccessUpdate Creative');
    cy.get(creative.creativePage.successMsg).should('not.exist');
    cy.get(creative.searchBar).type(nativeName);
    cy.get(creative.pageList.loading).should('not.exist');
    cy.get(creative.pageList.nameTd).eq(0).should('have.text', nativeName);

    cy.logout();
  });
  context('Click "Ok" button after editting creative', function() {
    it('Should be edited successfully and creative settings are updated on pagelist', function() {
      const creative = this.creative;
      const list = this.creative.pageList;
      const set = this.creative.creativePage;

      cy.get(creative.searchBar).type(nativeName);
      cy.get(list.loading).should('not.exist');
      cy.get(list.nameTd).eq(0).should('have.text', nativeName);
      cy.get(list.statusTd).eq(0).invoke('text').then((status) => {
        cy.get(list.nameTd).realHover();
        cy.get(creative.editBtn).eq(0).click({ force:true });
        cy.get(set.name.input).clear();
        cy.get(set.name.input).type(editName);
        cy.get(set.submitBtn).click({ force:true });
        cy.get(creative.popUpWindow.window).should('exist');
        cy.get(creative.popUpWindow.submitBtn).click({ force:true });

        cy.get(set.successMsg).should('exist').and('have.text', 'SuccessUpdate Creative');
        cy.get(set.successMsg).should('not.exist');

        cy.get(creative.searchBar).type(editName);
        cy.get(creative.pageList.loading).should('not.exist');
        cy.get(list.nameTd).eq(0).should('have.text', editName);
        cy.get(list.statusTd).eq(0).should('have.text', status);
      });
    });
  });
});