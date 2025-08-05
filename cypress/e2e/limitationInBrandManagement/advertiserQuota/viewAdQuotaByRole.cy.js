import { generateUUID } from '../../utils/generateUUID';
const uuid = generateUUID();

describe('Enter advertiser quota value', () => {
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

  context('When advertiser quota has been set', function() {
    it('login as manager to view advertiser quota, should be able to view column', function() {
      const brandNameInput = `testBrand_${uuid}`;
      const firstAdvertiserNameInput = `firstAdvertiser_${uuid}`;
      const advertiserQuota = '2';

      function addBrand() {
        cy.fixture('brandSelector.json').then(function() {
          const brandSet = this.brand.brandSet;
          const brand = this.brand;
          const advertiserQuota = '2';

          // add brand
          cy.get(brand.addBtn).click();
          cy.get(brandSet.name.input).type(brandNameInput);
          cy.get(brandSet.firstAdName.input).type(firstAdvertiserNameInput);
          cy.get(brandSet.adQuotaColumn.input).type(advertiserQuota);
          cy.get(brandSet.submitBtn).click();
        });
      }

      addBrand(brandNameInput, firstAdvertiserNameInput);

      cy.visit(this.path.brand);

      // select advertiser
      cy.fixture('advertiser.json').then(() => {
        const brand = `${brandNameInput}`;
        const advertiser = `${firstAdvertiserNameInput}`;
        cy.selectAd(brand, advertiser);
      });

      cy.get('tr:last').scrollIntoView().then((brandName) => {
        cy.get(brandName).find('td').eq(2).should('have.text', `${advertiserQuota}`);
      });
    });
  });
});