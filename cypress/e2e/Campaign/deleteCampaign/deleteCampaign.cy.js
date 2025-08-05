describe('Delete Campaign', () => {
  const campName = 'delCampaign';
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
    });
  });
  beforeEach(function() {
    cy.visit(this.path.campaign);
  });
  after(function() {
    cy.logout();
  });
  context('If no campaign is checked', function() {
    it('Trash can button is disabled', function() {
      const camp = this.camp;
      cy.get(camp.deleteBtn).should('be.disabled');
    });
  });
  context('Check a campaign', function() {
    it('Trash can button should be clickable', function() {
      const camp = this.camp;
      cy.get(camp.pageList.checkboxTd).first().check({ force:true });
      cy.get(camp.deleteBtn).should('be.enabled');
    });
  });
  context('Click trash can button', function() {
    it('Should be popped up a window "Delete Campaign"', function() {
      const camp = this.camp;
      const delWindow = this.camp.popUpWindow;

      cy.get(camp.pageList.checkboxTd).first().check({ force:true });
      cy.get(camp.deleteBtn).should('be.enabled').click();
      cy.get(delWindow.window).should('exist');
      cy.get(delWindow.message).should('have.text', 'Delete CampaignDo you want to confirm whether to delete the Campaign?');
    });
  });
  context('Click "Ok" button in window', function() {
    it('The campaign should be removed', function() {
      const camp = this.camp;

      cy.deleteAssets(this.path.campaign, this.camp, campName);
      cy.get(camp.campSet.successMsg).should('exist').and('have.text', 'SuccessDelete_Campaign');
      cy.get(camp.pageList.checkboxTd).should('not.exist');
    });
  });
});