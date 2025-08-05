describe('Creative management', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('brandSelector.json').as('brand');
    cy.fixture('creativeSelector.json').as('creative');
    cy.fixture('creativeManagementSelector.json').as('creativeManagement');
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
      cy.visit(this.path.creativeManagement);
    });
  });
  after(function() {
    const creativeNames = ['testImgCreative', 'testVideoCreative', 'testH5Creative', 'testNativeCreative'];
    creativeNames.forEach((creativeName) => {
      cy.deleteAssets(this.path.creative, this.creative, creativeName);
    });
    cy.logout();
  });

  context('When browsing creative management page', function() {
    it('should show list title', function() {
      const pageList = this.creativeManagement.pageList;

      cy.get(pageList.creativeName).eq(1).contains('Creative Name').should('exist');
      cy.get(pageList.status).eq(2).contains('Status').should('exist');
      cy.get(pageList.type).eq(3).contains('Type').should('exist');
      cy.get(pageList.size).eq(4).contains('Size').should('exist');
      cy.get(pageList.landingPageUrl).eq(5).contains('Landing Page URL').should('exist');
      cy.get(pageList.uploadedTime).eq(6).contains('Uploaded Time').should('exist');
    });
  });

  context('When browsing image creative in list', function() {
    it('creative has been uploaded should show in list', function() {
      const creativeManagement = this.creativeManagement;
      const creativeName = 'testImgCreative';
      const filePath = 'cypress/fixtures/creatives/';
      const fileName = '160x600';
      const fileType = '.jpg';

      function addImgCreative(creativeName, filePath, fileName, fileType) {
        cy.fixture('creativeSelector.json').then(function() {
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

      cy.visit(this.path.creative);
      addImgCreative(creativeName, filePath, fileName, fileType);

      cy.fixture('path.json').then((path) => {
        this.path = path;
        cy.visit(this.path.creativeManagement);
      });
      cy.get(creativeManagement.creativeList.name).eq(1).contains(creativeName).should('exist');
    });
  });

  context('When browsing video creative in list', function() {
    it('creative has been uploaded should show in list', function() {
      const creativeManagement = this.creativeManagement;
      const creativeName = 'testVideoCreative';
      const filePath = 'cypress/fixtures/creatives/';
      const videofileName = '426x240-26 s';
      const videofileType = '.mp4';

      function addVideoCreative(creativeName, filePath, videofileName, videofileType) {
        cy.fixture('creativeSelector.json').then(function() {
          const creativePath = filePath + videofileName + videofileType;
          const creativeFile = videofileName + videofileType;
          const creativePage = this.creative.creativePage;
          const pageList = this.creative.pageList;
          const violetLandingPageUrl = this.path.MI_violet;
          const crusaderLandingPageUrl = this.path.MI;

          // add creative
          cy.selectCreativeType(this.creative.type.video);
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

      cy.visit(this.path.creative);
      addVideoCreative(creativeName, filePath, videofileName, videofileType);

      cy.fixture('path.json').then((path) => {
        this.path = path;
        cy.visit(this.path.creativeManagement);
      });
      cy.get(creativeManagement.creativeList.name).eq(1).contains(creativeName).should('exist');
    });
  });

  context('When browsing html5 creative in list', function() {
    it('creative has been uploaded should show in list', function() {
      const creativeManagement = this.creativeManagement;
      const creativeName = 'testH5Creative';
      const filePath = 'cypress/fixtures/creatives/';
      const h5FileName = 'GT_creative';
      const h5FileType = '.zip';

      function addH5Creative(creativeName, filePath, h5FileName, h5FileType) {
        cy.fixture('creativeSelector.json').then(function() {
          const creativePath = filePath + h5FileName + h5FileType;
          const creativeFile = h5FileName + h5FileType;
          const creativePage = this.creative.creativePage;
          const pageList = this.creative.pageList;
          const violetLandingPageUrl = this.path.MI_violet;
          const crusaderLandingPageUrl = this.path.MI;

          // add creative
          cy.selectCreativeType(this.creative.type.html5);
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

      cy.visit(this.path.creative);
      addH5Creative(creativeName, filePath, h5FileName, h5FileType);

      cy.fixture('path.json').then((path) => {
        this.path = path;
        cy.visit(this.path.creativeManagement);
      });
      cy.get(creativeManagement.creativeList.name).eq(1).contains(creativeName).should('exist');
    });
  });

  context('When browsing native creative in list', function() {
    it('creative has been uploaded should show in list', function() {
      const creativeManagement = this.creativeManagement;
      const nativeCreativeName = 'testNativeCreative';
      const filePath = 'cypress/fixtures/creatives/';
      const imageFile = 'native_1200x627.jpg';
      const logoFile = 'logo02_129x129.png';
      const logoPath = filePath + logoFile;
      const imagePath = filePath + imageFile;

      function addNativeCreative(nativeCreativeName, imagePath, logoPath) {
        cy.fixture('creativeSelector.json').then(function() {
          cy.fixture('creativeSelector.json').then((creative) => {
            const creativePage = this.creative.creativePage;
            const pageList = this.creative.pageList;
            const violetLandingPageUrl = this.path.MI_violet;
            const crusaderLandingPageUrl = this.path.MI;
            const headlines = creative.creativePage.native.headlines;
            const image = creative.creativePage.native.image;
            const body = creative.creativePage.native.body;
            const advertiser = creative.creativePage.native.advertiser;
            const logo = creative.creativePage.native.logo;
            const headlinesInput = 'We need you';
            const bodyInput = 'We are hiring!!';
            const advertiserInput = 'Groundhog';

            // add creative
            cy.selectCreativeType(this.creative.type.native);
            cy.get(creativePage.name.input).type(nativeCreativeName);
            cy.url().then((url) => {
              if (url.includes('crusader')) {
                cy.get(creativePage.landingPageUrl.textarea).type(crusaderLandingPageUrl);
              } else {
                cy.get(creativePage.landingPageUrl.textarea).type(violetLandingPageUrl);
              }
            });

            cy.get(image.input).selectFile(imagePath, { force:true });
            cy.get(logo.input).scrollIntoView().selectFile(logoPath, { force: true });
            cy.get(headlines.input).type(headlinesInput);
            cy.get(advertiser.input).type(advertiserInput);
            cy.get(body.textarea).type(bodyInput);

            cy.get(creativePage.submitBtn).click({ force: true });
            cy.get('tbody > tr:nth(0)').find(pageList.nameTd).eq(0).should('have.text', `${nativeCreativeName}`);
          });
        });
      }

      cy.visit(this.path.creative);

      addNativeCreative(nativeCreativeName, imagePath, logoPath);

      cy.fixture('path.json').then((path) => {
        this.path = path;
        cy.visit(this.path.creativeManagement);
      });
      cy.get(creativeManagement.creativeList.name).eq(1).contains(nativeCreativeName).should('exist');
    });
  });

  context('When filtering creative', function() {
    it('creative should show in list', function() {
      const creativeManagement = this.creativeManagement;
      const pageList = this.creativeManagement.pageList;
      const imgCreativeName = 'testImgCreative';
      const videoCreativeName = 'testVideoCreative';
      const h5CreativeName = 'testH5Creative';
      const nativeCreativeName = 'testNativeCreative';

      cy.fixture('path.json').then((path) => {
        this.path = path;
        cy.visit(this.path.creativeManagement);
      });
      cy.get(pageList.filter.input).click().then(() => {
        cy.get(pageList.filter.image).eq(0).click().then(() => {
          cy.get(creativeManagement.creativeList.name).eq(1).contains(imgCreativeName).should('exist');
        });
        cy.get(pageList.filter.input).click().then(() => {
          cy.get(pageList.filter.video).eq(1).click().then(() => {
            cy.get(creativeManagement.creativeList.name).eq(1).contains(videoCreativeName).should('exist');
          });
        });
        cy.get(pageList.filter.input).click().then(() => {
          cy.get(pageList.filter.html5).eq(2).click().then(() => {
            cy.get(creativeManagement.creativeList.name).eq(1).contains(h5CreativeName).should('exist');
          });
        });
        cy.get(pageList.filter.input).click().then(() => {
          cy.get(pageList.filter.native).eq(3).click().then(() => {
            cy.get(creativeManagement.creativeList.name).eq(1).contains(nativeCreativeName).should('exist');
          });
        });
      });
    });
  });
});