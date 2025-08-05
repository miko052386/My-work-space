describe('Delete audience', () => {
  const audName = 'deleteAudience';
  const filePath = 'cypress/fixtures/audience/audienceList.csv';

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
  });
  after(function() {
    cy.logout();
  });
  context('If no audience is checked', function() {
    it('Trash can button is disabled', function() {
      cy.get(this.audience.deleteBtn).should('be.disabled');
    });
  });
  context('Check an audience', function() {
    it('Trash can button should be clickable', function() {
      const audience = this.audience;

      cy.get(audience.pageList.checkboxTd).first().check({ force:true });
      cy.get(audience.deleteBtn).should('be.enabled');
    });
  });
  context('Click trash can button', function() {
    it('Should be popped up a window "Delete Audience"', function() {
      const audience = this.audience;

      cy.get(audience.pageList.checkboxTd).first().check({ force:true });
      cy.get(audience.deleteBtn).should('be.enabled').click();
      cy.get(audience.popUpWindow.window).should('exist');
      cy.get(audience.popUpWindow.message).should('have.text', 'Delete AudienceDo you want to confirm whether to delete the Audience?');
    });
  });
  context('Click "Ok" button in window', function() {
    it('The audience should be removed', function() {
      const audience = this.audience;

      cy.deleteAssets(this.path.audience, audience, audName);
      cy.get(audience.audSet.successMsg).should('exist').and('have.text', 'SuccessDelete_Audience');
      cy.get(audience.pageList.checkboxTd).should('not.exist');
    });
  });
});