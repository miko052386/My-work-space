import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('Edit brand', () => {
  const brandName = `brand_${uuid}`;
  const adName = `firstAdName_${uuid}`;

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
    cy.fixture('brandSelector.json').then((brand) => {
      this.brand = brand;

      cy.visit(this.path.brand);
      cy.get(brand.addBtn).click();
      cy.get(brand.brandSet.name.input).type(brandName);
      cy.get(brand.brandSet.manager.btn).click();
      cy.get(brand.brandSet.manager.listbox.user).find('label').eq(0).invoke('text').as('selectedMa');
      cy.get(brand.brandSet.manager.listbox.user).find('label input').eq(0).check({ force:true });
      cy.get(brand.brandSet.manager.listbox.submitBtn).click();
      cy.get(brand.brandSet.firstAdName.input).type(adName);
      cy.get(brand.brandSet.submitBtn).click();

      cy.get(brand.brandSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(brand.brandSet.successMsg).should('exist').and('have.text', 'SuccessAdd Brand');
    });
  });
  beforeEach(function() {
    const brand = this.brand;

    cy.visit(this.path.brand);
    cy.get(brand.searchBar).type(brandName);
    cy.get(brand.pageList.loading).should('not.exist');
    cy.get(brand.pageList.nameTd).find('a').eq(0).should('have.text', brandName);
    cy.get(brand.editBtn).eq(0).click();
  });
  after(function() {
    cy.logout();
  });
  context('When click edit button under action column', function() {
    it('Should open "Edit Brand" drawer', function() {
      const brand = this.brand.brandSet;

      cy.get(brand.drawer).should('exist');
      cy.get(brand.drawerTitle).should('have.text', 'Edit Brand');
    });
  });
  context('Edit brand name', function() {
    it('Name is correctly shows the value that user set before and editable', function() {
      const name = this.brand.brandSet.name;

      cy.get(name.title).should('have.text', 'Brand Name');
      cy.get(name.input).should('have.value', brandName).and('be.enabled');
    });
  });
  context('Edit manager', function() {
    it('Managers are correctly show the value that user set before and editable', function() {
      const manager = this.brand.brandSet.manager;

      cy.get(manager.title).should('have.text', 'Manager');
      cy.get(manager.preview.chip).should('have.text', this.selectedMa);

      cy.get(manager.preview.editBtn).click();
      cy.get(manager.listbox.panel).should('exist');
    });
  });
  context('Edit brand and submit', function() {
    it('Popup a message "Success Edit Brand", and the settings are updated', function() {
      const brand = this.brand.brandSet;
      const list = this.brand.pageList;
      const editName = `${brandName}_Edit`;

      cy.get(brand.name.input).clear();
      cy.get(brand.name.input).type(editName);
      cy.get(brand.manager.preview.deleteBtn).click();

      cy.get(brand.submitBtn).click();
      cy.get(brand.successMsg).should('exist').and('have.text', 'SuccessEdit Brand');
      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', editName);
        cy.get($table).find(`tr:first-child>${list.ownerTd}`).find('div[class="mt-1 mr-2"]').its('length').should('equal', 1);
        cy.get($table).find(`tr:first-child>${list.ownerTd}`).find('div[class="mt-1 mr-2"]').realHover();
        cy.get(list.ownerTooltip).find('b').should('have.text', this.account.autotest.name);
      });
    });
  });
});