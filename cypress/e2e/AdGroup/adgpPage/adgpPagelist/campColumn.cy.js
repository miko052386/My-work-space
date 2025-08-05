describe('Verify campaign column in adgp page', () => {
  const campName = 'Camp with adgp to verify camp column ';
  const adgpName = 'Adgp to verify camp from adgp page';
  const budget = '10';
  const today = Cypress.dayjs();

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
      cy.get(camp.pageList.loading).should('not.exist');
      cy.get(camp.editHref).eq(0).click();
      cy.get(camp.campPath).should('have.text', `Campaign${campName}`);
      cy.url().as('overviewURL');
    });
    cy.fixture('adgpSelector.json').then((adgp) => {
      this.adgp = adgp;

      cy.visit(this.path.adGroup);
      cy.get(adgp.addBtn).click();
      cy.get(adgp.adgpSet.name.input).type(adgpName);
      cy.get(adgp.adgpSet.camp.selector).click();
      cy.get(adgp.adgpSet.camp.menu).find(`label[title="${campName}"]`).eq(0).click();
      cy.get(adgp.adgpSet.dailyBudget.input).type(budget);
      cy.get(adgp.adgpSet.bidPrice.input).type(budget);
      cy.get(adgp.adgpSet.bidder.input).type(budget);

      cy.get(adgp.adgpSet.submitBtn).click();
      cy.get(adgp.adgpSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adgp.adgpSet.successMsg).should('exist').and('have.text', 'SuccessAdd Adgroup');
    });
  });
  beforeEach(function() {
    cy.visit(this.path.adGroup);
    cy.get(this.adgp.searchBar).type(adgpName);
    cy.get(this.adgp.pageList.loading).should('not.exist');
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Click campaign column', function() {
    it('Open "Campaign" drawer', function() {
      const adgp = this.adgp;

      cy.get(adgp.pageList.campTd).find('div[role="textbox"]').eq(0).realClick();
      cy.get(adgp.campTd.drawer).should('exist');
      cy.get(adgp.campTd.drawerTitle).should('have.text', 'Campaign');
    });
  });
  context('Verify info table in drawer', function() {
    it('Campaign settings in table are correct', function() {
      const adgp = this.adgp;
      const label = ['Name', 'Owner', 'Duration', 'Total Budget', 'Frequency Capping'];
      const todayFormat = today.format('DD-MMM-YYYY');
      const settings = [campName, 'AutoTest', `${todayFormat} ~ ${todayFormat}`, budget, '10'];

      cy.get(adgp.pageList.campTd).find('div[role="textbox"]').eq(0).realClick();
      cy.get(adgp.campTd.label).its('length').then((len) => {
        for (let i = 0; i < len; i ++) {
          cy.get(adgp.campTd.label).eq(i).find('th[class="ght-descriptions-item-label"]').should('have.text', label[i]);
          cy.get(adgp.campTd.label).eq(i).find('td[class="ght-descriptions-item-content"]').should('have.text', settings[i]);
        }
      });
    });
  });
  context('Click "More" button', function() {
    it('Navigate to campaign overview page', function() {
      const adgp = this.adgp;

      cy.get(adgp.pageList.campTd).find('div[role="textbox"]').eq(0).realClick();
      cy.get(adgp.campTd.moreBtn).click();

      cy.url().should('equal', this.overviewURL);
    });
  });
});