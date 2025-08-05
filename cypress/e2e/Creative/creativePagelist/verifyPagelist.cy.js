describe('Verify creative pagelist', () => {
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
    cy.fixture('navBarSelector.json').as('nav');
  });
  beforeEach(function() {
    cy.visit(this.path.creative);
  });
  after(function() {
    cy.deleteAssets(this.path.creative, this.creative, Cypress.dayjs().format('YYYYMMDD'));
    cy.logout();
  });
  context('Click "Creative" in page menu button', function() {
    it('Should be navigated creative page and displayed "Creative" on button', function() {
      const page = this.nav.page;

      cy.get(page.btn).click();
      cy.get(page.panel).find(page.href.creative).click();
      cy.get(this.nav.page.btn).should('have.text', 'Creative');
      cy.url().should('include', this.path.creative);
    });
  });
  context('Verify all columns on pagelist', function() {
    it('Columns are displayed correctly on pagelist ', function() {
      const list = this.creative.pageList;
      const columns = [list.nameColumn, list.statusColumn, list.typeColumn, list.sizeColumn, list.landingUrlColumn, list.campsAdgpsColumn, list.imprColumn, list.clickColumn, list.ctrColumn, list.cpcColumn, list.cpmColumn, list.totalSpendingColumn, list.spendingTodayColumn, list.uploadedTimeColumn];
      const colText = ['Creative Name', 'Status', 'Type', 'Size', 'Landing Page URL', 'Camps & Adgps', 'Impression', 'Click', 'CTR(%)', 'CPC (USD)', 'CPM (USD)', 'Total Spending (USD)', 'Spending Today (USD)', 'Uploaded Time'];
      cy.wrap(columns).each(function(col, index) {
        cy.get(col).should('have.text', colText[index]);
      });
    });
  });
  context('Thumbnail and preview on Creative list', function() {
    it('Should show creative thumbnail on the list', function() {
      const creative = this.creative;
      const type = ['Image', 'Video', 'Html', 'Native'];
      cy.wrap(type).each(function(t) {
        cy.get(creative.searchBar).clear();
        cy.get(creative.searchBar).type(`${t}_preAdded`);
        cy.get(creative.pageList.loading).should('not.exist');
        cy.get(creative.pageList.thumbnailTd).find('img[alt="user png"]');
        // cy.wait(500);
        // cy.get(creative.pageList.thumbnailTd).toMatchImageSnapshot();
      });
    });
    it('Click on the thumbnail, should be popped up preview window', function() {
      const creative = this.creative;
      const type = ['Image', 'Video', 'Html', 'Native'];
      cy.wrap(type).each(function(t) {
        cy.get(creative.searchBar).clear();
        cy.get(creative.searchBar).type(`${t}_preAdded`);
        cy.get(creative.pageList.loading).should('not.exist');
        cy.get(creative.pageList.thumbnailTd).realClick();

        cy.get(creative.pageList.preview).next('div[class="ant-modal-wrap"]').find('div[class="ant-modal-body"]').should('be.visible');
        cy.get(creative.pageList.preview).next('div[class="ant-modal-wrap"]').find('button[class="ant-modal-close"]').click();
      });
    });
  });
  context('If creative lists are more than the bounds of table', function() {
    it('Table should be scrolled to reloaded more creative lists', function() {
      const imageName = ['160x600.jpg', '300x250.jpg', '300x600.jpg', '320x50.jpg', '320x100.jpg', '320x480.jpg', '728x90.jpg'];
      const filePath = 'cypress/fixtures/creatives/';
      const creativeName = `${Cypress.dayjs().format('YYYYMMDD')}Image-multiple`;
      const landingUrl = this.path.MI;
      const upload = this.creative.creativePage.upload;
      const list = this.creative.pageList;

      cy.get(list.table).find('table div').should('be.visible');
      cy.get(list.table).then(($el) => {
        if ($el.find('tr').length > 0) {
          cy.get(list.table).find('tr').its('length').then((len) => {
            if (len > 18) {
              cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
              cy.get(list.table).find(`tr:nth-child(${len})`).should('be.visible');
            } else {
              cy.selectCreativeType(this.creative.type.image);
              cy.creativeSetName('Creative Name', creativeName);
              cy.addLandingUrl('Landing Page URL', landingUrl);

              cy.wrap(imageName).each(function(name) {
                cy.get(upload.input).selectFile(filePath + name, { force: true });
                cy.get(upload.uploadList).find('div[role="listitem"]').eq(0).should('have.text', `${name}The file pasted`);
              });
              cy.clickOkToVerifySuccess('7', 'SuccessAdd Creative');
              cy.get(list.table).find('tr').its('length').then((len2) => {
                cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
                cy.get(list.table).find(`tr:nth-child(${len2})`).should('be.visible');
              });
            }
          });
        } else {
          cy.selectCreativeType(this.creative.type.image);
          cy.creativeSetName('Creative Name', creativeName);
          cy.addLandingUrl('Landing Page URL', landingUrl);

          cy.wrap(imageName).each(function(name) {
            cy.get(upload.input).selectFile(filePath + name, { force: true });
            cy.get(upload.uploadList).find('div[role="listitem"]').eq(0).should('have.text', `${name}The file pasted`);
          });
          cy.clickOkToVerifySuccess('SuccessAdd Creative');
          cy.get(list.table).find('tr').its('length').then((len) => {
            cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
            cy.get(list.table).find(`tr:nth-child(${len})`).should('be.visible');
          });
        }
      });
    });
  });
});