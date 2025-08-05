describe('New audience with type uopload', () => {
  const audName = 'addAudienceWithUploading';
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
    cy.fixture('audienceSelector.json').as('audience');
  });
  beforeEach(function() {
    cy.visit(this.path.audience);
    cy.get(this.audience.addBtn).click();
    cy.get(this.audience.audSet.type.radio).find('label input').eq(0).check({ force: true });
  });
  after(function() {
    cy.deleteAssets(this.path.audience, this.audience, audName);
    cy.logout();
  });
  context('Select Type "Upload" and verify', function() {
    it('Should be shown upload field', function() {
      const upload = this.audience.audSet.upload;

      cy.get(upload.title).should('have.text', 'Upload File');
      cy.get(upload.drag).should('have.text', 'Drag and drop orChoose file to Upload');
      cy.get(upload.btn).should('have.text', 'Choose file to Upload');
    });
  });
  context('Upload audience csv file', function() {
    it('Show success message: "Uploaded File: fileName.csv"', function() {
      const upload = this.audience.audSet.upload;

      cy.get(upload.input).selectFile(filePath, { force: true });
      cy.get(upload.prompt).find(upload.success).should('exist');
      cy.get(upload.prompt).should('have.text', 'audienceList.csv');
    });
  });
  context('Drag file and drop to upload field', function() {
    it('Show success message: "Uploaded File: fileName.csv"', function() {
      const upload = this.audience.audSet.upload;

      cy.get(upload.input).selectFile(filePath, { action: 'drag-drop', force: true });
      cy.get(upload.prompt).find(upload.success).should('exist');
      cy.get(upload.prompt).should('have.text', 'audienceList.csv');
    });
  });
  context('Verify format info under upload field', function() {
    it('Show info message: "Supported files type : csv", "The file size must not be larger than : 2GB"', function() {
      const upload = this.audience.audSet.upload;

      cy.get(upload.formatInfo).should('have.text', 'Support file type : CSV The file size must not be larger than : 2GB');
    });
  });
  context('Click "Download Template of CSV file" button', function() {
    it('Download Template of CSV file', function() {
      const upload = this.audience.audSet.upload;

      cy.get(upload.downloadBtn).should('have.text', 'Download Template of CSV file').click();
      cy.task('checkDownloadFile', 'cypress/downloads/DSP-Audience-Example.csv').should('eq', true);
    });
  });
  context('Click "Ok" button after uploading file', function() {
    it('Popup a message "Success Add Audience", The audience list within type "Upload" is created', function() {
      const aud = this.audience.audSet;
      const pageList = this.audience.pageList;

      cy.get(aud.name.input).type(audName);
      cy.get(aud.upload.input).selectFile(filePath, { force: true });
      cy.get(aud.submitBtn).click();

      cy.get(aud.drawer, { timeout:10000 }).should('not.exist');
      cy.get(aud.successMsg).should('exist').and('have.text', 'SuccessAdd Audience');

      cy.get(pageList.table).then(() => {
        cy.get(pageList.nameTd).eq(0).should('have.text', audName);
        cy.get(pageList.typeTd).eq(0).should('have.text', 'Uploading');
        if (cy.get(pageList.statusTd).eq(0).invoke('text') !== 'Finished') {
          cy.get(pageList.userTd).eq(0).should('have.text', '0');
          cy.reload();
        }
        cy.get(pageList.statusTd).eq(0).should('have.text', 'Finished');
        cy.get(pageList.userTd).eq(0).should('have.text', '10');
      });
    });
  });
});