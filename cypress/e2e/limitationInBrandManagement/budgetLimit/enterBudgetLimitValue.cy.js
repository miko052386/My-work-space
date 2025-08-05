import { generateUUID } from '../../utils/generateUUID';
import { dateGenerator } from '../../utils/dateGenerator';
const currentDate = dateGenerator();
const uuid = generateUUID();

describe('Enter budget limit value', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('audienceSelector.json').as('audience');
    cy.fixture('campSelector.json').as('campaign');
    cy.fixture('adgpSelector.json').as('adgroup');
    cy.fixture('brandSelector.json').as('brand');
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
    cy.fixture('brandSelector.json').then((brand) => {
      this.brand = brand;
      cy.visit(this.path.brand);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When enter budget limit value - if budget limit < campaign total budget', function() {
    it('should show error message "number minimum the limit()"', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;
      const campNames = [`testCampaign_1_${currentDate}`, `testCampaign_2_${currentDate}`, `testCampaign_3_${currentDate}`];
      const brandNameInput = `testBrand_${uuid}`;
      const firstAdvertiserNameInput = `firstAdvertiser_${uuid}`;
      const budgetLimit = '2';

      function addCampaign() {
        cy.fixture('campSelector.json').then(function() {
          const campaign = this.campaign;
          const campSet = this.campaign.campSet;
          const pageList = this.campaign.pageList;
          const budgets = ['3', '4', '5'];

          cy.visit(this.path.campaign);

          campNames.forEach((campName, index) => {
            // Add campaign
            cy.get(campaign.addBtn).click();
            cy.get(campSet.name.input).type(campName);

            const budget = budgets[index % budgets.length]; // 防止 index 超出 budgets 長度
            cy.get(campSet.budget.input).type(budget);
            cy.get(campSet.submitBtn).click();

            // Verify the campaign was added
            cy.get(pageList.nameTd).eq(0).should('have.text', campName);
          });
        });
      }

      // add brand
      cy.get(brand.addBtn).click();
      cy.get(brandSet.name.input).type(brandNameInput);
      cy.get(brandSet.firstAdName.input).type(firstAdvertiserNameInput);
      cy.get(brandSet.submitBtn).click();

      cy.visit(this.path.campaign);

      // select advertiser
      cy.fixture('advertiser.json').then(() => {
        const brand = `${brandNameInput}`;
        const advertiser = `${firstAdvertiserNameInput}`;
        cy.selectAd(brand, advertiser);
      });
      cy.wait(1000);

      addCampaign();

      cy.visit(this.path.brand);
      // edit brand
      cy.get('tr').last().then(() => {
        cy.get('td').last().find('button').click();
      });
      cy.get(brandSet.budgetLimitColumn.input).type(budgetLimit);
      cy.get(brandSet.budgetLimitColumn.errorMsg).should('have.text', 'number minimum the limit(5)');
    });
  });

  context('When enter 0.1 in column', function() {
    it('value will be auto correct to 0', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;
      const budgetLimit = '0.1';

      cy.get(brand.addBtn).click();
      cy.get(brandSet.budgetLimitColumn.input).type(budgetLimit).then((budgetLimitValue) => {
        cy.get(budgetLimitValue).should('have.value', '0');
      });
    });
  });

  context('When click on up/down arrow to adjust budget limit value', function() {
    it('value will be changed, can not lower than 0', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;

      cy.get(brand.addBtn).click();
      cy.get(brandSet.budgetLimitColumn.input).then((budgetLimitInput) => {
      // click up arrow and assert input value
        for (let i = 0; i < 5; i++) {
          cy.get(budgetLimitInput).type('{uparrow}');
        }
        cy.get(budgetLimitInput).should('have.value', '5');
        // click down arrow and assert input value
        for (let i = 0; i < 5; i++) {
          cy.get(budgetLimitInput).type('{downarrow}');
        }
        cy.get(budgetLimitInput).should('have.value', '0');
      });
    });
  });
});