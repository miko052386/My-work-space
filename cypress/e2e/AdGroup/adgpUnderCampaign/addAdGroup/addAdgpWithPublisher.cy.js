describe('New ad group with publisher', () => {
  const campName = 'New AdGroup under campaign';
  const budget = '10';
  const pubFile = 'cypress/fixtures/adgp/publisher.csv';
  const overPubFile = 'cypress/fixtures/adgp/overPublisher.csv';
  const newPubFile = 'cypress/fixtures/adgp/newPublisher.csv';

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
    cy.fixture('campSelector.json').then((camp) => {
      this.camp = camp;

      cy.visit(this.path.campaign);
      cy.get(camp.addBtn).click();
      cy.get(camp.campSet.name.input).type(campName);
      cy.get(camp.campSet.budget.input).type(budget);

      cy.get(camp.campSet.submitBtn).realClick();
      cy.get(camp.campSet.drawer, { timeout:10000 }).should('not.exist');

      cy.get(camp.searchBar).type(campName);
      cy.get(camp.pageList.loading).should('not.exist');
      cy.get(camp.adgpHref).eq(0).click();
      cy.url().should('include', 'adgroup').then(() => {
        cy.url().as('adgpURL');
      });
    });
    cy.fixture('adgpSelector.json').as('adgp');
  });
  beforeEach(function() {
    cy.visit(this.adgpURL);
    cy.get(this.adgp.addBtn).click();
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Verify publisher targeting', function() {
    it('Swtich button is turned off and radio options are disabled', function() {
      const pub = this.adgp.adgpSet.publisher;

      cy.get(pub.title).should('have.text', 'Publisher Targeting');
      cy.get(pub.switchBtn).should('have.attr', 'aria-checked', 'false');
      cy.get(pub.radio).find('label input').should('be.disabled');
      cy.get(pub.radio).find('label').eq(0).should('have.text', 'Specified');
      cy.get(pub.radio).find('label').eq(1).should('have.text', 'Block');
    });
    it('Trun on switch button, radio options are clickable, "Specified" is checked, and shows "Specified Publisher" field', function() {
      const pub = this.adgp.adgpSet.publisher;

      cy.get(pub.switchBtn).click();
      cy.get(pub.switchBtn).should('have.attr', 'aria-checked', 'true');
      cy.get(pub.radio).find('label input').should('be.enabled');
      cy.get(pub.radio).find('label input').eq(0).should('be.checked');
      cy.get(pub.specified.section).should('exist');
    });
  });
  context('Verify specified publisher', function() {
    it('Shows upload button and info', function() {
      const pub = this.adgp.adgpSet.publisher;

      cy.get(pub.switchBtn).click();
      cy.get(pub.specified.title).should('have.text', 'Specified Publisher ');
      cy.get(pub.specified.textarea).should('exist');
      cy.get(pub.specified.uploadBtn).should('exist');
      cy.get(pub.specified.info).should('have.text', 'Support file type : CSV The file content must not be larger than 1MBThe file content must not be larger than 500 fieldsThe maximum keyword length is 100 characters.');
    });
  });
  context('Input name in textarea and press ","', function() {
    it('The name is added textarea as chip', function() {
      const pub = this.adgp.adgpSet.publisher;
      const pubName = 'Publisher Name';

      cy.get(pub.switchBtn).click();
      cy.get(pub.specified.textarea).type(`${pubName},`);
      cy.get(pub.specified.inputChip).should('have.text', pubName);
      cy.get(pub.specified.title).should('have.text', 'Specified Publisher (1)');
    });
  });
  context('Upload csv file', function() {
    it('Publishers are shown on preview section', function() {
      const pub = this.adgp.adgpSet.publisher;

      cy.get(pub.switchBtn).click();
      cy.get(pub.specified.uploadInput).selectFile(pubFile, { force:true });
      cy.get(pub.specified.inputChip).should('have.length', 100);
      cy.get(pub.specified.title).should('have.text', 'Specified Publisher (100)');
    });
  });
  context('Upload csv file with more than 500 publishers', function() {
    it('Only uploaded previous 500 publishers on preview section', function() {
      const pub = this.adgp.adgpSet.publisher;

      cy.get(pub.switchBtn).click();
      cy.get(pub.specified.uploadInput).selectFile(overPubFile, { force:true });
      cy.get(pub.specified.inputChip).should('have.length', 500);
      cy.get(pub.specified.title).should('have.text', 'Specified Publisher (500)');
    });
  });
  context('Upload another csv file', function() {
    it('The publisher names are added and previous uploaded names are not overwrite', function() {
      const pub = this.adgp.adgpSet.publisher;

      cy.get(pub.switchBtn).click();
      cy.get(pub.specified.uploadInput).selectFile(pubFile, { force:true });
      cy.get(pub.specified.inputChip).should('have.length', 100);
      cy.get(pub.specified.title).should('have.text', 'Specified Publisher (100)');

      cy.get(pub.specified.uploadInput).selectFile(newPubFile, { force:true });
      cy.get(pub.specified.title).should('have.text', 'Specified Publisher (125)');
    });
  });
  context('Delete publisher', function() {
    it('Click publiser on chip, the publisher is removed', function() {
      const pub = this.adgp.adgpSet.publisher;

      cy.get(pub.switchBtn).click();
      cy.get(pub.specified.uploadInput).selectFile(pubFile, { force:true });
      cy.get(pub.specified.inputChip).should('have.length', 100);
      cy.get(pub.specified.title).should('have.text', 'Specified Publisher (100)');

      cy.get(pub.specified.inputChip).eq(0).invoke('attr', 'title').then((title) => {
        cy.get(pub.specified.chipDelete).eq(0).click();
        cy.get(pub.specified.inputChip).eq(0).invoke('attr', 'title').should('not.equal', title);
        cy.get(pub.specified.title).should('have.text', 'Specified Publisher (99)');
      });
    });
    it('Click "Switch" button again and reopen, all selected publishers are removed', function() {
      const pub = this.adgp.adgpSet.publisher;

      cy.get(pub.switchBtn).click();
      cy.get(pub.specified.uploadInput).selectFile(pubFile, { force:true });
      cy.get(pub.specified.inputChip).should('have.length', 100);

      cy.get(pub.switchBtn).click();
      cy.get(pub.specified.section).should('not.exist');
      cy.get(pub.switchBtn).click();
      cy.get(pub.specified.inputChip).should('not.exist');
    });
  });
  context('Click "Download Template of CSV file" button', function() {
    it('Download Template of CSV file', function() {
      const pub = this.adgp.adgpSet.publisher;

      cy.get(pub.switchBtn).click();
      cy.get(pub.specified.downloadBtn).should('have.text', 'Download Template of CSV file').click();

      cy.task('checkDownloadFile', 'cypress/downloads/DSP-Publisher-Example.csv').should('eq', true);
    });
  });
});