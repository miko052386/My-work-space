const audName = 'errorAudienceWithUploading';
const filePath = 'cypress/fixtures/audience/audienceList.csv';

describe('Error settings for uploading audience', () => {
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
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('audienceSelector.json').as('audience');
  });
  beforeEach(function() {
    cy.visit(this.path.audience);
    cy.get(this.audience.addBtn).click();
    cy.get(this.audience.audSet.type.radio).find('label input').eq(0).check({ force: true });
  });
  after(function() {
    cy.logout();
  });
  context('Without inputting audience name', function() {
    it('Show error message "Required" under field and Highlighted in red', function() {
      const aud = this.audience.audSet;

      cy.get(aud.upload.input).selectFile(filePath, { force: true });
      cy.get(aud.submitBtn).click();

      cy.get(aud.name.errorStatus).should('exist');
      cy.get(aud.name.errorMsg).should('have.text', 'Is required');
      cy.get(aud.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Without uploading csv file', function() {
    it('Pop up an error message "Fill Error in the form"', function() {
      const aud = this.audience.audSet;

      cy.get(aud.name.input).type(audName);
      cy.get(aud.submitBtn).click();

      cy.get(aud.upload.errorStatus).should('exist');
      cy.get(aud.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Upload unsupported file type', function() {
    it('Show an error message "Supported files type CSV" and pop up an error message "Fill Error in the form" after submitting', function() {
      const aud = this.audience.audSet;
      const errorFile = 'cypress/fixtures/creatives/160x600.jpg';

      cy.get(aud.name.input).type(audName);
      cy.get(aud.upload.input).selectFile(errorFile, { force: true });
      cy.get(aud.upload.prompt).find(aud.upload.fail).should('exist');
      cy.get(aud.upload.prompt).should('have.text', 'Upload the file accept is unsupported');
      cy.get(aud.submitBtn).click();

      cy.get(aud.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Upload file without IFA or GID', function() {
    it('Still can upload file and submit,  Unique Users value is 0', function() {
      const aud = this.audience.audSet;
      const pageList = this.audience.pageList;
      const errorFile = 'cypress/fixtures/audience/invalidAudience.csv';

      cy.get(aud.name.input).type(audName);
      cy.get(aud.upload.input).selectFile(errorFile, { force: true });
      cy.get(aud.upload.prompt).find(aud.upload.success).should('exist');
      cy.get(aud.submitBtn).click();

      cy.get(aud.drawer, { timeout:10000 }).should('not.exist');
      cy.get(aud.successMsg).should('exist').and('have.text', 'SuccessAdd Audience');

      cy.get(pageList.table).then(() => {
        cy.get(pageList.nameTd).eq(0).should('have.text', audName);
        cy.get(pageList.typeTd).eq(0).should('have.text', 'Uploading');
        if (cy.get(pageList.statusTd).eq(0).invoke('text') !== 'Finished') {
          cy.reload();
        }
        cy.get(pageList.statusTd).eq(0).should('have.text', 'Finished');
        cy.get(pageList.userTd).eq(0).should('have.text', '0');
      });
    });
  });
});
describe('Error settings for editing audience with uploading', () => {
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
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('audienceSelector.json').then((audience) => {
      this.audience = audience;
      const aud = audience.audSet;

      cy.visit(this.path.audience);
      cy.get(audience.addBtn).click();
      cy.get(aud.name.input).type(audName);
      cy.get(aud.upload.input).selectFile(filePath, { force: true });
      cy.get(aud.submitBtn).click();

      cy.get(aud.drawer, { timeout:10000 }).should('not.exist');
      cy.get(aud.successMsg).should('exist').and('have.text', 'SuccessAdd Audience');
    });
  });
  beforeEach(function() {
    cy.visit(this.path.audience);
    cy.get(this.audience.editHref).eq(0).click();
  });
  after(function() {
    cy.deleteAssets(this.path.audience, this.audience, audName);
    cy.logout();
  });
  context('Clear audience name and submit', function() {
    it('Show error message "Required" under field and Highlighted in red', function() {
      const aud = this.audience.audSet;

      cy.get(aud.name.input).clear();
      cy.get(aud.submitBtn).click();

      cy.get(aud.name.errorStatus).should('exist');
      cy.get(aud.name.errorMsg).should('have.text', 'Is required');
      cy.get(aud.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
});