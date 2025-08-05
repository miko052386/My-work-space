describe.skip('Check announcement icon on navigation bar', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.root.email, account.root.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When login as Root', function() {
    it('Should be able to see announcement icon on navigation bar', function() {
      const announcement = this.nav.announcement;

      cy.get(announcement.icon).should('exist');
    });
  });
});

describe('Check announcement icon on navigation bar', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotest.email, account.autotest.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When login as Manager', function() {
    it('Should be able to see announcement icon on navigation bar', function() {
      const announcement = this.nav.announcement;

      cy.get(announcement.icon).should('exist');
    });
  });
});

describe('Check announcement icon on navigation bar', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotestSA.email, account.autotestSA.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When login as superAdmin', function() {
    it('Should be able to see announcement icon on navigation bar', function() {
      const announcement = this.nav.announcement;

      cy.get(announcement.icon).should('exist');
    });
  });
});

describe('Check announcement icon on navigation bar', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotestAdmin.email, account.autotestAdmin.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When login as admin', function() {
    it('Should be able to see announcement icon on navigation bar', function() {
      const announcement = this.nav.announcement;

      cy.get(announcement.icon).should('exist');
    });
  });
});

describe('Check announcement icon on navigation bar', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotestUser.email, account.autotestUser.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When login as user', function() {
    it('Should not be able to see announcement icon on navigation bar', function() {
      const announcement = this.nav.announcement;

      cy.get(announcement.icon).should('not.exist');
    });
  });
});

describe.skip('Click on announcement icon to see announcement list', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.root.email, account.root.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When browse announcement list as Root', function() {
    it('Should be able to see delete icon on announcement list', function() {
      const announcement = this.nav.announcement;

      cy.get(announcement.icon).should('exist');
      cy.get(announcement.icon).click();
      cy.get(announcement.menuBtn).should('exist');
    });
  });
});

describe('Click on announcement icon to see announcement list', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotest.email, account.autotest.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When browse announcement list as Manager', function() {
    it('Should be able to see delete icon on announcement list', function() {
      const announcement = this.nav.announcement;

      cy.get(announcement.icon).should('exist');
      cy.get(announcement.icon).click();
      cy.get(announcement.menuBtn).should('exist');
    });
  });
});

describe('Click on announcement icon to see announcement list', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotestSA.email, account.autotestSA.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When browse announcement list as superAdmin', function() {
    it('Should only be able to see announcement list', function() {
      const announcement = this.nav.announcement;

      cy.get(announcement.icon).should('exist');
      cy.get(announcement.icon).click();
      cy.get(announcement.menuBtn).should('not.exist');
      cy.get(announcement.container).should('exist');
      cy.get(announcement.time).should('exist');
    });
  });
});

describe('Click on announcement icon to see announcement list', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotestAdmin.email, account.autotestAdmin.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When browse announcement list as admin', function() {
    it('Should only be able to see announcement list', function() {
      const announcement = this.nav.announcement;

      cy.get(announcement.icon).should('exist');
      cy.get(announcement.icon).click();
      cy.get(announcement.menuBtn).should('not.exist');
      cy.get(announcement.container).should('exist');
      cy.get(announcement.time).should('exist');
    });
  });
});