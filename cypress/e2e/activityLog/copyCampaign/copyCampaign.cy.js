describe('Copy campagin, browse log', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('campSelector.json').as('campaign');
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
    const campName = 'testCampaign';
    cy.deleteAssets(this.path.campaign, this.campaign, campName);
    cy.logout();
  });

  context('When copy campagin and browse log', function() {
    it('Campaign has been copied and should show log on top', function() {
      const campaign = this.campaign;
      const campSet = this.campaign.campSet;
      const pageList = this.campaign.pageList;
      const campName = 'testCampaign';
      const budget = '10';
      const firstCamp = 'tbody > tr > td';

      // add campaign
      cy.get(campaign.addBtn).click();
      cy.get(campSet.name.input).type(campName);
      cy.get(campSet.budget.input).type(budget);
      cy.get(campSet.submitBtn).realClick();
      cy.get(pageList.nameTd).eq(0).should('have.text', `${campName}`);

      cy.get(firstCamp).eq(1).realHover();
      cy.wait(500);
      cy.get(campaign.copyBtn).eq(0).click();
      cy.get(campSet.submitBtn).click();
      cy.get(campaign.logs).click();
      cy.get(campaign.logWindow.content).eq(1).should('have.text', 'Copy').and('exist');
      cy.get(campaign.logWindow.addBtn).click();
      cy.get(campaign.logWindow.nameColumn).should('have.text', '   to ' + `${campName}`).and('exist');
    });
  });
});