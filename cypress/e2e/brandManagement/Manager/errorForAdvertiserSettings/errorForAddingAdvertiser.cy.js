import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('Error settings for adding advertiser', () => {
  const brandName = `brand_${uuid}`;
  const adName = `firstAdName_${uuid}`;

  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      cy.login(account.autotest.email, account.autotest.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('brandSelector.json').then((brand) => {
      this.brand = brand;

      cy.visit(this.path.brand);
      cy.get(brand.addBtn).click();
      cy.get(brand.brandSet.name.input).type(brandName);
      cy.get(brand.brandSet.firstAdName.input).type(adName);
      cy.get(brand.brandSet.submitBtn).click();

      cy.get(brand.brandSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(brand.brandSet.successMsg).should('exist').and('have.text', 'SuccessAdd Brand');

      cy.get(brand.searchBar).type(brandName);
      cy.get(brand.pageList.loading).should('not.exist');
      cy.get(brand.pageList.nameTd).find('a').eq(0).should('have.text', brandName);
      cy.get(brand.pageList.nameTd).find('a').eq(0).click();
      cy.url().should('include', 'brand/').then(() => {
        cy.url().as('adPage');
      });
    });
    cy.fixture('advertiserSelector.json').as('advertiser');
  });
  beforeEach(function() {
    cy.visit(this.adPage);
    cy.get(this.advertiser.addBtn).click();
  });
  after(function() {
    cy.logout();
  });
  context('Add advertiser without inputting name', function() {
    it('Show error message "Required" under field and Highlighted in red', function() {
      const adSet = this.advertiser.adSet;

      cy.get(adSet.submitBtn).click();
      cy.get(adSet.name.errorStatus).should('exist');
      cy.get(adSet.name.errorMsg).should('have.text', 'Is required');
      cy.get(adSet.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Add advertiser with name over text limit', function() {
    it('Show error message "Exceeds maximum character limit" under field and Highlighted in red', function() {
      const adSet = this.advertiser.adSet;
      const errName = 'Exceeds maximum character limit';
      const nameLen = errName.length;

      cy.get(adSet.name.input).type(errName);
      cy.get(adSet.name.errorStatus).should('exist');
      cy.get(adSet.name.errorMsg).should('have.text', errName);
      cy.get(adSet.name.textLimit).should('have.text', `${nameLen}/30`);
      cy.get(adSet.submitBtn).click();

      cy.get(adSet.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Add advertiser with existing advertiser name in same brand', function() {
    it('Show error message "FailAdd Advertiser: Missing data or conflicting data (BR100)"', function() {
      const adSet = this.advertiser.adSet;

      cy.get(adSet.name.input).type(adName);
      cy.get(adSet.submitBtn).click();

      cy.get(adSet.errorNoti).should('have.text', 'FailAdd Advertiser: Missing data or conflicting data (AV100)');
    });
  });
  context('Add advertiser with existing advertiser name in other brand', function() {
    it('The advertiser can be created successfully', function() {
      const adSet = this.advertiser.adSet;

      cy.get(adSet.name.input).type(this.ad.advertiser.autoTest);
      cy.get(adSet.submitBtn).click();

      cy.get(adSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adSet.successMsg).should('exist').and('have.text', 'SuccessAdd Advertiser');
    });
  });
});