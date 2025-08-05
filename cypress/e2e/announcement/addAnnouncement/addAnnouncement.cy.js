describe('Add annoucement', () => {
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

  context('When click add announcement icon by Manager', function() {
    it('Should show add brand announcement window, title column and description column', function() {
      const announcement = this.nav.announcement;

      cy.get(announcement.icon).click();
      cy.get(announcement.addAnnouncementBtn).click();
      cy.get(announcement.window).should('exist');
      cy.get(announcement.title.column).should('exist');
      cy.get(announcement.description.column).should('exist');
    });
  });

  context('Click submit button when columns are empty', function() {
    it('Should show "Required" under title column', function() {
      const announcement = this.nav.announcement;
      const announcementWindow = this.announcement;

      cy.get(announcement.icon).click();
      cy.get(announcement.addAnnouncementBtn).click();
      cy.wait(500);
      cy.get(announcement.submitBtn).click();
      cy.get(announcementWindow.titleColumn.errorMsg).should('have.text', 'Is required');
    });
  });

  context('When enter over 30 characters in title column', function() {
    it('Should show error message "Exceeds maximum character limit"', function() {
      const titleMsg = '12345'.repeat(7);
      const announcement = this.nav.announcement;
      const announcementWindow = this.announcement;

      cy.get(announcement.icon).click();
      cy.get(announcement.addAnnouncementBtn).click();
      cy.get(announcement.title.column).type(titleMsg);
      cy.get(announcementWindow.titleColumn.errorMsg).should('have.text', 'Exceeds maximum character limit');
    });
  });

  context('When enter over 64 characters in description column', function() {
    it('Should show error message "Exceeds maximum character limit"', function() {
      const descriptionMsg = '12345678'.repeat(9);
      const announcement = this.nav.announcement;
      const announcementWindow = this.announcement;

      cy.get(announcement.icon).click();
      cy.get(announcement.addAnnouncementBtn).click();
      cy.get(announcement.description.column).type(descriptionMsg);
      cy.get(announcementWindow.descriptionColumn.errorMsg).should('have.text', 'Exceeds maximum character limit');
    });
  });

  context('When fill in title and description column, add announcement', function() {
    it('Announcement should be added on top of announcement list', function() {
      const titleMsg = 'this is a test message';
      const descriptionMsg = titleMsg;
      const announcement = this.nav.announcement;

      // add announcement
      cy.addAnnouncement(titleMsg, descriptionMsg);

      cy.get(announcement.title.text).should('have.text', titleMsg);
      cy.get(announcement.description.text).should('have.text', descriptionMsg);
    });
  });

  context('When click cancel button in add announcement window', function() {
    it('Should back to announcement list', function() {
      const announcement = this.nav.announcement;

      cy.get(announcement.icon).click();
      cy.get(announcement.addAnnouncementBtn).click();
      cy.get(announcement.cancelBtn).click();
      cy.get(announcement.announcementList).should('contain', 'Brand Announcement');
    });
  });
});