import { generateUUID } from '../../utils/generateUUID';
const uuid = generateUUID();

describe('Browse announcement in different brand/advertiser', () => {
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
    cy.fixture('brandSelector.json').then((brand) => {
      this.brand = brand;
      cy.visit(this.path.brand);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When browsing announcement', function() {
    it('Should not be able to see announcement in different brand/advertiser', function() {
      const titleMsg = 'this is a test message';
      const descriptionMsg = titleMsg;
      const announcement = this.nav.announcement;
      const brandNameInput = `testBrand_${uuid}`;
      const firstAdvertiserNameInput = `firstAdvertiser_${uuid}`;

      // add announcement
      cy.addAnnouncement(titleMsg, descriptionMsg);

      function addBrand() {
        cy.fixture('brandSelector.json').then(function() {
          const brandSet = this.brand.brandSet;
          const brand = this.brand;

          // add brand
          cy.get(brand.addBtn).click();
          cy.get(brandSet.name.input).type(brandNameInput);
          cy.get(brandSet.firstAdName.input).type(firstAdvertiserNameInput);
          cy.get(brandSet.submitBtn).click();
        });
      }

      addBrand(brandNameInput, firstAdvertiserNameInput);

      // select advertiser
      const selectAd = this.nav.selectAd;
      const announcementTitleText = '[class^="style_announcement_list_container"]';
      const announcementDescriptionText = '[class^="style_announcement_list_container"]';

      cy.get(selectAd.btn).click();
      cy.get(selectAd.brand).contains(brandNameInput).click();
      cy.get(selectAd.advertiser).contains(firstAdvertiserNameInput).click();
      cy.get(selectAd.submit).click();

      cy.get(announcement.icon).click();
      cy.get(announcementTitleText).should('not.have.text', titleMsg);
      cy.get(announcementDescriptionText).should('not.have.text', descriptionMsg);
    });
  });
});