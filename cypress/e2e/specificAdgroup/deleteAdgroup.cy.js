import { dateGenerator } from '../utils/dateGenerator';
const currentDate = dateGenerator();

describe('Delete adgroup', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('audienceSelector.json').as('audience');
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

  context('When delete adgroup in adgroup page', function() {
    it('the adgroup has been deleted should not show in adgroup list', function() {
      const audience = this.audience;
      const type = this.audience.audSet.type;
      const advertising = this.audience.audSet.advertising;
      const adgp = this.audience.audSet.adgp;
      const adgroup = this.adgroup;
      const pageList = this.adgroup.pageList;
      const adgpSet = this.adgroup.adgpSet;
      const campName = `testCampaign_${currentDate}`;
      const adgpName = `testAdgroup_${currentDate}`;

      function addCampaign() {
        cy.fixture('campSelector.json').then(function() {
          const campaign = this.campaign;
          const campSet = this.campaign.campSet;
          const pageList = this.campaign.pageList;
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

      addCampaign(campName);
      addAdgroup(campName, adgpName);

      cy.visit(this.path.audience);
      cy.get(audience.addBtn).click();
      cy.get(type.radio).find('label').eq(2).click();
      cy.get(advertising.radio).find('label').eq(1).click();
      cy.get(adgp.selector).click().then((selectorInput) => {
        cy.get(selectorInput).type(adgpName);
      });
      cy.get(adgp.menu).find('label:nth(0) > div > span').eq(0).should('have.text', adgpName);
      cy.get(adgp.menu).find('label:nth(0) > div > span').eq(1).should('have.text', '-');
      cy.get(adgp.menu).find('label:nth(0) > div > span').eq(2).should('have.text', campName);

      // delete adgroup
      cy.visit(this.path.adGroup);
      cy.get(pageList.checkboxTd).eq(0).click({ force: true });
      cy.get(adgroup.deleteBtn).click();
      cy.get(adgroup.popUpWindow.submitBtn).click();
      cy.wait(1000);
      cy.get(adgpSet.successMsg).should('exist');

      // check adgroup not exists in list
      cy.visit(this.path.audience);
      cy.get(audience.addBtn).click();
      cy.get(type.radio).find('label').eq(2).click();
      cy.get(advertising.radio).find('label').eq(1).click();
      cy.get(adgp.selector).click().then((selectorInput) => {
        cy.get(selectorInput).type(adgpName);
      });
      cy.get(adgp.noDataIcon).should('exist');
      cy.get(adgp.noDataIconDescription).should('have.text', 'No data');
    });
  });
});