describe('New audience drawer', () => {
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
  });
  after(function() {
    cy.logout();
  });
  context('Click "Add Audience" button', function() {
    it('Should be open "Add Audience" drawer', function() {
      const aud = this.audience;

      cy.get(aud.addBtn).should('have.text', 'Add Audience');
      cy.get(aud.audSet.drawer).should('exist');
      cy.get(aud.audSet.drawerTitle).should('have.text', 'Add Audience');
    });
  });
  context('Input audience name', function() {
    it('Name should be able to input', function() {
      const name = this.audience.audSet.name;

      cy.get(name.title).should('have.text', 'Audience Name');
      cy.get(name.input).should('have.attr', 'placeholder', 'Audience Name');
      cy.get(name.input).type('Test123').then(($el) => {
        expect($el).to.have.value('Test123');
      });
    });
  });
  context('Verify type', function() {
    it('It has "Upload", "Target", "Performance" radio options, and "Upload" is checked as default', function() {
      const type = this.audience.audSet.type;

      cy.get(type.title).should('have.text', 'Type');
      cy.get(type.radio).find('label').eq(0).should('have.text', 'Upload');
      cy.get(type.radio).find('label input').eq(0).should('be.checked');
      cy.get(type.radio).find('label').eq(1).should('have.text', 'Target');
      cy.get(type.radio).find('label').eq(2).should('have.text', 'Performance');
    });
  });
});