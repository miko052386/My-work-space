import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('User unauthorized by DSP', () => {
  const userName = `User_${uuid}`;
  const email = `user${uuid}`;
  const domain = '@ghtinc.com';

  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotestAdmin.email, account.autotestAdmin.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('changePwdSelector.json').as('changePwd');
    cy.fixture('accountSelector.json').then((accManagement) => {
      this.accManagement = accManagement;
      const accountSet = accManagement.accountSet;

      cy.visit(this.path.account);
      cy.get(accManagement.addBtn).click();

      cy.get(accountSet.name.input).type(userName);
      cy.get(accountSet.email.input).type(email + domain);
      cy.get(accountSet.role.selector).click();
      cy.get(accountSet.role.user).click();
      cy.get(accountSet.role.selector).find('input').should('have.attr', 'value', 'User');

      cy.get(accountSet.brand.selector).click();
      cy.get(accountSet.brand.menu).find('div[class~="ant-select-item-option"]').eq(0).click();

      cy.get(accountSet.advertiser.selector).click();
      cy.get(accountSet.advertiser.menu).find('div[class~="ant-select-item-option"]').eq(0).click();

      cy.get(accountSet.platform.checkbox).find('label span[class^="ght-checkbox-target"] input').eq(0).uncheck({ force:true });

      cy.get(accountSet.submitBtn).click();
      cy.get(accountSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(accountSet.successMsg).should('exist').and('have.text', 'SuccessAdd User');
      cy.logout();
    });
  });
  beforeEach(function() {
    cy.visit(this.path.login);
  });
  after(function() {
    cy.visit(this.path.login);
    cy.login(this.account.autotest.email, this.account.autotest.password);
    cy.url().should('include', this.path.campaign);
    cy.deleteUser(userName);
    cy.logout();
  });
  context('Login unauthorized account(User)', function() {
    it('Show login error "Account not allow to access (PE003)"', function() {
      const pwd = this.changePwd;

      cy.login(email + domain, email + Cypress.dayjs().format('YYYYMMDD'));
      cy.get(pwd.error).should('have.text', 'Login ErrorAccount not allow to access (PE003)');
    });
  });
});