import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('Error settings for adding account', () => {
  const saName = `SA_${uuid}`;
  const email = `sa${uuid}@ghtinc.com`;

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
    cy.fixture('accountSelector.json').as('accManagement');
  });
  beforeEach(function() {
    cy.visit(this.path.account);
    cy.get(this.accManagement.addBtn).click();
  });
  after(function() {
    cy.logout();
  });
  context('Without inputtig Account Name and submit', function() {
    it('Show error message "Required" under field and Highlighted in red, pop up a message "Fill Error in the form"', function() {
      const acc = this.accManagement.accountSet;

      cy.get(acc.email.input).type(email);
      cy.get(acc.role.selector).click();
      cy.get(acc.role.sa).click();
      cy.get(acc.role.selector).find('input').should('have.attr', 'value', 'SuperAdmin');

      cy.get(acc.brand.selector).click();
      cy.get(acc.brand.menu).find('div[class~="ant-select-item-option"]').eq(0).click();

      cy.get(acc.submitBtn).click();
      cy.get(acc.name.errorStatus).should('exist');
      cy.get(acc.name.errorMsg).should('have.text', 'Is required');
      cy.get(acc.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Without inputtig Email and submit', function() {
    it('Show error message "Required" under field and Highlighted in red, pop up a message "Fill Error in the form"', function() {
      const acc = this.accManagement.accountSet;

      cy.get(acc.name.input).type(saName);
      cy.get(acc.role.selector).click();
      cy.get(acc.role.sa).click();
      cy.get(acc.role.selector).find('input').should('have.attr', 'value', 'SuperAdmin');

      cy.get(acc.brand.selector).click();
      cy.get(acc.brand.menu).find('div[class~="ant-select-item-option"]').eq(0).click();

      cy.get(acc.submitBtn).click();
      cy.get(acc.email.errorStatus).should('exist');
      cy.get(acc.email.errorMsg).should('have.text', 'Is required');
      cy.get(acc.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Input existing account name and submit', function() {
    it('Show error message "Fail Add User: Missing data or conflicting data (US100)"', function() {
      const acc = this.accManagement.accountSet;

      cy.get(acc.name.input).type(this.account.root.name);
      cy.get(acc.email.input).type(email);
      cy.get(acc.role.selector).click();
      cy.get(acc.role.sa).click();
      cy.get(acc.role.selector).find('input').should('have.attr', 'value', 'SuperAdmin');

      cy.get(acc.brand.selector).click();
      cy.get(acc.brand.menu).find('div[class~="ant-select-item-option"]').eq(0).click();

      cy.get(acc.submitBtn).click();
      cy.get(acc.errorNoti).should('have.text', 'FailAdd User: Missing data or conflicting data (US100)');
    });
  });
  context('Input existing email and submit', function() {
    it('Show error message "Fail Add User: Missing data or conflicting data (US100)"', function() {
      const acc = this.accManagement.accountSet;

      cy.get(acc.name.input).type(saName);
      cy.get(acc.email.input).type(this.account.root.email);
      cy.get(acc.role.selector).click();
      cy.get(acc.role.sa).click();
      cy.get(acc.role.selector).find('input').should('have.attr', 'value', 'SuperAdmin');

      cy.get(acc.brand.selector).click();
      cy.get(acc.brand.menu).find('div[class~="ant-select-item-option"]').eq(0).click();

      cy.get(acc.submitBtn).click();
      cy.get(acc.errorNoti).should('have.text', 'FailAdd User: Missing data or conflicting data (US100)');
    });
  });
  context('Input invalid email fromat and submit', function() {
    it('Show error message "The e-mail is error" under field and Highlighted in red,  pop up a message "Fill Error in the form"', function() {
      const acc = this.accManagement.accountSet;

      cy.get(acc.name.input).type(saName);
      cy.get(acc.email.input).type('test@');
      cy.get(acc.role.selector).click();
      cy.get(acc.role.sa).click();
      cy.get(acc.role.selector).find('input').should('have.attr', 'value', 'SuperAdmin');

      cy.get(acc.brand.selector).click();
      cy.get(acc.brand.menu).find('div[class~="ant-select-item-option"]').eq(0).click();

      cy.get(acc.submitBtn).click();
      cy.get(acc.email.errorStatus).should('exist');
      cy.get(acc.email.errorMsg).should('have.text', 'The e-mail is error');
      cy.get(acc.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Without selecting Brand and advertiser and submit', function() {
    it('Highlighted in red and pop up a message "Fill Error in the form"', function() {
      const acc = this.accManagement.accountSet;

      cy.get(acc.name.input).type(saName);
      cy.get(acc.email.input).type(email);
      cy.get(acc.role.selector).click();
      cy.get(acc.role.admin).click();
      cy.get(acc.role.selector).find('input').should('have.attr', 'value', 'Admin');

      cy.get(acc.submitBtn).click();
      cy.get(acc.brand.errorStatus).should('exist');
      cy.get(acc.errorMsg).should('have.text', 'Fill Error in the form');

      cy.get(acc.brand.selector).click();
      cy.get(acc.brand.menu).find('div[class~="ant-select-item-option"]').eq(0).click();

      cy.get(acc.submitBtn).click();
      cy.get(acc.advertiser.errorStatus).should('exist');
      cy.get(acc.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
});