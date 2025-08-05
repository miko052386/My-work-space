describe('Edit audience with type Target', () => {
  const audName = 'AudienceWithTarget';
  const projectName = 'Conversion Project';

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
      cy.get(aud.type.radio).find('label input').eq(1).check({ force: true });
      cy.get(aud.project.selector).click();
      cy.get(aud.project.menu).find(`label[title="${projectName}"]`).click();
      cy.get(aud.event.btn).click();
      cy.get(aud.event.listbox.label).eq(0).invoke('text').as('eventName');
      cy.get(aud.event.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(aud.event.listbox.submitBtn).click({ force:true });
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
  context('Click "Edit" button under audience with type "Target"', function() {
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
    it('"Target" is checked and all options are disabled', function() {
      const type = this.audience.audSet.type;
      const typeOptions = ['Upload', 'Target', 'Performance', 'Keywords', 'Dmp'];

      cy.get(type.title).should('have.text', 'Type');
      cy.wrap(typeOptions).each(function(options, index) {
        cy.get(type.radio).find('label').eq(index).should('have.text', options);
        cy.get(type.radio).find('label input').then((input) => {
          cy.get(input).eq(index).should('be.disabled');
          if (index === 1) {
            cy.get(input).eq(index).should('be.checked');
          }
        });
      });
    });
  });
  context('Edit Target Days', function() {
    it('Selector is correctly shows the value that user set before and editable', function() {
      const days = this.audience.audSet.targetDays;

      cy.get(days.title).should('have.text', 'Target Days');
      cy.get(days.selector).find('input').should('have.attr', 'value', 'Last 1 Days').and('be.enabled');
    });
  });
  context('Edit Project', function() {
    it('Selector is correctly shows the value that user set before and editable', function() {
      const project = this.audience.audSet.project;

      cy.get(project.title).should('have.text', 'Project');
      cy.get(project.selector).find('input').should('have.attr', 'value', projectName).and('be.enabled');
    });
  });
  context('Edit Project Events Condition', function() {
    it('Events are correctly shows the value that user set before and editable', function() {
      const event = this.audience.audSet.event;

      cy.get(event.title).should('have.text', 'Project Events Condition');
      cy.get(event.preview.chip).should('have.text', this.eventName);
    });
  });
  context('Click "Ok" button after editing', function() {
    it('Popup a message "Success Edit Audience" and close drawer, reopen drawer and the settings are updated', function() {
      const aud = this.audience.audSet;
      const days = this.audience.audSet.targetDays;
      const project = this.audience.audSet.project;
      const event = this.audience.audSet.event;
      const pageList = this.audience.pageList;
      const editDay = 'Last 2 Days';
      const editName = `${audName}_Edit`;
      const editProject = `${projectName}_Edit`;

      cy.get(aud.name.input).clear();
      cy.get(aud.name.input).type(editName);
      cy.get(days.selector).click();
      cy.get(days.menu).find(`label[title="${editDay}"]`).click();
      cy.get(project.selector).click();
      cy.get(project.menu).find(`label[title="${editProject}"]`).click();
      cy.get(event.preview.section).should('not.exist');
      cy.get(event.btn).click();
      cy.get(event.listbox.label).eq(0).invoke('text').as('editEvent');
      cy.get(event.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(event.listbox.submitBtn).click({ force:true });
      cy.get(aud.submitBtn).click();

      cy.get(aud.drawer, { timeout:10000 }).should('not.exist');
      cy.get(aud.successMsg).should('exist').and('have.text', 'SuccessEdit Audience');

      cy.get(pageList.table).then(() => {
        cy.get(pageList.nameTd).eq(0).should('have.text', editName);

        cy.get(this.audience.editHref).eq(0).click();
        cy.get(aud.name.input).should('have.value', editName);
        cy.get(days.selector).find('input').should('have.attr', 'value', editDay);
        cy.get(project.selector).find('input').should('have.attr', 'value', editProject);
        cy.get(event.preview.chip).should('have.text', this.editEvent);
      });
    });
  });
});