import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('New superAdmin change password', () => {
  const saName = `SA_${uuid}`;
  const email = `sa${uuid}`;
  const domain = '@ghtinc.com';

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
    cy.fixture('accountSelector.json').then((accManagement) => {
      this.accManagement = accManagement;
      const accountSet = accManagement.accountSet;

      cy.visit(this.path.account);
      cy.get(accManagement.addBtn).click();

      cy.get(accountSet.name.input).type(saName);
      cy.get(accountSet.email.input).type(email + domain);
      cy.get(accountSet.role.selector).click();
      cy.get(accountSet.role.sa).click();
      cy.get(accountSet.role.selector).find('input').should('have.attr', 'value', 'SuperAdmin');

      cy.get(accountSet.brand.selector).click();
      cy.get(accountSet.brand.menu).find('div[class~="ant-select-item-option"]').eq(0).click();

      cy.get(accountSet.submitBtn).click();
      cy.get(accountSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(accountSet.successMsg).should('exist').and('have.text', 'SuccessAdd User');
      cy.logout();
    });
  });
  beforeEach(function() {
    cy.visit(this.path.login);
    cy.login(email + domain, email + Cypress.dayjs().format('YYYYMMDD'));
  });
  after(function() {
    cy.url().then((url) => {
      if (url.includes(this.path.campaign)) {
        cy.logout();
      }
    });
    cy.login(this.account.autotest.email, this.account.autotest.password);
    cy.url().should('include', this.path.campaign);
    cy.deleteUser(saName);
    cy.logout();
  });
  context('Login new account(superAdmin)', function() {
    it('Navigate to "Change Password" page', function() {
      cy.url().should('include', this.path.changePwd);
    });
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
  context('Change valid password', function() {
    it('Login to DSP successfully', function() {
      const pwd = this.changePwd;
      const newPwd = 'SaPwd123';

      cy.get(pwd.newPassword.input).type(newPwd);
      cy.get(pwd.confirm.input).type(newPwd);
      cy.get(pwd.submit).click();
      cy.url().should('include', this.path.campaign);
    });
  });
});

describe('New superAdmin first time login', () => {
  const saName = `SA_${uuid}`;
  const email = `sa${uuid}`;
  const domain = '@ghtinc.com';
  const newPwd = 'SaPwd123';
  const adList = [];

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
    cy.fixture('accountSelector.json').then((accManagement) => {
      this.accManagement = accManagement;
      const accountSet = accManagement.accountSet;

      cy.visit(this.path.account);
      cy.get(accManagement.addBtn).click();

      cy.get(accountSet.name.input).type(saName);
      cy.get(accountSet.email.input).type(email + domain);
      cy.get(accountSet.role.selector).click();
      cy.get(accountSet.role.sa).click();
      cy.get(accountSet.role.selector).find('input').should('have.attr', 'value', 'SuperAdmin');

      cy.get(accountSet.brand.selector).click();
      cy.get(accountSet.brand.menu).find('div[class~="ant-select-item-option"]').eq(0).click();
      cy.get(accountSet.brand.selector).find('span[class="ant-select-selection-item"]').invoke('attr', 'title').as('brandName');

      cy.get(accountSet.advertiser.selector).find('span[class="ant-select-selection-item"]').then((ad) => {
        cy.get(ad).its('length').then((len) => {
          for (let l = 0; l < len; l++) {
            cy.get(ad).eq(l).invoke('text').then((text) => {
              adList.push(text);
            });
          }
        });
      });

      cy.get(accountSet.submitBtn).click();
      cy.get(accountSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(accountSet.successMsg).should('exist').and('have.text', 'SuccessAdd User');
      cy.logout();
    });
    cy.fixture('changePwdSelector.json').then((changePwd) => {
      this.changePwd = changePwd;

      cy.login(email + domain, email + Cypress.dayjs().format('YYYYMMDD'));
      cy.get(changePwd.newPassword.input).type(newPwd);
      cy.get(changePwd.confirm.input).type(newPwd);
      cy.get(changePwd.submit).click();
      cy.url().should('include', this.path.campaign);
    });
  });
  beforeEach(function() {
    cy.visit(Cypress.config('baseUrl'));
  });
  after(function() {
    cy.logout();
    cy.login(this.account.autotest.email, this.account.autotest.password);
    cy.url().should('include', this.path.campaign);
    cy.deleteUser(saName);
    cy.logout();
  });
  context('Verify avatar in navigation bar', function() {
    it('Role and name are correct', function() {
      const nav = this.nav;

      cy.get(nav.account.role).should('have.text', 'superAdmin');
      cy.get(nav.account.name).should('have.text', saName);
    });
  });
  context('Verift brand/advertiser', function() {
    it('Brand and advertiser are belonged to user', function() {
      const nav = this.nav;

      cy.get(nav.selectAd.btn).click();
      cy.get(nav.selectAd.brand).find('span[class="ght-menu-label"]').should('have.text', this.brandName);
      cy.wrap(adList).each((ad, index) => {
        cy.get(nav.selectAd.advertiser).find('label[role="menuitemradio"]').eq(index).should('have.text', ad);
      });
    });
  });
  context('Login and verify "Last Login"', function() {
    it('Last Login will be changed to Today', function() {
      const list = this.accManagement.pageList;

      cy.visit(this.path.account);
      cy.get(this.accManagement.searchBar).type(saName);
      cy.get(list.loading).should('not.exist');
      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', saName);
        cy.get($table).find('tr:first-child>td[class="ght-table-cell"]:nth-child(6)').should('have.text', Cypress.dayjs().format('DD-MMM-YYYY'));
      });
    });
  });
  context('Logout and login after changing password', function() {
    it('Should be login successfully', function() {
      cy.logout();
      cy.login(email + domain, newPwd);
      cy.url().should('include', this.path.campaign);
    });
  });
});