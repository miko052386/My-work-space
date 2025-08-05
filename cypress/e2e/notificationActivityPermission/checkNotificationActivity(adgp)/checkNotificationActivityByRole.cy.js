import { generateUUID } from '../../utils/generateUUID';
const uuid = generateUUID();
const currentDate = new Date();
const year = currentDate.getFullYear();
const month = currentDate.toLocaleString('default', { month: 'short' }); // Short month name (e.g., "Dec")
const day = String(currentDate.getDate()).padStart(2, '0'); // Ensure 2-digit day
const todaysDate = `${day}-${month}-${year}`;
const creativeId = '[class^="style_activity_list_container"]>div:nth(0)>div>div>p';
const campName = `testCampaign_${uuid}`;

describe('Check notification activity by role', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('audienceSelector.json').as('audience');
    cy.fixture('campSelector.json').as('campaign');
    cy.fixture('adgpSelector.json').as('adgroup');
    cy.fixture('brandSelector.json').as('brand');
    cy.fixture('navBarSelector.json').as('navBar');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotest.email, account.autotest.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('campSelector.json').then(() => {
      cy.visit(this.path.campaign);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When checking notification activity by manager', function() {
    it('page should navigate to campaign overview page if have permission to view', function() {
      const adgpSet = this.adgroup.adgpSet;
      const navBar = this.navBar;
      const adgpName = `testAdgroup_${uuid}`;

      function addCampaign() {
        cy.fixture('campSelector.json').then(function() {
          const campaign = this.campaign;
          const campSet = this.campaign.campSet;
          const pageList = this.campaign.pageList;
          const budget = '10';

          // Add campaign
          cy.get(campaign.addBtn).click();
          cy.get(campSet.name.input).type(campName);
          cy.get(campSet.budget.input).type(budget);
          cy.get(campSet.submitBtn).realClick();

          // Verify the campaign was added
          cy.get(pageList.nameTd).eq(0).should('have.text', campName);
        });
      }
      addCampaign(campName);

      function addAdgroup() {
        cy.fixture('adgpSelector.json').then(function() {
          const campDropDownList = '[class^="ant-popover css"] > div > div > div > div > div';
          const dailyBudget = '0.1';
          const bidderPrice = '0.1';
          const adgroup = this.adgroup;
          const pageList = this.adgroup.pageList;
          const adgpSet = this.adgroup.adgpSet;

          cy.visit(this.path.adGroup);

          // add adgroup
          cy.get(adgroup.addBtn).click();
          cy.get(adgpSet.name.input).type(adgpName);
          cy.get(adgpSet.camp.selector).click().then((Selector) => {
            cy.get(Selector).type(campName);
            cy.get(campDropDownList).find('label').eq(0).contains(`${campName}`).click();
          });
          cy.get(adgpSet.dailyBudget.input).click().then((budgetInput) => {
            cy.get(budgetInput).type(dailyBudget);
          });
          cy.get(adgpSet.bidder.input).click().then((bidderInput) => {
            cy.get(bidderInput).type(bidderPrice);
          });
          cy.get(adgpSet.submitBtn).click();
          cy.get(pageList.nameTd).eq(0).should('have.text', `${adgpName}`);
        });
      }
      addAdgroup(campName, adgpName);

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.content).find('div>p').eq(1).contains(todaysDate).should('exist');
      cy.get(creativeId).eq(0).click();
      cy.get(adgpSet.drawerTitle).contains('Edit Adgroup').should('exist');
      cy.get(adgpSet.name.input).should('have.attr', 'value', `${adgpName}`);
    });
  });
});

describe('Check notification activity by role', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('audienceSelector.json').as('audience');
    cy.fixture('campSelector.json').as('campaign');
    cy.fixture('adgpSelector.json').as('adgroup');
    cy.fixture('brandSelector.json').as('brand');
    cy.fixture('navBarSelector.json').as('navBar');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotestSA.email, account.autotestSA.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('campSelector.json').then(() => {
      cy.visit(this.path.campaign);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When checking notification activity by SA', function() {
    it('page should navigate to campaign overview page if have permission to view', function() {
      const adgpSet = this.adgroup.adgpSet;
      const navBar = this.navBar;
      const adgpName = `testAdgroup_${uuid}`;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.content).find('div>p').eq(1).contains(todaysDate).should('exist');
      cy.get(creativeId).eq(0).click();
      cy.get(adgpSet.drawerTitle).contains('Edit Adgroup').should('exist');
      cy.get(adgpSet.name.input).should('have.attr', 'value', `${adgpName}`);
    });
  });
});

describe('Check notification activity by role', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('audienceSelector.json').as('audience');
    cy.fixture('campSelector.json').as('campaign');
    cy.fixture('adgpSelector.json').as('adgroup');
    cy.fixture('brandSelector.json').as('brand');
    cy.fixture('navBarSelector.json').as('navBar');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotestAdmin.email, account.autotestAdmin.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('campSelector.json').then(() => {
      cy.visit(this.path.campaign);
    });
  });
  after(function() {
    const campName = `testCampaign_${uuid}`;
    cy.deleteAssets(this.path.campaign, this.campaign, campName);
    cy.logout();
  });

  context('When checking notification activity by Admin', function() {
    it('page should navigate to campaign overview page if have permission to view', function() {
      const adgpSet = this.adgroup.adgpSet;
      const navBar = this.navBar;
      const adgpName = `testAdgroup_${uuid}`;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.content).find('div>p').eq(1).contains(todaysDate).should('exist');
      cy.get(creativeId).eq(0).click();
      cy.get(adgpSet.drawerTitle).contains('Edit Adgroup').should('exist');
      cy.get(adgpSet.name.input).should('have.attr', 'value', `${adgpName}`);
    });
  });
});