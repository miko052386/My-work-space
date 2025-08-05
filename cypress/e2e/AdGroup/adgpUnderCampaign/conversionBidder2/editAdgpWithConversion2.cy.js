describe('Edit adgp with DKT bidder ', () => {
  const campName = 'Camp with editing adgp';
  const budget = '10';
  const adgpName = 'Edit DKT bidder in adgp';
  const adgpBudget = '10';
  const keyword = 'Keywords';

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

      cy.get(adgp.adgpSet.dailyBudget.input).type(adgpBudget);
      cy.get(adgp.adgpSet.bidPrice.input).type(adgpBudget);
      cy.get(adgp.adgpSet.bidder.selector).click();
      cy.get(adgp.adgpSet.bidder.menu.conversion2).click();
      cy.get(adgp.adgpSet.bidder.input).type(adgpBudget);
      cy.get(adgp.adgpSet.bidder.conversion.textarea).type(`${keyword},`);

      cy.get(adgp.adgpSet.submitBtn).click();
      cy.get(adgp.adgpSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adgp.adgpSet.successMsg).should('exist').and('have.text', 'SuccessAdd Adgroup');
    });
  });
  beforeEach(function() {
    cy.visit(this.adgpURL);
    cy.get(this.adgp.editHref).eq(0).click();
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Verify DKT keywords', function() {
    it('DKT keywords are correctly shows the value that user set before and editable', function() {
      const conversion = this.adgp.adgpSet.bidder.conversion;

      cy.get(conversion.section).should('exist');
      cy.get(conversion.chip).should('have.text', keyword);
    });
  });
  context('Edit DKT keywords and submit', function() {
    it('The keywords are updated', function() {
      const adgpSet = this.adgp.adgpSet;
      const editKeyword = 'editKeywords';

      cy.get(adgpSet.bidder.conversion.section).should('exist');
      cy.get(adgpSet.bidder.conversion.close).click();
      cy.get(adgpSet.bidder.conversion.textarea).type(`${editKeyword},`);

      cy.get(adgpSet.submitBtn).click();
      cy.get(adgpSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adgpSet.successMsg).should('exist').and('have.text', 'SuccessEdit Adgroup');

      cy.get(this.adgp.editHref).eq(0).click();
      cy.get(adgpSet.bidder.conversion.chip).should('have.text', editKeyword);
    });
  });
});