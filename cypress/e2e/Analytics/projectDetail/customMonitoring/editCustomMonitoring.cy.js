describe('Edit Custiom Monitoring', () => {
  const projectName = 'customMonitoring';
  const customName = 'addCustomMonitoring';
  const filterUrl = 'https://test.com';
  const campName = 'filterCampForProject';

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
    cy.fixture('campSelector.json').then((campaign) => {
      this.campaign = campaign;
      const campSet = campaign.campSet;

      cy.visit(this.path.campaign);
      cy.get(campaign.addBtn).click();
      cy.get(campSet.name.input).type(campName);
      cy.get(campSet.budget.input).type('10');

      cy.get(campSet.submitBtn).realClick();
      cy.get(campSet.drawer, { timeout:10000 }).should('not.exist');
    });
    cy.fixture('analyticsSelector.json').then((analytics) => {
      this.analytics = analytics;
      const pro = analytics.proSet;
      const cusSet = analytics.customMonitoring.set;

      cy.visit(this.path.analytics);
      cy.get(analytics.addBtn).click();
      cy.get(pro.name.input).type(projectName);
      cy.get(pro.submitBtn).click();

      cy.get(pro.drawer, { timeout:10000 }).should('not.exist');
      cy.get(pro.successMsg).should('exist').and('have.text', 'SuccessAdd Project');

      cy.get(analytics.viewBtn).eq(0).click();
      cy.url().should('include', '/event/').then(() => {
        cy.url().as('eventUrl');
      });
      cy.get(analytics.detail.customMonitoringTab).click();
      cy.get(analytics.customMonitoring.addBtn).click();
      cy.get(cusSet.name.input).type(customName);
      cy.get(cusSet.event.selector).find('input').invoke('attr', 'value').as('selectedEvent');
      cy.get(cusSet.campaign.btn).click();
      cy.get(cusSet.campaign.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(cusSet.campaign.listbox.submitBtn).click();
      cy.get(cusSet.url.btn).click();
      cy.get(cusSet.url.textarea).type(filterUrl);
      cy.get(cusSet.submitBtn).click();

      cy.get(cusSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(cusSet.successMsg).should('exist').and('have.text', 'SuccessAdd Monitoring');
      cy.get(cusSet.successMsg).should('not.exist');
    });
  });
  beforeEach(function() {
    cy.visit(this.eventUrl);
    cy.get(this.analytics.detail.customMonitoringTab).click();
    cy.get(this.analytics.customMonitoring.editHref).eq(0).click();
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.campaign, campName);
    cy.deleteForSingle(this.path.analytics, this.analytics, projectName);
    cy.logout();
  });
  context('Hover and click "Edit" under monitoring name', function() {
    it('Open "Edit Monitoring" drawer', function() {
      const cus = this.analytics.customMonitoring;

      cy.get(cus.editHref).eq(0).should('have.text', 'Edit');
      cy.get(cus.set.drawer).should('exist');
      cy.get(cus.set.drawerTitle).should('have.text', 'Edit Monitoring');
    });
  });
  context('Edit name', function() {
    it('Name is correctly shows the value that user set before and editable', function() {
      const name = this.analytics.customMonitoring.set.name;

      cy.get(name.title).should('have.text', 'Monitoring Name');
      cy.get(name.input).should('have.value', customName).and('be.enabled');
    });
  });
  context('Edit Source event', function() {
    it('Selector is correctly shows the value that user set before and editable', function() {
      const event = this.analytics.customMonitoring.set.event;

      cy.get(event.title).should('have.text', 'Source Event');
      cy.get(event.selector).find('input').should('have.attr', 'value', this.selectedEvent).and('be.enabled');
    });
  });
  context('Edit Campaign', function() {
    it('Campaign is correctly shows the value that user set before and editable', function() {
      const camp = this.analytics.customMonitoring.set.campaign;

      cy.get(camp.title).should('have.text', 'Filter Campaign');
      cy.get(camp.preview.chip).should('have.text', campName);
    });
  });
  context('Edit url', function() {
    it('URL is correctly shows the value that user set before and editable', function() {
      const url = this.analytics.customMonitoring.set.url;

      cy.get(url.title).should('have.text', 'Filter URL');
      cy.get(url.textarea).should('have.value', filterUrl).and('be.enabled');
    });
  });
  context('Click "Ok" button after editing', function() {
    it('Pop up success message "Success Add Monitoring" and show on list', function() {
      const cusSet = this.analytics.customMonitoring.set;
      const editName = 'editCustomMonitoringName';
      const list = this.analytics.customMonitoring.pageList;

      cy.get(cusSet.name.input).clear();
      cy.get(cusSet.name.input).type(editName);
      cy.get(cusSet.event.selector).click();
      cy.get(cusSet.event.menu).should('be.visible');
      cy.get(cusSet.event.menu).find('label[role="listitem"]').eq(1).invoke('attr', 'title').as('eventName');
      cy.get(cusSet.event.menu).find('label[role="listitem"]').eq(1).click();
      cy.get(cusSet.campaign.preview.deleteBtn).click();
      cy.get(cusSet.url.deleteBtn).click();
      cy.get(cusSet.submitBtn).click();

      cy.get(cusSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(cusSet.successMsg).should('exist').and('have.text', 'SuccessEdit Monitoring');

      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', editName);
        cy.get($table).find(`tr:first-child>${list.typesTd}`).should('have.text', '');
        cy.get($table).find(`tr:first-child>${list.numberTd}`).should('have.text', '0');
      });

      cy.get(this.analytics.customMonitoring.editHref).eq(0).click();
      cy.get(cusSet.drawer).then(() => {
        cy.get(cusSet.name.input).should('have.value', editName);
        cy.get(cusSet.event.selector).find('input').should('have.attr', 'value', this.eventName);
      });
    });
  });
  context('No input name and submit', function() {
    it('Show error message "Required" and pop up error message "Fill Error in the form"', function() {
      const cusSet = this.analytics.customMonitoring.set;

      cy.get(cusSet.name.input).clear();
      cy.get(cusSet.submitBtn).click();

      cy.get(cusSet.name.errorStatus).should('exist');
      cy.get(cusSet.name.errorMsg).should('have.text', 'Is required');
      cy.get(cusSet.errorMsg).should('exist').and('have.text', 'Fill Error in the form');
    });
  });
});