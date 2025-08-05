import { generateUUID } from '../../utils/generateUUID';
const uuid = generateUUID();

describe('Enter campaign total budget value', () => {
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

  context('When campaign total budget value > budget limit per campaign', function() {
    it('should show error message "number exceeds the limit()"', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;
      const brandNameInput = `testBrand_${uuid}`;
      const firstAdvertiserNameInput = `firstAdvertiser_${uuid}`;
      const budgetLimit = '5';

      // add brand
      cy.get(brand.addBtn).click();
      cy.get(brandSet.name.input).type(brandNameInput);
      cy.get(brandSet.firstAdName.input).type(firstAdvertiserNameInput);
      cy.get(brandSet.budgetLimitColumn.input).type(budgetLimit);
      cy.get(brandSet.submitBtn).click();

      cy.visit(this.path.campaign);

      // select advertiser
      cy.fixture('advertiser.json').then(() => {
        const brand = `${brandNameInput}`;
        const advertiser = `${firstAdvertiserNameInput}`;
        cy.selectAd(brand, advertiser);
      });
      cy.wait(1000);

      function addCampaign() {
        cy.fixture('campSelector.json').then(function() {
          const campaign = this.campaign;
          const campSet = this.campaign.campSet;
          const totalBudget = '10';
          const campaignName = `testCampaign_${uuid}`;

          cy.visit(this.path.campaign);

          // select advertiser
          cy.fixture('advertiser.json').then(() => {
            const brand = `${brandNameInput}`;
            const advertiser = `${firstAdvertiserNameInput}`;
            cy.selectAd(brand, advertiser);
          });

          // Add campaign
          cy.get(campaign.addBtn).click();
          cy.get(campSet.name.input).type(`${campaignName}`);
          cy.get(campSet.budget.input).type(totalBudget);
          cy.get(campSet.budget.errorMsg).should('have.text', 'number exceeds the limit(5)');
        });
      }
      addCampaign();
    });
  });

  context('When no budget limit in current brand', function() {
    it('total budget should not have limit', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;
      const brandNameInput = `testBrand_1_${uuid}`;
      const firstAdvertiserNameInput = `firstAdvertiser_${uuid}`;

      // add brand
      cy.get(brand.addBtn).click();
      cy.get(brandSet.name.input).type(brandNameInput);
      cy.get(brandSet.firstAdName.input).type(firstAdvertiserNameInput);
      cy.get(brandSet.submitBtn).click();
      cy.wait(1500);

      // edit brand
      cy.get('tr:last').find('td:last').then((brand) => {
        cy.get(brand).find('div > button').click();
      });
      cy.get(brandSet.budgetLimitColumn.input).should('have.value', '');
      cy.get(brandSet.submitBtn).click();

      function addCampaign() {
        cy.fixture('campSelector.json').then(function() {
          const campaign = this.campaign;
          const campSet = this.campaign.campSet;
          const totalBudget = '1000000000000000';
          const campaignName = `testCampaign_${uuid}`;

          cy.visit(this.path.campaign);

          // select advertiser
          cy.fixture('advertiser.json').then(() => {
            const brand = `${brandNameInput}`;
            const advertiser = `${firstAdvertiserNameInput}`;
            cy.selectAd(brand, advertiser);
          });

          cy.wait(1000);

          // Add campaign
          cy.get(campaign.addBtn).click();
          cy.get(campSet.name.input).type(`${campaignName}`);
          cy.get(campSet.budget.input).type(totalBudget);
          cy.get(campSet.budget.input).should('have.value', totalBudget);
        });
      }
      addCampaign();
    });
  });

  context('When browsing campaign quota, advertiser quota, and budget limit columns', function() {
    it('should show numbers under each column', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;
      const brandNameInput = `testBrand_2_${uuid}`;
      const firstAdvertiserNameInput = `firstAdvertiser_${uuid}`;
      const advertiserQuota = '3';
      const campQuota = '5';
      const budgetLimit = '100';

      // add brand
      cy.get(brand.addBtn).click();
      cy.get(brandSet.name.input).type(brandNameInput);
      cy.get(brandSet.firstAdName.input).type(firstAdvertiserNameInput);
      cy.get(brandSet.submitBtn).click();
      cy.get('tr:last', { timeout: 3000 }).contains(brandNameInput).should('exist');

      // edit brand
      cy.get('tr:last').find('td:last').then((brand) => {
        cy.get(brand).find('div > button').click();
      });

      cy.get(brandSet.adQuotaColumn.input).type(advertiserQuota);
      cy.get(brandSet.campQuotaColumn.input).type(campQuota);
      cy.get(brandSet.budgetLimitColumn.input).type(budgetLimit);
      cy.get(brandSet.submitBtn).click();

      // assert each column has value
      cy.get('tr:last').scrollIntoView().then((brandName) => {
        cy.get(brandName).find('td').eq(2).should('have.text', `${advertiserQuota}`);
      });
      cy.get('tr:last').scrollIntoView().then((brandName) => {
        cy.get(brandName).find('td').eq(3).should('have.text', `${campQuota}`);
      });
      cy.get('tr:last').scrollIntoView().then((brandName) => {
        cy.get(brandName).find('td').eq(4).should('have.text', `$${budgetLimit}`);
      });
    });
  });
});