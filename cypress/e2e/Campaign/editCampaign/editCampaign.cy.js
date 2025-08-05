describe('Edit Campaign', () => {
  const campName = 'New Campaign';
  const budget = '10';
  const capping = '10';
  const telcoMarkup = '3';
  const markup = '1';
  const projectName = 'Conversion Project';
  const event = 'PageView';
  const today = Cypress.dayjs();
  const endDate = Cypress.dayjs().add(6, 'day');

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
    cy.get(this.camp.editHref).eq(0).click();
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Click "Edit" button under the campaign name', function() {
    it('Navigate to "Overview" tab, path is "Campaign > {Campaign Name}" and shown on top of table', function() {
      const camp = this.camp;
      const campName = 'New Campaign';

      cy.get(this.camp.editHref).eq(0).click();
      cy.get(camp.overviewTab).should('have.attr', 'aria-current', 'step');
      cy.get(camp.campPath).should('have.text', `Campaign${campName}`);
    });
  });
  context('Verify the settings in Overview tab', function() {
    it('All settings are shown correctly that user set before on table', function() {
      const label = ['Name', 'Owner', 'Duration', 'Targeting Dates', 'Remaining Total Budget', 'Total Budget', 'Frequency Capping', 'Telco Markup', 'Agency Markup', 'Conversion Project', 'Conversion Event'];
      const startFormat = today.format('DD-MMM-YYYY');
      const endFormat = endDate.format('DD-MMM-YYYY');
      const settings = [campName, 'AutoTest', `${startFormat} ~ ${endFormat}`, `${startFormat}, ${endFormat}`, budget, budget, capping, telcoMarkup, markup, projectName, event];

      cy.get(this.camp.overviewLabel).its('length').then((len) => {
        for (let i = 0; i < len; i ++) {
          cy.get(this.camp.overviewLabel).eq(i).find('th[class="ght-descriptions-item-label"]').should('have.text', label[i]);
          cy.get(this.camp.overviewLabel).eq(i).find('td[class="ght-descriptions-item-content"]').should('have.text', settings[i]);
        }
      });
    });
  });
  context('Click "Edit" button in Overview tab', function() {
    it('Open "Edit Campaign" drawer', function() {
      const camp = this.camp;

      cy.get(camp.editBtn).click();
      cy.get(camp.campSet.drawer).should('exist');
      cy.get(camp.campSet.drawerTitle).should('have.text', 'Edit Campaign');
    });
  });
  context('Edit Campaign Name', function() {
    it('Name field should shows the value that user set before and editable', function() {
      const name = this.camp.campSet.name;

      cy.get(this.camp.editBtn).click();
      cy.get(name.title).should('have.text', 'Campaign Name');
      cy.get(name.input).should('have.value', campName).and('be.enabled');
    });
  });
  context('Edit Total Budget', function() {
    it('Budget field should shows the value that user set before and editable', function() {
      const tBudget = this.camp.campSet.budget;

      cy.get(this.camp.editBtn).click();
      cy.get(tBudget.title).should('have.text', 'Total Budget');
      cy.get(tBudget.input).should('have.value', budget).and('be.enabled');
    });
  });
  context('Edit Frequency Capping', function() {
    it('Frequency Capping field should shows the value that user set before and editable', function() {
      const cap = this.camp.campSet.capping;

      cy.get(this.camp.editBtn).click();
      cy.get(cap.title).should('have.text', 'Frequency Capping');
      cy.get(cap.input).should('have.value', capping).and('be.enabled');
    });
  });
  context('Edit Conversion Project', function() {
    it('Conversion Project field should shows the value that user set before and editable', function() {
      const project = this.camp.campSet.project;

      cy.get(this.camp.editBtn).click();
      cy.get(project.title).should('have.text', 'Conversion Project');
      cy.get(project.selector).find(`input[title="${projectName}"]`).should('exist');
    });
  });
  context('Edit Conversion Event', function() {
    it('Conversion Project field should shows the value that user set before and editable', function() {
      const eve = this.camp.campSet.project.event;

      cy.get(this.camp.editBtn).click();
      cy.get(eve.title).should('have.text', 'Conversion Event');
      cy.get(eve.selector).find(`input[title="${event}"]`).should('exist');
    });
  });
  context('Edit Telco Markup', function() {
    it('Telco Markup field should shows the value that user set before and editable', function() {
      const tel = this.camp.campSet.telcoMarkup;

      cy.get(this.camp.editBtn).click();
      cy.get(tel.title).should('have.text', 'Telco Markup');
      cy.get(tel.input).should('have.value', telcoMarkup).and('be.enabled');
    });
  });
  context('Edit Markup', function() {
    it('Markup field should shows the value that user set before and editable', function() {
      const mark = this.camp.campSet.markup;

      cy.get(this.camp.editBtn).click();
      cy.get(mark.title).should('have.text', 'Markup');
      cy.get(mark.input).eq(1).should('have.value', markup).and('be.enabled');
    });
  });
  context('Edit Duration', function() {
    it('Duration field should shows the value that user set before and editable', function() {
      const date = this.camp.campSet.date;

      cy.get(this.camp.editBtn).click();
      cy.get(date.title).should('have.text', 'Duration');
      cy.get(date.start).invoke('attr', 'value').should('include', today.format('DD-MMM-YYYY'));
      cy.get(date.end).invoke('attr', 'value').should('include', endDate.format('DD-MMM-YYYY'));
    });
  });
  context('Edit Targeting Dates', function() {
    it('Dates field should shows the value that user set before and editable', function() {
      const date = this.camp.campSet.chooseDate;

      cy.get(this.camp.editBtn).click();
      cy.get(date.title).should('have.text', 'Targeting Dates');
      cy.get(date.chip).eq(0).should('have.text', today.format('DD-MMM-YYYY'));
      cy.get(date.chip).eq(1).should('have.text', endDate.format('DD-MMM-YYYY'));
    });
  });
  context('Click "OK" button after editing', function() {
    it('Should be Popped up success message and settings should be updated in Overview and  pagelist', function() {
      const camp = this.camp.campSet;
      const list = this.camp.pageList;
      const editName = 'New Campaign_edit';
      const editBudget = '5';
      const editCap = '7';
      const editProject = 'Conversion Project_Edit';
      const editEvent = 'Contact';
      const editTel = '2';
      const editMarkup = '2';
      const editDate = today.format('DD-MMM-YYYY');
      const arr = [editName, 'AutoTest', `${editDate} ~ ${editDate}`, `${editDate} ~ ${editDate}`, editBudget, editBudget, editCap, editTel, editMarkup, editProject, editEvent];

      cy.get(this.camp.editBtn).click();
      cy.get(camp.chooseDate.delBtn).click();
      cy.campSettings(editName, editBudget, editCap, editTel, editMarkup, editProject, editEvent, today, today);
      cy.get(camp.successMsg).should('exist').and('have.text', 'SuccessEdit Campaign');

      cy.get(this.camp.overviewLabel).then((label) => {
        for (let i = 0; i < arr.length; i++) {
          cy.get(label).eq(i).find('td[class="ght-descriptions-item-content"]').should('have.text', arr[i]);
        }
      });

      cy.get(this.camp.campPath).find(`a[href="${this.path.campaign}"]`).click();
      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', editName);
        cy.get($table).find(`tr:first-child>${list.statusTd}`).should('have.text', 'No Ads');
        cy.get($table).find(`tr:first-child>${list.actionTd}`).should('have.attr', 'aria-checked', 'false');
        cy.get($table).find(`tr:first-child>${list.totalBudgetTd}`).should('have.text', `$${editBudget}`);
        cy.get($table).find(`tr:first-child>${list.remainingBudgetTd}`).should('have.text', `$${editBudget}`);
        cy.get($table).find(`tr:first-child>${list.durationTd}`).should('have.text', editDate + editDate);
        cy.get($table).find(`tr:first-child>${list.targetingDatesTd}`).should('have.text', editDate + editDate);
      });
    });
  });
});