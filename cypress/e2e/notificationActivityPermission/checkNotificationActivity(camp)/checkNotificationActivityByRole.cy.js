import { generateUUID } from '../../utils/generateUUID';
const uuid = generateUUID();
const currentDate = new Date();
const year = currentDate.getFullYear();
const month = currentDate.toLocaleString('default', { month: 'short' }); // Short month name (e.g., "Dec")
const day = String(currentDate.getDate()).padStart(2, '0'); // Ensure 2-digit day
const todaysDate = `${day}-${month}-${year}`;
const creativeId = '[class^="style_activity_list_container"]>div:nth(0)>div>div>p';
const campaignName = `testCampaign_${uuid}`;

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
      const campaign = this.campaign;
      const navBar = this.navBar;

      function addCampaign() {
        cy.fixture('campSelector.json').then(function() {
          const campaign = this.campaign;
          const campSet = this.campaign.campSet;
          const totalBudget = '10';
          const campaignName = `testCampaign_${uuid}`;

          cy.visit(this.path.campaign);

          // Add campaign
          cy.get(campaign.addBtn).click();
          cy.get(campSet.name.input).type(`${campaignName}`);
          cy.get(campSet.budget.input).type(totalBudget);
          cy.get(campSet.submitBtn).click();
        });
      }
      addCampaign();

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.content).find('div>p').eq(1).contains(todaysDate).should('exist');
      cy.get(creativeId).eq(0).click();
      cy.get(campaign.campPath).contains(campaignName).should('exist');
      // assert its in overview tab
      cy.get(campaign.overviewTab).should('have.attr', 'aria-current', 'step');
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
      const campaign = this.campaign;
      const navBar = this.navBar;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.content).find('div>p').eq(1).contains(todaysDate).should('exist');
      cy.get(creativeId).eq(0).click();
      cy.get(campaign.campPath).contains(campaignName).should('exist');
      // assert its in overview tab
      cy.get(campaign.overviewTab).should('have.attr', 'aria-current', 'step');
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
    const campaignName = `testCampaign_${uuid}`;
    cy.deleteAssets(this.path.campaign, this.campaign, campaignName);
    cy.logout();
  });

  context('When checking notification activity by Admin', function() {
    it('page should navigate to campaign overview page if have permission to view', function() {
      const campaign = this.campaign;
      const navBar = this.navBar;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.content).find('div>p').eq(1).contains(todaysDate).should('exist');
      cy.get(creativeId).eq(0).click();
      cy.get(campaign.campPath).contains(campaignName).should('exist');
      // assert its in overview tab
      cy.get(campaign.overviewTab).should('have.attr', 'aria-current', 'step');
    });
  });
});