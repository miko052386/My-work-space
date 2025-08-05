describe('Add a new Custom Monitoring', () => {
  const projectName = 'customMonitoring';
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
    cy.fixture('analyticsSelector.json').then((analytics) => {
      this.analytics = analytics;
      const pro = analytics.proSet;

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
  });
  beforeEach(function() {
    cy.visit(this.eventUrl);
    cy.get(this.analytics.detail.customMonitoringTab).click();
    cy.get(this.analytics.customMonitoring.addBtn).click();
  });
  after(function() {
    cy.deleteForSingle(this.path.analytics, this.analytics, projectName);
    cy.deleteAssets(this.path.campaign, this.campaign, campName);
    cy.logout();
  });
  context('Click Custom Monitoring tab', function() {
    it('Navigate to "Custom Monitoring" page', function() {
      cy.url().should('equal', this.eventUrl + '/monitoring');
    });
  });
  context('Click "Add Monitoring" button', function() {
    it('Open "Add Monitoring" drawer', function() {
      const cus = this.analytics.customMonitoring;

      cy.get(cus.addBtn).should('have.text', 'Add Monitoring');
      cy.get(cus.set.drawer).should('exist');
      cy.get(cus.set.drawerTitle).should('have.text', 'Add Monitoring');
    });
  });
  context('Input monitoring name', function() {
    it('Name should be able to input', function() {
      const name = this.analytics.customMonitoring.set.name;

      cy.get(name.title).should('have.text', 'Monitoring Name');
      cy.get(name.input).should('have.attr', 'placeholder', 'Monitoring Name');
      cy.get(name.input).type('Test123').then(($el) => {
        expect($el).to.have.value('Test123');
      });
    });
  });
  context('Click Source Event selector', function() {
    it('Drop down menu contains 17 events', function() {
      const mon = this.analytics.allEventsMonitoring;
      const cus = this.analytics.customMonitoring;
      const event = [];

      cy.visit(this.eventUrl);
      cy.get(mon.eventMenu).find('tbody>tr').its('length').then((len) => {
        for (let l = 0; l < len; l++) {
          cy.get(mon.eventMenu).find('tbody>tr').eq(l).find('td').eq(1).invoke('text').then((text) => {
            event.push(text);
          });
        }
      });

      cy.get(this.analytics.detail.customMonitoringTab).click();
      cy.get(cus.addBtn).click();
      cy.get(cus.set.event.title).should('have.text', 'Source Event');
      cy.get(cus.set.event.selector).click();
      cy.wrap(event).each(function(e, index) {
        if (index < 9) {
          cy.get(`label[title="${event[index]}"]`);
        } else {
          cy.get(cus.set.event.menu).trigger('wheel', { deltaY: 256, force:true });
          cy.get(`label[title="${event[index]}"]`);
        }
      });
    });
  });
  context('Filter Campaign', function() {
    it('Click "+" button to open "Select Campaign" panel and includes campaigns that belong to the current advertiser', function() {
      const cus = this.analytics.customMonitoring;
      const camp = this.campaign.pageList;
      const list = [];

      cy.get(cus.set.campaign.title).should('have.text', 'Filter Campaign');

      cy.visit(this.path.campaign);
      cy.get(camp.table).should('be.visible');
      cy.get(camp.loading).should('not.exist');

      cy.get('div[class="ght-table-body"]').then(($el) => {
        if ($el.find('tr').length > 0) {
          cy.get($el).find('tr').its('length').then((len) => {
            for (let l = 0; l < len; l++) {
              cy.get('div[role="textbox"]').eq(l).invoke('text').then((text) => {
                list.push(text);
              });
            }
            cy.visit(this.eventUrl + '/monitoring');
            cy.get(cus.addBtn).click();
            cy.get(cus.set.campaign.btn).click();
            cy.get(cus.set.campaign.listbox.header).should('have.text', 'Select Campaign');
            cy.get(cus.set.campaign.listbox.campList).then((campList) => {
              cy.get(campList).find('b').should('have.text', `Campaign (${list.length})`);
              for (let arrlen = 0; arrlen < list.length; arrlen++) {
                cy.get(campList).find('span[class="ght-checkbox-children"]').eq(arrlen).should('have.text', list[arrlen]);
              }
            });
          });
        } else {
          cy.visit(this.eventUrl + '/monitoring');
          cy.get(cus.addBtn).click();
          cy.get(cus.set.campaign.btn).click();
          cy.get(cus.set.campaign.listbox.header).should('have.text', 'Select Campaign');
          cy.get(cus.set.campaign.listbox.campList).then((campList) => {
            cy.get(campList).find('b').should('have.text', 'Campaign (0)');
            cy.get(campList).find('span[class="ght-checkbox-children"]').should('not.exist');
          });
        }
      });
    });
    it('Select campaign will be shown on right side of panel', function() {
      const camp = this.analytics.customMonitoring.set.campaign;

      cy.get(camp.btn).click();
      cy.get(camp.listbox.label).eq(0).invoke('text').as('text');
      cy.get(camp.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(camp.listbox.selected).then((selected) => {
        cy.get(selected).find('b').should('have.text', 'Select (1)');
        cy.get(camp.listbox.chip).should('have.text', this.text);
      });
    });
    it('Click "Ok" button, selected campaign should be shown on preview "Selected Campaign"', function() {
      const camp = this.analytics.customMonitoring.set.campaign;

      cy.get(camp.btn).click();
      cy.get(camp.listbox.label).eq(0).invoke('text').as('text');
      cy.get(camp.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(camp.listbox.submitBtn).click({ force:true });

      cy.get(camp.preview.section).then(() => {
        cy.get(camp.preview.title).should('have.text', 'Selected Campaign (1)');
        cy.get(camp.preview.chip).should('have.text', this.text);
      });
    });
  });
  context('Campaign preview', function() {
    it('Click "x" button, the selected campaign should be removed', function() {
      const camp = this.analytics.customMonitoring.set.campaign;

      cy.get(camp.btn).click();
      cy.get(camp.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(camp.listbox.label).eq(1).invoke('text').as('text');
      cy.get(camp.listbox.label).find('input').eq(1).check({ force:true });
      cy.get(camp.listbox.submitBtn).click({ force:true });

      cy.get(camp.preview.section).then(() => {
        cy.get(camp.preview.title).should('have.text', 'Selected Campaign (2)');
        cy.get(camp.preview.chip).should('have.length', 2);
        cy.get(camp.preview.close).eq(0).click();
        cy.get(camp.preview.chip).should('have.length', 1).and('have.text', this.text);
      });
    });
  });
  context('Edit selected campaign', function() {
    it('Click "Edit" button, reopen "Selected Campaign" panel and shows the selected campaign on right side', function() {
      const camp = this.analytics.customMonitoring.set.campaign;

      cy.get(camp.btn).click();
      cy.get(camp.listbox.label).eq(0).invoke('text').as('text');
      cy.get(camp.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(camp.listbox.submitBtn).click({ force:true });

      cy.get(camp.preview.editBtn).click();
      cy.get(camp.listbox.panel).should('be.visible');
      cy.get(camp.listbox.selected).then((selected) => {
        cy.get(selected).find('b').should('have.text', 'Select (1)');
        cy.get(camp.listbox.chip).should('have.text', this.text);
      });
    });
    it('Click "x" button on one campaign, the selected campaign is removed from right side', function() {
      const camp = this.analytics.customMonitoring.set.campaign;

      cy.get(camp.btn).click();
      cy.get(camp.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(camp.listbox.label).eq(1).invoke('text').as('text');
      cy.get(camp.listbox.label).find('input').eq(1).check({ force:true });
      cy.get(camp.listbox.submitBtn).click({ force:true });

      cy.get(camp.preview.editBtn).click();
      cy.get(camp.listbox.panel).should('be.visible');
      cy.get(camp.listbox.selected).then((selected) => {
        cy.get(selected).find('b').should('have.text', 'Select (2)');
        cy.get(camp.listbox.chipClose).eq(0).click();
        cy.get(selected).find('b').should('have.text', 'Select (1)');
        cy.get(camp.listbox.chip).should('have.length', 1).and('have.text', this.text);
      });
    });
    it('The campaigns are updated after submitting', function() {
      const camp = this.analytics.customMonitoring.set.campaign;

      cy.get(camp.btn).click();
      cy.get(camp.listbox.label).eq(0).invoke('text').as('text');
      cy.get(camp.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(camp.listbox.submitBtn).click({ force:true });

      cy.get(camp.preview.section).then(() => {
        cy.get(camp.preview.chip).should('have.length', 1).and('have.text', this.text);
      });

      cy.get(camp.preview.editBtn).click();
      cy.get(camp.listbox.label).find('input').eq(0).uncheck({ force:true });
      cy.get(camp.listbox.label).eq(1).invoke('text').as('text2');
      cy.get(camp.listbox.label).find('input').eq(1).check({ force:true });
      cy.get(camp.listbox.submitBtn).click({ force:true });

      cy.get(camp.preview.section).then(() => {
        cy.get(camp.preview.chip).should('have.length', 1).and('have.text', this.text2);
      });
    });
  });
  context('Click "Delete" button', function() {
    it('All selected campaigns on preview are removed', function() {
      const camp = this.analytics.customMonitoring.set.campaign;

      cy.get(camp.btn).click();
      cy.get(camp.listbox.campList).find('input').eq(0).check({ force:true });
      cy.get(camp.listbox.submitBtn).click({ force:true });

      cy.get(camp.preview.deleteBtn).click();
      cy.get(camp.preview.section).should('not.exist');
    });
  });
  context('Filter URL', function() {
    it('Click "+" button, show textarea can be typed and can add more textareas', function() {
      const url = this.analytics.customMonitoring.set.url;

      cy.get(url.title).should('have.text', 'Filter URL');
      cy.get(url.btn).click();
      cy.get(url.textarea).should('exist');
      cy.get(url.textarea).type('https://test.com').then(($el) => {
        expect($el).to.have.value('https://test.com');
      });

      cy.get(url.btn).click();
      cy.get(url.textarea).should('have.length', 2);
    });
    it('Click trash can for url, textarea should be removed', function() {
      const url = this.analytics.customMonitoring.set.url;

      cy.get(url.btn).click();
      cy.get(url.deleteBtn).click();
      cy.get(url.textarea).should('not.exist');
    });
  });
  context('Click "Ok" button after adding custom monitoring', function() {
    it('Pop up success message "Success Add Monitoring" and show on list', function() {
      const cusSet = this.analytics.customMonitoring.set;
      const list = this.analytics.customMonitoring.pageList;
      const cusName = 'addCustomMonitoring';

      cy.get(cusSet.name.input).type(cusName);
      cy.get(cusSet.campaign.btn).click();
      cy.get(cusSet.campaign.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(cusSet.campaign.listbox.submitBtn).click({ force:true });
      cy.get(cusSet.url.btn).click();
      cy.get(cusSet.submitBtn).click();

      cy.get(cusSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(cusSet.successMsg).should('exist').and('have.text', 'SuccessAdd Monitoring');

      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', cusName);
        cy.get($table).find(`tr:first-child>${list.typesTd}`).should('have.text', 'CampaignURL');
        cy.get($table).find(`tr:first-child>${list.numberTd}`).should('have.text', '0');
      });
    });
  });
  context('No input name and submit', function() {
    it('Show error message "Required" and pop up error message "Fill Error in the form"', function() {
      const cusSet = this.analytics.customMonitoring.set;

      cy.get(cusSet.submitBtn).click();

      cy.get(cusSet.name.errorStatus).should('exist');
      cy.get(cusSet.name.errorMsg).should('have.text', 'Is required');
      cy.get(cusSet.errorMsg).should('exist').and('have.text', 'Fill Error in the form');
    });
  });
});