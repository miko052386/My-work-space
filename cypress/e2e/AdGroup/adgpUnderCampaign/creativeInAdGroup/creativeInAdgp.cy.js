describe('Verify creative in adgp', () => {
  const campName = 'Creative in adgp under campaign';
  const campName2 = 'Creative in adgp under campaign_2';
  const adgpName = 'Creative in adgp';
  const adgpName2 = 'Creative in adgp_2';
  const adsName = 'Verify Camps&Adgps';
  const filePath = 'cypress/fixtures/creatives/160x600.jpg';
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
    cy.fixture('creativeSelector.json').then((creative) => {
      this.creative = creative;

      cy.visit(this.path.creative);
      cy.selectCreativeType(creative.type.image);
      cy.get(creative.creativePage.name.input).type(adsName);
      cy.get(creative.creativePage.landingPageUrl.textarea).type(this.path.MI);
      cy.get(creative.creativePage.upload.input).selectFile(filePath, { force: true });

      cy.clickOkToVerifySuccess('1', 'SuccessAdd Creative');
    });
    cy.fixture('campSelector.json').then((camp) => {
      this.camp = camp;
      const name = [campName, campName2];

      cy.wrap(name).each((n, index) => {
        cy.visit(this.path.campaign);
        cy.get(camp.addBtn).click();
        cy.get(camp.campSet.name.input).type(n);
        cy.get(camp.campSet.budget.input).type(budget);

        cy.get(camp.campSet.submitBtn).realClick();
        cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');
        cy.get(camp.campSet.successMsg).should('exist');

        cy.get(camp.searchBar).type(campName);
        cy.get(camp.pageList.loading).should('not.exist');
        cy.get(camp.adgpHref).eq(0).click();
        cy.url().should('include', 'adgroup').then(() => {
          cy.url().as(`adgpURL${index}`);
        });
      });
    });
    cy.fixture('adgpSelector.json').then((adgp) => {
      this.adgp = adgp;
      const cname = [campName, campName2];
      const aname = [adgpName, adgpName2];
      const url = [this.adgpURL0, this.adgpURL1];

      cy.wrap(url).each((u, index) => {
        cy.visit(u);
        cy.get(this.camp.campPath).find('a').should('have.text', `Campaign${cname[index]}`);
        cy.get(adgp.addBtn).click();
        cy.get(adgp.adgpSet.name.input).type(aname[index]);
        cy.get(adgp.adgpSet.dailyBudget.input).type(budget);
        cy.get(adgp.adgpSet.bidPrice.input).type(budget);
        cy.get(adgp.adgpSet.bidder.input).type(budget);

        cy.get(adgp.adgpSet.creative.button).click();
        cy.get(adgp.adgpSet.creative.listbox.type.image).click();
        cy.get(adgp.adgpSet.creative.listbox.label).find('input').eq(0).check({ force:true });
        cy.get(adgp.adgpSet.creative.listbox.submitBtn).click();

        cy.get(adgp.adgpSet.submitBtn).click();
        cy.get(adgp.adgpSet.drawer, { timeout:10000 }).should('not.exist');
        cy.get(adgp.adgpSet.successMsg).should('exist').and('have.text', 'SuccessAdd Adgroup');
      });
    });
  });
  beforeEach(function() {
    cy.visit(this.path.creative);
    cy.get(this.creative.searchBar).type(adsName);
    cy.get(this.creative.pageList.loading).should('not.exist');
  });
  after(function() {
    cy.deleteAssets(this.path.creative, this.creative, adsName);
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Add creative in Adgp and verify on creative pagelist', function() {
    it('Shows "Camps: 2 Adgps: 2"', function() {
      const list = this.creative.pageList;

      cy.get(list.table).find(list.campsAdgpsTd).eq(0).should('have.text', 'Camps: 2 Adgps: 2');
    });
  });
  context('Click "Camps & Adgps " column', function() {
    it('Shows camp and adgp that creative is belonged to in panel', function() {
      const list = this.creative.pageList;
      const ca = this.creative.campsAdgps;

      cy.get(list.table).find(list.campsAdgpsTd).eq(0).click();
      cy.get(ca.panel).then((panel) => {
        cy.get(panel).find('h6').eq(0).should('have.text', 'Campaign (2)');
        cy.get(panel).find('h6').eq(1).should('have.text', 'Ad group (2)');

        cy.get(ca.campColumn).find('label>span').eq(0).should('have.text', campName2);
        cy.get(ca.adgpColumn).find('label>span').should('have.text', adgpName2);

        cy.get(ca.campColumn).find('label>span').eq(1).click();
        cy.get(ca.campColumn).find('label>span').eq(1).should('have.text', campName);
        cy.get(ca.adgpColumn).find('label>span').should('have.text', adgpName);
      });
    });
  });
  context('Click Edit button on Campaign list', function() {
    it('Navigate to the Campaign overview', function() {
      const list = this.creative.pageList;
      const ca = this.creative.campsAdgps;
      const camp = this.camp;

      cy.get(list.table).find(list.campsAdgpsTd).eq(0).click();
      cy.get(ca.panel).then(() => {
        cy.get(ca.campColumn).find('label>strong').eq(0).click();
      });

      cy.url().should('include', this.path.campaign);
      cy.get(camp.overviewLabel).eq(0).find('td[class="ght-descriptions-item-content"]').should('have.text', campName2);
    });
  });
  context('Click Edit button on Adgp list', function() {
    it('Navigate to the Adgp under the campaign and open "Edit AdGroup" drawer', function() {
      const list = this.creative.pageList;
      const ca = this.creative.campsAdgps;
      const adgp = this.adgp.adgpSet;

      cy.get(list.table).find(list.campsAdgpsTd).eq(0).click();
      cy.get(ca.panel).then(() => {
        cy.get(ca.adgpColumn).find('label>strong').click();
      });

      cy.url().should('include', this.adgpURL1);
      cy.get(adgp.drawer).should('exist');
      cy.get(adgp.drawerTitle).should('have.text', 'Edit Adgroup');

      cy.get(adgp.name.input).should('have.value', adgpName2);
      cy.get(adgp.camp.input).should('have.attr', 'value', campName2);
      cy.get(adgp.creative.preview.section).then(() => {
        cy.get(adgp.creative.preview.creative).find('div[role="document"]').should('have.text', `${adsName}160 x 600`);
      });
      cy.get(adgp.dailyBudget.input).should('have.value', budget);
      cy.get(adgp.bidPrice.input).should('have.value', budget);
      cy.get(adgp.bidder.input).should('have.value', budget);
    });
  });
});