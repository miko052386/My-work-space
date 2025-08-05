describe('New ad group drawer', () => {
  const campName = 'New AdGroup under campaign';
  const budget = '10';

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
    cy.fixture('campSelector.json').then((camp) => {
      this.camp = camp;

      cy.visit(this.path.campaign);
      cy.get(camp.addBtn).click();
      cy.get(camp.campSet.name.input).type(campName);
      cy.get(camp.campSet.budget.input).type(budget);

      cy.get(camp.campSet.submitBtn).realClick();
      cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');

      cy.get(camp.searchBar).type(campName);
      cy.get(camp.pageList.loading).should('not.exist');
      cy.get(camp.adgpHref).eq(0).click();
      cy.url().should('include', 'adgroup').then(() => {
        cy.url().as('adgpURL');
      });
    });
    cy.fixture('adgpSelector.json').as('adgp');
  });
  beforeEach(function() {
    cy.visit(this.adgpURL);
    cy.get(this.adgp.addBtn).click();
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Click "Add AdGroup" button', function() {
    it('Should be open "Add Adgroup" drawer', function() {
      const adgp = this.adgp;

      cy.get(adgp.addBtn).should('have.text', 'Add AdGroup');
      cy.get(adgp.adgpSet.drawer).should('exist');
      cy.get(adgp.adgpSet.drawerTitle).should('have.text', 'Add Adgroup');
    });
  });
  context('Verify tab on right side and click', function() {
    it('The drawer content is navigated to clicked tab', function() {
      const tab = this.adgp.adgpSet.tab;

      cy.get(tab.adSet).should('have.text', 'Ad Set Details').and('be.visible');
      cy.get(tab.targeting).should('have.text', 'Targeting').and('be.visible');
      cy.get(tab.handset).should('have.text', 'Handset').and('be.visible');
      cy.get(tab.audience).should('have.text', 'Audience').and('be.visible');
      cy.get(tab.publisher).should('have.text', 'Publisher').and('be.visible');

      cy.get(tab.targeting).click({ force:true });
      cy.get(tab.targetingHeader).should('be.visible');
      cy.get(tab.adSetHeader).should('not.be.visible');

      cy.get(tab.handset).click({ force:true });
      cy.get(tab.handsetHeader).should('be.visible');
      cy.get(tab.adSetHeader).should('not.be.visible');
      cy.get(tab.targetingHeader).should('not.be.visible');

      cy.get(tab.audience).click({ force:true });
      cy.get(tab.audienceHeader).should('be.visible');
      cy.get(tab.adSetHeader).should('not.be.visible');
      cy.get(tab.targetingHeader).should('not.be.visible');
      cy.get(tab.handsetHeader).should('not.be.visible');

      cy.get(tab.publisher).click({ force:true });
      cy.get(tab.publisherHeader).should('be.visible');
      cy.get(tab.adSetHeader).should('not.be.visible');
      cy.get(tab.targetingHeader).should('not.be.visible');
      cy.get(tab.handsetHeader).should('not.be.visible');
      cy.get(tab.audienceHeader).should('not.be.visible');

      cy.get(tab.adSet).click({ force:true });
      cy.get(tab.adSetHeader).should('be.visible');
    });
  });
});