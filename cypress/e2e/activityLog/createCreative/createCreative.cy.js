describe('Create creative, browse log', () => {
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

  context('When create creative and browse log', function() {
    it('Should navigate to log window and show log on top', function() {
      const creative = this.creative;
      const creativePage = this.creative.creativePage;
      const pageList = this.creative.pageList;
      const violetLandingPageUrl = this.path.MI_violet;
      const crusaderLandingPageUrl = this.path.MI;
      const creativeName = 'testCreative';
      const filePath = 'cypress/fixtures/creatives/';
      const fileName = '160x600';
      const fileType = '.jpg';
      const creativePath = filePath + fileName + fileType;
      const creativeFile = fileName + fileType;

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
      cy.get('tbody > tr:nth(0)').find(pageList.nameTd).realHover();
      cy.wait(500);
      cy.get(creative.logs).realClick();
      cy.get(creative.logWindow.content).eq(1).should('have.text', 'Add').and('exist');
      cy.get(creative.logWindow.addBtn).click();
      cy.get(creative.logWindow.nameColumn).should('have.text', '   to ' + `${creativeName}`).and('exist');
    });
  });
});