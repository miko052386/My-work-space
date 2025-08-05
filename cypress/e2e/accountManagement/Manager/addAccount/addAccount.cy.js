import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('Manager Add role "SA"', () => {
  const saName = `SA_${uuid}`;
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
      cy.login(account.autotest.email, account.autotest.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('brandSelector.json').as('brand');
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('navBarSelector.json').as('nav');
  });
  beforeEach(function() {
    cy.visit(this.path.account);
    cy.get(this.accManagement.addBtn).click();
  });
  after(function() {
    cy.deleteUser(saName);
    cy.deleteUser(adminName);
    cy.deleteUser(userName);
    cy.logout();
  });
  context('When click "Add Account" button', function() {
    it('Should open "Add Account" drawer', function() {
      const acc = this.accManagement;

      cy.get(acc.addBtn).should('have.text', 'Add User');
      cy.get(acc.accountSet.drawer).should('exist');
      cy.get(acc.accountSet.drawerTitle).should('have.text', 'Add Account');
    });
  });
  context('Verify Name', function() {
    it('Account name should be able to input', function() {
      const name = this.accManagement.accountSet.name;

      cy.get(name.title).should('have.text', 'Name');
      cy.get(name.input).type('Test123').then(($el) => {
        expect($el).to.have.value('Test123');
      });
    });
  });
  context('Verify Email', function() {
    it('Account email should be able to input', function() {
      const email = this.accManagement.accountSet.email;

      cy.get(email.title).should('have.text', 'Email');
      cy.get(email.input).type('Test@ght').then(($el) => {
        expect($el).to.have.value('Test@ght');
      });
    });
  });
  context('Verify Role and click selector', function() {
    it('Drop down role menu', function() {
      const role = this.accManagement.accountSet.role;
      const options = [role.sa, role.admin, role.user];

      cy.get(role.title).should('have.text', 'Role');
      cy.get(role.selector).click();
      cy.wrap(options).each(function(r) {
        cy.get(role.menu).find(r).should('exist');
      });
    });
  });
  context('Verify Brand and click selector', function() {
    it('Drop down menu contains brands for user belonged', function() {
      const ad = this.nav.selectAd;
      const accSet = this.accManagement.accountSet;
      const brandList = [];

      cy.get(accSet.cancelBtn).click();
      cy.get(ad.btn).click();
      cy.get(ad.brand).find('span[class="ght-menu-label"]').then((title) => {
        cy.get(title).its('length').then((len) => {
          for (let l = 0; l < len; l++) {
            cy.get(title).eq(l).invoke('text').then((text) => {
              brandList.push(text);
            });
          }
        });
      });
      cy.get(this.accManagement.addBtn).click();
      cy.get(accSet.brand.title).should('have.text', 'Brand');
      cy.get(accSet.brand.selector).click();
      cy.wrap(brandList).each(function(list, index) {
        cy.get(accSet.brand.menu).find(accSet.brand.options).eq(index).should('have.attr', 'title', list);
      });
    });
  });
  context('Verify Advertiser', function() {
    it('If brand no selected, advertiser selector should be disabled', function() {
      const advertiser = this.accManagement.accountSet.advertiser;
      cy.get(advertiser.title).should('have.text', 'Advertiser');
      cy.get(advertiser.selector).find('input').should('be.disabled');
    });
    it('Select brand and click advertiser selector, should be enabled and drop down menu contains advertisers under selected brand', function() {
      const ad = this.nav.selectAd;
      const accSet = this.accManagement.accountSet;
      const adList = [];

      cy.get(accSet.cancelBtn).click();
      cy.get(ad.btn).click();
      cy.get(ad.brand).find('div[aria-checked="true"]').invoke('text').then((brandText) => {
        cy.get(ad.advertiser).find('label[role="menuitemradio"]').then((adText) => {
          cy.get(adText).its('length').then((len) => {
            for (let l = 0; l < len; l++) {
              cy.get(adText).eq(l).invoke('text').then((text) => {
                adList.push(text);
              });
            }
          });
        });
        cy.get(this.accManagement.addBtn).click();
        cy.get(accSet.brand.selector).click();
        cy.get(accSet.brand.menu).find(`div[title='${brandText}']`).click();
        cy.get(accSet.advertiser.selector).click();
        cy.wrap(adList).each(function(list, index) {
          cy.get(accSet.advertiser.menu).find(accSet.advertiser.options).eq(index).should('have.attr', 'title', list);
        });
      });
    });
  });
  context('Brand / Advertiser with role', function() {
    it('Role is SA, brand can select one, advertisers are slected all under selected brand and disabled', function() {
      const ad = this.nav.selectAd;
      const accSet = this.accManagement.accountSet;
      const adList = [];

      cy.get(accSet.cancelBtn).click();
      cy.get(ad.btn).click();
      cy.get(ad.brand).find('div[aria-checked="true"]').invoke('text').then((brandText) => {
        cy.get(ad.advertiser).find('label[role="menuitemradio"]').then((adText) => {
          cy.get(adText).its('length').then((len) => {
            for (let l = 0; l < len; l++) {
              cy.get(adText).eq(l).invoke('text').then((text) => {
                adList.push(text);
              });
            }
          });
        });
        cy.get(this.accManagement.addBtn).click();
        cy.get(accSet.role.selector).click();
        cy.get(accSet.role.sa).click();
        cy.get(accSet.role.selector).find('input').should('have.attr', 'value', 'SuperAdmin');

        cy.get(accSet.brand.selector).click();
        cy.get(accSet.brand.menu).find(`div[title='${brandText}']`).click();
        cy.get(accSet.advertiser.selector).find('input').should('be.disabled');
        cy.wrap(adList).each(function(list) {
          cy.get(accSet.advertiser.selector).find(`span[title="${list}"]`);
        });
      });
    });
    it('Role is Admin, brand can select one, advertiser can be select multiple under selected brand', function() {
      const ad = this.nav.selectAd;
      const accSet = this.accManagement.accountSet;
      const adList = [];

      cy.get(accSet.cancelBtn).click();
      cy.get(ad.btn).click();
      cy.get(ad.brand).find('div[aria-checked="true"]').invoke('text').then((brandText) => {
        cy.get(ad.advertiser).find('label[role="menuitemradio"]').then((adText) => {
          cy.get(adText).its('length').then((len) => {
            for (let l = 0; l < len; l++) {
              cy.get(adText).eq(l).invoke('text').then((text) => {
                adList.push(text);
              });
            }
          });
        });
        cy.get(this.accManagement.addBtn).click();
        cy.get(accSet.role.selector).click();
        cy.get(accSet.role.admin).click();
        cy.get(accSet.role.selector).find('input').should('have.attr', 'value', 'Admin');

        cy.get(accSet.brand.selector).click();
        cy.get(accSet.brand.menu).find(`div[title='${brandText}']`).click();
        cy.get(accSet.advertiser.selector).click();
        cy.wrap(adList).each(function(list) {
          cy.get(accSet.advertiser.menu).find(`div[title='${list}']`).click();
          cy.get(accSet.advertiser.selector).find(`span[title="${list}"]`);
        });
      });
    });
    it('Role is User, brand can select one, advertiser also can select one', function() {
      const ad = this.nav.selectAd;
      const accSet = this.accManagement.accountSet;

      cy.get(accSet.cancelBtn).click();
      cy.get(ad.btn).click();
      cy.get(ad.brand).find('div[aria-checked="true"]').invoke('text').then((brandText) => {
        cy.get(ad.advertiser).find('label[aria-checked="true"]').eq(0).invoke('text').then((adText) => {
          cy.get(this.accManagement.addBtn).click();
          cy.get(accSet.role.selector).click();
          cy.get(accSet.role.user).click();
          cy.get(accSet.role.selector).find('input').should('have.attr', 'value', 'User');

          cy.get(accSet.brand.selector).click();
          cy.get(accSet.brand.menu).find(`div[title='${brandText}']`).click();
          cy.get(accSet.advertiser.selector).click();
          cy.get(accSet.advertiser.menu).find(`div[title='${adText}']`).click();
          cy.get(accSet.advertiser.menu).should('not.exist');
          cy.get(accSet.advertiser.selector).find(`span[title="${adText}"]`);
        });
      });
    });
  });
  context('Verify markup', function() {
    it('Role is SA, only Agency Markup checkbox', function() {
      const markup = this.accManagement.accountSet.markup;
      const role = this.accManagement.accountSet.role;

      cy.get(role.selector).click();
      cy.get(role.sa).click();
      cy.get(role.selector).find('input').should('have.attr', 'value', 'SuperAdmin');

      cy.get(markup.title).should('have.text', 'Markup');
      cy.get(markup.checkbox).find('label span[class="ght-checkbox-children"]').should('have.length', 1);
      cy.get(markup.checkbox).find('label span[class="ght-checkbox-children"]').eq(0).should('have.text', 'Agency Markup');
    });
    it('Role is Admin, only Agency Markup checkbox', function() {
      const markup = this.accManagement.accountSet.markup;
      const role = this.accManagement.accountSet.role;

      cy.get(role.selector).click();
      cy.get(role.admin).click();
      cy.get(role.selector).find('input').should('have.attr', 'value', 'Admin');

      cy.get(markup.title).should('have.text', 'Markup');
      cy.get(markup.checkbox).find('label span[class="ght-checkbox-children"]').should('have.length', 1);
      cy.get(markup.checkbox).find('label span[class="ght-checkbox-children"]').eq(0).should('have.text', 'Agency Markup');
    });
    it('Role is User, No markup checkbox', function() {
      const markup = this.accManagement.accountSet.markup;
      const role = this.accManagement.accountSet.role;

      cy.get(role.selector).click();
      cy.get(role.user).click();
      cy.get(role.selector).find('input').should('have.attr', 'value', 'User');

      cy.get(markup.checkbox).should('not.exist');
    });
  });
  context('Verify platform', function() {
    it('Checkbox options contain "DSP authorized", "DMP authorized"', function() {
      const platform = this.accManagement.accountSet.platform;

      cy.get(platform.title).should('have.text', 'Platform');
      cy.get(platform.checkbox).find('label span[class^="ght-checkbox-target"] input').eq(0).should('be.checked');
      cy.get(platform.checkbox).find('label span[class="ght-checkbox-children"]').eq(0).should('have.text', 'DSP authorized');
      cy.get(platform.checkbox).find('label span[class="ght-checkbox-children"]').eq(1).should('have.text', 'DMP authorized');
    });
  });
  context('Verify rules', function() {
    it('Show Rules for default password', function() {
      const rule = this.accManagement.accountSet.rule;

      cy.get(rule.title).should('have.text', 'Rules for default password ');
      cy.get(rule.content).find('li').eq(0).should('have.text', 'Temporary password for new user is email + join date.');
      cy.get(rule.content).find('li').eq(1).should('have.text', 'Example: abc@xyzmail.com joined at 2018/01/01,');
      cy.get(rule.content).find('li').eq(2).should('have.text', 'Temporary password is: abc20180101.');
      cy.get(rule.content).find('li').eq(3).should('have.text', 'User can change password in its own account setting page.');
    });
  });
  context('Add Account with each roles', function() {
    it('Add SuperAdmin account, should popup a message "Success Add Account" and new account is added to list', function() {
      const accountSet = this.accManagement.accountSet;
      const list = this.accManagement.pageList;
      const email = `sa${uuid}@ghtinc.com`;
      const adList = [];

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

      cy.get(accountSet.submitBtn).click();
      cy.get(accountSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(accountSet.successMsg).should('exist').and('have.text', 'SuccessAdd User');

      cy.get(this.accManagement.searchBar).type(saName);
      cy.get(list.loading).should('not.exist');
      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', saName);
        cy.get($table).find(`tr:first-child>${list.emailTd}`).should('have.text', email);
        cy.get($table).find(`tr:first-child>${list.roleTd}`).should('have.text', 'superAdmin');
        cy.get($table).find(`tr:first-child>${list.brandTd} div[class="ght-chip"]`).should('have.text', this.brandName);
        cy.get($table).find(`tr:first-child>${list.adTd} div[class="ght-chip"]`).then((chip) => {
          cy.get(chip).eq(0).should('have.text', adList[0]);
          if (adList.length > 1) {
            for (let l = 1; l < adList.length; l++) {
              cy.get(chip).eq(1).invoke('attr', 'title').should('include', adList[l]);
            }
          }
        });
        cy.get($table).find(`tr:first-child>${list.authTd}`).should('have.text', 'DSP');
        cy.get($table).find(`tr:first-child>${list.lastLoginTd}`).should('have.text', 'No Date');
        cy.get($table).find(`tr:first-child>${list.joinTd}`).should('have.text', Cypress.dayjs().format('DD-MMM-YYYY'));
      });
    });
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
        cy.get($table).find(`tr:first-child>${list.authTd}`).should('have.text', 'DSP');
        cy.get($table).find(`tr:first-child>${list.lastLoginTd}`).should('have.text', 'No Date');
        cy.get($table).find(`tr:first-child>${list.joinTd}`).should('have.text', Cypress.dayjs().format('DD-MMM-YYYY'));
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
        cy.get($table).find(`tr:first-child>${list.authTd}`).should('have.text', 'DSP');
        cy.get($table).find(`tr:first-child>${list.lastLoginTd}`).should('have.text', 'No Date');
        cy.get($table).find(`tr:first-child>${list.joinTd}`).should('have.text', Cypress.dayjs().format('DD-MMM-YYYY'));
      });
    });
  });
});