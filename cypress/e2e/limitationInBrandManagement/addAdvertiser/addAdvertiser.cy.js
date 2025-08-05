import { generateUUID } from '../../utils/generateUUID';
const uuid = generateUUID();

describe('Add/Copy advertiser', () => {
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

  context('When advertiser reached max quantity', function() {
    it('add advertiser button should be disabled, can not create anymore advertiser', function() {
      const brandSet = this.brand.brandSet;
      const advertiser = this.advertiser;
      const adSet = this.advertiser.adSet;
      const brandNameInput = `testBrand_${uuid}`;
      const firstAdvertiserNameInput = `firstAdvertiser_${uuid}`;
      const advertiserQuota = '2';
      const advertiserName = `testAdvertiser_${uuid}`;

      function addBrand() {
        cy.fixture('brandSelector.json').then(function() {
          const brandSet = this.brand.brandSet;
          const brand = this.brand;

          // add brand
          cy.get(brand.addBtn).click();
          cy.get(brandSet.name.input).type(brandNameInput);
          cy.get(brandSet.firstAdName.input).type(firstAdvertiserNameInput);
          cy.get(brandSet.submitBtn).click();
        });
      }

      addBrand(brandNameInput, firstAdvertiserNameInput);

      cy.visit(this.path.brand);

      // select advertiser
      cy.fixture('advertiser.json').then(() => {
        const brandNameInput = `testBrand_${uuid}`;
        const firstAdvertiserNameInput = `firstAdvertiser_${uuid}`;
        cy.selectAd(brandNameInput, firstAdvertiserNameInput);
      });
      cy.wait(1000);

      // edit brand
      cy.visit(this.path.brand);
      cy.get('tr:last').find('td:last').then((brand) => {
        cy.get(brand).find('div > button').click();
      });

      // enter advertiser quota
      cy.get(brandSet.adQuotaColumn.input).type(`${advertiserQuota}`);
      cy.get(brandSet.submitBtn).click();

      // add advertiser
      cy.get('tr:last > td:nth(0)').find('a').contains(brandNameInput).click();
      cy.wait(1000);
      cy.get(advertiser.addBtn).click();
      cy.get(adSet.name.input).type(advertiserName);
      cy.get(adSet.submitBtn).click();
      cy.get(advertiser.addBtn).should('be.disabled');
    });
  });
});