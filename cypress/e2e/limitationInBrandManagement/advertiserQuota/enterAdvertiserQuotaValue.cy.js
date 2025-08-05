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

  context('When first advertiser exists and enter 0 in advertiser quota column', function() {
    it('should show error message "number minimum the limit(1)"', function() {
      const brandSet = this.brand.brandSet;
      const brandNameInput = `testBrand_${uuid}`;
      const firstAdvertiserNameInput = `firstAdvertiser_${uuid}`;
      const advertiserQuota = '0';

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

      // edit brand
      cy.visit(this.path.brand);
      cy.get('tr:last').find('td:last').then((brand) => {
        cy.get(brand).find('div > button').click();
      });
      // clear advertiser quota input
      cy.get(brandSet.adQuotaColumn.input).clear().type(`${advertiserQuota}`);
      cy.get(brandSet.adQuotaColumn.errorMsg).should('have.text', 'number minimum the limit(1)');
    });
  });

  context('When first advertiser exists and enter 1 in advertiser quota column', function() {
    it('should show error message "number minimum the limit(2)"', function() {
      const advertiser = this.advertiser;
      const adSet = this.advertiser.adSet;
      const brandSet = this.brand.brandSet;
      const brandNameInput = `testBrand_${uuid}`;
      const firstAdvertiserNameInput = `firstAdvertiser_${uuid}`;
      const advertiserName = `testAdvertiser_${uuid}`;
      const advertiserQuota = '1';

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

      // click brand name to advertiser page
      cy.visit(this.path.brand);
      cy.get('tr:last').find('td').eq(0).contains(`${brandNameInput}`).click();
      cy.wait(1000);

      // add advertiser
      cy.get(advertiser.addBtn).should('exist').then((addBtn) => {
        cy.get(addBtn).click();
      });
      cy.get(adSet.name.input).type(advertiserName);
      cy.get(adSet.submitBtn).click();
      cy.get('tr:last').contains(advertiserName).should('exist');

      // edit brand
      cy.visit(this.path.brand);
      cy.get('tr:last').find('td:last').then((brand) => {
        cy.get(brand).find('div > button').click();
      });

      // edit advertiser quota column
      cy.get(brandSet.adQuotaColumn.input).clear().type(`${advertiserQuota}`);
      cy.get(brandSet.adQuotaColumn.errorMsg).should('have.text', 'number minimum the limit(2)');
    });
  });

  context('When enter 0.1 in column', function() {
    it('value will be auto correct to 0', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;
      const adQuota = '0.1';

      cy.get(brand.addBtn).click();
      cy.get(brandSet.adQuotaColumn.input).type(adQuota).then((adQuotaValue) => {
        cy.get(adQuotaValue).should('have.value', '0');
      });
    });
  });

  context('When click on up/down arrow to adjust advertiser quota', function() {
    it('value will be changed, can not lower than 0', function() {
      const brand = this.brand;
      const brandSet = this.brand.brandSet;

      cy.get(brand.addBtn).click();
      cy.get(brandSet.adQuotaColumn.input).then((adQuotaInput) => {
      // click up arrow and assert input value
        for (let i = 0; i < 5; i++) {
          cy.get(adQuotaInput).type('{uparrow}');
        }
        cy.get(adQuotaInput).should('have.value', '5');
        // click down arrow and assert input value
        for (let i = 0; i < 5; i++) {
          cy.get(adQuotaInput).type('{downarrow}');
        }
        cy.get(adQuotaInput).should('have.value', '0');
      });
    });
  });
});