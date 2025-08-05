describe('New audience with type performance', () => {
  const audName = 'addAudienceWithPerformance';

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
    cy.fixture('audienceSelector.json').as('audience');
    cy.fixture('campSelector.json').as('campaign');
    cy.fixture('adgpSelector.json').as('adgp');
  });
  beforeEach(function() {
    cy.visit(this.path.audience);
    cy.get(this.audience.addBtn).click();
    cy.get(this.audience.audSet.type.radio).find('label input').eq(0).should('be.checked');
    cy.get(this.audience.audSet.type.radio).find('label input').eq(2).check({ force:true });
  });
  after(function() {
    cy.deleteAssets(this.path.audience, this.audience, audName);
    cy.logout();
  });
  context('Select Type "Performance" and verify', function() {
    it('Should be shown "Advertising" with "Campaign" selector as default, "Performance" radio group', function() {
      const adv = this.audience.audSet.advertising;
      const camp = this.audience.audSet.campaign;
      const per = this.audience.audSet.performance;

      cy.get(adv.title).should('have.text', 'Advertising');
      cy.get(adv.radio).should('exist');
      cy.get(camp.title).should('have.text', 'Campaign');
      cy.get(camp.selector).should('exist');
      cy.get(per.title).should('have.text', 'Performance');
      cy.get(per.radio).should('exist');
    });
  });
  context('Verify "Advertising"', function() {
    it('There are "Campaign", "Ad Group" radio options', function() {
      const adv = this.audience.audSet.advertising;

      cy.get(adv.radio).find('label').eq(0).should('have.text', 'Campaign');
      cy.get(adv.radio).find('label input').eq(0).should('be.checked');
      cy.get(adv.radio).find('label').eq(1).should('have.text', 'Ad Group');
    });
  });
  context('Verify "Campaign"', function() {
    it('Click selector to drop down menu contains all campaigns that user can viewable', function() {
      const campForAud = this.audience.audSet.campaign;
      const camp = this.campaign.pageList;
      const list = [];

      cy.visit(this.path.campaign);
      cy.get(camp.table).should('be.visible');
      cy.get(camp.loading).should('not.exist');

      cy.get('div[class="ght-table-body"]').then(($el) => {
        if ($el.find('tr').length > 0) {
          cy.get($el).find('tr').its('length').then((len) => {
            for (let l = 0; l < len; l++) {
              cy.get('div[role="textbox"]').eq(l).invoke('text').then((text) => {
                list.push(text);
              });
            }
            cy.visit(this.path.audience);
            cy.get(this.audience.addBtn).click();
            cy.get(this.audience.audSet.type.radio).find('label input').eq(0).should('be.checked');
            cy.get(this.audience.audSet.type.radio).find('label input').eq(2).check({ force: true });
            cy.get(campForAud.selector).find('input').should('have.attr', 'placeholder', 'Select Campaign');
            cy.get(campForAud.selector).click();
            cy.get(campForAud.menu).then((menu) => {
              for (let arrlen = 0; arrlen < list.length; arrlen++) {
                cy.get(menu).find(`label[title="${list[arrlen]}"]`).should('be.visible');
              }
            });
          });
        } else {
          cy.visit(this.path.audience);
          cy.get(this.audience.addBtn).click();
          cy.get(this.audience.audSet.type.radio).find('label input').eq(0).should('be.checked');
          cy.get(this.audience.audSet.type.radio).find('label input').eq(2).check({ force: true });
          cy.get(campForAud.selector).find('input').should('have.attr', 'placeholder', 'Select Campaign');
          cy.get(campForAud.selector).click();
          cy.get(campForAud.menu).then((menu) => {
            for (let arrlen = list.length; arrlen >= 0; arrlen--) {
              cy.get(menu).find('div[class$="ant-empty-normal"]').should('be.visible');
            }
          });
        }
      });
    });
  });
  context('Verify "Ad Group"', function() {
    it('When "Ad Group" in "Advertising" is checked, "Ad Group" selector should be shown', function() {
      const adv = this.audience.audSet.advertising;
      const adgp = this.audience.audSet.adgp;

      cy.get(adv.radio).find('label input').eq(1).check({ force: true });

      cy.get(adgp.title).should('have.text', 'AdGroup');
      cy.get(adgp.selector).should('exist');
    });
    it('Click selector to drop down menu contains all campaigns that user can viewable', function() {
      const adv = this.audience.audSet.advertising;
      const adgpForAud = this.audience.audSet.adgp;
      const adgp = this.adgp.pageList;
      const list = [];

      cy.visit(this.path.adGroup);
      cy.get(adgp.table).should('be.visible');
      cy.get(adgp.loading).should('not.exist');

      cy.get('div[class="ght-table-body"]').then(($el) => {
        if ($el.find('tr').length > 0) {
          cy.get($el).find('tr').its('length').then((len) => {
            for (let l = 0; l < len; l++) {
              cy.get('div[role="textbox"]').eq(l).invoke('text').then((text) => {
                list.push(text);
              });
            }
            cy.visit(this.path.audience);
            cy.get(this.audience.addBtn).click();
            cy.get(this.audience.audSet.type.radio).find('label input').eq(0).should('be.checked');
            cy.get(this.audience.audSet.type.radio).find('label input').eq(2).check({ force: true });
            cy.get(adv.radio).find('label input').eq(1).check({ force: true });
            cy.get(adgpForAud.selector).find('input').should('have.attr', 'placeholder', 'Select AdGroup');
            cy.get(adgpForAud.selector).click();
            cy.get(adgpForAud.menu).then((menu) => {
              for (let arrlen = 0; arrlen < list.length; arrlen++) {
                cy.get(menu).find(`label[title="${list[arrlen]}"]`).should('be.visible');
              }
            });
          });
        } else {
          cy.visit(this.path.audience);
          cy.get(this.audience.addBtn).click();
          cy.get(this.audience.audSet.type.radio).find('label input').eq(0).should('be.checked');
          cy.get(this.audience.audSet.type.radio).find('label input').eq(2).check({ force: true });
          cy.get(adv.radio).find('label input').eq(1).check({ force: true });
          cy.get(adgpForAud.selector).find('input').should('have.attr', 'placeholder', 'Select AdGroup');
          cy.get(adgpForAud.selector).click();
          cy.get(adgpForAud.menu).then((menu) => {
            for (let arrlen = list.length; arrlen >= 0; arrlen--) {
              cy.get(menu).find('div[class$="ant-empty-normal"]').should('be.visible');
            }
          });
        }
      });
    });
  });
  context('Verify "Performance"', function() {
    it('There are "Impression", "Click" and "Video Completed View" radio options', function() {
      const per = this.audience.audSet.performance;

      cy.get(per.radio).find('label').eq(0).should('have.text', 'Impression');
      cy.get(per.radio).find('label input').eq(0).should('be.checked');
      cy.get(per.radio).find('label').eq(1).should('have.text', 'Click');
      cy.get(per.radio).find('label').eq(2).should('have.text', 'Video Completed View');
    });
  });
  context('Click "Ok" button after selecting campaign/adgp and perofrmance', function() {
    it('Popup a message "Success Add Audience", The audience list within type "Performance" is created', function() {
      const aud = this.audience.audSet;
      const camp = this.audience.audSet.campaign;
      const pageList = this.audience.pageList;

      cy.get(aud.name.input).type(audName);
      cy.get(camp.selector).click();
      cy.get(camp.menu).find('label[title="Campaign_Finished"]').click();
      cy.get(aud.submitBtn).click();

      cy.get(aud.drawer, { timeout:10000 }).should('not.exist');
      cy.get(aud.successMsg).should('exist').and('have.text', 'SuccessAdd Audience');

      cy.get(pageList.table).then(() => {
        cy.get(pageList.nameTd).eq(0).should('have.text', audName);
        cy.get(pageList.typeTd).eq(0).should('have.text', 'Performance');
        if (cy.get(pageList.statusTd).eq(0).invoke('text') !== 'Finished') {
          cy.reload();
        }
        cy.get(pageList.statusTd).eq(0).should('have.text', 'Finished');
        cy.get(pageList.userTd).eq(0).should('have.text', '0');
      });
    });
  });
});