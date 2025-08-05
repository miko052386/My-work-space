describe('New creative', () => {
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
    cy.fixture('creativeSelector.json').as('creative');
  });
  beforeEach(function() {
    cy.visit(this.path.creative);
  });
  after(function() {
    cy.logout();
  });
  context('If click "New Creatives" button', function() {
    it('Should be dropped down menu includes "Image, Video, Html5, Native"', function() {
      cy.get(this.creative.addBtn).should('have.text', 'Add Creative').click();
      cy.get(this.creative.dropDownMenu).then(() => {
        const type = this.creative.type;
        cy.get(type.image).should('exist');
        cy.get(type.video).should('exist');
        cy.get(type.html5).should('exist');
        cy.get(type.native).should('exist');
      });
    });
  });
});