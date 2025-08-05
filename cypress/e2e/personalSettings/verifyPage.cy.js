describe('Verify in personal settings page', () => {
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
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('settingSelector.json').as('setting');
  });
  beforeEach(function() {
    const page = this.nav.page;

    cy.get(page.btn).click();
    cy.get(page.panel).find(page.href.setting).click();
    cy.get(page.panel).should('not.be.visible');
  });
  after(function() {
    cy.logout();
  });
  context('Click "Personal Settings" in page menu button', function() {
    it('Should be navigated personal settings page and displayed "Personal Settings" on button', function() {
      cy.get(this.nav.page.btn).should('have.text', 'Personal Settings');
      cy.url().should('include', this.path.setting);
    });
  });
  context('Verify tabs in personal settings page', function() {
    it('Shows "Profile", "2FA Setting"', function() {
      const tab = this.setting.tab;

      cy.get(tab.profile).should('have.text', 'Profile');
      cy.get(tab.twoFA).should('have.text', '2FA Setting');
    });
  });
  context('Navigate to "Profile" tab', function() {
    it('"Profile" tab is activated as default, and shows "Profile" title on top of table', function() {
      const setting = this.setting;

      cy.get(setting.tab.profile).should('have.attr', 'aria-current', 'step');
      cy.get(setting.profile.title).should('have.text', 'Profile');
    });
  });
  context('Navigate to "2FA setting" tab', function() {
    it(' Navigate to "2FA Setting" tab and shows "2FA" button on page', function() {
      const setting = this.setting;

      cy.get(setting.tab.twoFA).click();
      cy.url().should('include', this.path.twoFA);
      cy.get(setting.tab.twoFA).should('have.attr', 'aria-current', 'step');
      cy.get(setting.twoFA.btn).should('have.text', 'Activate 2FA authenticator');
    });
  });
});