import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('Error settings for editing brand', () => {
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
    });
  });
  beforeEach(function() {
    const brand = this.brand;

    cy.visit(this.path.brand);
    cy.get(brand.searchBar).type(brandName);
    cy.get(brand.pageList.loading).should('not.exist');
    cy.get(brand.pageList.nameTd).find('a').eq(0).should('have.text', brandName);
    cy.get(brand.editBtn).eq(0).click();
  });
  after(function() {
    cy.logout();
  });
  context('Edit brand without inputting name', function() {
    it('Show error message "Required" under field and Highlighted in red', function() {
      const brandSet = this.brand.brandSet;

      cy.get(brandSet.name.input).clear();
      cy.get(brandSet.submitBtn).click();

      cy.get(brandSet.name.errorStatus).should('exist');
      cy.get(brandSet.name.errorMsg).should('have.text', 'Is required');
      cy.get(brandSet.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Add brand with inputting existing brand name', function() {
    it('Show error message "Fail Edit Brand: Missing data or conflicting data (BR100)"', function() {
      const brandSet = this.brand.brandSet;

      cy.get(brandSet.name.input).clear();
      cy.get(brandSet.name.input).type(this.ad.brand.autoTest);
      cy.get(brandSet.submitBtn).click();

      cy.get(brandSet.errorNoti).should('have.text', 'FailEdit Brand: Missing data or conflicting data (BR300)');
    });
  });
  context('Edit brand with brand name over text limit', function() {
    it('Show error message "The text is restriction to 20" under field and Highlighted in red', function() {
      const brandSet = this.brand.brandSet;
      const errName = 'Exceeds maximum character limit';
      const nameLen = errName.length;

      cy.get(brandSet.name.input).clear();
      cy.get(brandSet.name.input).type(errName);
      cy.get(brandSet.name.errorStatus).should('exist');
      cy.get(brandSet.name.errorMsg).should('have.text', errName);
      cy.get(brandSet.name.textLimit).should('have.text', `${nameLen}/30`);
      cy.get(brandSet.submitBtn).click();

      cy.get(brandSet.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
});