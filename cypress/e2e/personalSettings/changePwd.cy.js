describe('Change password', () => {
  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotest.email, account.autotest.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('changePwdSelector.json').as('changePwd');
  });
  beforeEach(function() {
    cy.visit(this.path.changePwd);
  });
  after(function() {
    const pwd = this.changePwd;
    cy.visit(this.path.changePwd);

    cy.get(pwd.newPassword.input).type(this.account.autotest.password);
    cy.get(pwd.confirm.input).type(this.account.autotest.password);
    cy.get(pwd.submit).click();
    cy.url().should('include', this.path.campaign);

    cy.logout();
  });
  context('Verify New Password', function() {
    it('Password should be able to input', function() {
      const newPwd = this.changePwd.newPassword;

      cy.get(newPwd.title).should('have.text', 'New Password');
      cy.get(newPwd.input).should('be.enabled');
    });
  });
  context('Verify Confirm Password', function() {
    it('Password should be able to input', function() {
      const confirm = this.changePwd.confirm;

      cy.get(confirm.title).should('have.text', 'Confirm Password');
      cy.get(confirm.input).should('be.enabled');
    });
  });
  context('Change password rule', function() {
    it('Shows rule info', function() {
      cy.get(this.changePwd.rule).should('have.text', 'Password Rules:Must be at least 8 characters with 1 uppercase letter, 1 lowercase letter and 1 number.');
    });
    it('If "New Password" and "Confirm Password" are no entered, "Submit" button is disabled', function() {
      const pwd = this.changePwd;

      cy.get(pwd.newPassword.input).should('be.empty');
      cy.get(pwd.confirm.input).should('be.empty');
      cy.get(pwd.submit).should('be.disabled');

      cy.get(pwd.newPassword.input).type('123');
      cy.get(pwd.submit).should('be.disabled');

      cy.get(pwd.newPassword.input).clear('');
      cy.get(pwd.confirm.input).type('123');
      cy.get(pwd.submit).should('be.disabled');
    });
    it('Password without uppercase letter then submit, should popup error message', function() {
      const pwd = this.changePwd;
      const inputPwd = 'qa123456';

      cy.get(pwd.newPassword.input).type(inputPwd);
      cy.get(pwd.confirm.input).type(inputPwd);
      cy.get(pwd.submit).click();

      cy.get(pwd.error).should('have.text', 'Invalid passwordAt least 1 uppercase letter.');
    });
    it('Password without lowercase letter then submit, should popup error message', function() {
      const pwd = this.changePwd;
      const inputPwd = 'QA123456';

      cy.get(pwd.newPassword.input).type(inputPwd);
      cy.get(pwd.confirm.input).type(inputPwd);
      cy.get(pwd.submit).click();

      cy.get(pwd.error).should('have.text', 'Invalid passwordAt least 1 lowercase letter.');
    });
    it('Password without number then submit, should popup error message', function() {
      const pwd = this.changePwd;
      const inputPwd = 'QAQAqaqa';

      cy.get(pwd.newPassword.input).type(inputPwd);
      cy.get(pwd.confirm.input).type(inputPwd);
      cy.get(pwd.submit).click();

      cy.get(pwd.error).should('have.text', 'Invalid passwordAt least 1 number');
    });
    it('Password less 8 characters, should popup error message', function() {
      const pwd = this.changePwd;
      const inputPwd = 'Qa123';

      cy.get(pwd.newPassword.input).type(inputPwd);
      cy.get(pwd.confirm.input).type(inputPwd);
      cy.get(pwd.submit).click();

      cy.get(pwd.error).should('have.text', 'Invalid passwordAt least 8 characters.');
    });
    it('New Password and Confirm Password are different, should popup error message', function() {
      const pwd = this.changePwd;
      const newPwd = 'Qa123456';
      const confirmPwd = '123456Qa';

      cy.get(pwd.newPassword.input).type(newPwd);
      cy.get(pwd.confirm.input).type(confirmPwd);
      cy.get(pwd.submit).click();

      cy.get(pwd.error).should('have.text', 'Invalid passwordPassword does not match.');
    });
  });
  context('Logout and login after changing password', function() {
    it('Should be login successfully', function() {
      const pwd = this.changePwd;
      const newPwd = 'AutoTest123';

      cy.get(pwd.newPassword.input).type(newPwd);
      cy.get(pwd.confirm.input).type(newPwd);
      cy.get(pwd.submit).click();
      cy.url().should('include', this.path.campaign);
      cy.logout();

      cy.login(this.account.autotest.email, newPwd);
      cy.url().should('include', this.path.campaign);
    });
  });
});