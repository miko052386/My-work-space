const audName = 'errorAudienceWithTarget';
const projectName = 'Conversion Project';

describe('Error settings for audience with target', () => {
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
    cy.get(this.audience.audSet.type.radio).should('be.visible');
    cy.get(this.audience.audSet.type.radio).find('label input').eq(1).check({ force: true });
  });
  after(function() {
    cy.logout();
  });
  context('Without inputting audience name', function() {
    it('Show error message "Required" under field and Highlighted in red', function() {
      const aud = this.audience.audSet;

      cy.get(aud.project.selector).click();
      cy.get(aud.project.menu).find(`label[title="${projectName}"]`).click();
      cy.get(aud.event.btn).click();
      cy.get(aud.event.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(aud.event.listbox.submitBtn).click({ force:true });
      cy.get(aud.submitBtn).click();

      cy.get(aud.name.errorStatus).should('exist');
      cy.get(aud.name.errorMsg).should('have.text', 'Is required');
      cy.get(aud.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Without selecting project', function() {
    it('Pop up an error message "Fill Error in the form" and Highlighted in red', function() {
      const aud = this.audience.audSet;

      cy.get(aud.name.input).type(audName);
      cy.get(aud.submitBtn).click();

      cy.get(aud.project.errorStatus).should('exist');
      cy.get(aud.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Without selecting event', function() {
    it('Pop up an error message "Fill Error in the form" and Highlighted in red', function() {
      const aud = this.audience.audSet;

      cy.get(aud.name.input).type(audName);
      cy.get(aud.project.selector).click();
      cy.get(aud.project.menu).find(`label[title="${projectName}"]`).click();
      cy.get(aud.submitBtn).click();

      cy.get(aud.event.errorStatus).should('exist');
      cy.get(aud.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
});
describe('Error settings for editing audience with Target', () => {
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
      cy.get(aud.type.radio).find('label input').eq(1).check({ force: true });
      cy.get(aud.project.selector).click();
      cy.get(aud.project.menu).find(`label[title="${projectName}"]`).click();
      cy.get(aud.event.btn).click();
      cy.get(aud.event.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(aud.event.listbox.submitBtn).click({ force:true });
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
  context('Remove "Project Conversion Events" and submit', function() {
    it('Pop up an error message "Fill Error in the form" and Highlighted in red', function() {
      const aud = this.audience.audSet;

      cy.get(aud.event.preview.deleteBtn).click();
      cy.get(aud.submitBtn).click();

      cy.get(aud.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
});