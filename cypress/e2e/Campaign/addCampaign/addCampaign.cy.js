describe('New Campaign', () => {
  const campName = 'New Campaign';
  const tableDate = Cypress.dayjs().format('YYYY-MM-DD');
  const preDate = Cypress.dayjs().format('DD-MMM-YYYY');
  const tableAfterThrDates = Cypress.dayjs().add(3, 'day').format('YYYY-MM-DD');
  const preAfterThrDates = Cypress.dayjs().add(3, 'day').format('DD-MMM-YYYY');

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
    cy.fixture('campSelector.json').as('camp');
  });
  beforeEach(function() {
    cy.visit(this.path.campaign);
    cy.get(this.camp.addBtn).click();
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Click "Add Campaign" button', function() {
    it('Should be open "Add Campaign" drawer', function() {
      const camp = this.camp;

      cy.get(camp.addBtn).should('have.text', 'Add Campaign');
      cy.get(camp.campSet.drawer).should('exist');
      cy.get(camp.campSet.drawerTitle).should('have.text', 'Add Campaign');
    });
  });
  context('Input campaign name', function() {
    it('Name should be able to input', function() {
      const name = this.camp.campSet.name;

      cy.get(name.title).should('have.text', 'Campaign Name');
      cy.get(name.input).type('Test123').then(($el) => {
        expect($el).to.have.value('Test123');
      });
    });
  });
  context('Verify Total Budget', function() {
    it('It has placeholder (Currency) and should be able to input', function() {
      const budget = this.camp.campSet.budget;

      cy.get(budget.title).should('have.text', 'Total Budget');
      cy.get(budget.input).should('have.attr', 'placeholder', '$ USD');
      cy.get(budget.input).type('10').then(($el) => {
        expect($el).to.have.value('10');
      });
    });
  });
  context('Verify Frequency Capping', function() {
    it('10 as default and should be able to input', function() {
      const capping = this.camp.campSet.capping;

      cy.get(capping.title).should('have.text', 'Frequency Capping');
      cy.get(capping.input).should('have.value', '10');
      cy.get(capping.input).type('1').then(($el) => {
        expect($el).to.have.value('101');
      });
    });
  });
  context('Verify Conversion Project', function() {
    it('if not select any project, Event should not be shown as default', function() {
      const project = this.camp.campSet.project;

      cy.get(project.event.field).should('not.exist');
    });
    it('Select a project, Event should be shown as default', function() {
      const project = this.camp.campSet.project;
      const projectName = 'Conversion Project';

      cy.get(project.title).should('have.text', 'Conversion Project');
      cy.get(project.selector).click();
      cy.get(project.menu).find(`label[title="${projectName}"]`).click();
      cy.get(project.selector).find(`input[title="${projectName}"]`).should('exist');

      cy.get(project.event.field).should('exist');
    });
  });
  context('Verify Conversion Event', function() {
    it('Click "Conversion Event", show dropdown list contains 17 events', function() {
      const project = this.camp.campSet.project;
      const projectName = 'Conversion Project';
      const events = ['Buy', 'Contact', 'Cart', 'Registration', 'PageView', 'AddToCart', 'AddPaymentInfo', 'AddToWishlist'];
      const eventsScroll = ['Lead', 'Purchase', 'Checkout', 'FindLocation', 'Schedule', 'Search', 'Submit', 'Subscribe', 'ViewContent'];

      cy.get(project.selector).click();
      cy.get(project.menu).find(`label[title="${projectName}"]`).click();

      cy.get(project.event.title).should('have.text', 'Conversion Event');
      cy.get(project.event.selector).click();

      cy.wrap(events).each(function(e) {
        cy.get(`label[title='${e}']`).should('exist');
      });

      cy.get(project.menu).trigger('wheel', { deltaY: 256 });
      cy.wrap(eventsScroll).each(function(es) {
        cy.get(`label[title='${es}']`).should('exist');
      });
    });
  });
  context('Verify Telco Markup', function() {
    it('3 as default and should be able to input', function() {
      const tMarkup = this.camp.campSet.telcoMarkup;

      cy.get(tMarkup.title).should('have.text', 'Telco Markup');
      cy.get(tMarkup.input).should('have.attr', 'placeholder', '3');
      cy.get(tMarkup.input).type('3').then(($el) => {
        expect($el).to.have.value('3');
      });
    });
  });
  context('Verify Markup', function() {
    it('1 as default and should be able to input', function() {
      const markup = this.camp.campSet.markup;

      cy.get(markup.title).should('have.text', 'Markup');
      cy.get(markup.input).eq(1).should('have.attr', 'placeholder', '1');
      cy.get(markup.input).eq(1).type('1').then(($el) => {
        expect($el).to.have.value('1');
      });
    });
  });
  context('Verify Date', function() {
    it('Today as default and click selector should open "Date picker panel"', function() {
      const date = this.camp.campSet.date;

      cy.get(date.title).should('have.text', 'Duration');
      cy.get(date.start).should('have.attr', 'value', preDate);
      cy.get(date.end).should('have.attr', 'value', preDate);
      cy.get(date.start).click().then(() => {
        cy.get(date.panel).should('exist');
      });
    });
  });
  context('Select Start Date', function() {
    it('Verify dates before today, the dates should be disabled; dates after today, the dates should be enabled', function() {
      const date = this.camp.campSet.date;

      cy.get(date.start).click();
      cy.get(date.table).as('table');
      cy.get('@table').eq(0).find('td').its('length').then((tdNum) => {
        for (let d = 0; d < tdNum; d++) {
          cy.get('@table').find('td').eq(d).invoke('attr', 'title').then((title) => {
            const ti = String(title);
            if (Cypress.dayjs(ti).isBefore(tableDate) === true) {
              cy.get('@table').find('td').eq(d).invoke('attr', 'class').should('include', 'disabled');
            } else {
              cy.get('@table').find('td').eq(d).invoke('attr', 'class').should('not.include', 'disabled');
            }
          });
        }
      });
    });
    it('After selecting date range, selector should show the selected date range', function() {
      const date = this.camp.campSet.date;

      cy.get(date.start).click();
      cy.get(date.table).find(`tr>td[title=${tableDate}]`).eq(0).click();
      cy.get(date.table).find(`tr>td[title=${tableAfterThrDates}]`).eq(0).click();
      cy.get(date.start).invoke('attr', 'value').should('include', preDate);
      cy.get(date.end).invoke('attr', 'value').should('include', preAfterThrDates);
    });
  });
  context('Select End Date', function() {
    it('If the date after the end date, the end date should be changed to start date', function() {
      const date = this.camp.campSet.date;

      cy.get(date.end).click();
      cy.get(date.table).find(`tr>td[title=${tableAfterThrDates}]`).eq(0).click();
      cy.get(date.table).find(`tr>td[title=${tableDate}]`).eq(0).click();
      cy.get(date.start).invoke('attr', 'value').should('include', preDate);
      cy.get(date.end).invoke('attr', 'value').should('include', preAfterThrDates);
    });
  });
  context('Verify Targeting Dates', function() {
    it('Click button should open "Date panel"', function() {
      const cDate = this.camp.campSet.chooseDate;

      cy.get(cDate.btn).click();
      cy.get(cDate.listbox.panel).should('exist');
    });
    it('Verify "Date listbox", only selected date range can be selected and no selected date as default', function() {
      const cDate = this.camp.campSet.chooseDate;
      const listbox = this.camp.campSet.chooseDate.listbox;

      cy.get(cDate.btn).click();

      cy.get(listbox.table).as('table');
      cy.get('@table').find(listbox.day).its('length').then((len) => {
        for (let d = 0; d < len; d++) {
          cy.get('@table').find(listbox.day).eq(d).invoke('attr', 'title').then((title) => {
            const ti = String(title);
            if (ti === tableDate) {
              cy.get('@table').find(listbox.day).eq(d).invoke('attr', 'class').should('not.include', 'disabled');
            } else {
              cy.get('@table').find(listbox.day).eq(d).invoke('attr', 'class').should('include', 'disabled');
            }
          });
        }
      });
    });
  });
  context('Select Targeting Date', function() {
    it('After selecting targeting date, show selected date on preview section', function() {
      const cDate = this.camp.campSet.chooseDate;
      const listbox = this.camp.campSet.chooseDate.listbox;

      cy.get(cDate.btn).click();
      cy.get(listbox.table).find(`td[title=${tableDate}]`).click();
      cy.get(cDate.btn).click();
      cy.get(cDate.previewTitle).should('have.text', 'Selected Targeting Dates (1)');
      cy.get(cDate.chip).should('have.text', preDate);
    });
  });
  context('Edit Targeting Date', function() {
    it('Click "Edit" button on preview section after adding targeting date, opening "Date listbox" and selected date on right side', function() {
      const cDate = this.camp.campSet.chooseDate;
      const listbox = this.camp.campSet.chooseDate.listbox;

      cy.get(cDate.btn).click();
      cy.get(listbox.table).find(`td[title=${tableDate}]`).click();
      cy.get(cDate.btn).click();
      cy.get(cDate.chip).should('have.text', preDate);

      cy.get(cDate.editBtn).click();
      cy.get(listbox.table).find(`td[title=${tableDate}]`).invoke('attr', 'class').should('include', 'selected');
    });
    it.skip('Edit selected date and click "OK" button, The dates are shown on preview section', function() {
      const date = this.camp.campSet.date;
      const cDate = this.camp.campSet.chooseDate;
      const listbox = this.camp.campSet.chooseDate.listbox;

      cy.get(date.start).click();
      cy.get(date.table).find(`tr>td[title=${tableDate}]`).eq(0).click();
      cy.get(date.table).find(`tr>td[title=${tableAfterThrDates}]`).eq(0).click();

      cy.get(cDate.btn).click();
      cy.get(listbox.table).find(`td[title=${tableDate}]`).click();
      cy.get(cDate.btn).click();
      cy.get(cDate.chip).should('have.text', preDate);

      cy.get(cDate.editBtn).click();

      cy.get(listbox.panel).then(() => {
        if (tableDate.substring(5, 7) !== tableAfterThrDates.substring(5, 7)) {
          cy.get(listbox.nextMonthBtn).eq(2).click();
        }
        cy.get(listbox.table).find(`td[title=${tableAfterThrDates}]`).click();
        cy.get(this.camp.campSet.drawerTitle).click({ force:true });
        cy.get(cDate.chip).eq(0).should('have.text', preDate);
        cy.get(cDate.chip).eq(1).should('have.text', preAfterThrDates);
      });
    });
  });
  context('Delete Targeting Date', function() {
    it('Click "Delete" button on preview section, The section with targeted dates is removed', function() {
      const date = this.camp.campSet.date;
      const cDate = this.camp.campSet.chooseDate;
      const listbox = this.camp.campSet.chooseDate.listbox;

      cy.get(date.start).click();
      cy.get(date.table).find(`tr>td[title=${tableDate}]`).eq(0).click();
      cy.get(date.table).find(`tr>td[title=${tableAfterThrDates}]`).eq(0).click();

      cy.get(cDate.btn).click();
      cy.get(listbox.table).find(`td[title=${tableDate}]`).click();
      cy.get(cDate.btn).click();
      cy.get(cDate.chip).should('have.text', preDate);

      cy.get(cDate.delBtn).click();
      cy.get(cDate.preview).should('not.exist');
    });
  });
  context('Reselecting duration date', function() {
    it('Targeting Dates will be removed', function() {
      const date = this.camp.campSet.date;
      const cDate = this.camp.campSet.chooseDate;
      const listbox = this.camp.campSet.chooseDate.listbox;

      cy.get(date.start).click();
      cy.get(date.table).find(`tr>td[title=${tableDate}]`).eq(0).click();
      cy.get(date.table).find(`tr>td[title=${tableAfterThrDates}]`).eq(0).click();

      cy.get(cDate.btn).click();
      cy.get(listbox.table).find(`td[title=${tableDate}]`).click();
      cy.get(cDate.btn).click();
      cy.get(cDate.chip).should('have.text', preDate);

      cy.get(date.start).click();
      cy.get(date.table).find(`tr>td[title=${tableDate}]`).eq(0).click();
      cy.get(date.table).find(`tr>td[title=${tableDate}]`).eq(0).click();
      cy.get(cDate.preview).should('not.exist');
    });
  });
  context('Input required settings and click "Ok" button', function() {
    it('Should be Popped up success message and new campaign should be displayed on listpage', function() {
      const camp = this.camp.campSet;
      const list = this.camp.pageList;
      const projectName = 'Conversion Project';
      const capping = '10';
      const event = 'PageView';
      const budget = '10';
      const tel = '3';
      const markup = '1';
      const today = Cypress.dayjs();
      const endDate = Cypress.dayjs().add(6, 'day');

      cy.campSettings(campName, budget, capping, tel, markup, projectName, event, today, endDate);
      cy.get(camp.successMsg).should('exist').and('have.text', 'SuccessAdd Campaign');

      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', campName);
        cy.get($table).find(`tr:first-child>${list.statusTd}`).should('have.text', 'No Ads');
        cy.get($table).find(`tr:first-child>${list.actionTd}`).should('have.attr', 'aria-checked', 'false');
        cy.get($table).find(`tr:first-child>${list.totalStatusTd} div[role='math']`).should('have.text', `$0 / $${budget}`);
        cy.get($table).find(`tr:first-child>${list.totalBudgetTd}`).should('have.text', `$${budget}`);
        cy.get($table).find(`tr:first-child>${list.remainingBudgetTd}`).should('have.text', `$${budget}`);
        cy.get($table).find(`tr:first-child>${list.durationTd}`).should('have.text', today.format('DD-MMM-YYYY') + endDate.format('DD-MMM-YYYY'));
        cy.get($table).find(`tr:first-child>${list.targetingDatesTd}`).should('have.text', '2 Days');
      });
    });
  });
});