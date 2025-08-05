describe('Verify audience pagelist', () => {
  const audName = 'New Audience_scrollToLoad';
  const filePath = 'cypress/fixtures/audience/audienceList.csv';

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
    cy.fixture('audienceSelector.json').as('audience');
    cy.fixture('navBarSelector.json').as('nav');
  });
  beforeEach(function() {
    cy.visit(this.path.audience);
  });
  after(function() {
    cy.deleteAssets(this.path.audience, this.audience, audName);
    cy.logout();
  });
  context('Click "Audience" in page menu button', function() {
    it('Should be navigated Audience page and displayed "Audience" on button', function() {
      const page = this.nav.page;

      cy.get(page.btn).click();
      cy.get(page.panel).find(page.href.audience).click();
      cy.get(page.btn).should('have.text', 'Audience');
      cy.url().should('include', this.path.audience);
    });
  });
  context('Verify all columns on pagelist', function() {
    it('Columns are displayed correctly on pagelist ', function() {
      const list = this.audience.pageList;
      const columns = [list.nameColumn, list.statusColumn, list.typeColumn, list.userColumn];
      const colText = ['Audience Name', 'Status', 'Type', 'Unique Users'];
      cy.wrap(columns).each(function(col, index) {
        cy.get(col).should('have.text', colText[index]);
      });
    });
  });
  context('If audience lists are more than the bounds of table', function() {
    it('Table should be scrolled to reloaded more audience lists', function() {
      const trLen = 11;
      const audSet = this.audience.audSet;
      const list = this.audience.pageList;

      cy.get(list.table).find('table div').should('be.visible');
      cy.get(list.table).then((el) => {
        cy.get(list.loading).should('not.exist');
        if (el.find('tr').length > 0) {
          cy.get(list.table).find('tr').its('length').then((len) => {
            if (len > 10) {
              cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
              cy.get(list.table).find(`tr:nth-child(${len})`).should('be.visible');
            } else {
              for (let l = len; l <= trLen; l++) {
                cy.get(this.audience.addBtn).click();
                cy.get(audSet.name.input).type(audName);
                cy.get(audSet.upload.input).selectFile(filePath, { force: true });
                cy.get(audSet.submitBtn).realClick();
                cy.get(audSet.drawer, { timeout:10000 }).should('not.exist');
                cy.get(audSet.successMsg).should('exist').and('have.text', 'SuccessAdd Audience');
                cy.get(audSet.successMsg).should('not.exist');
              }
              cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
              cy.get(list.table).find(`tr:nth-child(${trLen})`).should('be.visible');
            }
          });
        } else {
          for (let l = 0; l <= trLen; l++) {
            cy.get(this.audience.addBtn).click();
            cy.get(audSet.name.input).type(audName);
            cy.get(audSet.upload.input).selectFile(filePath, { force: true });
            cy.get(audSet.submitBtn).realClick();
            cy.get(audSet.drawer, { timeout:10000 }).should('not.exist');
            cy.get(audSet.successMsg).should('exist').and('have.text', 'SuccessAdd Adgroup');
            cy.get(audSet.successMsg).should('not.exist');
          }
          cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
          cy.get(list.table).find(`tr:nth-child(${trLen})`).should('be.visible');
        }
      });
    });
  });
});