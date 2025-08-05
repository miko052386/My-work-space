describe('Error for profile name', () => {
  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotest.email, account.autotest.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('settingSelector.json').as('setting');
    cy.fixture('navBarSelector.json').as('nav');
  });
  beforeEach(function() {
    cy.visit(this.path.setting);
  });
  after(function() {
    cy.logout();
  });
  context('Clear name and click "Save" button', function() {
    it('Show an error messge "Required" under input field and pop up a message "Fill Error in the form"', function() {
      const profile = this.setting.profile;

      cy.get(profile.name.input).clear();
      cy.get(profile.saveBtn).click();

      cy.get(profile.name.errorStatus).should('exist');
      cy.get(profile.name.errorMsg).should('have.text', 'Is required');
      cy.get(profile.errorMsg).should('have.text', 'Fill Error in the form');
      cy.get(this.nav.account.name).should('have.text', this.account.autotest.name);
    });
  });
  context('Input existing name and click "Save" button', function() {
    it('Popup error message "Missing data or conflicting data (US300)"', function() {
      const profile = this.setting.profile;

      cy.get(profile.name.input).clear();
      cy.get(profile.name.input).type(this.account.root.name);
      cy.get(profile.saveBtn).click();

      cy.get(profile.errorNoti).should('have.text', 'Missing data or conflicting data (US300)');
      cy.get(this.nav.account.name).should('have.text', this.account.autotest.name);
    });
  });
});