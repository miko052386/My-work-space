describe('New ad group and save', () => {
  const adgpName = 'New adgp from adgp page';
  const campName = 'Camp with new adgp';
  const budget = '10';
  const adgpBudget = '10';
  const targetName = 'adgpToTargetingList';
  const pubFile = 'cypress/fixtures/adgp/publisher.csv';
  const updateTa = 'updateTargetingFromAdgp';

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
    });
    cy.fixture('adgpSelector.json').as('adgp');
    cy.fixture('targetingSelector.json').as('targeting');
  });
  beforeEach(function() {
    cy.visit(this.path.adGroup);
    cy.get(this.adgp.addBtn).click();
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.deleteAssets(this.path.targeting, this.targeting, targetName);
    cy.logout();
  });
  context('Verify Save as New Targeting List', function() {
    it('Hover on icon to show tooltip', function() {
      const saveTa = this.adgp.adgpSet.saveTargeting;

      cy.get(saveTa.title).should('have.text', 'Save as New Targeting List');
      cy.get(saveTa.tooltip).trigger('mouseover');
      cy.get('div[class="ant-tooltip-inner"]').should('be.visible').and('have.text', 'Available to save as the new Targeting Setting.The Targeting you saved will show in the Targeting Template list.');
    });
    it('Checkbox is disabled', function() {
      const saveTa = this.adgp.adgpSet.saveTargeting;

      cy.get(saveTa.text).should('have.text', 'Save and Update Current Items in the Targeting Template List.');
      cy.get(saveTa.checkbox).should('be.disabled');
    });
  });
  context('Click "Save" button to new targeting list', function() {
    it('Popup a dialog window: "Save as New Items in the Targeting Template list"', function() {
      const saveTa = this.adgp.adgpSet.saveTargeting;

      cy.get(saveTa.button).click();
      cy.get(saveTa.dialog.window).should('exist'),
      cy.get(saveTa.dialog.header).should('have.text', 'Save as New Items in the Targeting Template list');
    });
    it('Input name and submit, popup a success message "Success Add Targeting", and targeting list is created in "Targeting List" page', function() {
      const adgpSet = this.adgp.adgpSet;
      const pageList = this.targeting.pageList;
      const tarSet = this.targeting.tarSet;

      cy.get(adgpSet.time.picker).find('aside').eq(0).prevAll('label').click({ multiple:true });

      cy.get(adgpSet.country.selector).click();
      cy.get(adgpSet.country.menu).find('label[title="Indonesia"]').click();

      cy.get(adgpSet.province.button).click();
      cy.get(adgpSet.province.listbox.label).contains('Bali').prev().find('input').check({ force:true });
      cy.get(adgpSet.province.listbox.submitBtn).click();

      cy.get(adgpSet.handset.deviceType.radio).find('label input').eq(2).check({ force: true });
      cy.get(adgpSet.handset.osType.checkbox).find('label input').should('be.enabled').and('be.checked');
      cy.get(adgpSet.handset.osType.checkbox).find('label input').eq(1).uncheck({ force: true });
      cy.get(adgpSet.handset.osType.checkbox).find('label input').eq(2).uncheck({ force: true });
      cy.get(adgpSet.handset.osType.checkbox).find('label input').eq(3).uncheck({ force: true });
      cy.get(adgpSet.handset.brand.button).click();
      cy.get(adgpSet.handset.brand.listbox.label).contains('Asus').prev().find('input').check({ force:true });
      cy.get(adgpSet.handset.brand.listbox.submitBtn).click();

      cy.get(adgpSet.audience.button).click();
      cy.get(adgpSet.audience.listbox.item).find('div').contains('Include Audience').nextAll('strong').contains('Included').click();
      cy.get(adgpSet.audience.listbox.item).find('div').contains('Exclude Audience').nextAll('strong').contains('Excluded').click();
      cy.get(adgpSet.audience.listbox.submitBtn).click();

      cy.get(adgpSet.publisher.switchBtn).click();
      cy.get(adgpSet.publisher.specified.uploadInput).selectFile(pubFile, { force:true });
      cy.get(adgpSet.publisher.specified.inputChip).should('have.length', 100);

      cy.get(adgpSet.saveTargeting.button).click();
      cy.get(adgpSet.saveTargeting.dialog.input).type(targetName),
      cy.get(adgpSet.saveTargeting.dialog.submitBtn).click();
      cy.get(adgpSet.successMsg).should('have.text', 'SuccessAdd Targeting');

      cy.visit(this.path.targeting);
      cy.get(this.targeting.searchBar).type(targetName);
      cy.get(pageList.loading).should('not.exist');

      cy.get(pageList.table).then(() => {
        cy.get(pageList.nameTd).eq(0).should('have.text', targetName);
        cy.get(pageList.createByTd).eq(0).should('have.text', 'AutoTest');
        cy.get(pageList.modificationTd).eq(0).should('have.text', Cypress.dayjs().format('DD-MMM-YYYY'));
      });

      cy.get(this.targeting.editHref).eq(0).click();
      cy.get(tarSet.drawer).then(() => {
        cy.get(tarSet.name.input).should('have.value', targetName);
        cy.get(tarSet.time.picker).find('aside').eq(0).prevAll('label').find('span').should('have.css', 'background-color', 'rgb(242, 242, 242)');
        cy.get(tarSet.time.info).should('have.text', '12:00 - 24:00');

        cy.get(tarSet.country.selector).find('input[title="Indonesia"]').should('exist');
        cy.get(tarSet.province.preview.chip).should('have.text', 'Bali');
        cy.get(tarSet.handset.deviceType.radio).find('label input').eq(2).should('be.checked');
        cy.get(tarSet.handset.osType.checkbox).find('label input').eq(0).should('be.checked');
        cy.get(tarSet.handset.brand.preview.chip).should('have.text', 'Asus');

        cy.get(tarSet.audience.preview.chip).eq(0).should('have.text', 'Include Audience');
        cy.get(tarSet.audience.preview.chip).eq(1).should('have.text', 'Exclude Audience');

        cy.get(adgpSet.publisher.specified.inputChip).should('have.length', 100);
        cy.get(adgpSet.publisher.specified.title).should('have.text', 'Specified Publisher (100)');
      });
    });
  });
  context('Select an exist targeting list', function() {
    it('The checkbox is clickable', function() {
      const saveTa = this.adgp.adgpSet.saveTargeting;
      const tar = this.adgp.adgpSet.targetingList;

      cy.get(tar.selector).click();
      cy.get(tar.menu).find(`label[title="${updateTa}"]`).click();
      cy.get(saveTa.checkbox).should('be.enabled');
    });
    it('Click checkbox then submit, the adgp is created successfully and targeting is updated', function() {
      const adgpSet = this.adgp.adgpSet;
      const pageList = this.targeting.pageList;
      const tarSet = this.targeting.tarSet;

      cy.get(adgpSet.name.input).type(adgpName);

      cy.get(adgpSet.camp.selector).click();
      cy.get(adgpSet.camp.menu).find(`label[title="${campName}"]`).eq(0).click();

      cy.get(adgpSet.dailyBudget.input).type(adgpBudget);
      cy.get(adgpSet.bidPrice.input).type(adgpBudget);
      cy.get(adgpSet.bidder.input).type(adgpBudget);

      cy.get(adgpSet.targetingList.selector).click();
      cy.get(adgpSet.targetingList.menu).find(`label[title="${updateTa}"]`).click();
      cy.get(adgpSet.targetingList.menu).should('not.exist');

      cy.get(adgpSet.handset.deviceType.radio).then((hand) => {
        if (hand.find('label').eq(0).attr('aria-checked') === 'true') {
          cy.get(hand).find('label input').eq(0).should('be.checked');
          cy.get(hand).find('label input').eq(2).check({ force: true });
          cy.get(adgpSet.saveTargeting.checkbox).check({ force: true });
          cy.get(adgpSet.submitBtn).click();

          cy.visit(this.path.targeting);
          cy.get(this.targeting.searchBar).type(updateTa);
          cy.get(pageList.loading).should('not.exist');
          cy.get(pageList.modificationTd).eq(0).should('have.text', Cypress.dayjs().format('DD-MMM-YYYY'));

          cy.get(this.targeting.editHref).eq(0).click();
          cy.get(tarSet.drawer).then(() => {
            cy.get(tarSet.handset.deviceType.radio).find('label input').eq(2).should('be.checked');
          });
        } else {
          cy.get(hand).find('label input').eq(2).should('be.checked');
          cy.get(hand).find('label input').eq(0).check({ force: true });
          cy.get(adgpSet.saveTargeting.checkbox).check({ force: true });
          cy.get(adgpSet.submitBtn).click();

          cy.visit(this.path.targeting);
          cy.get(this.targeting.searchBar).type(updateTa);
          cy.get(pageList.loading).should('not.exist');
          cy.get(pageList.modificationTd).eq(0).should('have.text', Cypress.dayjs().format('DD-MMM-YYYY'));

          cy.get(this.targeting.editHref).eq(0).click();
          cy.get(tarSet.drawer).then(() => {
            cy.get(tarSet.handset.deviceType.radio).find('label input').eq(0).should('be.checked');
          });
        }
      });
    });
  });
  context('Input required settings and submit', function() {
    it('Should be Popped up success message and new adgp should be displayed on listpage', function() {
      const adgpSet = this.adgp.adgpSet;
      const list = this.adgp.pageList;

      cy.get(adgpSet.name.input).type(adgpName);
      cy.get(adgpSet.camp.selector).click();
      cy.get(adgpSet.camp.menu).find(`label[title="${campName}"]`).eq(0).click();
      cy.get(adgpSet.dailyBudget.input).type(adgpBudget);
      cy.get(adgpSet.bidPrice.input).type(adgpBudget);
      cy.get(adgpSet.bidder.input).type(adgpBudget);
      cy.get(adgpSet.submitBtn).click();

      cy.get(adgpSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adgpSet.successMsg).should('exist').and('have.text', 'SuccessAdd Adgroup');

      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', adgpName);
        cy.get($table).find(`tr:first-child>${list.statusTd}`).should('have.text', 'Campaign Off');
        cy.get($table).find(`tr:first-child>${list.actionTd}`).should('have.attr', 'aria-checked', 'false');
        cy.get($table).find(`tr:first-child>${list.campTd}`).should('have.text', campName);
        cy.get($table).find(`tr:first-child>${list.optimizationTd}`).should('have.text', 'CPC');
        cy.get($table).find(`tr:first-child>${list.spendingStateTd} span`).eq(0).should('have.text', 'No Spend');
        cy.get($table).find(`tr:first-child>${list.spendingStateTd} div[class*='progress_detail']`).eq(0).should('have.text', `$0 / $${adgpBudget}`);
        cy.get($table).find(`tr:first-child>${list.dailyBudgetTd}`).should('have.text', `$${adgpBudget}`);
      });
    });
  });
});