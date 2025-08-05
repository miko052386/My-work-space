describe('Admin viewability for targeting list in adgp under campaign', () => {
  const campName = 'Camp_View';
  const adgpName = 'Adgp_Targeting_View';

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
    cy.fixture('campSelector.json').then((camp) => {
      this.camp = camp;

      cy.get(camp.addBtn).click();
      cy.get(camp.campSet.name.input).type(campName);
      cy.get(camp.campSet.budget.input).type('1');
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
      cy.get(adgp.adgpSet.dailyBudget.input).type('1');
      cy.get(adgp.adgpSet.bidPrice.input).type('1');
      cy.get(adgp.adgpSet.bidder.input).type('1');
      cy.get(adgp.adgpSet.submitBtn).realClick();
      cy.get(adgp.adgpSet.drawer, { timeout:10000 }).should('not.exist');
    });
  });
  beforeEach(function() {
    cy.visit(this.adgpURL);
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Verify "Add AdGroup" drawer', function() {
    it('Should not view "Minimum Viewability"', function() {
      const adgp = this.adgp;

      cy.get(adgp.addBtn).click();
      cy.get(adgp.adgpSet.viewability.title).should('not.exist');
      cy.get(adgp.adgpSet.viewability.selector).should('not.exist');
    });
    it('Should not view "Block Exchange"', function() {
      const adgp = this.adgp;

      cy.get(adgp.addBtn).click();
      cy.get(adgp.adgpSet.exchange.title).should('not.exist');
      cy.get(adgp.adgpSet.exchange.checkbox).should('not.exist');
    });
  });
  context('Verify "Edit AdGroup" drawer', function() {
    it('Should not view "Minimum Viewability"', function() {
      const adgp = this.adgp;

      cy.get(adgp.editHref).click();
      cy.get(adgp.adgpSet.viewability.title).should('not.exist');
      cy.get(adgp.adgpSet.viewability.selector).should('not.exist');
    });
    it('Should not view "Block Exchange"', function() {
      const adgp = this.adgp;

      cy.get(adgp.editHref).click();
      cy.get(adgp.adgpSet.exchange.title).should('not.exist');
      cy.get(adgp.adgpSet.exchange.checkbox).should('not.exist');
    });
  });
});

describe('Admin viewability for targeting list in adgp page', () => {
  const campName = 'Camp_View';
  const adgpName = 'Adgp_Targeting_View';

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
    cy.fixture('campSelector.json').then((camp) => {
      this.camp = camp;

      cy.get(camp.addBtn).click();
      cy.get(camp.campSet.name.input).type(campName);
      cy.get(camp.campSet.budget.input).type('1');
      cy.get(camp.campSet.submitBtn).realClick();
      cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');
    });
    cy.fixture('adgpSelector.json').then((adgp) => {
      this.adgp = adgp;
      cy.visit(this.path.adGroup);

      cy.get(adgp.addBtn).click();
      cy.get(adgp.adgpSet.name.input).type(adgpName);
      cy.get(adgp.adgpSet.camp.selector).click();
      cy.get(adgp.adgpSet.camp.menu).find(`label[title="${campName}"]`).eq(0).click();
      cy.get(adgp.adgpSet.dailyBudget.input).type('1');
      cy.get(adgp.adgpSet.bidPrice.input).type('1');
      cy.get(adgp.adgpSet.bidder.input).type('1');
      cy.get(adgp.adgpSet.submitBtn).realClick();
      cy.get(adgp.adgpSet.drawer, { timeout:10000 }).should('not.exist');
    });
  });
  beforeEach(function() {
    cy.visit(this.path.adGroup);
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Verify "Add AdGroup" drawer', function() {
    it('Should not view "Minimum Viewability"', function() {
      const adgp = this.adgp;

      cy.get(adgp.addBtn).click();
      cy.get(adgp.adgpSet.viewability.title).should('not.exist');
      cy.get(adgp.adgpSet.viewability.selector).should('not.exist');
    });
    it('Should not view "Block Exchange"', function() {
      const adgp = this.adgp;

      cy.get(adgp.addBtn).click();
      cy.get(adgp.adgpSet.exchange.title).should('not.exist');
      cy.get(adgp.adgpSet.exchange.checkbox).should('not.exist');
    });
  });
  context('Verify "Edit AdGroup" drawer', function() {
    it('Should not view "Minimum Viewability"', function() {
      const adgp = this.adgp;

      cy.get(adgp.editHref).eq(0).click();
      cy.get(adgp.adgpSet.viewability.title).should('not.exist');
      cy.get(adgp.adgpSet.viewability.selector).should('not.exist');
    });
    it('Should not view "Block Exchange"', function() {
      const adgp = this.adgp;

      cy.get(adgp.editHref).eq(0).click();
      cy.get(adgp.adgpSet.exchange.title).should('not.exist');
      cy.get(adgp.adgpSet.exchange.checkbox).should('not.exist');
    });
  });
});

describe('Admin viewability for targeting list', () => {
  const targetName = 'Targeting_View';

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
    cy.fixture('targetingSelector.json').then((targeting) => {
      this.targeting = targeting;

      cy.visit(this.path.targeting);
      cy.get(targeting.addBtn).click();
      cy.get(targeting.tarSet.name.input).type(targetName);
      cy.get(targeting.tarSet.submitBtn).click();

      cy.get(targeting.tarSet.drawer, { timeout:10000 }).should('not.exist');
    });
  });
  beforeEach(function() {
    cy.visit(this.path.targeting);
  });
  after(function() {
    cy.deleteAssets(this.path.targeting, this.targeting, targetName);
    cy.logout();
  });
  context('Verify "Add Targeting" drawer', function() {
    it('Should not view "Minimum Viewability"', function() {
      const target = this.targeting;

      cy.get(target.addBtn).click();
      cy.get(target.tarSet.viewability.title).should('not.exist');
      cy.get(target.tarSet.viewability.selector).should('not.exist');
    });
    it('Should not view "Block Exchange"', function() {
      const target = this.targeting;

      cy.get(target.addBtn).click();
      cy.get(target.tarSet.exchange.title).should('not.exist');
      cy.get(target.tarSet.exchange.checkbox).should('not.exist');
    });
  });
  context('Verify "Edit Targeting" drawer', function() {
    it('Should not view "Minimum Viewability"', function() {
      const target = this.targeting;

      cy.get(target.searchBar).type(targetName);
      cy.get(target.editHref).eq(0).click();
      cy.get(target.tarSet.viewability.title).should('not.exist');
      cy.get(target.tarSet.viewability.selector).should('not.exist');
    });
    it('Should not view "Block Exchange"', function() {
      const target = this.targeting;

      cy.get(target.searchBar).type(targetName);
      cy.get(target.editHref).eq(0).click();
      cy.get(target.tarSet.exchange.title).should('not.exist');
      cy.get(target.tarSet.exchange.checkbox).should('not.exist');
    });
  });
});