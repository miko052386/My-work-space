describe('Verify Adgp pagelist', () => {
  const campName = 'Camp with adgp to verify';
  const budget = '10';
  const adgpName = 'New Adgp_scrollToLoad from adgp page';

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
    cy.fixture('campSelector.json').then((camp) => {
      this.camp = camp;

      cy.visit(this.path.campaign);
      cy.get(camp.addBtn).click();
      cy.get(camp.campSet.name.input).type(campName);
      cy.get(camp.campSet.budget.input).type(budget);

      cy.get(camp.campSet.submitBtn).realClick();
      cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');
    });
    cy.fixture('adgpSelector.json').as('adgp');
    cy.fixture('navBarSelector.json').as('nav');
  });
  beforeEach(function() {
    cy.visit(this.path.adGroup);
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Click "AdGroup" in page menu button', function() {
    it('Should be navigated adgp page and displayed "AdGroup" on button', function() {
      const page = this.nav.page;

      cy.get(page.btn).click();
      cy.get(page.panel).find(page.href.adgp).click({ force:true });
      cy.get(page.btn).should('have.text', 'AdGroup');
      cy.url().should('include', this.path.adGroup);
    });
  });
  context('Verify all columns on pagelist', function() {
    it('Columns are displayed correctly on pagelist ', function() {
      const list = this.adgp.pageList;
      const columns = [list.nameColumn, list.statusColumn, list.actionColumn, list.campColumn, list.imprColumn, list.clickColumn, list.ctrColumn, list.cpcColumn, list.cpmColumn, list.optimizationColumn, list.spendingStateColumn, list.dailyBudgetColumn, list.spendingTodayColumn, list.totalSpendingColumn];
      const colText = ['AdGroup Name', 'Status', 'Action', 'Campaign', 'Impression', 'Click', 'CTR(%)', 'CPC (USD)', 'CPM (USD)', 'Optimization', 'Spending Today State', 'Daily Budget (USD)', 'Spending Today (USD)', 'Total Spending (USD)'];
      cy.wrap(columns).each(function(col, index) {
        cy.get(col).should('have.text', colText[index]);
      });
    });
  });
  context('If adgp lists are more than the bounds of table', function() {
    it('Table should be scrolled to reloaded more adgp lists', function() {
      const trLen = 11;
      const adgp = this.adgp.adgpSet;
      const list = this.adgp.pageList;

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
                cy.get(this.adgp.addBtn).click();
                cy.get(adgp.name.input).type(adgpName);
                cy.get(adgp.camp.selector).click();
                cy.get(adgp.camp.menu).find(`label[title="${campName}"]`).eq(0).click();
                cy.get(adgp.dailyBudget.input).type(budget);
                cy.get(adgp.bidPrice.input).type(budget);
                cy.get(adgp.bidder.input).type(budget);
                cy.get(adgp.submitBtn).realClick();
                cy.get(adgp.drawer, { timeout:10000 }).should('not.exist');
                cy.get(adgp.successMsg).should('exist').and('have.text', 'SuccessAdd Adgroup');
                cy.get(adgp.successMsg).should('not.exist');
              }
              cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
              cy.get(list.table).find(`tr:nth-child(${trLen})`).should('be.visible');
            }
          });
        } else {
          for (let l = 0; l <= trLen; l++) {
            cy.get(this.adgp.addBtn).click();
            cy.get(adgp.name.input).type(adgpName);
            cy.get(adgp.camp.selector).click();
            cy.get(adgp.camp.menu).find(`label[title="${campName}"]`).eq(0).click();
            cy.get(adgp.dailyBudget.input).type(budget);
            cy.get(adgp.bidPrice.input).type(budget);
            cy.get(adgp.bidder.input).type(budget);
            cy.get(adgp.submitBtn).realClick();
            cy.get(adgp.drawer, { timeout:10000 }).should('not.exist');
            cy.get(adgp.successMsg).should('exist').and('have.text', 'SuccessAdd Adgroup');
            cy.get(adgp.successMsg).should('not.exist');
          }
          cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
          cy.get(list.table).find(`tr:nth-child(${trLen})`).should('be.visible');
        }
      });
    });
  });
});