import { generateUUID } from '../../utils/generateUUID';
const uuid = generateUUID();

describe('Enter campaign quota value', () => {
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

  context('When enter campaign quota value 0', function() {
    it('should not be able to create any campaign', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;
      const campaign = this.campaign;
      const brandNameInput = `testBrand_${uuid}`;
      const firstAdvertiserNameInput = `firstAdvertiser_${uuid}`;
      const campQuota = '0';

      // add brand
      cy.get(brand.addBtn).click();
      cy.get(brandSet.name.input).type(brandNameInput);
      cy.get(brandSet.firstAdName.input).type(firstAdvertiserNameInput);
      cy.get(brandSet.campQuotaColumn.input).type(campQuota);
      cy.get(brandSet.submitBtn).click();

      cy.visit(this.path.brand);

      // select advertiser
      cy.fixture('advertiser.json').then(() => {
        const brand = `${brandNameInput}`;
        const advertiser = `${firstAdvertiserNameInput}`;
        cy.selectAd(brand, advertiser);
      });
      cy.visit(this.path.campaign);
      cy.get(campaign.addBtn).should('be.disabled');
    });
  });

  context('When there are already 3 campaigns in current advertiser', function() {
    it('campaign quota should not be lower than current existed campaigns', function() {
      const brandSet = this.brand.brandSet;
      const brandNameInput = `testBrand_${uuid}`;
      const firstAdvertiserNameInput = `firstAdvertiser_${uuid}`;
      const campQuota = '1';

      // select advertiser
      cy.fixture('advertiser.json').then(() => {
        const brand = `${brandNameInput}`;
        const advertiser = `${firstAdvertiserNameInput}`;
        cy.selectAd(brand, advertiser);
      });

      // edit brand
      cy.visit(this.path.brand);
      cy.get('tr:last').find('td:last').then((brand) => {
        cy.get(brand).find('div > button').click();
      });
      // clear camp quota input
      cy.get(brandSet.campQuotaColumn.input).clear();
      cy.get(brandSet.submitBtn).click();

      function addCampaign() {
        cy.fixture('campSelector.json').then(function() {
          const campaign = this.campaign;
          const campSet = this.campaign.campSet;
          const pageList = this.campaign.pageList;
          const budget = '10';
          const campaignNames = ['campaign_1', 'campaign_2', 'campaign_3'];

          cy.visit(this.path.campaign);

          // select advertiser
          cy.fixture('advertiser.json').then(() => {
            const brand = `${brandNameInput}`;
            const advertiser = `${firstAdvertiserNameInput}`;
            cy.selectAd(brand, advertiser);
          });

          // Add campaign
          campaignNames.forEach((campaignName) => {
            cy.get(campaign.addBtn).click();
            cy.get(campSet.name.input).type(`${campaignName}`);
            cy.get(campSet.budget.input).type(budget);
            cy.get(campSet.submitBtn).realClick();

            // Verify the campaign was added
            cy.get(pageList.nameTd).eq(0).should('have.text', `${campaignName}`);
          });
        });
      }

      addCampaign();

      cy.visit(this.path.brand);
      cy.get('tr:last').find('td:last').then((brand) => {
        cy.get(brand).find('div > button').click();
      });
      cy.get(brandSet.campQuotaColumn.input).clear().type(campQuota);
      cy.get(brandSet.campQuotaColumn.errorMsg).should('have.text', 'number minimum the limit(3)');
    });
  });

  context('When enter campaign quota value 0', function() {
    it('should not be able to create any campaign', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;
      const campaign = this.campaign;
      const brandNameInput = `testBrand_${uuid}`;
      const firstAdvertiserNameInput = `firstAdvertiser_${uuid}`;
      const campQuota = '0';

      // add brand
      cy.get(brand.addBtn).click();
      cy.get(brandSet.name.input).type(brandNameInput);
      cy.get(brandSet.firstAdName.input).type(firstAdvertiserNameInput);
      cy.get(brandSet.campQuotaColumn.input).type(campQuota);
      cy.get(brandSet.submitBtn).click();

      cy.visit(this.path.brand);

      // select advertiser
      cy.fixture('advertiser.json').then(() => {
        const brand = `${brandNameInput}`;
        const advertiser = `${firstAdvertiserNameInput}`;
        cy.selectAd(brand, advertiser);
      });
      cy.visit(this.path.campaign);
      cy.get(campaign.addBtn).should('be.disabled');
    });
  });

  context('When enter 0.1 in column', function() {
    it('value will be auto correct to 0', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;
      const campQuota = '0.1';

      cy.get(brand.addBtn).click();
      cy.get(brandSet.campQuotaColumn.input).type(campQuota).then((campQuotaValue) => {
        cy.get(campQuotaValue).should('have.value', '0');
      });
    });
  });

  context('When click on up/down arrow to adjust campaing quota', function() {
    it('value will be changed, can not lower than 0', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;

      cy.get(brand.addBtn).click();
      cy.get(brandSet.campQuotaColumn.input).then((campQuotaInput) => {
        // click up arrow and assert input value
        for (let i = 0; i < 5; i++) {
          cy.get(campQuotaInput).type('{uparrow}');
        }
        cy.get(campQuotaInput).should('have.value', '5');
        // click down arrow and assert input value
        for (let i = 0; i < 5; i++) {
          cy.get(campQuotaInput).type('{downarrow}');
        }
        cy.get(campQuotaInput).should('have.value', '0');
      });
    });
  });
});