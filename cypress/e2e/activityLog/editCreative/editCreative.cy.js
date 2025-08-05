function addCreative() {
  cy.fixture('creativeSelector.json').then(function() {
    const creativeName = 'testCreative';
    const filePath = 'cypress/fixtures/creatives/';
    const fileName = '160x600';
    const fileType = '.jpg';
    const creativePath = filePath + fileName + fileType;
    const creativeFile = fileName + fileType;
    const creativePage = this.creative.creativePage;
    const pageList = this.creative.pageList;
    const violetLandingPageUrl = this.path.MI_violet;
    const crusaderLandingPageUrl = this.path.MI;

    // add creative
    cy.selectCreativeType(this.creative.type.image);
    cy.get(creativePage.name.input).type(creativeName);
    cy.url().then((url) => {
      if (url.includes('crusader')) {
        cy.get(creativePage.landingPageUrl.textarea).type(crusaderLandingPageUrl);
      } else {
        cy.get(creativePage.landingPageUrl.textarea).type(violetLandingPageUrl);
      }
    });
    cy.uploadCreative(creativePath, 'select', creativeFile);
    cy.get(creativePage.submitBtn).click();
    cy.get('tbody > tr:nth(0)').find(pageList.nameTd).eq(0).should('have.text', `${creativeName}`);
  });
}

describe('Edit creative, browse log', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('campSelector.json').as('campaign');
    cy.fixture('creativeSelector.json').as('creative');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotest.email, account.autotest.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.creative);
    });
  });
  after(function() {
    const creativeName = 'testCreative';
    cy.deleteAssets(this.path.creative, this.creative, creativeName);
    cy.logout();
  });

  context('When edit creative and browse log', function() {
    it('Should navigate to log window and show log on top', function() {
      const creative = this.creative;
      const pageList = this.creative.pageList;
      const creativePage = this.creative.creativePage;
      const violetLandingPageUrl = this.path.MI_violet;
      const crusaderLandingPageUrl = this.path.MI;
      const creativeName = 'testCreative';
      const editCreativeName = `${creativeName}__edit`;
      const editLandingPageUrl = 'https://www.google.com';
      const thirdPartyTrackingText = 'test';

      addCreative();

      cy.get('tbody > tr:nth(0)').find(pageList.nameTd).realHover();
      cy.get(creative.editBtn).eq(0).click();

      // edit name
      cy.get(creativePage.name.input).clear().type(editCreativeName);

      // edit landingUrl
      cy.get(creativePage.landingPageUrl.textarea).then(($textArea) => {
        const fieldText = $textArea.val();

        if (fieldText === crusaderLandingPageUrl || fieldText === violetLandingPageUrl) {
          cy.get($textArea).clear().type(editLandingPageUrl);
        }
      });
      // edit 3rd party tracking tag
      cy.get(creativePage.thirdPartyTrackingTag.btn).click().then(() => {
        cy.get(creativePage.thirdPartyTrackingTag.textarea).type(thirdPartyTrackingText);
      });
      cy.get(creativePage.submitBtn).click();
      cy.get(creative.popUpWindow.submitBtn).click();

      // check log
      cy.get('tbody > tr:nth(0)').find(pageList.nameTd).realHover();
      cy.get(creative.logs).click();
      cy.wait(500);
      cy.get(creative.logWindow.content).eq(1).should('have.text', 'Update').and('exist');
      cy.get(creative.logWindow.addBtn).click();

      cy.get(creative.logWindow.nameColumn).should('have.text', `${creativeName}` + ' to ' + `${editCreativeName}`);

      cy.get(creative.logWindow.landingUrlColumn).then((urlColumn) => {
        const urlText = urlColumn.text();
        if (urlText.includes(crusaderLandingPageUrl)) {
          cy.get(urlColumn).contains(`${crusaderLandingPageUrl}` + ' to ' + editLandingPageUrl).and('exist');
        } else {
          cy.get(urlColumn).contains(`${violetLandingPageUrl}` + ' to ' + editLandingPageUrl).and('exist');
        }
      });
      cy.get(creative.logWindow.thirdPartyTrackingTagColumn).should('have.text', '[]' + ' to ' + '["test"]').and('exist');
    });
  });

  context('When edit columns to empy value in creative and browse log', function() {
    it('Should navigate to log window and show log on top', function() {
      const firstCreative = 'tbody > tr > td';
      const thirdPartyTrackingTagColumn = 'table[class="ght-descriptions-table"] > tbody > tr > td > div > p';
      const creative = this.creative;
      const pageList = this.creative.pageList;
      const creativePage = this.creative.creativePage;

      cy.visit(this.path.creative);

      cy.get(firstCreative).eq(1).realHover();
      cy.get(creative.editBtn).eq(0).click();

      // edit 3rd party tracking tag
      cy.get(creativePage.thirdPartyTrackingTag.delete).click();
      cy.get(creativePage.submitBtn).click();
      cy.get(creative.popUpWindow.submitBtn).click();

      // check log
      cy.get('tbody > tr:nth(0)').find(pageList.nameTd).realHover();
      cy.get(creative.logs).click();
      cy.wait(500);
      cy.get(creative.logWindow.content).eq(1).should('have.text', 'Update').and('exist');
      cy.get(creative.logWindow.addBtn).click();
      cy.get(thirdPartyTrackingTagColumn).should('have.text', '["test"]' + ' to ' + '[]').and('exist');
    });
  });
});