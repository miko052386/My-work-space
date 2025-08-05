describe('Verify each status for campaign and filter', () => {
  const campName = 'Campaign_Status';
  const budget = '10';
  const today = Cypress.dayjs();
  const endDate = Cypress.dayjs().add(2, 'day');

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
  });
  beforeEach(function() {
    cy.visit(this.path.campaign);
    cy.get(this.camp.searchBar).type(campName);
    cy.get(this.camp.pageList.loading).should('not.exist');
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Campaign without adgp and filter', function() {
    it('Campaign status is "No Ads" and displayed on pagelist', function() {
      const camp = this.camp;
      cy.get(camp.pageList.statusTd).eq(0).should('have.text', 'No Ads');
      cy.get(camp.searchBar).clear();
      cy.campStatusFilter(camp.filter.noAdsBtn, 'No Ads');
    });
  });
  context('Campaign with adgp and filter', function() {
    it('Campaign status is "Eligible" and displayed on pagelist', function() {
      const camp = this.camp;
      const adgpSet = this.adgp.adgpSet;

      cy.get(camp.adgpHref).eq(0).click();
      cy.get(camp.campPath).find('a').should('have.text', `Campaign${campName}`);
      cy.get(this.adgp.addBtn).click();
      cy.get(adgpSet.name.input).type('AdGroup');
      cy.get(adgpSet.dailyBudget.input).type('1');
      cy.get(adgpSet.bidPrice.input).type('1');
      cy.get(adgpSet.bidder.input).type('1');
      cy.get(adgpSet.submitBtn).click();
      cy.get(adgpSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(camp.campPath).find('a[href]').click();

      cy.get(camp.pageList.nameColumn).should('have.text', 'Campaign Name');
      cy.get(camp.searchBar).type(campName);
      cy.get(camp.pageList.statusTd).eq(0).should('have.text', 'Eligible');

      cy.get(camp.searchBar).clear();
      cy.campStatusFilter(camp.filter.eligibleBtn, 'Eligible');
    });
  });
  context('Campaign with adgp and start date in future and filter', function() {
    it('Campaign status is "Ready" and displayed on pagelist', function() {
      const camp = this.camp;
      const adgpSet = this.adgp.adgpSet;

      cy.get(camp.editHref).eq(0).click();
      cy.get(camp.editBtn).click();
      cy.get(camp.campSet.date.start).click();
      cy.get(camp.campSet.date.table).find(`tr>td[title=${today.add(1, 'day').format('YYYY-MM-DD')}]`).eq(0).click();
      cy.get(camp.campSet.date.table).find(`tr>td[title=${endDate.format('YYYY-MM-DD')}]`).eq(0).click();
      cy.get(camp.campSet.submitBtn).realClick();
      cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');

      cy.get(camp.adgpTab).click();
      cy.get(this.adgp.addBtn).click();
      cy.get(adgpSet.name.input).type('AdGroup');
      cy.get(adgpSet.dailyBudget.input).type('1');
      cy.get(adgpSet.bidPrice.input).type('1');
      cy.get(adgpSet.bidder.input).type('1');
      cy.get(adgpSet.submitBtn).click();
      cy.get(adgpSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(camp.campPath).find('a[href]').click();

      cy.get(camp.pageList.nameColumn).should('have.text', 'Campaign Name');
      cy.get(camp.searchBar).type(campName);
      cy.get(camp.pageList.statusTd).eq(0).should('have.text', 'Ready');

      cy.get(camp.searchBar).clear();
      cy.campStatusFilter(camp.filter.readyBtn, 'Ready');
    });
  });
  context('Campaign with adgp and date targeting is not today and filter', function() {
    it('Campaign status is "Time Limit Reached" and displayed on pagelist', function() {
      const camp = this.camp;
      const adgpSet = this.adgp.adgpSet;

      cy.get(camp.editHref).eq(0).click();
      cy.get(camp.editBtn).click();
      cy.get(camp.campSet.date.start).click();
      cy.get(camp.campSet.date.table).find(`tr>td[title=${today.format('YYYY-MM-DD')}]`).eq(0).click();
      cy.get(camp.campSet.date.table).find(`tr>td[title=${endDate.format('YYYY-MM-DD')}]`).eq(0).click();
      cy.get(camp.campSet.chooseDate.btn).click();
      cy.get(camp.campSet.chooseDate.listbox.panel).then((panel) => {
        if (today.format('MM') !== endDate.format('MM')) {
          cy.get(panel).find(camp.campSet.chooseDate.listbox.nextMonthBtn).click();
        }
        cy.get(camp.campSet.chooseDate.listbox.table).find(`td[title=${endDate.format('YYYY-MM-DD')}]`).click();
      });
      cy.get(camp.campSet.chooseDate.btn).click();
      cy.get(camp.campSet.submitBtn).realClick();
      cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');

      cy.get(camp.adgpTab).click();
      cy.get(this.adgp.addBtn).click();
      cy.get(adgpSet.name.input).type('AdGroup');
      cy.get(adgpSet.dailyBudget.input).type('1');
      cy.get(adgpSet.bidPrice.input).type('1');
      cy.get(adgpSet.bidder.input).type('1');
      cy.get(adgpSet.submitBtn).click();
      cy.get(adgpSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(camp.campPath).find('a[href]').click();

      cy.get(camp.pageList.nameColumn).should('have.text', 'Campaign Name');
      cy.get(camp.searchBar).type(campName);
      cy.get(camp.pageList.statusTd).eq(0).should('have.text', 'Time Limit Reached');

      cy.get(camp.searchBar).clear();
      cy.campStatusFilter(camp.filter.timeLimitBtn, 'Time Limit Reached');
    });
  });
  context('Campaign with adgp after duration and filter', function() {
    it('Campaign status is "Finished" and displayed on pagelist', function() {
      const camp = this.camp;

      cy.get(camp.searchBar).clear();
      cy.get(camp.searchBar).type('Campaign_Finished');
      cy.get(camp.pageList.statusTd).eq(0).should('have.text', 'Finished');

      cy.get(camp.searchBar).clear();
      cy.campStatusFilter(camp.filter.finishedBtn, 'Finished');
    });
  });
});