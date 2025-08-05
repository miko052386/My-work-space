describe('Edit Html creative', () => {
  const htmlName = 'htmlEdit';
  const editName = 'htmlEdited';
  const creativeFile = 'GT_creative.zip';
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
      cy.selectCreativeType(this.creative.type.html5);
      cy.creativeSetName('Creative Name', htmlName);
      cy.addLandingUrl('Landing Page URL', this.path.MI);
      cy.uploadCreative(filePath, 'select', creativeFile);
      cy.clickOkToVerifySuccess('1', 'SuccessAdd Creative');
    });
  });
  beforeEach(function() {
    cy.visit(this.path.creative);
    cy.opencreativeSetDrawer(htmlName);
  });
  after(function() {
    cy.deleteAssets(this.path.creative, this.creative, htmlName);
    cy.logout();
  });
  context('Verify page title', function() {
    it('Title is "Edit Creative HTML5"', function() {
      const creative = this.creative.creativePage;

      cy.get(creative.path).should('have.text', 'CreativeEdit Creative HTML5');
      cy.get(creative.pageTitle).should('have.text', 'Edit Creative HTML5');
    });
  });
  context('Edit name', function() {
    it('Name field should shows the value that user set before and editable', function() {
      const name = this.creative.creativePage.name;
      cy.verifyCreativeOriginalSetting(name.title, 'Creative Name', name.input, htmlName, 'be.enabled');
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
  context('Verify preview', function() {
    it('Should be previewed image and can not editable', function() {
      // cy.intercept(/imgbin-computer-background/).as('html');
      // cy.wait('@html');
      cy.verifyEditingCreativePreview('embed[src$=html]');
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
      cy.creativeSetAndSubmit(editName, this.path.GH);
      cy.get(this.creative.searchBar).type(htmlName);
      cy.get(this.creative.pageList.loading).should('not.exist');
      cy.verifyCreativeOnListPage('1', editName, this.path.GH, 'HTML5', '300x250');
    });
  });
});
describe('Only edit Html creative name', () => {
  const htmlName = 'Html_preAdded';
  const editName = 'Html_preAddedEdit';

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
    cy.get(creative.searchBar).type(htmlName);
    cy.get(creative.pageList.nameTd).eq(0).invoke('text').should('include', htmlName);
    cy.get(creative.pageList.nameTd).realHover();
    cy.get(creative.editBtn).eq(0).click({ force:true });
    cy.get(creative.creativePage.name.input).clear();
    cy.get(creative.creativePage.name.input).type(htmlName);
    cy.get(creative.creativePage.submitBtn).click({ force:true });
    cy.get(creative.popUpWindow.window).should('exist');
    cy.get(creative.popUpWindow.submitBtn).click({ force:true });

    cy.get(creative.creativePage.successMsg).should('exist').and('have.text', 'SuccessUpdate Creative');
    cy.get(creative.creativePage.successMsg).should('not.exist');
    cy.get(creative.searchBar).type(htmlName);
    cy.get(creative.pageList.loading).should('not.exist');
    cy.get(creative.pageList.nameTd).eq(0).should('have.text', htmlName);

    cy.logout();
  });
  context('Click "Ok" button after editting creative', function() {
    it.only('Should be edited successfully and creative settings are updated on pagelist', function() {
      const creative = this.creative;
      const list = this.creative.pageList;
      const set = this.creative.creativePage;

      cy.get(creative.searchBar).type(htmlName);
      cy.get(list.loading).should('not.exist');
      cy.get(list.nameTd).eq(0).should('have.text', htmlName);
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
        cy.get(list.loading).should('not.exist');
        cy.get(list.nameTd).eq(0).should('have.text', editName);
        cy.get(list.statusTd).eq(0).should('have.text', status);
      });
    });
  });
});