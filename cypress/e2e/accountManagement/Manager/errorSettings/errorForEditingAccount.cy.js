import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('Error settings for editing account', () => {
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
    cy.fixture('accountSelector.json').then((accManagement) => {
      this.accManagement = accManagement;
      const accountSet = accManagement.accountSet;

      cy.visit(this.path.account);
      cy.get(accManagement.addBtn).click();

      cy.get(accountSet.name.input).type(saName);
      cy.get(accountSet.email.input).type(email);
      cy.get(accountSet.role.selector).click();
      cy.get(accountSet.role.sa).click();
      cy.get(accountSet.role.selector).find('input').should('have.attr', 'value', 'SuperAdmin');

      cy.get(accountSet.brand.selector).click();
      cy.get(accountSet.brand.menu).find('div[class~="ant-select-item-option"]').eq(0).click();

      cy.get(accountSet.submitBtn).click();
      cy.get(accountSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(accountSet.successMsg).should('exist').and('have.text', 'SuccessAdd User');
    });
  });
  beforeEach(function() {
    const acc = this.accManagement;

    cy.visit(this.path.account);
    cy.get(acc.searchBar).type(saName);
    cy.get(acc.pageList.loading).should('not.exist');
    cy.get(acc.editBtn).eq(0).click();
  });
  after(function() {
    cy.deleteUser(saName);
    cy.logout();
  });
  context('Without inputtig Account Name and submit', function() {
    it('Show error message "Required" under field and Highlighted in red, pop up a message "Fill Error in the form"', function() {
      const acc = this.accManagement.accountSet;

      cy.get(acc.name.input).clear();
      cy.get(acc.submitBtn).click();
      cy.get(acc.name.errorStatus).should('exist');
      cy.get(acc.name.errorMsg).should('have.text', 'Is required');
      cy.get(acc.errorMsg).should('have.text', 'Fill Error in the form');
    });
  });
  context('Input existing account name and submit', function() {
    it('Show error message "FailEdit User: Missing data or conflicting data (US300)"', function() {
      const acc = this.accManagement.accountSet;

      cy.get(acc.name.input).clear();
      cy.get(acc.name.input).type(this.account.root.name);

      cy.get(acc.submitBtn).click();
      cy.get(acc.errorNoti).should('have.text', 'FailEdit User: Missing data or conflicting data (US300)');
    });
  });
  context('Without selecting Brand and advertiser and submit', function() {
    it('Highlighted in red and pop up a message "Fill Error in the form"', function() {
      const acc = this.accManagement.accountSet;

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