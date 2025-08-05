describe.skip('Delete announcement', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('announcement.json').as('announcement');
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
    cy.wait(1000);
    cy.logout();
  });

  context('When delete announcement, click No button by Root', function() {
    it('Should go back to announcement list"', function() {
      const announcement = this.nav.announcement;

      cy.get(announcement.icon).click();
      cy.get(announcement.menuBtn).click();
      cy.get(announcement.menuDeleteBtn).click();
      cy.get(announcement.dialogContent).should('have.text', 'Are you sure you want to delete the announcement?');
      cy.get(announcement.deleteWindow.noBtn).click();
      cy.get(announcement.announcementList).should('be.visible').and('exist');
    });
  });

  context('When delete announcement, click delete button by Root', function() {
    it('Announcement should be deleted', function() {
      const titleMsg = 'this is a test message';
      const descriptionMsg = titleMsg;
      const announcement = this.nav.announcement;
      const announcementMsg = this.announcement.deleteAnnouncementMsg;

      // add announcement
      cy.addAnnouncement(titleMsg, descriptionMsg);

      cy.get(announcement.title.text).should('have.text', titleMsg);
      cy.get(announcement.description.text).should('have.text', descriptionMsg);

      // delete announcement
      cy.get(announcement.menuBtn).click();
      cy.get(announcement.menuDeleteBtn).click();
      cy.get(announcement.deleteWindow.deleteBtn).click();
      cy.get(announcementMsg.title).should('have.text', 'Success');
      cy.get(announcementMsg.content).should('have.text', 'Delete Announcement');
    });
  });
});

describe('Delete announcement', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('announcement.json').as('announcement');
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

  context('When delete announcement, click No button by Manager', function() {
    it('Should go back to announcement list"', function() {
      const announcement = this.nav.announcement;

      cy.get(announcement.icon).click();
      cy.get(announcement.menuBtn).click();
      cy.get(announcement.menuDeleteBtn).click();
      cy.get(announcement.dialogContent).should('have.text', 'Are you sure you want to delete the announcement?');
      cy.get(announcement.deleteWindow.noBtn).click();
      cy.get(announcement.announcementList).should('be.visible').and('exist');
    });
  });

  context('When delete announcement, click delete button by Manager', function() {
    it('Announcement should be deleted', function() {
      const titleMsg = 'this is a test message';
      const descriptionMsg = titleMsg;
      const announcement = this.nav.announcement;
      const announcementMsg = this.announcement.deleteAnnouncementMsg;

      // add announcement
      cy.addAnnouncement(titleMsg, descriptionMsg);

      cy.get(announcement.title.text).should('have.text', titleMsg);
      cy.get(announcement.description.text).should('have.text', descriptionMsg);

      // delete announcement
      cy.get(announcement.menuBtn).click();
      cy.get(announcement.menuDeleteBtn).click();
      cy.get(announcement.deleteWindow.deleteBtn).click();
      cy.get(announcementMsg.title).should('have.text', 'Success');
      cy.get(announcementMsg.content).should('have.text', 'Delete Announcement');
    });
  });
});