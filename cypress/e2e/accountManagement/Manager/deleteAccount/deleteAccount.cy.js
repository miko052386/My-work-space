import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('Manager delete user', () => {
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
    cy.fixture('brandSelector.json').as('brand');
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
  });
  after(function() {
    cy.logout();
  });
  context('Click "Delete" button on list', function() {
    it('Pop up a window "Delete User"', function() {
      const win = this.accManagement.popUpWindow;

      cy.get(this.accManagement.deleteBtn).eq(0).click();
      cy.get(win.window).should('exist');
      cy.get(win.message).should('have.text', 'Delete UserDo you want to confirm whether to delete the User?');
    });
  });
  context('Click Ok button in window', function() {
    it('Pop up message "Success Delete", the account is removed', function() {
      const list = this.accManagement.pageList;

      cy.deleteUser(saName);
      cy.get(list.table).find('tr').should('not.exist');
    });
  });
});