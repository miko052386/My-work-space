describe('Edit audience with type Uploading', () => {
  const audName = 'AudienceWithUploading';
  const filePath = 'cypress/fixtures/audience/audienceList.csv';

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
    cy.fixture('audienceSelector.json').then((audience) => {
      this.audience = audience;
      const aud = audience.audSet;

      cy.visit(this.path.audience);
      cy.get(audience.addBtn).click();
      cy.get(aud.name.input).type(audName);
      cy.get(aud.upload.input).selectFile(filePath, { force: true });
      cy.get(aud.submitBtn).click();

      cy.get(aud.drawer, { timeout:10000 }).should('not.exist');
      cy.get(aud.successMsg).should('exist').and('have.text', 'SuccessAdd Audience');
    });
  });
  beforeEach(function() {
    cy.visit(this.path.audience);
    cy.get(this.audience.editHref).eq(0).click();
  });
  after(function() {
    cy.deleteAssets(this.path.audience, this.audience, audName);
    cy.logout();
  });
  context('Click "Edit" button under audience with type "Uploading"', function() {
    it('Should open "Edit Audience" drawer', function() {
      const aud = this.audience.audSet;

      cy.get(this.audience.editHref).eq(0).should('have.text', 'Edit');
      cy.get(aud.drawer).should('exist');
      cy.get(aud.drawerTitle).should('have.text', 'Edit Audience');
    });
  });
  context('Edit Audience Name', function() {
    it('Name is correctly shows the value that user set before and editable', function() {
      const name = this.audience.audSet.name;

      cy.get(name.title).should('have.text', 'Audience Name');
      cy.get(name.input).should('have.value', audName).and('be.enabled');
    });
  });
  context('Verify Type', function() {
    it('"Uploading" is checked and all options are disabled', function() {
      const type = this.audience.audSet.type;
      const typeOptions = ['Upload', 'Target', 'Performance', 'Keywords', 'Dmp'];

      cy.get(type.title).should('have.text', 'Type');
      cy.wrap(typeOptions).each(function(options, index) {
        cy.get(type.radio).find('label').eq(index).should('have.text', options);
        cy.get(type.radio).find('label input').then((input) => {
          cy.get(input).eq(index).should('be.disabled');
          if (index === 0) {
            cy.get(input).eq(index).should('be.checked');
          }
        });
      });
    });
  });
  context('Click "Ok" button after editing', function() {
    it('Popup a message "Success Edit Audience" and close drawer, reopen drawer and the settings are updated', function() {
      const aud = this.audience.audSet;
      const pageList = this.audience.pageList;
      const editName = `${audName}_Edit`;

      cy.get(aud.name.input).clear();
      cy.get(aud.name.input).type(editName);
      cy.get(aud.submitBtn).click();

      cy.get(aud.drawer, { timeout:10000 }).should('not.exist');
      cy.get(aud.successMsg).should('exist').and('have.text', 'SuccessEdit Audience');

      cy.get(pageList.table).then(() => {
        cy.get(pageList.nameTd).eq(0).should('have.text', editName);
      });

      cy.get(this.audience.editHref).eq(0).click();
      cy.get(aud.name.input).should('have.value', editName);
    });
  });
});