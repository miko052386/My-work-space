describe('Audience target keyword', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('audienceSelector.json').as('audience');
    cy.fixture('campSelector.json').as('campaign');
    cy.fixture('adgpSelector.json').as('adgroup');
    cy.fixture('brandSelector.json').as('brand');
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
    cy.wait(1000);
    cy.fixture('audienceSelector.json').then((audience) => {
      this.audience = audience;
      cy.visit(this.path.audience);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When click on keyword radio button', function() {
    it('keyword radio button can be selected ', function() {
      const audience = this.audience;
      const audSet = this.audience.audSet;

      cy.get(audience.addBtn).click();
      cy.get(audSet.type.radio).find('label').eq(3).click().then((keywordRadioBtn) => {
        cy.get(keywordRadioBtn).should('have.attr', 'aria-checked', 'true');
      });
    });
  });

  context('When keyword option was selected', function() {
    it('should show "Target days" list and "Viewed keywords" section', function() {
      const audience = this.audience;
      const audSet = this.audience.audSet;

      cy.get(audience.addBtn).click();
      cy.get(audSet.type.radio).find('label').eq(3).click();
      cy.get(audSet.keyword.targetDays.title).eq(2).find('b').contains('Target Days').should('exist');
      cy.get(audSet.keyword.viewKeywords.title).eq(3).find('b').contains('View Keywords').should('exist');
    });
  });

  context('When click on target day drop down list', function() {
    it('should show options"Last 1,2,7,14,21,30,3~29 day"', function() {
      const audience = this.audience;
      const audSet = this.audience.audSet;

      cy.get(audience.addBtn).click();
      cy.get(audSet.type.radio).find('label').eq(3).click();
      cy.get(audSet.keyword.targetDays.dropDownInput).click().then(() => {
        cy.get(audSet.keyword.targetDays.dropDownList).find('label').invoke('text').then((labelText) => {
          cy.log(labelText);
        });
      });
    });
  });

  context('When click on each option in target days list', function() {
    it('should be able to select each option', function() {
      const audience = this.audience;
      const audSet = this.audience.audSet;

      cy.get(audience.addBtn).click();
      cy.get(audSet.type.radio).find('label').eq(3).click();

      // click each option in drop down list
      cy.get(audSet.keyword.targetDays.dropDownInput).click().then(() => {
        cy.get(audSet.keyword.targetDays.dropDownList).find('label').each(($targetDay) => {
          cy.wrap($targetDay).click({ force: true });
        });
      });
    });
  });

  context('When search in target day input', function() {
    it('result should be shown in input column', function() {
      const audience = this.audience;
      const audSet = this.audience.audSet;

      cy.get(audience.addBtn).click();
      cy.get(audSet.type.radio).find('label').eq(3).click();
      cy.get(audSet.keyword.targetDays.dropDownInput).click().type('10').then(() => {
        cy.get(audSet.keyword.targetDays.dropDownList).find('label').should('have.attr', 'title', 'Last 10 Days');
      });
    });
  });

  context('When view keyword column is empty', function() {
    it('column should be highlighted', function() {
      const audience = this.audience;
      const audSet = this.audience.audSet;

      cy.get(audience.addBtn).click();
      cy.get(audSet.type.radio).find('label').eq(3).click();
      cy.get(audSet.submitBtn).click();
      cy.get(audSet.keyword.viewKeywords.column).find('div[aria-owns="form"]').should('have.attr', 'aria-invalid', 'true');
    });
  });
});