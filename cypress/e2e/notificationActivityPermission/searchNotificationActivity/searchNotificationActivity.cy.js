describe('Search notification activity', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('audienceSelector.json').as('audience');
    cy.fixture('campSelector.json').as('campaign');
    cy.fixture('adgpSelector.json').as('adgroup');
    cy.fixture('brandSelector.json').as('brand');
    cy.fixture('navBarSelector.json').as('navBar');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotest.email, account.autotest.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When searching notification activity', function() {
    it('related id should be shown in list', function() {
      const navBar = this.navBar;
      const firstActivityId = 'div[class^="style_activity_item_container"]>div>div>p>a.contents';

      cy.get(navBar.activity.activityBtn).click();
      // get id
      cy.get(firstActivityId).eq(0).invoke('text').then((text) => {
        const id = text.trim();

        cy.get(navBar.activity.filterBtn).click();
        cy.get(navBar.activity.filterDetail.searchInput).click().type(id);
        cy.get(navBar.activity.toolbar).click();
        cy.get(firstActivityId).eq(0).contains(id).should('exist');
      });
    });
  });

  context('When searching randomly in search input', function() {
    it('should show "No data" ', function() {
      const navBar = this.navBar;
      const searchKeyword = '12345';

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.filterBtn).click();
      cy.get(navBar.activity.filterDetail.searchInput).click().type(searchKeyword);
      cy.get(navBar.activity.toolbar).click();
      cy.get(navBar.activity.noDataImg).should('exist');
      cy.get(navBar.activity.noDataImg).find('div[class="ant-empty-description"]').contains('No data').should('exist');
    });
  });

  context('When clear search input', function() {
    it('should show list content', function() {
      const navBar = this.navBar;
      const searchKeyword = '12345';

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.filterBtn).click();
      cy.get(navBar.activity.filterDetail.searchInput).click().type(searchKeyword);
      cy.get(navBar.activity.toolbar).click();
      cy.get(navBar.activity.noDataImg).should('exist');
      cy.get(navBar.activity.noDataImg).find('div[class="ant-empty-description"]').contains('No data').should('exist');
      cy.get(navBar.activity.filterBtn).click();
      cy.get(navBar.activity.filterDetail.searchInput).clear();
      cy.get(navBar.activity.toolbar).click();
      cy.get(navBar.activity.contentList).should('exist');
    });
  });
});