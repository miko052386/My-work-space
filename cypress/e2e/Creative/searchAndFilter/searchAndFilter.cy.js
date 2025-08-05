describe('Search and filter creative', () => {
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
    cy.logout();
  });
  context('Search creative by name', function() {
    it('Search result should be displayed on page list', function() {
      const search = 'Image';
      const creative = this.creative;
      const pageList = this.creative.pageList;

      cy.get(creative.searchBar).type(search);
      cy.wait(500);
      cy.get(pageList.loading).should('not.exist');
      cy.get(pageList.table).then(($table) => {
        if ($table.find('tr').length > 0) {
          cy.get($table).find('tr').its('length').then((len) => {
            for (let i = 1; i < len + 1; i++) {
              cy.get(`tr:nth-child(${i})`).find(pageList.nameTd).contains(search, { matchCase:false });
            }
          });
        }
      });
    });
  });
  context('Filter by status', function() {
    it('Click status filter button should be dropped down menu and contains all status options', function() {
      const filter = this.creative.filter;
      const statusArray = [filter.disapprovedBtn, filter.approvedBtn, filter.pendingBtn];

      cy.get(filter.statusBtn).click();
      cy.wrap(statusArray).each((sta) => {
        cy.get(sta).should('exist');
      });
    });
    it('Click "Conditionally Approved" option should be displayed creative which status is "Conditionally Approved" on list page', function() {
      const filter = this.creative.filter;
      const pageList = this.creative.pageList;

      cy.filterCreative(filter.statusBtn, filter.disapprovedBtn, 'Conditionally Approved', pageList.statusTd, 'Conditionally Approved');
    });
    it('Click "Approved" option should be displayed creative which status is "Approved" on list page', function() {
      const pageList = this.creative.pageList;
      const filter = this.creative.filter;

      cy.filterCreative(filter.statusBtn, filter.approvedBtn, 'Approved', pageList.statusTd, 'Approved');
    });
    it('Click "Pending" option should be displayed creative which status is "Pending" on list page', function() {
      const creativeName = `${Cypress.dayjs().format('YYYYMMDD')}Image`;
      const landingUrl = this.path.MI;
      const pageList = this.creative.pageList;
      const filter = this.creative.filter;

      cy.selectCreativeType(this.creative.type.image);
      cy.creativeSetName('Creative Name', creativeName);
      cy.addLandingUrl('Landing Page URL', landingUrl);
      cy.uploadCreative('cypress/fixtures/creatives/160x600.jpg', 'select', '160x600.jpg');

      cy.clickOkToVerifySuccess('1', 'SuccessAdd Creative');
      cy.verifyCreativeOnListPage('1', creativeName, landingUrl, 'Image', '160x600');

      cy.filterCreative(filter.statusBtn, filter.pendingBtn, 'Pending', pageList.statusTd, 'Pending');
    });
  });
  context('Filter by type', function() {
    it('Click type filter button should be dropped down menu and contains all status options', function() {
      const filter = this.creative.filter;
      const typeArray = [filter.imageBtn, filter.htmlBtn, filter.videoBtn, filter.nativeBtn];

      cy.get(filter.typeBtn).click();
      cy.wrap(typeArray).each((t) => {
        cy.get(t).should('exist');
      });
    });
    it('Click "Image" option should be displayed creative which type is "Image" on list page', function() {
      const filter = this.creative.filter;
      const pageList = this.creative.pageList;

      cy.filterCreative(filter.typeBtn, filter.imageBtn, 'Image', pageList.typeTd, 'Image');
    });
    it('Click "Video" option should be displayed creative which type is "Video" on list page', function() {
      const filter = this.creative.filter;
      const pageList = this.creative.pageList;

      cy.filterCreative(filter.typeBtn, filter.videoBtn, 'Video', pageList.typeTd, 'Video');
    });
    it('Click "HTML" option should be displayed creative which type is "HTML5" on list page', function() {
      const filter = this.creative.filter;
      const pageList = this.creative.pageList;

      cy.filterCreative(filter.typeBtn, filter.htmlBtn, 'HTML5', pageList.typeTd, 'HTML5');
    });
    it('Click "Native" option should be displayed creative which type is "Native Img" on list page', function() {
      const filter = this.creative.filter;
      const pageList = this.creative.pageList;

      cy.filterCreative(filter.typeBtn, filter.nativeBtn, 'Native', pageList.typeTd, 'Native Img');
    });
  });
});
