describe('Verify Tracking Code', () => {
  const projectName = 'customMonitoring';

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
    cy.get(this.analytics.detail.trackingCodeTab).click();
  });
  after(function() {
    cy.deleteForSingle(this.path.analytics, this.analytics, projectName);
    cy.logout();
  });
  context('Click Tracking Code tab', function() {
    it('Navigate to "Tracking Code" page', function() {
      cy.url().should('equal', this.eventUrl + '/tracking');
    });
  });
  context('Verify Overview', function() {
    it('Show correct title and content', function() {
      const overview = this.analytics.trackingCode.overview;

      cy.get(overview.title).should('have.text', 'Overview');
      cy.get(overview.content).should('have.text', '\n    Analytics tracking code is JavaScript code that loads a small library of\n    functions you can use to track visitor activity on your website.\n    Groundhog tracking code contains two parts: "Base Code" and "Standard\n    Event Code."" After base code is embedded, it will download a library of\n    functions which you can then use for conversion tracking. Therefore, you\n    must embed base code first. After that, you can embed the standard event\n    code as you need.\n');
    });
  });
  context('Verify Base Code', function() {
    it('Show correct title and hover icon should show tooltip', function() {
      const baseCode = this.analytics.trackingCode.baseCode;

      cy.get(baseCode.title).should('have.text', 'Base Code');
      cy.get(baseCode.icon).realHover();
      cy.get(baseCode.tooltip).should('have.text', 'Copy the Base Code and paste into your html <head /> section.Please make sure that every page of your website can accessBase Code function.');
    });
    it('Board has correct url and trackID', function() {
      const baseCode = this.analytics.trackingCode.baseCode;
      cy.url().should('include', 'tracking').then((url) => {
        const trackID = url.substring((url.indexOf('event/') + 6), url.indexOf('/tracking'));
        cy.get(baseCode.board).find('code').invoke('text').should('include', Cypress.config('baseUrl') + '/tracking').and('include', trackID);
      });
    });
    it('Click "Copy" button, popup a success message "Copying to clipboard was successful!"', function() {
      const code = this.analytics.trackingCode;

      cy.get(code.baseCode.copyBtn).click();
      cy.get(code.successMsg).should('have.text', 'SuccessCopy to clipboard');
    });
  });
  context('Verify Standard Event Code', function() {
    it('Show correct title and hover icon should show tooltip', function() {
      const eventCode = this.analytics.trackingCode.eventCode;

      cy.get(eventCode.title).should('have.text', 'Standard Event Code');
      cy.get(eventCode.icon).realHover();
      cy.get(eventCode.tooltip).should('have.text', 'Events are actions that happen on your website.Groundhog provide some predefined events as Standard Events.Standard Event Code can be triggered when page loaded oron inline action such as clicking a button.');
    });
    it('Board should exist', function() {
      const eventCode = this.analytics.trackingCode.eventCode;
      const events = ['Buy', 'Contact', 'Cart', 'Registration', 'PageView', 'AddToCart', 'AddPaymentInfo', 'AddToWishlist', 'Lead', 'Purchase', 'Checkout', 'FindLocation', 'Schedule', 'Search', 'Submit', 'Subscribe', 'ViewContent'];

      cy.get(eventCode.board).should('exist');
      cy.wrap(events).each(function(e) {
        cy.get(eventCode.board).find('code').invoke('text').should('include', e);
      });
    });
    it('Click "Copy" button, popup a success message "Copying to clipboard was successful!"', function() {
      const code = this.analytics.trackingCode;

      cy.get(code.eventCode.copyBtn).click();
      cy.get(code.successMsg).should('have.text', 'SuccessCopy to clipboard');
    });
  });
});