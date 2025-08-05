describe('New ad group with audience', () => {
  const campName = 'New AdGroup under campaign';
  const budget = '10';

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
  context('Verify audience targeted', function() {
    it('Hover on icon to show tooltip', function() {
      const aud = this.adgp.adgpSet.audience;

      cy.get(aud.title).should('have.text', 'Audience Targeted');
      cy.get(aud.tooltip).trigger('mouseover');
      cy.get('div[class="ant-tooltip-inner"]').should('be.visible').and('have.text', 'our ads will reach specific target audiences by including or excluding the audience lists.The audience list should be created in advance.');
    });
  });
  context('Select audience', function() {
    it('Click "+" button, open "Audience list" panel and includes audiences that belong to the current advertiser', function() {
      const aud = this.adgp.adgpSet.audience;
      const list = [];

      cy.visit(this.path.audience);
      cy.get('div[class="ght-table-body"]').should('be.visible');
      cy.get('div[class$="ght-table-loading"]').should('not.exist');

      cy.get('div[class="ght-table-body"]').then(($el) => {
        if ($el.find('tr').length > 0) {
          cy.get($el).find('tr').its('length').then((len) => {
            for (let l = 0; l < len; l++) {
              cy.get('div[role="textbox"]').eq(l).invoke('text').then((text) => {
                list.push(text);
              });
            }
            cy.visit(this.adgpURL);
            cy.get(this.adgp.addBtn).click();
            cy.get(aud.button).click();
            cy.get(aud.listbox.panel).should('be.visible');
            cy.get(aud.listbox.header).should('have.text', 'Select Audience list');
            cy.get(aud.listbox.item).then((item) => {
              for (let arrlen = 0; arrlen < list.length; arrlen++) {
                cy.get(item).find('div').eq(arrlen).should('have.text', list[arrlen]);
              }
            });
          });
        } else {
          cy.visit(this.adgpURL);
          cy.get(this.adgp.addBtn).click();
          cy.get(aud.button).click();
          cy.get(aud.listbox.panel).should('be.visible');
          cy.get(aud.listbox.header).should('have.text', 'Select Audience list');
          cy.get(aud.listbox.audience).then(() => {
            cy.get(aud.listbox.item).should('not.exist');
          });
        }
      });
    });
    it('Include audience on right side and audience amount increases', function() {
      const aud = this.adgp.adgpSet.audience;

      cy.get(aud.button).click();
      cy.get(aud.listbox.selected).find('b').eq(0).should('have.text', 'Included (0)');
      cy.get(aud.listbox.selected).find('b').eq(1).should('have.text', 'Excluded (0)');

      cy.get(aud.listbox.item).find('div').contains('Include Audience').nextAll('strong').contains('Included').click();
      cy.get(aud.listbox.selected).find('b').eq(0).should('have.text', 'Included (1)');
      cy.get(aud.listbox.chip).should('have.text', 'Include Audience');
    });
    it('Exclude audience on right side and audience amount increases', function() {
      const aud = this.adgp.adgpSet.audience;

      cy.get(aud.button).click();
      cy.get(aud.listbox.selected).find('b').eq(0).should('have.text', 'Included (0)');
      cy.get(aud.listbox.selected).find('b').eq(1).should('have.text', 'Excluded (0)');

      cy.get(aud.listbox.item).find('div').contains('Exclude Audience').nextAll('strong').contains('Excluded').click();
      cy.get(aud.listbox.selected).find('b').eq(1).should('have.text', 'Excluded (1)');
      cy.get(aud.listbox.chip).should('have.text', 'Exclude Audience');
    });
    it('Off audience from right side and audience amount decreases', function() {
      const aud = this.adgp.adgpSet.audience;

      cy.get(aud.button).click();
      cy.get(aud.listbox.selected).find('b').eq(0).should('have.text', 'Included (0)');
      cy.get(aud.listbox.selected).find('b').eq(1).should('have.text', 'Excluded (0)');

      cy.get(aud.listbox.item).find('div').contains('Include Audience').nextAll('strong').contains('Included').click();
      cy.get(aud.listbox.item).find('div').contains('Exclude Audience').nextAll('strong').contains('Excluded').click();
      cy.get(aud.listbox.selected).find('b').eq(0).should('have.text', 'Included (1)');
      cy.get(aud.listbox.selected).find('b').eq(1).should('have.text', 'Excluded (1)');

      cy.get(aud.listbox.item).find('div').contains('Include Audience').nextAll('strong').contains('Off').click();
      cy.get(aud.listbox.selected).find('b').eq(0).should('have.text', 'Included (0)');
      cy.get(aud.listbox.selected).find('b').eq(1).should('have.text', 'Excluded (1)');
      cy.get(aud.listbox.item).find('div').contains('Exclude Audience').nextAll('strong').contains('Off').click();
      cy.get(aud.listbox.selected).find('b').eq(0).should('have.text', 'Included (0)');
      cy.get(aud.listbox.selected).find('b').eq(1).should('have.text', 'Excluded (0)');
    });
    it('Selected audiences and submit, selected audiences should be shown on preview', function() {
      const aud = this.adgp.adgpSet.audience;
      const pre = this.adgp.adgpSet.audience.preview;

      cy.get(aud.button).click();
      cy.get(aud.listbox.item).find('div').contains('Include Audience').nextAll('strong').contains('Included').click();
      cy.get(aud.listbox.item).find('div').contains('Exclude Audience').nextAll('strong').contains('Excluded').click();
      cy.get(aud.listbox.submitBtn).click();

      cy.get(pre.section).should('exist');
      cy.get(pre.title).eq(0).should('have.text', 'Audience Selected');
      cy.get(pre.title).eq(1).should('have.text', 'Included (1)');
      cy.get(pre.chip).eq(0).should('have.text', 'Include Audience');
      cy.get(pre.title).eq(2).should('have.text', 'Excluded (1)');
      cy.get(pre.chip).eq(1).should('have.text', 'Exclude Audience');
    });
  });
  context('Click selected audience on preview', function() {
    it('Selected audience is removed', function() {
      const aud = this.adgp.adgpSet.audience;
      const pre = this.adgp.adgpSet.audience.preview;

      cy.get(aud.button).click();
      cy.get(aud.listbox.item).find('div').contains('Include Audience').nextAll('strong').contains('Included').click();
      cy.get(aud.listbox.item).find('div').contains('Exclude Audience').nextAll('strong').contains('Excluded').click();
      cy.get(aud.listbox.submitBtn).click();

      cy.get(pre.section).should('exist');
      cy.get(pre.close).eq(0).click();
      cy.get(pre.title).eq(1).should('have.text', 'Excluded (1)');
      cy.get(pre.chip).should('have.length', 1).and('have.text', 'Exclude Audience');
    });
  });
  context('Edit selected audiences', function() {
    it('Click "Edit" button, open "Audience list" panel and remains selected audiences', function() {
      const aud = this.adgp.adgpSet.audience;
      const pre = this.adgp.adgpSet.audience.preview;

      cy.get(aud.button).click();
      cy.get(aud.listbox.item).find('div').contains('Include Audience').nextAll('strong').contains('Included').click();
      cy.get(aud.listbox.item).find('div').contains('Exclude Audience').nextAll('strong').contains('Excluded').click();
      cy.get(aud.listbox.submitBtn).click();

      cy.get(pre.section).should('exist');
      cy.get(pre.editBtn).click();
      cy.get(aud.listbox.panel).should('exist');
      cy.get(aud.listbox.chip).eq(0).should('have.text', 'Include Audience');
      cy.get(aud.listbox.chip).eq(1).should('have.text', 'Exclude Audience');
    });
    it('Click "x" icon on selected audience and submit, the audience is removed and amount decrease', function() {
      const aud = this.adgp.adgpSet.audience;
      const pre = this.adgp.adgpSet.audience.preview;

      cy.get(aud.button).click();
      cy.get(aud.listbox.item).find('div').contains('Include Audience').nextAll('strong').contains('Included').click();
      cy.get(aud.listbox.item).find('div').contains('Exclude Audience').nextAll('strong').contains('Excluded').click();
      cy.get(aud.listbox.submitBtn).click();

      cy.get(pre.editBtn).click();
      cy.get(aud.listbox.chipClose).eq(0).click();
      cy.get(aud.listbox.chip).should('have.length', 1).and('have.text', 'Exclude Audience');
      cy.get(aud.listbox.submitBtn).click();

      cy.get(pre.title).eq(1).should('have.text', 'Excluded (1)');
      cy.get(pre.chip).should('have.length', 1).and('have.text', 'Exclude Audience');
    });
  });
  context('Delete selected audiences', function() {
    it('Click "Delete" button, all selected audiences and preview section are removed', function() {
      const aud = this.adgp.adgpSet.audience;
      const pre = this.adgp.adgpSet.audience.preview;

      cy.get(aud.button).click();
      cy.get(aud.listbox.item).find('div').contains('Include Audience').nextAll('strong').contains('Included').click();
      cy.get(aud.listbox.item).find('div').contains('Exclude Audience').nextAll('strong').contains('Excluded').click();
      cy.get(aud.listbox.submitBtn).click();

      cy.get(pre.section).should('exist');
      cy.get(pre.deleteBtn).click();
      cy.get(pre.section).should('not.exist');
    });
  });
  context('Create Audience button', function() {
    it('Click "Create Audience" button, popup a dialog window', function() {
      const aud = this.adgp.adgpSet.audience;

      cy.get(aud.createBtn).click();
      cy.get(aud.dialog.window).should('be.visible');
      cy.get(aud.dialog.header).should('have.text', 'Leaving without saving?');
      cy.get(aud.dialog.content).should('have.text', 'Are you sure you want to leave and go to create the audience list?The changes you made will not be saved.');
    });
    it('Click "Ok" button in window, the page will navigate to Audience page', function() {
      const aud = this.adgp.adgpSet.audience;

      cy.get(aud.createBtn).click();
      cy.get(aud.dialog.window).should('be.visible');
      cy.get(aud.dialog.submitBtn).click();
      cy.url().should('include', this.path.audience);
    });
  });
});