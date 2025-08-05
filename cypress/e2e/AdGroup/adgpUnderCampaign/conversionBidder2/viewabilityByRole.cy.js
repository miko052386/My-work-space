const campName = 'Camp with editing adgp';
const budget = '10';
const adgpName = 'Edit DKT bidder in adgp';
const adgpBudget = '10';
const keyword = 'Keywords';
let adgpURL;

describe('Login as manager and create adgp with DKT bidder', () => {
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
    cy.fixture('adgpSelector.json').as('adgp');
  });
  after(function() {
    cy.logout();
  });
  context('Login as manager', function() {
    it('create adgp with DKT bidder', function() {
      const camp = this.camp;
      const adgp = this.adgp;

      cy.visit(this.path.campaign);
      cy.get(camp.addBtn).click();
      cy.get(camp.campSet.name.input).type(campName);
      cy.get(camp.campSet.budget.input).type(budget);

      cy.get(camp.campSet.submitBtn).realClick();
      cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');

      cy.get(camp.searchBar).type(campName);
      cy.get(camp.pageList.loading).should('not.exist');
      cy.get(camp.adgpHref).eq(0).click();
      cy.url().should('include', 'adgroup').then((adgpUrl) => {
        adgpURL = adgpUrl;
        cy.visit(adgpUrl);
      });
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
});
describe('Viewability of DKT bidder by SA', () => {
  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      cy.login(account.autotestSA.email, account.autotestSA.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('adgpSelector.json').as('adgp');
  });
  beforeEach(function() {
    cy.visit(adgpURL);
  });
  after(function() {
    cy.logout();
  });
  context('Open "Add Adgroup" and verify bidder menu', function() {
    it('DKT bidder can not viewable', function() {
      const bidder = this.adgp.adgpSet.bidder;

      cy.get(this.adgp.addBtn).click();
      cy.get(bidder.selector).click();
      cy.get(bidder.menu.conversion2).should('not.exist');
    });
  });
  context('Edit adgp with DKT bidder', function() {
    it('DKT section can be viewable', function() {
      const adgpSet = this.adgp.adgpSet;

      cy.get(this.adgp.editHref).eq(0).click();
      cy.get(adgpSet.bidder.conversion.section).should('exist');
    });
    it('Edit keyword and submit, the keywords are updated', function() {
      const adgpSet = this.adgp.adgpSet;
      const editKeyword = 'editKeywordsBySA';

      cy.get(this.adgp.editHref).eq(0).click();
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
  context('Switch other bidders', function() {
    it('DKT will be disappeared in bidder menu', function() {
      const bidder = this.adgp.adgpSet.bidder;

      cy.get(this.adgp.editHref).eq(0).click();
      cy.get(bidder.selector).click();
      cy.get(bidder.menu.cpc).click();
      cy.get(bidder.conversion.section).should('not.exist');
      cy.get(bidder.selector).click();
      cy.get(bidder.menu.conversion2).should('not.exist');
    });
  });
});
describe('Viewability of DKT bidder by Admin', () => {
  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      cy.login(account.autotestAdmin.email, account.autotestAdmin.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('campSelector.json').as('camp');
    cy.fixture('adgpSelector.json').as('adgp');
  });
  beforeEach(function() {
    cy.visit(adgpURL);
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Open "Add Adgroup" and verify bidder menu', function() {
    it('DKT bidder can not viewable', function() {
      const bidder = this.adgp.adgpSet.bidder;

      cy.get(this.adgp.addBtn).click();
      cy.get(bidder.selector).click();
      cy.get(bidder.menu.conversion2).should('not.exist');
    });
  });
  context('Edit adgp with DKT bidder', function() {
    it('DKT section can be viewable', function() {
      const adgpSet = this.adgp.adgpSet;

      cy.get(this.adgp.editHref).eq(0).click();
      cy.get(adgpSet.bidder.conversion.section).should('exist');
    });
    it('Edit keyword and submit, the keywords are updated', function() {
      const adgpSet = this.adgp.adgpSet;
      const editKeyword = 'editKeywordsByAdmin';

      cy.get(this.adgp.editHref).eq(0).click();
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
  context('Switch other bidders', function() {
    it('DKT will be disappeared in bidder menu', function() {
      const bidder = this.adgp.adgpSet.bidder;

      cy.get(this.adgp.editHref).eq(0).click();
      cy.get(bidder.selector).click();
      cy.get(bidder.menu.cpc).click();
      cy.get(bidder.conversion.section).should('not.exist');
      cy.get(bidder.selector).click();
      cy.get(bidder.menu.conversion2).should('not.exist');
    });
  });
});