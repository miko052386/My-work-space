describe('Verify each status for campaign and filter', () => {
  const campName = 'Verify adgp status under campaign';
  const adgpName = 'Adgp status';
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

      cy.get(camp.searchBar).type(campName);
      cy.wait(500);
      cy.get(camp.pageList.loading).should('not.exist');
      cy.get(camp.adgpHref).eq(0).click();
      cy.url().should('include', 'adgroup').then(() => {
        cy.url().as('adgpURL');
      });
    });
    cy.fixture('adgpSelector.json').then((adgp) => {
      this.adgp = adgp;

      cy.visit(this.adgpURL);
      cy.get(adgp.addBtn).click();
      cy.get(adgp.adgpSet.name.input).type(adgpName);
      cy.get(adgp.adgpSet.dailyBudget.input).type(budget);
      cy.get(adgp.adgpSet.bidPrice.input).type(budget);
      cy.get(adgp.adgpSet.bidder.input).type(budget);

      cy.get(adgp.adgpSet.submitBtn).click();
      cy.get(adgp.adgpSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adgp.adgpSet.successMsg).should('exist').and('have.text', 'SuccessAdd Adgroup');
    });
  });
  beforeEach(function() {
    cy.visit(this.adgpURL);
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('When Campaign action is off and filter', function() {
    it('Adgp status is "Campaign Off" and displayed on pagelist', function() {
      const adgp = this.adgp;
      cy.get(adgp.pageList.statusTd).eq(0).should('have.text', 'Campaign Off');
      cy.adgpStatusFilter(adgp.filter.campOffBtn, 'Campaign Off');
    });
  });
  context('Adgp without "No Ads" and filter', function() {
    it('Adgp status is "No Ads" and displayed on pagelist', function() {
      const camp = this.camp;

      cy.get(camp.campPath).find('a[href]').click();
      cy.get(camp.pageList.nameColumn).should('have.text', 'Campaign Name');
      cy.get(camp.searchBar).type(campName);

      cy.get(camp.pageList.actionTd).eq(0).invoke('attr', 'aria-checked').then((type) => {
        if (type === 'false') {
          cy.get(camp.pageList.actionTd).eq(0).click();
        }
      });
      cy.get(camp.adgpHref).eq(0).click();
      cy.get(camp.pageList.nameColumn).should('have.text', 'AdGroup Name');
      cy.adgpStatusFilter(this.adgp.filter.noAdsBtn, 'No Ads');
    });
  });
  context('Adgp with ads and filter', function() {
    it('Adgp status is "Eligible" and displayed on pagelist', function() {
      const camp = this.camp;
      const adgpSet = this.adgp.adgpSet;

      cy.get(this.adgp.editHref).eq(0).click();
      cy.get(adgpSet.creative.button).click();
      cy.get(adgpSet.creative.listbox.type.image).click();
      cy.get(adgpSet.creative.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(adgpSet.creative.listbox.submitBtn).click();

      cy.get(adgpSet.submitBtn).click();
      cy.get(adgpSet.drawer, { timeout:10000 }).should('not.exist');

      cy.get(camp.campPath).find('a[href]').click();
      cy.get(camp.pageList.nameColumn).should('have.text', 'Campaign Name');
      cy.get(camp.searchBar).type(campName);

      cy.get(camp.pageList.actionTd).eq(0).invoke('attr', 'aria-checked').then((type) => {
        if (type === 'false') {
          cy.get(camp.pageList.actionTd).eq(0).click();
        }
      });
      cy.get(camp.adgpHref).eq(0).click();
      cy.get(camp.pageList.nameColumn).should('have.text', 'AdGroup Name');
      cy.adgpStatusFilter(this.adgp.filter.eligibleBtn, 'Eligible');
    });
  });
  context('Campaign with adgp and start date in future and filter', function() {
    it('Adgp status is "Ready" and displayed on pagelist', function() {
      const camp = this.camp;

      cy.get(camp.overviewTab).click();
      cy.get(camp.editBtn).click();
      cy.get(camp.campSet.date.start).click();
      cy.get(camp.campSet.date.table).find(`tr>td[title=${today.add(1, 'day').format('YYYY-MM-DD')}]`).eq(0).click();
      cy.get(camp.campSet.date.table).find(`tr>td[title=${endDate.format('YYYY-MM-DD')}]`).eq(0).click();
      cy.get(camp.campSet.submitBtn).realClick();
      cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');

      cy.get(camp.adgpTab).click();
      cy.adgpStatusFilter(this.adgp.filter.readyBtn, 'Ready');
    });
  });
  context('Campaign with adgp and date targeting is not today and filter', function() {
    it('Adgp status is "Time Limit Reached" and displayed on pagelist', function() {
      const camp = this.camp;

      cy.get(camp.overviewTab).click();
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
      cy.get(camp.campSet.submitBtn).realClick();
      cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');

      cy.get(camp.adgpTab).click();
      cy.adgpStatusFilter(this.adgp.filter.timeLimitBtn, 'Time Limit Reached');
    });
  });
  context('Campaign with adgp after duration and filter', function() {
    it('Adgp status is "Finished" and displayed on pagelist', function() {
      const camp = this.camp;

      cy.visit(this.path.campaign);
      cy.get(camp.searchBar).type('Campaign_Finished');
      cy.get(camp.pageList.statusTd).eq(0).should('have.text', 'Finished');
      cy.get(camp.adgpHref).eq(0).click();
      cy.get(camp.pageList.nameColumn).should('have.text', 'AdGroup Name');
      cy.adgpStatusFilter(this.adgp.filter.finishedBtn, 'Finished');
    });
  });
});