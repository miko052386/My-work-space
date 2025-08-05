describe('SuperAdmin without markup permission in campaign', () => {
  const campName = 'Markup_view';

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
    cy.fixture('campSelector.json').as('camp');
  });
  beforeEach(function() {
    cy.visit(this.path.campaign);
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Verify "Add Campaign" drawer', function() {
    it('Should not view "Markup"', function() {
      const camp = this.camp;

      cy.get(camp.addBtn).click();
      cy.get(camp.campSet.telcoMarkup.title).should('not.exist');
      cy.get(camp.campSet.telcoMarkup.input).should('not.exist');

      cy.get(camp.campSet.markup.title).should('not.exist');
      cy.get(camp.campSet.markup.input).should('not.exist');
    });
  });
  context('Verify "Campaign Overview" page / "Edit Campaign" drawer', function() {
    it('Should not view "Markup"', function() {
      const camp = this.camp;

      cy.get(camp.addBtn).click();
      cy.get(camp.campSet.name.input).type(campName);
      cy.get(camp.campSet.budget.input).type('1');
      cy.get(camp.campSet.submitBtn).realClick();
      cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');

      cy.get(camp.searchBar).type(campName);
      cy.get(camp.editHref).eq(0).click();
      cy.get(camp.overviewTab).should('exist');
      cy.get(camp.overviewLabel).its('length').then((len) => {
        for (let l; l < len; l++) {
          cy.get(camp.overviewLabel).eq(l).find('th[class="ght-descriptions-item-label"]').should('not.have.text', 'Telco Markup').and('not.have.text', 'Markup');
        }
      });
      cy.get(camp.editBtn).click();
      cy.get(camp.campSet.telcoMarkup.title).should('not.exist');
      cy.get(camp.campSet.telcoMarkup.input).should('not.exist');
      cy.get(camp.campSet.markup.title).should('not.exist');
      cy.get(camp.campSet.markup.input).should('not.exist');
    });
  });
});

describe('SuperAdmin without markup permission in adGroup under campaign', () => {
  const campName = 'Camp_Markup_View';
  const adgpName = 'Adgp_Markup_View';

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
    cy.fixture('campSelector.json').then((camp) => {
      this.camp = camp;

      cy.visit(this.path.campaign);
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
    cy.fixture('adgpSelector.json').as('adgp');
  });
  beforeEach(function() {
    cy.visit(this.adgpURL);
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Verify "Add AdGroup" drawer', function() {
    it('Should not view "Markup"', function() {
      const adgp = this.adgp;

      cy.get(adgp.addBtn).click();
      cy.get(adgp.adgpSet.telcoMarkup.title).should('not.exist');
      cy.get(adgp.adgpSet.telcoMarkup.input).should('not.exist');

      cy.get(adgp.adgpSet.markup.title).should('not.exist');
      cy.get(adgp.adgpSet.markup.input).should('not.exist');
    });
  });
  context('Verify "Edit AdGroup" drawer', function() {
    it('Should not view "Markup"', function() {
      const adgp = this.adgp;

      cy.get(adgp.addBtn).click();
      cy.get(adgp.adgpSet.name.input).type(adgpName);
      cy.get(adgp.adgpSet.dailyBudget.input).type('1');
      cy.get(adgp.adgpSet.bidPrice.input).type('1');
      cy.get(adgp.adgpSet.bidder.input).type('1');
      cy.get(adgp.adgpSet.submitBtn).realClick();
      cy.get(adgp.adgpSet.drawer, { timeout:10000 }).should('not.exist');

      cy.get(adgp.editHref).click();
      cy.get(adgp.adgpSet.drawer).should('exist');
      cy.get(adgp.adgpSet.telcoMarkup.title).should('not.exist');
      cy.get(adgp.adgpSet.telcoMarkup.input).should('not.exist');

      cy.get(adgp.adgpSet.markup.title).should('not.exist');
      cy.get(adgp.adgpSet.markup.input).should('not.exist');
    });
  });
});

describe('SuperAdmin without markup permission in adgp page', () => {
  const campName = 'Camp_Markup_View';
  const adgpName = 'Adgp_Markup_View';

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
    cy.fixture('campSelector.json').then((camp) => {
      this.camp = camp;

      cy.visit(this.path.campaign);
      cy.get(camp.addBtn).click();
      cy.get(camp.campSet.name.input).type(campName);
      cy.get(camp.campSet.budget.input).type('1');
      cy.get(camp.campSet.submitBtn).realClick();
      cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');
    });
    cy.fixture('adgpSelector.json').as('adgp');
  });
  beforeEach(function() {
    cy.visit(this.path.adGroup);
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Verify "Add AdGroup" drawer', function() {
    it('Should not view "Markup"', function() {
      const adgp = this.adgp;

      cy.get(adgp.addBtn).click();
      cy.get(adgp.adgpSet.telcoMarkup.title).should('not.exist');
      cy.get(adgp.adgpSet.telcoMarkup.input).should('not.exist');

      cy.get(adgp.adgpSet.markup.title).should('not.exist');
      cy.get(adgp.adgpSet.markup.input).should('not.exist');
    });
  });
  context('Verify "Edit AdGroup" drawer', function() {
    it('Should not view "Markup"', function() {
      const adgp = this.adgp;

      cy.get(adgp.addBtn).click();
      cy.get(adgp.adgpSet.name.input).type(adgpName);
      cy.get(adgp.adgpSet.camp.selector).click();
      cy.get(adgp.adgpSet.camp.menu).find(`label[title="${campName}"]`).eq(0).click();
      cy.get(adgp.adgpSet.dailyBudget.input).type('1');
      cy.get(adgp.adgpSet.bidPrice.input).type('1');
      cy.get(adgp.adgpSet.bidder.input).type('1');
      cy.get(adgp.adgpSet.submitBtn).realClick();
      cy.get(adgp.adgpSet.drawer, { timeout:10000 }).should('not.exist');

      cy.get(adgp.editHref).eq(0).click();
      cy.get(adgp.adgpSet.drawer).should('exist');
      cy.get(adgp.adgpSet.telcoMarkup.title).should('not.exist');
      cy.get(adgp.adgpSet.telcoMarkup.input).should('not.exist');

      cy.get(adgp.adgpSet.markup.title).should('not.exist');
      cy.get(adgp.adgpSet.markup.input).should('not.exist');
    });
  });
});