import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('Edit Advertiser', () => {
  const adName = `ad_${uuid}`;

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
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('brandSelector.json').then((brand) => {
      this.brand = brand;

      cy.visit(this.path.brand);
      cy.get(brand.searchBar).type(this.ad.brand.autoTest);
      cy.get(brand.pageList.loading).should('not.exist');
      cy.get(brand.pageList.nameTd).find('a').eq(0).click();
      cy.url().should('include', 'brand/').then(() => {
        cy.url().as('adPage');
      });
    });
    cy.fixture('advertiserSelector.json').then((advertiser) => {
      this.advertiser = advertiser;

      cy.visit(this.adPage);
      cy.get(advertiser.addBtn).click();
      cy.get(advertiser.adSet.name.input).type(adName);
      cy.get(advertiser.adSet.submitBtn).click();
      cy.get(advertiser.adSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(advertiser.adSet.successMsg).should('exist').and('have.text', 'SuccessAdd Advertiser');
    });
    cy.fixture('navBarSelector.json').as('nav');
  });
  beforeEach(function() {
    const ad = this.advertiser;

    cy.visit(this.adPage);
    cy.get(ad.searchBar).type(adName);
    cy.get(ad.pageList.loading).should('not.exist');
    cy.get(ad.pageList.nameTd).eq(0).should('have.text', adName);
    cy.get(ad.editBtn).eq(0).click();
  });
  after(function() {
    cy.logout();
  });
  context('Click Edit button under action column', function() {
    it('Should open "Edit Advertiser" drawer', function() {
      const adSet = this.advertiser.adSet;

      cy.get(adSet.drawer).should('exist');
      cy.get(adSet.drawerTitle).should('have.text', 'Edit Advertiser');
    });
  });
  context('Edit Advertiser name', function() {
    it('Name is correctly shows the value that user set before and editable', function() {
      const name = this.advertiser.adSet.name;

      cy.get(name.title).should('have.text', 'Advertiser Name');
      cy.get(name.input).should('have.value', adName).and('be.enabled');
    });
  });
  context('Edit advertiser and submit', function() {
    it('Popup a message "Success Edit Advertiser", and the settings are updated', function() {
      const adSet = this.advertiser.adSet;
      const list = this.brand.pageList;
      const selectAd = this.nav.selectAd;
      const editName = `${adName}_Edit`;

      cy.get(adSet.name.input).clear();
      cy.get(adSet.name.input).type(editName);

      cy.get(adSet.submitBtn).click();
      cy.get(adSet.successMsg).should('exist').and('have.text', 'SuccessEdit Advertiser');
      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', editName);
      });

      cy.get(selectAd.btn).click();
      cy.get(selectAd.brand).find('span[class="ght-menu-label"]').contains(this.ad.brand.autoTest).click();
      cy.get(selectAd.advertiser).find('label[role="menuitemradio"]').contains(adName).click();
      cy.get(selectAd.submit).click();
      cy.get(selectAd.btn).should('have.text', `${this.ad.brand.autoTest} / ${editName}`);
    });
  });
});