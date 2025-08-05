import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('Edit role "SA" to Admin"', () => {
  const saName = `SA_${uuid}`;
  const email = `sa${uuid}@ghtinc.com`;
  const adminName = `Admin${uuid}`;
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

      cy.get(accountSet.markup.checkbox).find('input').check({ force:true });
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
    cy.get(acc.pageList.table).find(acc.pageList.nameTd).eq(0).should('have.text', saName);
    cy.get(acc.editBtn).eq(0).click();
  });
  after(function() {
    cy.deleteUser(adminName);
    cy.logout();
  });
  context('When click "Edit" button', function() {
    it('Should open "Edit Account" drawer', function() {
      const acc = this.accManagement;

      cy.get(acc.accountSet.drawer).should('exist');
      cy.get(acc.accountSet.drawerTitle).should('have.text', 'Edit Account');
    });
  });
  context('Verify Name', function() {
    it('Name is correctly shows the value that user set before and editable', function() {
      const name = this.accManagement.accountSet.name;

      cy.get(name.title).should('have.text', 'Name');
      cy.get(name.input).should('have.value', saName).and('be.enabled');
    });
  });
  context('Verify Email', function() {
    it('Email is correctly shows the value that user set before and disable', function() {
      const emailSet = this.accManagement.accountSet.email;

      cy.get(emailSet.title).should('have.text', 'Email');
      cy.get(emailSet.input).should('have.value', email).and('be.disabled');
    });
  });
  context('Verify Role and click selector', function() {
    it('Drop down role menu', function() {
      const role = this.accManagement.accountSet.role;
      const options = [role.sa, role.admin, role.user];

      cy.get(role.title).should('have.text', 'Role');
      cy.get(role.selector).find('input').should('have.attr', 'value', 'SuperAdmin');
      cy.get(role.selector).click();
      cy.wrap(options).each(function(r) {
        cy.get(role.menu).find(r).should('exist');
      });
    });
  });
  context('Verify Brand', function() {
    it('Brand is correctly shows the value that user set before', function() {
      const brandSet = this.accManagement.accountSet.brand;

      cy.get(brandSet.title).should('have.text', 'Brand');
      cy.get(brandSet.selector).should('have.text', this.brandName);
    });
  });
  context('Verify Advertiser', function() {
    it('Adveetisers are correctly shows the value that user set before', function() {
      const adSet = this.accManagement.accountSet.advertiser;

      cy.get(adSet.title).should('have.text', 'Advertiser');
      cy.wrap(adList).each(function(list) {
        cy.get(adSet.selector).find(`span[title="${list}"]`);
      });
    });
  });
  context('Verify markup', function() {
    it('Markup is correctly shows the value that user set before and editable', function() {
      const markup = this.accManagement.accountSet.markup;

      cy.get(markup.title).should('have.text', 'Markup');
      cy.get(markup.checkbox).find('input').should('be.checked');
    });
  });
  context('Verify platform', function() {
    it('Checkbox options contain "DSP authorized", "DMP authorized"', function() {
      const platform = this.accManagement.accountSet.platform;

      cy.get(platform.title).should('have.text', 'Platform');
      cy.get(platform.checkbox).find('label span[class^="ght-checkbox-target"] input').eq(0).should('be.checked');
    });
  });
  context('Edit Account for changing role', function() {
    it('Edit SA account to Admin, should popup a message "Success Edit Account" and edited account is updated', function() {
      const accSet = this.accManagement.accountSet;
      const list = this.accManagement.pageList;

      cy.get(accSet.name.input).clear();
      cy.get(accSet.name.input).type(adminName);

      cy.get(accSet.role.selector).click();
      cy.get(accSet.role.admin).click();
      cy.get(accSet.role.selector).find('input').should('have.attr', 'value', 'Admin');

      cy.get(accSet.brand.selector).find('span[title]').should('not.exist');
      cy.get(accSet.advertiser.selector).find('span[title]').should('not.exist');
      cy.get(accSet.advertiser.selector).find('input').should('be.disabled');

      cy.get(accSet.brand.selector).click();
      cy.get(accSet.brand.menu).find('div[class~="ant-select-item-option"]').eq(0).click();
      cy.get(accSet.brand.selector).find('span[class="ant-select-selection-item"]').invoke('attr', 'title').as('brandName');

      cy.get(accSet.advertiser.selector).click();
      cy.get(accSet.advertiser.menu).find('div[class~="ant-select-item-option"]').eq(0).click();
      cy.get(accSet.advertiser.menu).find('div[class~="ant-select-item-option"]').eq(1).click();
      cy.get(accSet.advertiser.selector).find('span[class="ant-select-selection-item"]').eq(0).invoke('attr', 'title').as('adName1');
      cy.get(accSet.advertiser.selector).find('span[class="ant-select-selection-item"]').eq(1).invoke('attr', 'title').as('adName2');

      cy.get(accSet.markup.checkbox).find('input').uncheck({ force:true });
      cy.get(accSet.platform.checkbox).find('label span[class^="ght-checkbox-target"] input').eq(0).uncheck({ force:true });
      cy.get(accSet.platform.checkbox).find('label span[class^="ght-checkbox-target"] input').eq(1).check({ force:true });

      cy.get(accSet.submitBtn).click();
      cy.get(accSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(accSet.successMsg).should('exist').and('have.text', 'SuccessEdit User');

      cy.get(this.accManagement.searchBar).clear();
      cy.get(this.accManagement.searchBar).type(adminName);
      cy.get(list.loading).should('not.exist');
      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', adminName);
        cy.get($table).find(`tr:first-child>${list.emailTd}`).should('have.text', email);
        cy.get($table).find(`tr:first-child>${list.roleTd}`).should('have.text', 'admin');
        cy.get($table).find(`tr:first-child>${list.brandTd} div[class="ght-chip"]`).should('have.text', this.brandName);
        cy.get($table).find(`tr:first-child>${list.adTd} div[class="ght-chip"]`).eq(0).should('have.attr', 'title', this.adName1);
        cy.get($table).find(`tr:first-child>${list.adTd} div[class="ght-chip"]`).eq(1).should('have.attr', 'title', this.adName2);
        cy.get($table).find(`tr:first-child>${list.authTd}`).should('have.text', 'DMP');
        cy.get($table).find(`tr:first-child>${list.joinTd}`).should('have.text', Cypress.dayjs().format('DD-MMM-YYYY'));
      });
    });
  });
});