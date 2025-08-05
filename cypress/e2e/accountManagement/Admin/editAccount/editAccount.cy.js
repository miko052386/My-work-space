import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('Edit role "User" account', () => {
  const email = `user${uuid}@ghtinc.com`;
  const userName = `User${uuid}`;
  const editName = `editUser${uuid}`;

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
    cy.fixture('accountSelector.json').then((accManagement) => {
      this.accManagement = accManagement;
      const accountSet = accManagement.accountSet;

      cy.visit(this.path.account);
      cy.get(accManagement.addBtn).click();

      cy.get(accountSet.name.input).type(userName);
      cy.get(accountSet.email.input).type(email);
      cy.get(accountSet.role.selector).click();
      cy.get(accountSet.role.user).click();
      cy.get(accountSet.role.selector).find('input').should('have.attr', 'value', 'User');

      cy.get(accountSet.brand.selector).click();
      cy.get(accountSet.brand.menu).find('div[class~="ant-select-item-option"]').eq(0).click();
      cy.get(accountSet.brand.selector).find('span[class="ant-select-selection-item"]').invoke('attr', 'title').as('brandName');

      cy.get(accountSet.advertiser.selector).click();
      cy.get(accountSet.advertiser.menu).find('div[class~="ant-select-item-option"]').eq(0).click();
      cy.get(accountSet.brand.selector).find('span[class="ant-select-selection-item"]').invoke('attr', 'title').as('adName');

      cy.get(accountSet.submitBtn).click();
      cy.get(accountSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(accountSet.successMsg).should('exist').and('have.text', 'SuccessAdd User');
    });
  });
  beforeEach(function() {
    const acc = this.accManagement;

    cy.visit(this.path.account);
    cy.get(acc.searchBar).type(userName);
    cy.get(acc.pageList.loading).should('not.exist');
    cy.get(acc.pageList.table).find(acc.pageList.nameTd).eq(0).should('have.text', userName);
    cy.get(acc.editBtn).eq(0).click();
  });
  after(function() {
    cy.deleteUser(editName);
    cy.logout();
  });
  context('Verify Role and click selector', function() {
    it('Drop down role menu', function() {
      const role = this.accManagement.accountSet.role;

      cy.get(role.title).should('have.text', 'Role');
      cy.get(role.selector).find('input').should('have.attr', 'value', 'User');
      cy.get(role.selector).click();
      cy.get(role.menu).find(role.user).should('exist');
    });
  });
  context('Verify markup (unauthorized)', function() {
    it('Should not be viewable', function() {
      const markup = this.accManagement.accountSet.markup;
      cy.get(markup.checkbox).should('not.exist');
    });
  });
  context('Edit Account role "User"', function() {
    it('Edit account role "User", should popup a message "Success Edit Account" and edited account is updated', function() {
      const accSet = this.accManagement.accountSet;
      const list = this.accManagement.pageList;

      cy.get(accSet.name.input).clear();
      cy.get(accSet.name.input).type(editName);

      cy.get(accSet.brand.selector).click();
      cy.get(accSet.brand.menu).find('div[class~="ant-select-item-option"]').eq(0).click();
      cy.get(accSet.brand.selector).find('span[class="ant-select-selection-item"]').invoke('attr', 'title').as('brandName');

      cy.get(accSet.advertiser.selector).click();
      cy.get(accSet.advertiser.menu).find('div[class~="ant-select-item-option"]').eq(1).click();
      cy.get(accSet.advertiser.selector).find('span[class="ant-select-selection-item"]').invoke('attr', 'title').as('adName2');

      cy.get(accSet.submitBtn).click();
      cy.get(accSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(accSet.successMsg).should('exist').and('have.text', 'SuccessEdit User');

      cy.get(this.accManagement.searchBar).clear();
      cy.get(this.accManagement.searchBar).type(editName);
      cy.get(list.loading).should('not.exist');
      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', editName);
        cy.get($table).find(`tr:first-child>${list.emailTd}`).should('have.text', email);
        cy.get($table).find(`tr:first-child>${list.roleTd}`).should('have.text', 'user');
        cy.get($table).find(`tr:first-child>${list.brandTd} div[class="ght-chip"]`).should('have.text', this.brandName);
        cy.get($table).find(`tr:first-child>${list.adTd} div[class="ght-chip"]`).should('have.attr', 'title', this.adName2);
        cy.get($table).find('tr:first-child>td[class="ght-table-cell"]:nth-child(7)').should('have.text', Cypress.dayjs().format('DD-MMM-YYYY'));
      });
    });
  });
});