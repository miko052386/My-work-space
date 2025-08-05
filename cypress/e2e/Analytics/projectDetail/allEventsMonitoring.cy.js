describe('Verify on All Events Monitoring', () => {
  const projectName = 'allEventsMonitoring';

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
  });
  beforeEach(function() {
    cy.visit(this.eventUrl);
  });
  after(function() {
    cy.deleteForSingle(this.path.analytics, this.analytics, projectName);
    cy.logout();
  });
  context('Click the Project Name', function() {
    it('Navigate to "All Events Monitoring" tab as default', function() {
      const detail = this.analytics.detail;

      cy.get(detail.allMonitoringTab).should('have.attr', 'aria-current', 'step');
    });
  });
  context('Verify All Events', function() {
    it('Total 17 events on menu, and first two events are checked', function() {
      const mon = this.analytics.allEventsMonitoring;
      const events = ['Buy', 'Contact', 'Cart', 'Registration', 'PageView', 'AddToCart', 'AddPaymentInfo', 'AddToWishlist', 'Lead', 'Purchase', 'Checkout', 'FindLocation', 'Schedule', 'Search', 'Submit', 'Subscribe', 'ViewContent'];

      cy.get(mon.eventMenu).find('thead th').eq(1).should('have.text', 'Events Name');
      cy.get(mon.eventMenu).find('thead th').eq(2).should('have.text', 'Triggered Number');

      cy.get(mon.eventMenu).find('tbody>tr').its('length').then((len) => {
        for (let l = 0; l < len; l++) {
          cy.get(mon.eventMenu).find('tbody>tr').eq(l).find('td').eq(1).invoke('text').then((text) => {
            cy.wrap(events).should('include', text);
          });
        }
      });

      cy.get(mon.eventMenu).find('tbody>tr').eq(0).find('td input').should('be.checked');
      cy.get(mon.eventMenu).find('tbody>tr').eq(1).find('td input').should('be.checked');
    });
  });
  context('Verify chart', function() {
    it('The chart shows the checked events data', function() {
      const mon = this.analytics.allEventsMonitoring;

      cy.get(mon.eventMenu).find('label[aria-selected="true"]').its('length').then((len) => {
        for (let l = 0; l < len; l++) {
          cy.get(mon.eventMenu).find('label[aria-selected="true"]').eq(l).parent('td').next().invoke('text').then((text) => {
            cy.get(mon.eventLabel).find('li').eq(l).should('have.text', text);
          });
        }
      });
    });
  });
  context('Check and uncheck the other event', function() {
    it('The checked event is shown or removed on chart', function() {
      const mon = this.analytics.allEventsMonitoring;

      cy.get(mon.chart).should('be.visible');
      cy.get(mon.eventMenu).find('label[aria-selected="false"] input').eq(0).check({ force: true });

      cy.get(mon.eventMenu).find('label[aria-selected="true"] input').its('length').then((len) => {
        for (let l = 0; l < len; l++) {
          cy.get(mon.eventMenu).find('label[aria-selected="true"]').eq(l).parent('td').next().invoke('text').then((text) => {
            cy.get(mon.eventLabel).find('li').eq(l).should('have.text', text);
          });
        }
      });

      cy.get(mon.eventMenu).find('label[aria-selected="true"]').eq(0).parent('td').next().invoke('text').then((text2) => {
        cy.get(mon.eventMenu).find('label[aria-selected="true"] input').eq(0).uncheck({ force: true });
        cy.get(mon.eventLabel).find('li').invoke('text').should('not.include', text2);
      });
    });
  });
  context('Hover on chart', function() {
    it('Show tooltip contains date and all checked events', function() {
      const mon = this.analytics.allEventsMonitoring;
      const today = Cypress.dayjs().format('MM-DD');
      const list = [];

      cy.get(mon.eventMenu).find('label[aria-selected="true"]').its('length').then((len) => {
        for (let l = 0; l < len; l++) {
          cy.get(mon.eventMenu).find('label[aria-selected="true"]').eq(l).parent('td').next().invoke('text').then((text) => {
            list.push(`${text} : 0`);
          });
        }
        cy.get(mon.chart).find('circle').last().realHover();
        cy.wrap(list).then((event) => {
          cy.get(mon.eventsTooltip).should('have.text', today + event.join(''));
        });
      });
      cy.get(mon.datePicker).realHover();
    });
  });
  context('Verify date range for chart', function() {
    it('Last 30 days as default', function() {
      const mon = this.analytics.allEventsMonitoring;
      const startDate = Cypress.dayjs().subtract('30', 'day');
      const endDate = Cypress.dayjs();

      cy.get(mon.datePicker).find('input[placeholder="Start date"]').invoke('attr', 'value').should('equal', startDate.format('DD-MMM-YYYY'));
      cy.get(mon.datePicker).find('input[placeholder="End date"]').invoke('attr', 'value').should('equal', endDate.format('DD-MMM-YYYY'));

      cy.get(mon.chart).find('circle').last().realHover();
      cy.get(mon.eventsTooltip).find('p[class="recharts-tooltip-label"]').last().should('have.text', endDate.format('MM-DD'));
      cy.get(mon.chart).find('circle').first().trigger('mouseover', { force:true });
      cy.get(mon.eventsTooltip).find('p[class="recharts-tooltip-label"]').first().should('have.text', startDate.format('MM-DD'));
    });
  });
  context('Click date range for chart and verify', function() {
    it('Open "Date picker" panel shows date and options', function() {
      const mon = this.analytics.allEventsMonitoring;
      const dayList = ['Last 7 Days', 'Last 14 Days', 'Last 21 Days', 'Last 30 Days'];

      cy.get(mon.datePicker).find('input[placeholder="Start date"]').click();
      cy.get(mon.datePanel).should('be.visible');

      cy.wrap(dayList).each(function(day, index) {
        cy.get(mon.datePanel).find('li').eq(index).should('have.text', day);
      });
    });
  });
  context('Select the date option', function() {
    it('The chart is shown by selected date range', function() {
      const mon = this.analytics.allEventsMonitoring;
      const date = Cypress.dayjs();

      cy.get(mon.datePicker).find('input[placeholder="Start date"]').click();
      cy.get(mon.datePanel).should('be.visible');

      cy.get(mon.datePanel).find('li').eq(0).click();
      cy.get(mon.datePicker).find('input[placeholder="Start date"]').invoke('attr', 'value').should('equal', date.subtract('7', 'day').format('DD-MMM-YYYY'));
      cy.get(mon.datePicker).find('input[placeholder="End date"]').invoke('attr', 'value').should('equal', date.format('DD-MMM-YYYY'));

      cy.get(mon.chart).find('circle').last().realHover();
      cy.get(mon.eventsTooltip).find('p[class="recharts-tooltip-label"]').last().should('have.text', date.format('MM-DD'));
      cy.get(mon.chart).find('circle').first().trigger('mouseover', { force:true });
      cy.get(mon.eventsTooltip).find('p[class="recharts-tooltip-label"]').first().should('have.text', date.subtract('7', 'day').format('MM-DD'));
    });
  });
});