import { generateUUID } from '../../../utils/generateUUID';
const uuid = generateUUID();

describe('Add Advertiser', () => {
  const userList = [];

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
      const list = brand.pageList;

      cy.visit(this.path.brand);
      cy.get(brand.searchBar).type(this.ad.brand.autoTest);
      cy.get(list.loading).should('not.exist');
      cy.get(list.table).find(`tr:first-child>${list.nameTd}`).should('have.text', this.ad.brand.autoTest);
      cy.get(list.table).find(`tr:first-child>${list.ownerTd}`).find('div[class="mt-1 mr-2"]').its('length').as('ownerLen');
      cy.get(list.table).find(`tr:first-child>${list.ownerTd}`).find('div[class="mt-1 mr-2"]').then((owner) => {
        for (let i = 0; i < this.ownerLen; i++) {
          cy.get(owner).eq(i).click();
          cy.get(list.ownerTooltip).find('b').invoke('text').then((ma) => {
            userList.push(ma);
          });
        }
      });
      cy.get(brand.pageList.nameTd).find('a').eq(0).click();
      cy.url().should('include', 'brand/').then(() => {
        cy.url().as('adPage');
      });
    });
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('accountSelector.json').as('accManagement');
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
  context('Verify Advertiser name', function() {
    it('Advertiser name should be able to input', function() {
      const name = this.advertiser.adSet.name;

      cy.get(name.title).should('have.text', 'Advertiser Name');
      cy.get(name.input).type('Test123').then(($el) => {
        expect($el).to.have.value('Test123');
      });
    });
  });
  context('Click OK button', function() {
    it('Should popup message "Success Add Advertiser" and new advertiser is added to list', function() {
      const adSet = this.advertiser.adSet;
      const list = this.advertiser.pageList;
      const acc = this.accManagement.pageList;
      const adName = `newAd_${uuid}`;

      cy.visit(this.path.account);
      cy.get(acc.table).should('be.visible');
      cy.get(acc.loading).should('not.exist');

      cy.get(acc.table).then(($el) => {
        cy.get($el).find('tr').its('length').then((len) => {
          for (let l = 0; l < len; l++) {
            cy.get(acc.nameTd).eq(l).invoke('text').as('userName');
            cy.get(acc.roleTd).eq(l).invoke('text').then((text) => {
              if (text === 'superAdmin') {
                cy.get(acc.brandTd).eq(l).find('div[class="ght-chip"]').invoke('text').then((brandName) => {
                  if (brandName === this.ad.brand.autoTest) {
                    userList.push(this.userName);
                  }
                });
              }
            });
          }
        });
      });

      cy.visit(this.adPage);
      cy.get(this.advertiser.addBtn).click();
      cy.get(adSet.name.input).type(adName);
      cy.get(adSet.submitBtn).click();
      cy.get(adSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adSet.successMsg).should('exist').and('have.text', 'SuccessAdd Advertiser');

      cy.get(this.advertiser.searchBar).type(adName);
      cy.get(list.loading).should('not.exist');
      cy.get(list.table).then(() => {
        cy.get(list.nameTd).should('have.text', adName);
        cy.get(list.userTd).find('div[class="mt-1 mr-2"]').its('length').as('userLen');
        cy.get(list.userTd).find('div[class="mt-1 mr-2"]').then((user) => {
          for (let i = 0; i < this.userLen; i++) {
            cy.get(user).eq(i).realHover();
            cy.get(list.userTooltip).find('b').invoke('text').then((userName) => {
              cy.wrap(userList).should('include', userName);
            });
          }
        });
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