describe('Login', () => {
  before(function() {
    cy.fixture('path.json').as('pathFixture');
    cy.fixture('account.json').as('accountFixture');
    cy.fixture('loginSelector.json').as('loginFixture');
    cy.fixture('navBarSelector.json').as('navFixture');
  });
  beforeEach(function() {
    cy.clearAllCookies();
    cy.visit(this.pathFixture.login);
  });
  after(function() {
    cy.url().then((url) => {
      if (url !== Cypress.config('baseUrl') + this.pathFixture.login) {
        cy.logout();
      }
    });
  });
  context('If input password and empty email', function() {
    it('Should still on login page and focus on email', function() {
      cy.login(undefined, this.accountFixture.autotest.password);
      cy.url().should('include', this.pathFixture.login);
      cy.get(this.loginFixture.emailError).should('have.attr', 'title', 'Is required');
    });
  });
  context('If input email and empty password', function() {
    it('Should still on login page and focus on password', function() {
      cy.login(this.accountFixture.autotest.email, undefined);
      cy.url().should('include', this.pathFixture.login);
      cy.get(this.loginFixture.pwdError).should('have.attr', 'title', 'Is required');
    });
  });
  context('If input invalid email and valid password', function() {
    it('Should still on login page and shows error a message under the password field', function() {
      cy.login('invalidEmail@ghtinc.com', this.accountFixture.autotest.password);
      cy.url().should('include', this.pathFixture.login);
      cy.get(this.loginFixture.errorMsg).should('have.text', 'Login ErrorInvalid email or password entered (PE005)');
    });
  });
  context('If input valid email and invalid password', function() {
    it('Should still on login page and shows error a message under the password field', function() {
      cy.login(this.accountFixture.autotest.email, 'Invalid password');
      cy.url().should('include', this.pathFixture.login);
      cy.get(this.loginFixture.errorMsg).should('have.text', 'Login ErrorInvalid email or password entered (PE005)');
    });
  });
  context('If user login successfully', function() {
    it('Should be navigated to "Campaign Page" as default', function() {
      cy.login(this.accountFixture.autotest.email, this.accountFixture.autotest.password);
      cy.get(this.navFixture.page.btn).should('have.text', 'Campaign');
    });
  });
});