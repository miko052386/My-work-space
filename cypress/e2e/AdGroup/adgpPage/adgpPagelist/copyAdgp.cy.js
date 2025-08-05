describe('Copy Adgp', () => {
  const oriName = 'Copy to original camp';
  const desName = 'Copy to destination camp';
  const copyAdgp = 'Copy Adgp';
  const budget = '10';

  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      cy.login(account.autotest.email, account.autotest.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('campSelector.json').then((camp) => {
      this.camp = camp;

      cy.visit(this.path.campaign);
      cy.get(camp.addBtn).click();
      cy.get(camp.campSet.name.input).type(oriName);
      cy.get(camp.campSet.budget.input).type(budget);

      cy.get(camp.campSet.submitBtn).realClick();
      cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');
    });
    cy.fixture('adgpSelector.json').then((adgp) => {
      this.adgp = adgp;

      cy.visit(this.path.adGroup);
      cy.get(adgp.addBtn).click();
      cy.get(adgp.adgpSet.name.input).type(copyAdgp);
      cy.get(adgp.adgpSet.camp.selector).click();
      cy.get(adgp.adgpSet.camp.menu).find(`label[title="${oriName}"]`).eq(0).click();
      cy.get(adgp.adgpSet.dailyBudget.input).type(budget);
      cy.get(adgp.adgpSet.bidPrice.input).type(budget);
      cy.get(adgp.adgpSet.bidder.input).type(budget);

      cy.get(adgp.adgpSet.submitBtn).click();
      cy.get(adgp.adgpSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adgp.adgpSet.successMsg).should('exist').and('have.text', 'SuccessAdd Adgroup');
    });
  });
  beforeEach(function() {
    cy.visit(this.path.adGroup);
    cy.get(this.adgp.searchBar).type(copyAdgp);
    cy.get(this.adgp.pageList.loading).should('not.exist');
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, 'Copy to');
    cy.logout();
  });
  context('Click "Copy" button under Adgp name', function() {
    it('Should open "Copy" drawer', function() {
      const adgp = this.adgp;
      cy.get(adgp.copyBtn).eq(0).click();

      cy.get(adgp.adgpSet.drawer).should('exist');
      cy.get(adgp.adgpSet.drawerTitle).should('have.text', 'Copy AdGroup');
    });
  });
  context('Verify copy name', function() {
    it('Name field should shows "{adgp}" and editable', function() {
      const adgp = this.adgp;
      cy.get(adgp.copyBtn).eq(0).click();

      cy.get(adgp.adgpSet.copy.name.title).should('have.text', 'Name');
      cy.get(adgp.adgpSet.copy.name.input).should('have.value', copyAdgp).and('be.enabled');
    });
  });
  context('Verify original campaign', function() {
    it('Should shows the belonged campaign and the field is disabled', function() {
      const adgp = this.adgp;
      cy.get(adgp.copyBtn).eq(0).click();

      cy.get(adgp.adgpSet.copy.oriCamp.title).should('have.text', 'Original Campaign');
      cy.get(adgp.adgpSet.copy.oriCamp.input).invoke('attr', 'value').should('equal', oriName);
      cy.get(adgp.adgpSet.copy.oriCamp.input).should('be.disabled');
    });
  });
  context('Verify destination campaign', function() {
    it('Should shows the belonged campaign as default and drop down menu when clicking', function() {
      const copy = this.adgp.adgpSet.copy;
      const camp = this.camp.pageList;
      const adgp = this.adgp;
      const list = [];

      cy.visit(this.path.campaign);
      cy.get(camp.table).should('be.visible');
      cy.get(camp.loading).should('not.exist');

      cy.get('div[class="ght-table-body"]').then(($el) => {
        cy.get($el).find('tr').its('length').then((len) => {
          for (let l = 0; l < len; l++) {
            cy.get('div[role="textbox"]').eq(l).invoke('text').then((text) => {
              list.push(text);
            });
          }
          cy.visit(this.path.adGroup);
          cy.get(adgp.searchBar).type(copyAdgp);
          cy.get(adgp.pageList.loading).should('not.exist');
          cy.get(adgp.copyBtn).eq(0).click();
          cy.get(copy.desCamp.title).should('have.text', 'Destination Campaign');
          cy.get(copy.desCamp.selector).find('input').should('have.attr', 'value', oriName).and('be.enabled');
          cy.get(copy.desCamp.selector).click();
          cy.get(copy.desCamp.menu).then((menu) => {
            if (list.length > 8) {
              for (let arrlen = 0; arrlen <= 8; arrlen++) {
                cy.get(menu).find(`label[title="${list[arrlen]}"]`).should('be.visible');
              }
              cy.get(menu).trigger('wheel', { deltaY: 1000 }).then(() => {
                for (let arrlen = 9; arrlen < list.length; arrlen++) {
                  cy.get(menu).find(`label[title="${list[arrlen]}"]`).should('be.visible');
                }
              });
            }
          });
        });
      });
    });
  });
  context('Click "OK" button to copy adgp to original campaign', function() {
    it('Pop up a message "Success Copy", and Adgp is copied successfully on list', function() {
      const adgp = this.adgp;

      cy.get(adgp.pageList.nameTd).eq(0).invoke('text').as('copyNameValue');
      cy.get(adgp.copyBtn).eq(0).click();
      cy.get(adgp.adgpSet.submitBtn).click();
      cy.get(adgp.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adgp.adgpSet.successMsg).should('exist').and('have.text', 'SuccessCopy');

      cy.get(adgp.searchBar).then((bar) => {
        cy.get(bar).clear();
        cy.get(bar).type(this.copyNameValue);
        cy.get(adgp.pageList.loading).should('not.exist');
      });
      cy.get(adgp.editHref).eq(0).click();
      cy.get(adgp.adgpSet.drawer).then(() => {
        cy.get(adgp.adgpSet.name.input).should('have.value', this.copyNameValue);
        cy.get(adgp.adgpSet.camp.input).should('have.attr', 'value', oriName);
        cy.get(adgp.adgpSet.dailyBudget.input).should('have.value', budget);
        cy.get(adgp.adgpSet.bidPrice.input).should('have.value', budget);
        cy.get(adgp.adgpSet.bidder.input).should('have.value', budget);
      });
    });
  });
  context('Click "OK" button to copy adgp to destination campaign', function() {
    it('Pop up a message "Success Copy", and Adgp is copied successfully on list', function() {
      const adgp = this.adgp;
      const camp = this.camp;

      cy.visit(this.path.campaign);
      cy.get(camp.addBtn).click();
      cy.get(camp.campSet.name.input).type(desName);
      cy.get(camp.campSet.budget.input).type(budget);
      cy.get(camp.campSet.submitBtn).realClick();
      cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');

      cy.visit(this.path.adGroup);
      cy.get(adgp.searchBar).type(copyAdgp);
      cy.get(adgp.pageList.loading).should('not.exist');
      cy.get(adgp.pageList.nameTd).eq(0).invoke('text').as('copyNameValue');
      cy.get(adgp.copyBtn).eq(0).click();

      cy.get(adgp.adgpSet.copy.desCamp.selector).click();
      cy.get(adgp.adgpSet.copy.desCamp.menu).find(`label[title="${desName}"]`).eq(0).click();
      cy.get(adgp.adgpSet.submitBtn).click();
      cy.get(adgp.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adgp.adgpSet.successMsg).should('exist').and('have.text', 'SuccessCopy');

      cy.get(adgp.searchBar).then((bar) => {
        cy.get(bar).clear();
        cy.get(bar).type(this.copyNameValue);
        cy.get(adgp.pageList.loading).should('not.exist');
      });
      cy.get(adgp.editHref).eq(0).click();
      cy.get(adgp.adgpSet.drawer).then(() => {
        cy.get(adgp.adgpSet.name.input).should('have.value', this.copyNameValue);
        cy.get(adgp.adgpSet.camp.input).should('have.attr', 'value', desName);
        cy.get(adgp.adgpSet.dailyBudget.input).should('have.value', budget);
        cy.get(adgp.adgpSet.bidPrice.input).should('have.value', budget);
        cy.get(adgp.adgpSet.bidder.input).should('have.value', budget);
      });
    });
  });
});