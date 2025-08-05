describe('Navigation Bar for User', () => {
  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      cy.login(account.autotestUser.email, account.autotestUser.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('navBarSelector.json').as('navBar');
  });
  beforeEach(function() {
    cy.reload();
  });
  after(function() {
    cy.logout();
  });
  context('Verify navigation bar ', function() {
    it('Should not view "Announcement"', function() {
      cy.get(this.navBar.announcement.addAnnouncementBtn).should('not.exist');
    });
    it('Should not view "Activies"', function() {
      cy.get(this.navBar.activity.activityBtn).should('not.exist');
    });
  });
});
