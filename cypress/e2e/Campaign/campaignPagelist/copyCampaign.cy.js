describe('Copy Campaign', () => {
  const campName = 'Copy Campaign';
  const budget = '10';
  const capping = '8';
  const telcoMarkup = '2';
  const markup = '2';
  const projectName = 'Conversion Project';
  const event = 'PageView';
  const today = Cypress.dayjs();
  const endDate = Cypress.dayjs().add(2, 'day');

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
      cy.campSettings(campName, budget, capping, telcoMarkup, markup, projectName, event, today, endDate);
    });
  });
  beforeEach(function() {
    cy.visit(this.path.campaign);
    cy.get(this.camp.searchBar).type(campName);
    cy.get(this.camp.pageList.nameTd).eq(0).should('have.text', campName);
    cy.wait(500);
    cy.get(this.camp.copyBtn).eq(0).click();
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Click "Copy" button under campaign name', function() {
    it('Should open "Copy" drawer', function() {
      const camp = this.camp;

      cy.get(camp.campSet.drawer).should('exist');
      cy.get(camp.campSet.drawerTitle).should('have.text', 'Copy Campaign');
    });
  });
  context('Verify copy name', function() {
    it('Name field should shows "{campaign}" and editable', function() {
      const camp = this.camp;

      cy.get(camp.campSet.drawer).find(camp.campSet.copy.nameTitle).should('have.text', 'Name');
      cy.get(camp.campSet.drawer).find(camp.campSet.copy.nameInput).should('have.value', campName).and('be.enabled');
    });
  });
  context('Click "OK" button to copy campaign', function() {
    it('Pop up a message "Success Copy", and Campaign is copied successfully on list', function() {
      const camp = this.camp;
      const startFormat = today.format('DD-MMM-YYYY');
      const endFormat = endDate.format('DD-MMM-YYYY');
      const label = ['Name', 'Owner', 'Duration', 'Targeting Dates', 'Remaining Total Budget', 'Total Budget', 'Frequency Capping', 'Telco Markup', 'Agency Markup', 'Conversion Project', 'Conversion Event'];
      const settings = [campName, 'AutoTest', `${startFormat} ~ ${endFormat}`, `${startFormat}, ${endFormat}`, budget, budget, capping, telcoMarkup, markup, projectName, event];

      cy.get(camp.campSet.submitBtn).click();
      cy.get(camp.drawer, { timeout:10000 }).should('not.exist');
      cy.get(camp.campSet.successMsg).should('exist').and('have.text', 'SuccessCopy');

      cy.get(camp.editHref).eq(0).click();
      cy.get(camp.overviewLabel).its('length').then((len) => {
        for (let i = 0; i < len; i ++) {
          cy.get(camp.overviewLabel).eq(i).find('th[class="ght-descriptions-item-label"]').should('have.text', label[i]);
          cy.get(camp.overviewLabel).eq(i).find('td[class="ght-descriptions-item-content"]').should('have.text', settings[i]);
        }
      });
    });
  });
});