import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('SuperAdmin Add role "Admin"', () => {
  const adminName = `Admin${uuid}`;
  const userName = `user${uuid}`;

  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotestSA.email, account.autotestSA.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('accountSelector.json').as('accManagement');
  });
  beforeEach(function() {
    cy.visit(this.path.account);
    cy.get(this.accManagement.addBtn).click();
  });
  after(function() {
    cy.deleteUser(adminName);
    cy.deleteUser(userName);
    cy.logout();
  });
  context('Verify Role and click selector', function() {
    it('Drop down role menu', function() {
      const role = this.accManagement.accountSet.role;
      const options = [role.admin, role.user];

      cy.get(role.title).should('have.text', 'Role');
      cy.get(role.selector).click();
      cy.wrap(options).each(function(r) {
        cy.get(role.menu).find(r).should('exist');
      });
    });
  });
  context('Verify markup (unauthorized)', function() {
    it('Should not be viewable', function() {
      const markup = this.accManagement.accountSet.markup;
      cy.get(markup.checkbox).should('not.exist');
    });
  });
  context('Add Account with each roles', function() {
    it('Add Admin account, should popup a message "Success Add Account" and new account is added to list', function() {
      const accountSet = this.accManagement.accountSet;
      const list = this.accManagement.pageList;
      const email = `admin${uuid}@ghtinc.com`;
      const adList = [];

      cy.get(accountSet.name.input).type(adminName);
      cy.get(accountSet.email.input).type(email);
      cy.get(accountSet.role.selector).click();
      cy.get(accountSet.role.admin).click();
      cy.get(accountSet.role.selector).find('input').should('have.attr', 'value', 'Admin');

      cy.get(accountSet.brand.selector).click();
      cy.get(accountSet.brand.menu).find('div[class~="ant-select-item-option"]').eq(0).click();
      cy.get(accountSet.brand.selector).find('span[class="ant-select-selection-item"]').invoke('attr', 'title').as('brandName');

      cy.get(accountSet.advertiser.selector).click();
      cy.get(accountSet.advertiser.menu).find('div[class~="ant-select-item-option"]').eq(0).click();
      cy.get(accountSet.advertiser.menu).find('div[class~="ant-select-item-option"]').eq(1).click();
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

      cy.get(this.accManagement.searchBar).type(adminName);
      cy.get(list.loading).should('not.exist');
      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', adminName);
        cy.get($table).find(`tr:first-child>${list.emailTd}`).should('have.text', email);
        cy.get($table).find(`tr:first-child>${list.roleTd}`).should('have.text', 'admin');
        cy.get($table).find(`tr:first-child>${list.brandTd} div[class="ght-chip"]`).should('have.text', this.brandName);
        cy.get($table).find(`tr:first-child>${list.adTd} div[class="ght-chip"]`).then((chip) => {
          cy.get(chip).eq(0).should('have.text', adList[0]);
          cy.get(chip).eq(1).invoke('attr', 'title').should('include', adList[1]);
        });
        cy.get($table).find('tr:first-child>td[class="ght-table-cell"]:nth-child(6)').should('have.text', 'No Date');
        cy.get($table).find('tr:first-child>td[class="ght-table-cell"]:nth-child(7)').should('have.text', Cypress.dayjs().format('DD-MMM-YYYY'));
      });
    });
    it('Add User account, should popup a message "Success Add Account" and new account is added to list', function() {
      const accountSet = this.accManagement.accountSet;
      const list = this.accManagement.pageList;
      const email = `user${uuid}@ghtinc.com`;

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
      cy.get(accountSet.advertiser.selector).find('span[class="ant-select-selection-item"]').invoke('attr', 'title').as('adName');

      cy.get(accountSet.submitBtn).click();
      cy.get(accountSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(accountSet.successMsg).should('exist').and('have.text', 'SuccessAdd User');

      cy.get(this.accManagement.searchBar).type(userName);
      cy.get(list.loading).should('not.exist');
      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', userName);
        cy.get($table).find(`tr:first-child>${list.emailTd}`).should('have.text', email);
        cy.get($table).find(`tr:first-child>${list.roleTd}`).should('have.text', 'user');
        cy.get($table).find(`tr:first-child>${list.brandTd} div[class="ght-chip"]`).should('have.text', this.brandName);
        cy.get($table).find(`tr:first-child>${list.adTd} div[class="ght-chip"]`).should('have.text', this.adName);
        cy.get($table).find('tr:first-child>td[class="ght-table-cell"]:nth-child(6)').should('have.text', 'No Date');
        cy.get($table).find('tr:first-child>td[class="ght-table-cell"]:nth-child(7)').should('have.text', Cypress.dayjs().format('DD-MMM-YYYY'));
      });
    });
  });
});