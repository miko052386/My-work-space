import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('Add Advertiser by admin', () => {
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
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('brandSelector.json').then((brand) => {
      this.brand = brand;

      cy.visit(this.path.brand);
      cy.get(brand.pageList.nameTd).find('a').click();
      cy.url().should('include', 'brand/').then(() => {
        cy.url().as('adPage');
      });
    });
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('navBarSelector.json').as('nav');
  });
  beforeEach(function() {
    cy.visit(this.adPage);
    cy.get(this.advertiser.addBtn).click();
  });
  after(function() {
    cy.logout();
  });
  context('Click "Add Advertiser" button', function() {
    it('Should open "Add Advertiser" drawer', function() {
      const ad = this.advertiser;

      cy.get(ad.addBtn).should('have.text', 'Add Advertiser');
      cy.get(ad.adSet.drawer).should('exist');
      cy.get(ad.adSet.drawerTitle).should('have.text', 'Add Advertiser');
    });
  });
  context('Click OK button', function() {
    it('Should popup message "Success Add Advertiser" and new advertiser is added to list', function() {
      const adSet = this.advertiser.adSet;
      const list = this.advertiser.pageList;
      const adName = `newAd_${uuid}`;

      cy.get(adSet.name.input).type(adName);
      cy.get(adSet.submitBtn).click();
      cy.get(adSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adSet.successMsg).should('exist').and('have.text', 'SuccessAdd Advertiser');

      cy.get(this.advertiser.searchBar).type(adName);
      cy.get(list.loading).should('not.exist');
      cy.get(list.table).then(() => {
        cy.get(list.nameTd).should('have.text', adName);
        cy.get(list.userTd).find('div[class="mt-1 mr-2"]').realHover();
        cy.get(list.userTooltip).find('i').should('have.text', this.account.autotestAdmin.email);
      });
    });
  });
  context('Go newly advertiser under brand', function() {
    it('The advertiser should be changed the new one', function() {
      const adSet = this.advertiser.adSet;
      const selectAd = this.nav.selectAd;
      const adName = `ad_${uuid}`;

      cy.get(adSet.name.input).type(adName);
      cy.get(adSet.submitBtn).click();
      cy.get(adSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adSet.successMsg).should('exist').and('have.text', 'SuccessAdd Advertiser');

      cy.get(selectAd.btn).click();
      cy.get(selectAd.brand).find('span[class="ght-menu-label"]').contains(this.ad.brand.autoTest).click();
      cy.get(selectAd.advertiser).find('label[role="menuitemradio"]').contains(adName).click();
      cy.get(selectAd.submit).click();
      cy.get(selectAd.btn).find('span').should('have.text', `${this.ad.brand.autoTest} / ${adName}`);
    });
  });
});