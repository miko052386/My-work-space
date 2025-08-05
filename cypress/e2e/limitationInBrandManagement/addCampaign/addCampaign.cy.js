import { generateUUID } from '../../utils/generateUUID';
const uuid = generateUUID();

describe('Add/Copy campaign', () => {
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

  context('When campaign reached max quantity', function() {
    it('add campaign button should be disabled, can not create anymore campaign', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;
      const campaign = this.campaign;
      const campSet = this.campaign.campSet;
      const brandNameInput = `testBrand_${uuid}`;
      const firstAdvertiserNameInput = `firstAdvertiser_${uuid}`;
      const campQuota = '2';

      // add brand
      cy.get(brand.addBtn).click();
      cy.get(brandSet.name.input).type(brandNameInput);
      cy.get(brandSet.firstAdName.input).type(firstAdvertiserNameInput);
      cy.get(brandSet.campQuotaColumn.input).type(campQuota);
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
          cy.get(campSet.submitBtn).click();
        });
      }
      addCampaign();

      cy.get('tr').find('td').eq(1).realHover().then(() => {
        cy.get(campaign.copyBtn).click();
      });
      cy.get(campSet.submitBtn).click();

      // assert copy/add campaign button are disabled
      cy.get('tr').find('td').eq(1).realHover().then(() => {
        cy.get(campaign.copyBtn).should('have.attr', 'aria-disabled', 'true');
      });
      cy.get(campaign.addBtn).should('be.disabled');
    });
  });
});