describe('New audience with type target', () => {
  const audName = 'addAudienceWithTarget';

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
    cy.fixture('analyticsSelector.json').as('analytics');
  });
  beforeEach(function() {
    cy.visit(this.path.audience);
    cy.get(this.audience.addBtn).click();
    cy.get(this.audience.audSet.type.radio).find('label input').eq(0).should('be.checked');
    cy.get(this.audience.audSet.type.radio).find('label input').eq(1).check({ force: true });
  });
  after(function() {
    cy.deleteAssets(this.path.audience, this.audience, audName);
    cy.logout();
  });
  context('Select Type "Target" and verify', function() {
    it('Should be shown "Target Days" and "Project"', function() {
      const days = this.audience.audSet.targetDays;
      const project = this.audience.audSet.project;

      cy.get(days.title).should('have.text', 'Target Days');
      cy.get(days.selector).should('exist');
      cy.get(project.title).should('have.text', 'Project');
      cy.get(project.selector).should('exist');
    });
  });
  context('Verify "Target Days" selector and click selector', function() {
    it('Drop down menu contains days options', function() {
      const days = this.audience.audSet.targetDays;
      const dayOptions = ['Last 1 Days', 'Last 2 Days', 'Last 7 Days', 'Last 14 Days', 'Last 21 Days'];
      const monthOptions = ['Last 1 Months (30 Days)', 'Last 2 Months (60 Days)', 'Last 3 Months (90 Days)', 'Last 4 Months (120 Days)', 'Last 5 Months (150 Days)', 'Last 6 Months (180 Days)'];

      cy.get(days.selector).click();
      cy.wrap(dayOptions).each(function(d) {
        cy.get(`label[title='${d}']`).should('exist');
      });

      cy.get(days.menu).eq(0).trigger('wheel', { deltaY: 256 });
      cy.wrap(monthOptions).each(function(m) {
        cy.get(`label[title='${m}']`).should('exist');
      });
    });
  });
  context('Verify "Project" selector and click selector', function() {
    it('Drop down menu contains project that user can viewable', function() {
      const project = this.audience.audSet.project;
      const ana = this.analytics.pageList;
      const list = [];

      cy.visit(this.path.analytics);
      cy.get(ana.table).should('be.visible');
      cy.get(ana.loading).should('not.exist');

      cy.get(ana.table).find('table div').should('be.visible');
      cy.get('div[class="ght-table-body"]').then(($el) => {
        if ($el.find('tr').length > 0) {
          cy.get($el).find('tr').its('length').then((len) => {
            for (let l = 0; l < len; l++) {
              cy.get('div[role="textbox"]').eq(l).invoke('text').then((text) => {
                list.push(text);
              });
            }
            cy.visit(this.path.audience);
            cy.get(this.audience.addBtn).click();
            cy.get(this.audience.audSet.type.radio).find('label input').eq(0).should('be.checked');
            cy.get(this.audience.audSet.type.radio).find('label input').eq(1).check({ force: true });
            cy.get(project.selector).find('input').should('have.attr', 'placeholder', 'Select Project');
            cy.get(project.selector).click();
            cy.get(project.menu).then((menu) => {
              for (let arrlen = 0; arrlen < list.length; arrlen++) {
                cy.get(menu).find(`label[title="${list[arrlen]}"]`).should('be.visible');
              }
            });
          });
        } else {
          cy.visit(this.path.audience);
          cy.get(this.audience.addBtn).click();
          cy.get(this.audience.audSet.type.radio).find('label input').eq(0).should('be.checked');
          cy.get(this.audience.audSet.type.radio).find('label input').eq(1).check({ force: true });
          cy.get(project.selector).find('input').should('have.attr', 'placeholder', 'Select Project');
          cy.get(project.selector).click();
          cy.get(project.menu).then((menu) => {
            for (let arrlen = list.length; arrlen >= 0; arrlen--) {
              cy.get(menu).find('div[class$="ant-empty-normal"]').should('be.visible');
            }
          });
        }
      });
    });
  });
  context('Select a project', function() {
    it('Show "Project Events Condition" field', function() {
      const project = this.audience.audSet.project;

      cy.get(project.selector).click();
      cy.get(project.menu).find('label[title="Conversion Project"]').click();
      cy.get(this.audience.audSet.event.field).should('exist');
    });
  });
  context('If no project is selected', function() {
    it('"Project Events Condition" field should be hidden', function() {
      cy.get(this.audience.audSet.event.field).should('not.exist');
    });
  });
  context('Verify "Project Events Condition" field and click "+" button', function() {
    it('Open "Select Project Events" panel', function() {
      const project = this.audience.audSet.project;
      const event = this.audience.audSet.event;

      cy.get(project.selector).click();
      cy.get(project.menu).find('label[title="Conversion Project"]').click();

      cy.get(event.title).should('have.text', 'Project Events Condition');
      cy.get(event.btn).click();
      cy.get(event.listbox.panel).should('exist');
      cy.get(event.listbox.header).should('have.text', 'Select Project Events');
    });
    it('Panel includes 17 events', function() {
      const project = this.audience.audSet.project;
      const event = this.audience.audSet.event;
      const arr = ['PageView', 'Cart', 'AddToCart', 'Lead', 'FindLocation', 'AddPaymentInfo', 'Buy', 'AddToWishlist', 'Contact', 'Registration', 'Checkout', 'Purchase', 'Submit', 'Subscribe', 'Schedule', 'ViewContent', 'Search'];

      cy.get(project.selector).click();
      cy.get(project.menu).find('label[title="Conversion Project"]').click();
      cy.get(event.btn).click();

      cy.get(event.listbox.event).then((list) => {
        cy.get(list).find('b').should('have.text', 'Project Events (17)');
        for (let i = 0; i < arr.length; i++) {
          cy.get(list).find('span[class="ght-checkbox-children"]').eq(0).invoke('text').then((text) => {
            expect(arr).include(text);
          });
        }
      });
    });
    it('Selected event on right side and event amount increases', function() {
      const project = this.audience.audSet.project;
      const event = this.audience.audSet.event;

      cy.get(project.selector).click();
      cy.get(project.menu).find('label[title="Conversion Project"]').click();
      cy.get(event.btn).click();

      cy.get(event.listbox.panel).should('exist');
      cy.get(event.listbox.selected).find('b').should('have.text', 'Select (0)');

      cy.get(event.listbox.label).eq(0).invoke('text').then((text) => {
        cy.get(event.listbox.label).find('input').eq(0).check({ force:true });
        cy.get(event.listbox.selected).find('b').should('have.text', 'Select (1)');
        cy.get(event.listbox.chip).should('have.text', text);
      });
    });
    it('Select event and submit, selected event should be shown on preview', function() {
      const project = this.audience.audSet.project;
      const event = this.audience.audSet.event;
      const pre = this.audience.audSet.event.preview;

      cy.get(project.selector).click();
      cy.get(project.menu).find('label[title="Conversion Project"]').click();
      cy.get(event.btn).click();
      cy.get(event.listbox.label).eq(0).invoke('text').then((text) => {
        cy.get(event.listbox.label).find('input').eq(0).check({ force:true });
        cy.get(event.listbox.submitBtn).click({ force:true });

        cy.get(pre.section).should('exist');
        cy.get(pre.title).should('have.text', 'Selected Project Events (1)');
        cy.get(pre.chip).should('have.text', text);
      });
    });
  });
  context('Click selected event on preview', function() {
    it('Selected event is removed', function() {
      const project = this.audience.audSet.project;
      const event = this.audience.audSet.event;
      const pre = this.audience.audSet.event.preview;

      cy.get(project.selector).click();
      cy.get(project.menu).find('label[title="Conversion Project"]').click();
      cy.get(event.btn).click();
      cy.get(event.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(event.listbox.label).eq(1).invoke('text').as('text');
      cy.get(event.listbox.label).find('input').eq(1).check({ force:true });
      cy.get(event.listbox.submitBtn).click({ force:true });

      cy.get(pre.section).then(() => {
        cy.get(pre.close).eq(0).click();
        cy.get(pre.title).should('have.text', 'Selected Project Events (1)');
        cy.get(pre.chip).should('have.length', 1).and('have.text', this.text);
      });
    });
  });
  context('Edit selected events', function() {
    it('Click "Edit" button, open "Select Project Events" panel and remains selected events', function() {
      const project = this.audience.audSet.project;
      const event = this.audience.audSet.event;
      const pre = this.audience.audSet.event.preview;

      cy.get(project.selector).click();
      cy.get(project.menu).find('label[title="Conversion Project"]').click();
      cy.get(event.btn).click();
      cy.get(event.listbox.label).eq(0).invoke('text').then((text) => {
        cy.get(event.listbox.label).find('input').eq(0).check({ force:true });
        cy.get(event.listbox.submitBtn).click({ force:true });

        cy.get(pre.editBtn).click();
        cy.get(event.listbox.panel).should('exist');
        cy.get(event.listbox.chip).should('have.text', text);
      });
    });
    it('Click "x" icon on selected eevent and submit, the event is removed and amount decrease', function() {
      const project = this.audience.audSet.project;
      const event = this.audience.audSet.event;
      const pre = this.audience.audSet.event.preview;

      cy.get(project.selector).click();
      cy.get(project.menu).find('label[title="Conversion Project"]').click();
      cy.get(event.btn).click();
      cy.get(event.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(event.listbox.label).eq(1).invoke('text').as('text');
      cy.get(event.listbox.label).find('input').eq(1).check({ force:true });
      cy.get(event.listbox.submitBtn).click({ force:true });

      cy.get(pre.section).then(() => {
        cy.get(pre.editBtn).click();
        cy.get(event.listbox.chipClose).eq(0).click();
        cy.get(event.listbox.selected).find('b').should('have.text', 'Select (1)');
        cy.get(event.listbox.chip).should('have.length', 1).and('have.text', this.text);
        cy.get(event.listbox.submitBtn).click({ force:true });

        cy.get(pre.title).should('have.text', 'Selected Project Events (1)');
        cy.get(pre.chip).should('have.length', 1).and('have.text', this.text);
      });
    });
  });
  context('Delete selected events', function() {
    it('Click "Delete" button, all selected events and preview section are removed', function() {
      const project = this.audience.audSet.project;
      const event = this.audience.audSet.event;
      const pre = this.audience.audSet.event.preview;

      cy.get(project.selector).click();
      cy.get(project.menu).find('label[title="Conversion Project"]').click();
      cy.get(event.btn).click();
      cy.get(event.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(event.listbox.submitBtn).click({ force:true });

      cy.get(pre.section).should('exist');
      cy.get(pre.deleteBtn).click();
      cy.get(pre.section).should('not.exist');
    });
  });
  context('Click "Ok" button after selecting project and events', function() {
    it('Popup a message "Success Add Audience", The audience list within type "Target" is created', function() {
      const aud = this.audience.audSet;
      const project = this.audience.audSet.project;
      const event = this.audience.audSet.event;
      const pageList = this.audience.pageList;

      cy.get(aud.name.input).type(audName);
      cy.get(project.selector).click();
      cy.get(project.menu).find('label[title="Conversion Project"]').click();
      cy.get(event.btn).click();
      cy.get(event.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(event.listbox.submitBtn).click({ force:true });
      cy.get(aud.submitBtn).click();

      cy.get(aud.drawer, { timeout:10000 }).should('not.exist');
      cy.get(aud.successMsg).should('exist').and('have.text', 'SuccessAdd Audience');

      cy.get(pageList.table).then(() => {
        cy.get(pageList.nameTd).eq(0).should('have.text', audName);
        cy.get(pageList.typeTd).eq(0).should('have.text', 'Target');
        if (cy.get(pageList.statusTd).eq(0).invoke('text') !== 'Finished') {
          cy.reload();
        }
        cy.get(pageList.statusTd).eq(0).should('have.text', 'Finished');
        cy.get(pageList.userTd).eq(0).should('have.text', '0');
      });
    });
  });
});