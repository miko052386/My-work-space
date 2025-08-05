import { dateGenerator } from '../../utils/dateGenerator';
const currentDate = dateGenerator();

function addCampaign() {
  cy.fixture('campSelector.json').then(function() {
    const campaign = this.campaign;
    const campSet = this.campaign.campSet;
    const pageList = this.campaign.pageList;
    const campName = `testCampaign_${currentDate}`;
    const budget = '10';

    cy.visit(this.path.campaign);

    // Add campaign
    cy.get(campaign.addBtn).click();
    cy.get(campSet.name.input).type(campName);
    cy.get(campSet.budget.input).type(budget);
    cy.get(campSet.submitBtn).realClick();

    // Verify the campaign was added
    cy.get(pageList.nameTd).eq(0).should('have.text', campName);
  });
}
function addAdgroup() {
  cy.fixture('adgpSelector.json').then(function() {
    const adgroup = this.adgroup;
    const adgpSet = this.adgroup.adgpSet;
    const pageList = this.adgroup.pageList;
    const campDropDownList = '[class^="ant-popover css"] > div > div > div > div > div';
    const campName = `testCampaign_${currentDate}`;
    const adgpName = `testAdgroup_${currentDate}`;
    const dailyBudget = '0.1';
    const bidderPrice = '0.1';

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

describe('Copy adgroup, browse log', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('campSelector.json').as('campaign');
    cy.fixture('adgpSelector.json').as('adgroup');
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
  });
  after(function() {
    const campName = `testCampaign_${currentDate}`;
    cy.deleteAssets(this.path.campaign, this.campaign, campName);
    cy.logout();
  });

  context('When copy adgroup and browse log', function() {
    it('Should navigate to log window and show log on top', function() {
      const adgroup = this.adgroup;
      const adgpSet = this.adgroup.adgpSet;
      const firstAdgp = 'tbody > tr > td';
      const adgpName = `testAdgroup_${currentDate}`;

      addCampaign();
      addAdgroup();

      cy.get(firstAdgp).eq(1).realHover();
      cy.wait(500);
      cy.get(adgroup.copyBtn).eq(0).click();
      cy.get(adgpSet.submitBtn).click();
      cy.get(adgroup.logs).click();
      cy.get(adgroup.logWindow.content).eq(1).should('have.text', 'Copy').and('exist');
      cy.get(adgroup.logWindow.addBtn).click();
      cy.get(adgroup.logWindow.nameColumn).should('have.text', '   to ' + `${adgpName}`).and('exist');
    });
  });
});