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
    cy.get(pageList.nameTd).eq(0).should('have.text', `${campName}`);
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
    const bidPrice = '0.1';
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
    cy.get(adgpSet.bidPrice.input).click().then((bidPriceInput) => {
      cy.get(bidPriceInput).type(bidPrice);
    });
    cy.get(adgpSet.bidder.input).click().then((bidderInput) => {
      cy.get(bidderInput).type(bidderPrice);
    });
    cy.get(adgpSet.submitBtn).click();
    cy.get(pageList.nameTd).eq(0).should('have.text', `${adgpName}`);
  });
}

describe('Edit adgroup, browse log', () => {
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

  context('When edit adgroup and browse log', function() {
    it('Should navigate to log window and show log on top', function() {
      const firstAdgp = 'tbody > tr > td';
      const adgroup = this.adgroup;
      const adgpSet = this.adgroup.adgpSet;
      const pageList = this.adgroup.pageList;
      const adgpName = `testAdgroup_${currentDate}`;
      const editAdgpName = `${adgpName}__edit`;
      const dailyBudget = '0.1';
      const editDailyBudget = '0.2';
      const editBidPrice = '0.4';
      const bidderPrice = '0.1';
      const editBidderPrice = '0.3';
      const editTelcoMarkup = '2';
      const editMarkup = '1';

      addCampaign();
      addAdgroup();

      cy.get(firstAdgp).eq(1).realHover();
      cy.get(adgroup.editHref).eq(0).click();

      // edit adgroup columns
      cy.get(adgpSet.name.input).click().then((nameInput) => {
        cy.get(nameInput).clear().type(editAdgpName);
      });
      cy.get(adgpSet.dailyBudget.input).click().then((budgetInput) => {
        cy.get(budgetInput).clear().type(editDailyBudget);
      });
      cy.get(adgpSet.bidPrice.input).click().then((bidPriceInput) => {
        cy.get(bidPriceInput).clear().type(editBidPrice);
      });
      cy.get(adgpSet.bidder.input).click().then((bidderInput) => {
        cy.get(bidderInput).clear().type(editBidderPrice);
      });
      cy.get(adgpSet.telcoMarkup.input).click().type(editTelcoMarkup);
      cy.get(adgpSet.markup.input).eq(1).click().type(editMarkup);
      cy.get(adgpSet.submitBtn).click();

      // check log
      cy.get(pageList.nameTd).eq(0).should('have.text', `${editAdgpName}`);
      cy.get(adgroup.logs).click();
      cy.get(adgroup.logWindow.content).eq(1).should('have.text', 'Update').and('exist');
      cy.get(adgroup.logWindow.addBtn).click();
      cy.get(adgroup.logWindow.nameColumn).should('have.text', `${adgpName}` + ' to ' + `${editAdgpName}`).and('exist');
      cy.get(adgroup.logWindow.dailyBudgetColumn).should('have.text', `${dailyBudget}` + ' to ' + `${editDailyBudget}`).and('exist');
      cy.get(adgroup.logWindow.bidderPriceColumn).should('have.text', `${bidderPrice}` + ' to ' + `${editBidderPrice}`).and('exist');
      cy.get(adgroup.logWindow.telcoMarupColumn).should('have.text', 'null' + ' to ' + `${editTelcoMarkup}`).and('exist');
      cy.get(adgroup.logWindow.agencyMarupColumn).should('have.text', 'null' + ' to ' + `${editMarkup}`).and('exist');
    });
  });

  context('When turn on/off adgroup action and browse log', function() {
    it('log should show true to false/false to true', function() {
      const adgroup = this.adgroup;
      const actionSwitch = 'tbody > tr > td:nth(3)';

      cy.visit(this.path.adGroup);

      cy.get(actionSwitch).find('label').then(($switch) => {
        const ariaChecked = $switch.attr('aria-checked');

        // check action switch is off, turn on and check log
        if (ariaChecked === 'false') {
          cy.get(actionSwitch).find('label').click();
          cy.get(adgroup.logs).realClick();
          cy.get(adgroup.logWindow.content).eq(1).should('have.text', 'Run').and('exist');
          cy.get(adgroup.logWindow.addBtn).click();
          cy.get(adgroup.logWindow.nameColumn).should('have.text', 'true to false').and('exist');
          cy.visit(this.path.adGroup);

          cy.get(actionSwitch).find('label').then(($switch) => {
            const ariaChecked = $switch.attr('aria-checked');
            // check action switch is on, turn off and check log
            if (ariaChecked === 'true') {
              cy.get(actionSwitch).find('label').click();
              cy.get(adgroup.logs).realClick();
              cy.get(adgroup.logWindow.content).eq(1).should('have.text', 'Run').and('exist');
              cy.get(adgroup.logWindow.addBtn).click();
              cy.get(adgroup.logWindow.nameColumn).should('have.text', 'false to true').and('exist');
            }
          });
        }
      });
    });
  });

  context('When edit columns to empy value in adgroup and browse log', function() {
    it('Should navigate to log window and show log on top', function() {
      const firstAdgp = 'tbody > tr > td';
      const bidPriceColumn = 'table[class="ght-descriptions-table"] > tbody > tr:nth(0) > td > div > p';
      const telcoMarupColumn = 'table[class="ght-descriptions-table"] > tbody > tr:nth(1) > td > div > p';
      const agencyMarupColumn = 'table[class="ght-descriptions-table"] > tbody > tr:nth(2) > td > div > p';
      const adgroup = this.adgroup;
      const adgpSet = this.adgroup.adgpSet;
      const pageList = this.adgroup.pageList;
      const adgpName = `testAdgroup_${currentDate}`;
      const editAdgpName = `${adgpName}__edit`;
      const editBidPrice = '0.4';
      const editTelcoMarkup = '2';
      const editMarkup = '1';

      cy.visit(this.path.adGroup);

      cy.get(firstAdgp).eq(1).realHover();
      cy.get(adgroup.editHref).eq(0).click();

      // edit adgroup columns
      cy.get(adgpSet.bidPrice.input).click().then((bidPriceInput) => {
        cy.get(bidPriceInput).clear();
      });
      cy.get(adgpSet.telcoMarkup.input).clear();
      cy.get(adgpSet.markup.input).eq(1).clear();
      cy.get(adgpSet.submitBtn).click();

      // check log
      cy.get(pageList.nameTd).eq(0).should('have.text', `${editAdgpName}`);
      cy.get(adgroup.logs).click();
      cy.get(adgroup.logWindow.content).eq(1).should('have.text', 'Update').and('exist');
      cy.get(adgroup.logWindow.addBtn).click();
      cy.get(bidPriceColumn).should('have.text', `${editBidPrice}` + ' to ' + 'null').and('exist');
      cy.get(telcoMarupColumn).should('have.text', `${editTelcoMarkup}` + ' to ' + 'null').and('exist');
      cy.get(agencyMarupColumn).should('have.text', `${editMarkup}` + ' to ' + 'null').and('exist');
    });
  });
});