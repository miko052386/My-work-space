import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('Add brand', () => {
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
    cy.visit(this.path.brand);
    cy.get(this.brand.addBtn).click();
  });
  after(function() {
    cy.logout();
  });
  context('When click "Add Brand" button', function() {
    it('Should open "Add Brand" drawer', function() {
      cy.get(this.brand.addBtn).should('have.text', 'Add Brand');
      cy.get(this.brand.brandSet.drawer).should('exist');
      cy.get(this.brand.brandSet.drawerTitle).should('have.text', 'Add Brand');
    });
  });
  context('Verify Brand Name', function() {
    it('Brand name should be able to input', function() {
      const name = this.brand.brandSet.name;

      cy.get(name.title).should('have.text', 'Brand Name');
      cy.get(name.input).type('Test123').then(($el) => {
        expect($el).to.have.value('Test123');
      });
    });
  });
  context('Verify Manager', function() {
    it('Click "+" button, should open "Select Manager" panel', function() {
      const manager = this.brand.brandSet.manager;

      cy.get(manager.title).should('have.text', 'Manager');
      cy.get(manager.btn).click();
      cy.get(manager.listbox.panel).should('exist');
      cy.get(manager.listbox.header).should('have.text', 'Select Manager');
    });
    it('The options include manager who can be able to view by user', function() {
      const acc = this.accManagement.pageList;
      const manager = this.brand.brandSet.manager;
      const list = [];

      cy.visit(this.path.account);
      cy.get(acc.table).should('be.visible');
      cy.get(acc.loading).should('not.exist');

      cy.get(acc.table).then(($el) => {
        cy.get($el).find('tr').its('length').then((len) => {
          for (let l = 0; l < len; l++) {
            cy.get(acc.nameTd).eq(l).invoke('text').as('userName');
            cy.get(acc.roleTd).eq(l).invoke('text').then((text) => {
              if (text === 'manager') {
                list.push(this.userName);
              }
            });
          }
          cy.visit(this.path.brand);
          cy.get(this.brand.addBtn).click();
          cy.get(manager.btn).click();
          cy.get(manager.listbox.panel).should('exist');
          cy.get(manager.listbox.user).then((user) => {
            if (list.length > 0) {
              for (let arrlen = 0; arrlen < list.length; arrlen++) {
                if (list[arrlen] !== this.account.autotest.name) {
                  cy.get(user).find('label').contains(list[arrlen]).should('exist');
                }
              }
            } else {
              cy.get(user).find('b').should('have.text', 'Manager (0)');
            }
          });
        });
      });
    });
    it('Selected manager on right side and manager amount increases', function() {
      const manager = this.brand.brandSet.manager;

      cy.get(manager.btn).click();
      cy.get(manager.listbox.user).find('label').eq(0).invoke('text').as('text');
      cy.get(manager.listbox.user).find('label input').eq(0).check({ force:true });
      cy.get(manager.listbox.selected).then((el) => {
        cy.get(el).find('b').should('have.text', 'Select (1)');
        cy.get(manager.listbox.chip).should('have.text', this.text);
      });
    });
    it('Selected manager and submit, selected manager should be shown on preview', function() {
      const manager = this.brand.brandSet.manager;

      cy.get(manager.btn).click();
      cy.get(manager.listbox.user).find('label').eq(0).invoke('text').as('text');
      cy.get(manager.listbox.user).find('label input').eq(0).check({ force:true });
      cy.get(manager.listbox.submitBtn).click();

      cy.get(manager.preview.section).then(() => {
        cy.get(manager.preview.title).should('have.text', 'Selected Manager (1)');
        cy.get(manager.preview.chip).should('have.text', this.text);
      });
    });
  });
  context('Manager preview', function() {
    it('Selected manager will be removed when click X button', function() {
      const manager = this.brand.brandSet.manager;

      cy.get(manager.btn).click();
      cy.get(manager.listbox.user).find('label input').eq(0).check({ force:true });
      cy.get(manager.listbox.user).find('label').eq(1).invoke('text').as('text');
      cy.get(manager.listbox.user).find('label input').eq(1).check({ force:true });
      cy.get(manager.listbox.submitBtn).click();

      cy.get(manager.preview.section).then(() => {
        cy.get(manager.preview.title).should('have.text', 'Selected Manager (2)');
        cy.get(manager.preview.close).eq(0).click();
        cy.get(manager.preview.title).should('have.text', 'Selected Manager (1)');
        cy.get(manager.preview.chip).should('have.length', 1).and('have.text', this.text);
      });
    });
  });
  context('Edit selected manager', function() {
    it('Click "Edit" button, open "Select Manager" panel and remains selected managers', function() {
      const manager = this.brand.brandSet.manager;

      cy.get(manager.btn).click();
      cy.get(manager.listbox.user).find('label').eq(0).invoke('text').as('text');
      cy.get(manager.listbox.user).find('label input').eq(0).check({ force:true });
      cy.get(manager.listbox.submitBtn).click();

      cy.get(manager.preview.section).then(() => {
        cy.get(manager.preview.editBtn).click();
        cy.get(manager.listbox.selected).then((el) => {
          cy.get(el).find('b').should('have.text', 'Select (1)');
          cy.get(manager.listbox.chip).should('have.text', this.text);
        });
      });
    });
    it('Click "x" icon on selected brand and submit, the manager is removed and amount decrease', function() {
      const manager = this.brand.brandSet.manager;

      cy.get(manager.btn).click();
      cy.get(manager.listbox.user).find('label input').eq(0).check({ force:true });
      cy.get(manager.listbox.user).find('label').eq(1).invoke('text').as('text');
      cy.get(manager.listbox.user).find('label input').eq(1).check({ force:true });
      cy.get(manager.listbox.submitBtn).click();

      cy.get(manager.preview.section).then(() => {
        cy.get(manager.preview.title).should('have.text', 'Selected Manager (2)');
        cy.get(manager.preview.editBtn).click();
        cy.get(manager.listbox.chipClose).eq(0).click();
        cy.get(manager.listbox.submitBtn).click();
        cy.get(manager.preview.title).should('have.text', 'Selected Manager (1)');
        cy.get(manager.preview.chip).should('have.length', 1).and('have.text', this.text);
      });
    });
  });
  context('Delete selected manager', function() {
    it('Click "Delete" button, all selected brands and preview section are removed', function() {
      const manager = this.brand.brandSet.manager;

      cy.get(manager.btn).click();
      cy.get(manager.listbox.user).find('label input').eq(0).check({ force:true });
      cy.get(manager.listbox.submitBtn).click();

      cy.get(manager.preview.section).then(() => {
        cy.get(manager.preview.deleteBtn).click();
        cy.get(manager.preview.section).should('not.exist');
      });
    });
  });
  context('Verify First Advertiser Name', function() {
    it('Brand name should be able to input', function() {
      const adName = this.brand.brandSet.firstAdName;

      cy.get(adName.title).should('have.text', 'First Advertiser Name');
      cy.get(adName.input).type('Test123').then(($el) => {
        expect($el).to.have.value('Test123');
      });
    });
  });
  context('Click OK button', function() {
    it('should popup message "Success Add Brand" and new brand is added to list', function() {
      const brandSet = this.brand.brandSet;
      const list = this.brand.pageList;
      const brandName = `brandName_${uuid}`;
      const adName = `firstAdName_${uuid}`;

      cy.get(brandSet.name.input).type(brandName);
      cy.get(brandSet.manager.btn).click();
      cy.get(brandSet.manager.listbox.user).find('label').eq(0).invoke('text').as('text');
      cy.get(brandSet.manager.listbox.user).find('label input').eq(0).check({ force:true });
      cy.get(brandSet.manager.listbox.submitBtn).click();
      cy.get(brandSet.firstAdName.input).type(adName);
      cy.get(brandSet.submitBtn).click();

      cy.get(brandSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(brandSet.successMsg).should('exist').and('have.text', 'SuccessAdd Brand');

      cy.get(this.brand.searchBar).type(brandName);
      cy.get(list.loading).should('not.exist');
      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', brandName);
        cy.get($table).find(`tr:first-child>${list.ownerTd}`).find('div[class="mt-1 mr-2"]').its('length').as('ownerLen');
        cy.get($table).find(`tr:first-child>${list.ownerTd}`).find('div[class="mt-1 mr-2"]').then((owner) => {
          for (let i = 0; i < this.ownerLen; i++) {
            cy.get(owner).eq(i).realHover();
            if (i === 0) {
              cy.get(list.ownerTooltip).find('b').should('have.text', this.account.autotest.name);
            } else {
              cy.get(list.ownerTooltip).find('b').should('have.text', this.text);
            }
          }
        });
      });
    });
  });
  context('Go newly brand/advertiser', function() {
    it('The brand/advertiser should be changed the new one', function() {
      const brandSet = this.brand.brandSet;
      const ad = this.nav.selectAd;
      const brandName = `newBrand_${uuid}`;
      const adName = `newFirstAd_${uuid}`;

      cy.get(brandSet.name.input).type(brandName);
      cy.get(brandSet.manager.btn).click();
      cy.get(brandSet.manager.listbox.user).find('label').eq(0).invoke('text').as('text');
      cy.get(brandSet.manager.listbox.user).find('label input').eq(0).check({ force:true });
      cy.get(brandSet.manager.listbox.submitBtn).click();
      cy.get(brandSet.firstAdName.input).type(adName);
      cy.get(brandSet.submitBtn).click();

      cy.get(brandSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(brandSet.successMsg).should('exist').and('have.text', 'SuccessAdd Brand');

      cy.get(ad.btn).click();
      cy.get(ad.brand).find('span[class="ght-menu-label"]').contains(brandName).click();
      cy.get(ad.advertiser).find('label[role="menuitemradio"]').contains(adName).click();
      cy.get(ad.submit).click();
      cy.get(ad.btn).find('span').should('have.text', `${brandName} / ${adName}`);
    });
  });
});