describe('Page viewability for User', () => {
  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      cy.login(account.autotestUser.email, account.autotestUser.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('navBarSelector.json').as('navBar');
    cy.fixture('campSelector.json').as('camp');
    cy.fixture('creativeSelector.json').as('creative');
    cy.fixture('analyticsSelector.json').as('analytics');
  });
  beforeEach(function() {
    cy.reload();
    cy.get(this.navBar.page.btn).click();
  });
  after(function() {
    cy.logout();
  });
  context('Verify page panel', function() {
    it('Should not view "AdGroup"', function() {
      cy.get(this.navBar.page.href.adgp).should('not.exist');
    });
    it('Should not view "Targeting"', function() {
      cy.get(this.navBar.page.href.targeting).should('not.exist');
    });
    it('Should not view "Audience"', function() {
      cy.get(this.navBar.page.href.audience).should('not.exist');
    });
    it('Should not view "Account Management"', function() {
      cy.get(this.navBar.page.href.account).should('not.exist');
    });
    it('Should not view "Brand Management"', function() {
      cy.get(this.navBar.page.href.brand).should('not.exist');
    });
    it('Should not view "Creative Management"', function() {
      cy.get(this.navBar.page.href.creativeManagement).should('not.exist');
    });
  });
  context('Verify campaign page', function() {
    it('Should not view "Add Campaign" button', function() {
      cy.get(this.navBar.page.href.camp).click();
      cy.url().should('include', '/campaign');
      cy.get(this.camp.pageList.table).then(() => {
        cy.get(this.camp.addBtn).should('not.exist');
      });
    });
    it('Should not view "Edit" buttoin', function() {
      cy.get(this.navBar.page.href.camp).click();
      cy.url().should('include', '/campaign');
      cy.get(this.camp.pageList.table).then((table) => {
        cy.get(table).find(`tr:first-child>${this.camp.pageList.nameTd}`).realHover();
        cy.get(this.camp.editHref).should('not.exist');
      });
    });
    it('Should not view "Adgp" button', function() {
      cy.get(this.navBar.page.href.camp).click();
      cy.url().should('include', '/campaign');
      cy.get(this.camp.pageList.table).then((table) => {
        cy.get(table).find(`tr:first-child>${this.camp.pageList.nameTd}`).realHover();
        cy.get(this.camp.adgpHref).should('not.exist');
      });
    });
    it('Should not view "Delete button"', function() {
      cy.get(this.navBar.page.href.camp).click();
      cy.url().should('include', '/campaign');
      cy.get(this.camp.pageList.table).then(() => {
        cy.get(this.camp.deleteBtn).should('not.exist');
      });
    });
    it('Should not view "Copy" button', function() {
      cy.get(this.navBar.page.href.camp).click();
      cy.url().should('include', '/campaign');
      cy.get(this.camp.pageList.table).then((table) => {
        cy.get(table).find(`tr:first-child>${this.camp.pageList.nameTd}`).realHover();
        cy.get(this.camp.copyBtn).should('not.exist');
      });
    });
    it('Should not view "Logs" button', function() {
      cy.get(this.navBar.page.href.camp).click();
      cy.url().should('include', '/campaign');
      cy.get(this.camp.pageList.table).then((table) => {
        cy.get(table).find(`tr:first-child>${this.camp.pageList.nameTd}`).realHover();
        cy.get(this.camp.logs).should('not.exist');
      });
    });
  });
  context('Verify creative page', function() {
    it('Should not view "Add Creative" button', function() {
      cy.get(this.navBar.page.href.creative).click();
      cy.url().should('include', '/creatives');
      cy.get(this.creative.pageList.table).then(() => {
        cy.get(this.creative.addBtn).should('not.exist');
      });
    });
    it('Should not view "Edit" buttoin', function() {
      cy.get(this.navBar.page.href.creative).click();
      cy.url().should('include', '/creatives');
      cy.get(this.creative.pageList.table).then((table) => {
        cy.get(table).find(`tr:first-child>${this.creative.pageList.nameTd}`).realHover();
        cy.get(this.creative.editHref).should('not.exist');
      });
    });
    it('Should not view "Delete" button', function() {
      cy.get(this.navBar.page.href.creative).click();
      cy.url().should('include', '/creatives');
      cy.get(this.creative.pageList.table).then(() => {
        cy.get(this.creative.deleteBtn).should('not.exist');
      });
    });
    it('Should not view "Review button"', function() {
      cy.get(this.navBar.page.href.creative).click();
      cy.url().should('include', '/creatives');
      cy.get(this.creative.pageList.table).then(() => {
        cy.get(this.creative.reviewBtn).should('not.exist');
      });
    });
    it('Should not view "Logs"', function() {
      cy.get(this.navBar.page.href.creative).click();
      cy.url().should('include', '/creatives');
      cy.get(this.creative.pageList.table).then((table) => {
        cy.get(table).find(`tr:first-child>${this.creative.pageList.nameTd}`).realHover();
        cy.get(this.creative.logs).should('not.exist');
      });
    });
  });
});

describe('Analytics page viewability for User', () => {
  const proName = 'userViewability';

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
    cy.fixture('navBarSelector.json').as('navBar');
    cy.fixture('analyticsSelector.json').then((analytics) => {
      this.analytics = analytics;

      cy.visit(this.path.analytics);
      cy.get(analytics.addBtn).click();
      cy.get(analytics.proSet.name.input).type(proName);
      cy.get(analytics.proSet.submitBtn).click();
      cy.get(analytics.pageList.nameTd).eq(0).should('have.text', proName);

      cy.get(analytics.viewBtn).eq(0).click();
      cy.get(analytics.detail.customMonitoringTab).click();
      cy.get(analytics.customMonitoring.addBtn).click();
      cy.get(analytics.customMonitoring.set.name.input).type(proName);
      cy.get(analytics.customMonitoring.set.submitBtn).click();
      cy.get(analytics.customMonitoring.pageList.nameTd).should('have.text', proName);

      cy.logout();
      cy.login(this.account.autotestUser.email, this.account.autotestUser.password);
      cy.url().should('have.include', this.path.campaign);
    });
  });
  beforeEach(function() {
    cy.reload();
    cy.get(this.navBar.page.btn).click();
  });
  after(function() {
    cy.logout();

    cy.login(this.account.autotest.email, this.account.autotest.password);
    cy.deleteForSingle(this.path.analytics, this.analytics, proName);
    cy.logout();
  });
  context('Verify analytics page', function() {
    it('Should not view "Add Project" button', function() {
      cy.get(this.navBar.page.href.analytics).click();
      cy.url().should('include', '/event');
      cy.get(this.analytics.pageList.table).then(() => {
        cy.get(this.analytics.addBtn).should('not.exist');
      });
    });
    it('Should not view "Edit" buttoin', function() {
      cy.get(this.navBar.page.href.analytics).click();
      cy.url().should('include', '/event');
      cy.get(this.analytics.pageList.table).then((table) => {
        cy.get(table).find(`tr:first-child>${this.analytics.pageList.nameTd}`).realHover();
        cy.get(this.analytics.editBtn).should('not.exist');
      });
    });
    it('Should not view "Delete" button', function() {
      cy.get(this.navBar.page.href.analytics).click();
      cy.url().should('include', '/event');
      cy.get(this.analytics.pageList.table).then(() => {
        cy.get(this.analytics.deleteBtn).should('not.exist');
      });
    });
  });
  context('Verify Custom Monitoring in project', function() {
    it('Should not view "Add Monitoring" button', function() {
      cy.get(this.navBar.page.href.analytics).click();
      cy.url().should('include', '/event');
      cy.get(this.analytics.viewBtn).eq(0).click();
      cy.get(this.analytics.detail.customMonitoringTab).click();
      cy.url().should('include', '/monitoring');
      cy.get(this.analytics.customMonitoring.pageList.table).then(() => {
        cy.get(this.analytics.customMonitoring.addBtn).should('not.exist');
      });
    });
    it('Should not view "Edit" buttoin', function() {
      cy.get(this.navBar.page.href.analytics).click();
      cy.url().should('include', '/event');
      cy.get(this.analytics.viewBtn).eq(0).click();
      cy.get(this.analytics.detail.customMonitoringTab).click();
      cy.get(this.analytics.customMonitoring.pageList.nameTd).then((td) => {
        cy.get(td).realHover();
        cy.get(this.analytics.customMonitoring.editHref).should('not.exist');
      });
    });
    it('Should not view "Delete" button', function() {
      cy.get(this.navBar.page.href.analytics).click();
      cy.url().should('include', '/event');
      cy.get(this.analytics.viewBtn).eq(0).click();
      cy.get(this.analytics.detail.customMonitoringTab).click();
      cy.get(this.analytics.customMonitoring.pageList.nameTd).then((td) => {
        cy.get(td).realHover();
        cy.get(this.analytics.customMonitoring.deleteBtn).should('not.exist');
      });
    });
  });
});