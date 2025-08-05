describe('Verify campaign pagelist', () => {
  const campName = 'New Campaign_scrollToLoad';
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
    cy.fixture('campSelector.json').as('camp');
    cy.fixture('navBarSelector.json').as('nav');
  });
  beforeEach(function() {
    cy.visit(this.path.campaign);
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Click "Campaign" in page menu button', function() {
    it('Should be navigated creative page and displayed "Campaign" on button', function() {
      const page = this.nav.page;

      cy.get(page.btn).click();
      cy.get(page.panel).find(page.href.camp).click();
      cy.get(page.btn).should('have.text', 'Campaign');
      cy.url().should('include', this.path.campaign);
    });
  });
  context('Verify all columns on pagelist', function() {
    it('Columns are displayed correctly on pagelist ', function() {
      const list = this.camp.pageList;
      const columns = [list.nameColumn, list.statusColumn, list.actionColumn, list.imprColumn, list.clickColumn, list.ctrColumn, list.cpcColumn, list.cpmColumn, list.spendingProgressColumn, list.spendingTodayColumn, list.dailyBudgetColumn, list.totalStatusColumn, list.totalSpendingColumn, list.totalBudgetColumn, list.remainingBudgetColumn, list.durationColumn, list.targetingDatesColumn];
      const colText = ['Campaign Name', 'Status', 'Action', 'Impression', 'Click', 'CTR(%)', 'CPC (USD)', 'CPM (USD)', 'Spending Today Progress', 'Spending Today (USD)', 'AdGps Daily Budget (USD)', 'Total Spending Status', 'Total Spending (USD)', 'Total Budget (USD)', 'Remaining Budget (USD)', 'Duration', 'Targeting Dates'];
      cy.wrap(columns).each(function(col, index) {
        cy.get(col).should('have.text', colText[index]);
      });
    });
  });
  context('If campaign lists are more than the bounds of table', function() {
    it('Table should be scrolled to reloaded more campaign lists', function() {
      const budget = '10';
      const trLen = 11;
      const camp = this.camp.campSet;
      const list = this.camp.pageList;

      cy.get(list.table).find('table div').should('be.visible');
      cy.get(list.table).then(($el) => {
        cy.get(list.loading).should('not.exist');
        if ($el.find('tr').length > 0) {
          cy.get(list.table).find('tr').its('length').then((len) => {
            if (len > 10) {
              cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
              cy.get(list.table).find(`tr:nth-child(${len})`).should('be.visible');
            } else {
              for (let l = len; l <= trLen; l++) {
                cy.get(this.camp.addBtn).click();
                cy.get(camp.name.input).type(campName);
                cy.get(camp.budget.input).type(budget);
                cy.get(camp.submitBtn).realClick();
                cy.get(camp.drawer, { timeout:10000 }).should('not.exist');
                cy.get(camp.successMsg).should('exist').and('have.text', 'SuccessAdd Campaign');
                cy.get(camp.successMsg).should('not.exist');
              }
              cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
              cy.get(list.table).find(`tr:nth-child(${trLen})`).should('be.visible');
            }
          });
        } else {
          for (let l = 0; l <= trLen; l++) {
            cy.get(this.camp.addBtn).click();
            cy.get(camp.name.input).type(campName);
            cy.get(camp.budget.input).type(budget);
            cy.get(camp.submitBtn).realClick();
            cy.get(camp.drawer, { timeout:10000 }).should('not.exist');
            cy.get(camp.successMsg).should('exist').and('have.text', 'SuccessAdd Campaign');
            cy.get(camp.successMsg).should('not.exist');
          }
          cy.get(list.table).scrollTo('bottom', { ensureScrollable:false });
          cy.get(list.table).find(`tr:nth-child(${trLen})`).should('be.visible');
        }
      });
    });
  });
});