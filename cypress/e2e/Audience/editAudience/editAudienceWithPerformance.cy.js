describe('Edit audience with type Performance', () => {
  const audName = 'AudienceWithPerformance';
  const campName = 'Campaign_Finished';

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
      cy.get(aud.type.radio).find('label input').eq(2).check({ force: true });
      cy.get(aud.campaign.selector).click();
      cy.get(aud.campaign.menu).find(`label[title="${campName}"]`).click();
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
  context('Click "Edit" button under audience with type "Performance"', function() {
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
    it('"Performance" is checked and all options are disabled', function() {
      const type = this.audience.audSet.type;
      const typeOptions = ['Upload', 'Target', 'Performance', 'Keywords', 'Dmp'];

      cy.get(type.title).should('have.text', 'Type');
      cy.wrap(typeOptions).each(function(options, index) {
        cy.get(type.radio).find('label').eq(index).should('have.text', options);
        cy.get(type.radio).find('label input').then((input) => {
          cy.get(input).eq(index).should('be.disabled');
          if (index === 2) {
            cy.get(input).eq(index).should('be.checked');
          }
        });
      });
    });
  });
  context('Edit Advertising', function() {
    it('Advertising is correctly shows the value that user set before and editable', function() {
      const adv = this.audience.audSet.advertising;

      cy.get(adv.title).should('have.text', 'Advertising');
      cy.get(adv.radio).find('label input').eq(0).should('be.checked');
      cy.get(adv.radio).find('label input').should('be.enabled');
    });
  });
  context('Edit Campaign', function() {
    it('Selector is correctly shows the value that user set before and editable', function() {
      const camp = this.audience.audSet.campaign;

      cy.get(camp.title).should('have.text', 'Campaign');
      cy.get(camp.selector).find('input').should('have.attr', 'value', campName).and('be.enabled');
    });
  });
  context('Edit Performnace', function() {
    it('Performance is correctly shows the value that user set before and editable', function() {
      const per = this.audience.audSet.performance;

      cy.get(per.title).should('have.text', 'Performance');
      cy.get(per.radio).find('label input').eq(0).should('be.checked');
      cy.get(per.radio).find('label input').should('be.enabled');
    });
  });
  context('Click "Ok" button after editing', function() {
    it('Popup a message "Success Edit Audience" and close drawer, reopen drawer and the settings are updated', function() {
      const aud = this.audience.audSet;
      const adv = this.audience.audSet.advertising;
      const adgp = this.audience.audSet.adgp;
      const per = this.audience.audSet.performance;
      const pageList = this.audience.pageList;
      const editName = `${audName}_Edit`;
      const adgpName = 'Adgp_Finished';

      cy.get(aud.name.input).clear();
      cy.get(aud.name.input).type(editName);
      cy.get(adv.radio).find('label input').eq(1).check({ force:true });
      cy.get(adgp.selector).click();
      cy.get(adgp.menu).find(`label[title="${adgpName}"]`).click();
      cy.get(per.radio).find('label input').eq(1).check({ force:true });
      cy.get(aud.submitBtn).click();

      cy.get(aud.drawer, { timeout:10000 }).should('not.exist');
      cy.get(aud.successMsg).should('exist').and('have.text', 'SuccessEdit Audience');

      cy.get(pageList.table).then(() => {
        cy.get(pageList.nameTd).eq(0).should('have.text', editName);
      });

      cy.get(this.audience.editHref).eq(0).click();
      cy.get(aud.name.input).should('have.value', editName);
      cy.get(adv.radio).find('label input').eq(1).should('be.checked');
      cy.get(adgp.selector).find('input').should('have.attr', 'value', adgpName);
      cy.get(per.radio).find('label input').eq(1).should('be.checked');
    });
  });
});