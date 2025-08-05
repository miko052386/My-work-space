import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();


describe('Error settings for adding brand', () => {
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
    cy.fixture('brandSelector.json').as('brand');
  });
  beforeEach(function() {
    cy.visit(this.path.brand);
    cy.get(this.brand.addBtn).click();
  });
  after(function() {
    cy.logout();
  });
  context('Add brand without inputting name', function() {
    it('Show error message "Required" under field and Highlighted in red', function() {
      const brandSet = this.brand.brandSet;

      cy.get(brandSet.firstAdName.input).type('Test123');
      cy.get(brandSet.submitBtn).click();

      cy.get(brandSet.name.errorStatus).should('exist');
      cy.get(brandSet.name.errorMsg).should('have.text', 'Is required');
      cy.get(brandSet.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Add brand without inputting first ad name', function() {
    it('Show error message "Required" under field and Highlighted in red', function() {
      const brandSet = this.brand.brandSet;

      cy.get(brandSet.name.input).type('Test123');
      cy.get(brandSet.submitBtn).click();

      cy.get(brandSet.firstAdName.errorStatus).should('exist');
      cy.get(brandSet.firstAdName.errorMsg).should('have.text', 'Is required');
      cy.get(brandSet.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Add brand with inputting existing brand name', function() {
    it('Show error message "Add Brand: Missing data or conflicting data (BR100)"', function() {
      const brandSet = this.brand.brandSet;

      cy.get(brandSet.name.input).type(this.ad.brand.autoTest);
      cy.get(brandSet.firstAdName.input).type('Test123');
      cy.get(brandSet.submitBtn).click();

      cy.get(brandSet.errorNoti).should('have.text', 'FailAdd Brand: Missing data or conflicting data (BR100)');
    });
  });
  context('Add brand with inputting existing advertiser name', function() {
    it('The brand and advertiser can be created successfully', function() {
      const brandSet = this.brand.brandSet;

      cy.get(brandSet.name.input).type(`SameAdName_${uuid}`);
      cy.get(brandSet.firstAdName.input).type(this.ad.advertiser.autoTest);
      cy.get(brandSet.submitBtn).click();

      cy.get(brandSet.successMsg).should('have.text', 'SuccessAdd Brand');
    });
  });
  context('Add brand with brand name over text limit', function() {
    it('Show error message "The text is restriction to 20" under field and Highlighted in red', function() {
      const brandSet = this.brand.brandSet;
      const errName = 'Exceeds maximum character limit';
      const nameLen = errName.length;

      cy.get(brandSet.name.input).type(errName);
      cy.get(brandSet.name.errorStatus).should('exist');
      cy.get(brandSet.name.errorMsg).should('have.text', errName);
      cy.get(brandSet.name.textLimit).should('have.text', `${nameLen}/30`);
      cy.get(brandSet.firstAdName.input).type(this.ad.advertiser.autoTest);
      cy.get(brandSet.submitBtn).click();

      cy.get(brandSet.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Add brand with advertiser name over text limit', function() {
    it('Show error message "The text is restriction to 20" under field and Highlighted in red', function() {
      const brandSet = this.brand.brandSet;
      const errName = 'Exceeds maximum character limit';
      const nameLen = errName.length;

      cy.get(brandSet.name.input).type(this.ad.brand.autoTest);
      cy.get(brandSet.firstAdName.input).type(errName);
      cy.get(brandSet.firstAdName.errorStatus).should('exist');
      cy.get(brandSet.firstAdName.errorMsg).should('have.text', errName);
      cy.get(brandSet.firstAdName.textLimit).should('have.text', `${nameLen}/30`);
      cy.get(brandSet.submitBtn).click();

      cy.get(brandSet.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
});