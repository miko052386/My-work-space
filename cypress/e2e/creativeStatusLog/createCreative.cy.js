const currentDate = new Date();
const year = currentDate.getFullYear();
const month = currentDate.toLocaleString('default', { month: 'short' }); // Short month name (e.g., "Dec")
const day = String(currentDate.getDate()).padStart(2, '0'); // Ensure 2-digit day
const todaysDate = `${day}-${month}-${year}`;

describe('Creative status log', () => {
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
      cy.visit(this.path.creative);
    });
  });
  after(function() {
    const creativeName = 'testImgCreative';
    cy.deleteAssets(this.path.creative, this.creative, creativeName);
    cy.logout();
  });

  context('When creative is created', function() {
    it('status log should show "Created AD"', function() {
      const pageList = this.creative.pageList;
      const creativeName = 'testImgCreative';
      const filePath = 'cypress/fixtures/creatives/';
      const fileName = '160x600';
      const fileType = '.jpg';
      const status = 'div[class="ant-timeline-item-content"]:nth(1)>div';
      const date = 'div[class="ant-timeline-item-content"]:nth(1)>i';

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

      // click to view status log
      cy.get('tr>td').eq(1).contains(creativeName).then(() => {
        cy.get('td').eq(2).click();
      });
      cy.get(pageList.statusLog).find('[class="ant-modal-body"]>div>ul>li').eq(1).then(() => {
        cy.get(status).contains('Created AD').should('exist');
        cy.get(date).contains(todaysDate).should('exist');
      });
    });
  });

  context('When creative status is "Reviewing"', function() {
    it('status log should show "Reviewing"', function() {
      const pageList = this.creative.pageList;
      const creativeName = 'testImgCreative';
      const status = 'div[class="ant-timeline-item-content"]:nth(0)';
      const date = 'div[class="ant-timeline-item-content"]:nth(0)>i';

      // click status log
      cy.get('tr>td').eq(1).contains(creativeName).then(() => {
        cy.get('td').eq(2).click();
      });
      // assert log is reviewing
      cy.get(pageList.statusLog).find('[class="ant-modal-body"]>div>ul>li').eq(0).then(() => {
        cy.get(status).contains('Reviewing').should('exist');
        cy.get(date).contains(todaysDate).should('exist');
      });
    });
  });

  context('When creative status is "Pending"', function() {
    it('status log should show "Pending"', function() {
      const pageList = this.creative.pageList;
      const creative = this.creative;
      const creativeManagement = this.creativeManagement;
      const creativeName = 'testImgCreative';
      const status = 'div[class="ant-timeline-item-content"]:nth(0)';
      const date = 'div[class="ant-timeline-item-content"]:nth(0)>i';

      // review creative
      cy.get(creative.searchBar).type(creativeName);
      cy.wait(500);
      cy.get('tr').find('td').eq(0).click();
      cy.get(creative.reviewBtn).click();
      cy.get(creative.popUpWindow.submitBtn).click();

      // visit creative management page
      cy.fixture('path.json').then((path) => {
        this.path = path;
        cy.visit(this.path.creativeManagement);
      });

      // submit creative
      cy.get(creativeManagement.search).type(creativeName);
      cy.wait(1000);
      cy.get('tr').find('td').eq(0).click();
      cy.get(creativeManagement.submitBtn).eq(0).click();
      cy.get(creativeManagement.popupWindow.submitBtn).eq(1).click();
      cy.wait(1000);

      // visit creative page
      cy.fixture('path.json').then((path) => {
        this.path = path;
        cy.visit(this.path.creative);
      });

      cy.get(creative.searchBar).type(creativeName);
      cy.wait(1000);
      // click status log
      cy.get('tr>td').eq(1).contains(creativeName).then(() => {
        cy.get('td').eq(2).click();
      });
      // assert log is pending
      cy.get(pageList.statusLog).find('[class="ant-modal-body"]>div>ul>li').eq(0).then(() => {
        cy.get(status).contains('Pending').should('exist');
        cy.get(date).contains(todaysDate).should('exist');
      });
    });
  });

  context('When creative status is "Rejected"', function() {
    it('status log should show "Rejected"', function() {
      const pageList = this.creative.pageList;
      const creative = this.creative;
      const creativeManagement = this.creativeManagement;
      const creativeName = 'testImgCreative';
      const status = 'div[class="ant-timeline-item-content"]:nth(0)';
      const date = 'div[class="ant-timeline-item-content"]:nth(0)>i';

      // review creative
      cy.get(creative.searchBar).type(creativeName);
      cy.wait(500);
      cy.get('tr').find('td').eq(0).click();
      cy.get(creative.reviewBtn).click();
      cy.get(creative.popUpWindow.submitBtn).click();

      // visit creative management page
      cy.fixture('path.json').then((path) => {
        this.path = path;
        cy.visit(this.path.creativeManagement);
      });

      // reject creative
      cy.get(creativeManagement.search).type(creativeName);
      cy.wait(500);
      cy.get('tr').find('td').eq(0).click();
      cy.get(creativeManagement.rejectBtn).click();
      cy.get(creativeManagement.popupWindow.submitBtn).eq(1).click();
      cy.wait(1000);

      // visit creative page
      cy.fixture('path.json').then((path) => {
        this.path = path;
        cy.visit(this.path.creative);
      });

      cy.get(creative.searchBar).type(creativeName);
      cy.wait(500);
      // click status log
      cy.get('tr>td').eq(1).contains(creativeName).then(() => {
        cy.get('td').eq(2).click();
      });
      // assert log is rejected
      cy.get(pageList.statusLog).find('[class="ant-modal-body"]>div>ul>li').eq(0).then(() => {
        cy.get(status).contains('Rejected').should('exist');
        cy.get(date).contains(todaysDate).should('exist');
      });
    });
  });
});