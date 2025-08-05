describe('Edit Targeting', () => {
  const targetingName = 'Edit Targeting';
  const selectCountry = 'Indonesia';
  const selectBrand = 'Asus';
  const adgpID = '123';
  const selectCarrier = '[TWN] CHT';
  const viewPer = '50%';
  const includeAud = 'Include Audience';
  const excludeAud = 'Exclude Audience';
  const pubFile = 'cypress/fixtures/adgp/publisher.csv';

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
    cy.fixture('targetingSelector.json').then((targeting) => {
      this.targeting = targeting;

      cy.visit(this.path.targeting);
      cy.get(targeting.addBtn).click();
      cy.get(targeting.tarSet.name.input).type(targetingName);

      cy.get(targeting.tarSet.time.picker).find('aside').eq(0).prevAll('label').click({ multiple:true });

      cy.get(targeting.tarSet.country.selector).click();
      cy.get(targeting.tarSet.country.menu).find(`label[title="${selectCountry}"]`).click();

      cy.get(targeting.tarSet.province.button).click();
      cy.get(targeting.tarSet.province.listbox.label).contains('Bali').prev().find('input').check({ force:true });
      cy.get(targeting.tarSet.province.listbox.submitBtn).click();

      cy.get(targeting.tarSet.carrier.cludeSelector).click();
      cy.get(targeting.tarSet.carrier.menu).find('div[title="Include"]').click();
      cy.get(targeting.tarSet.carrier.carSelector).find('input').should('be.enabled');
      cy.get(targeting.tarSet.carrier.carSelector).click();
      cy.get(targeting.tarSet.carrier.menu).find(`div[title="${selectCarrier}"]`).click();

      cy.get(targeting.tarSet.drawerTitle).click();
      cy.get(targeting.tarSet.dealID.input).type(adgpID);

      cy.get(targeting.tarSet.location.btn).click();
      cy.get(targeting.tarSet.location.map.lat).invoke('attr', 'value').as('lat');
      cy.get(targeting.tarSet.location.map.lon).invoke('attr', 'value').as('lon');
      cy.get(targeting.tarSet.location.map.radius).invoke('attr', 'value').as('rad');
      cy.get(targeting.tarSet.location.map.submit).click();

      cy.get(targeting.tarSet.viewability.selector).click();
      cy.get(targeting.tarSet.viewability.menu).find(`label[title="${viewPer}"]`).click();

      cy.get(targeting.tarSet.exchange.checkbox).find('label input').eq(0).check({ force:true });

      cy.get(targeting.tarSet.handset.deviceType.radio).find('label input').eq(2).check({ force: true });
      cy.get(targeting.tarSet.handset.osType.checkbox).find('label input').should('be.enabled').and('be.checked');
      cy.get(targeting.tarSet.handset.osType.checkbox).find('label input').eq(1).uncheck({ force: true });
      cy.get(targeting.tarSet.handset.osType.checkbox).find('label input').eq(2).uncheck({ force: true });
      cy.get(targeting.tarSet.handset.osType.checkbox).find('label input').eq(3).uncheck({ force: true });
      cy.get(targeting.tarSet.handset.brand.button).click();
      cy.get(targeting.tarSet.handset.brand.listbox.label).contains(selectBrand).prev().find('input').check({ force:true });
      cy.get(targeting.tarSet.handset.brand.listbox.submitBtn).click();

      cy.get(targeting.tarSet.audience.button).click();
      cy.get(targeting.tarSet.audience.listbox.item).contains(includeAud).nextAll('strong').contains('Included').click();
      cy.get(targeting.tarSet.audience.listbox.item).contains(excludeAud).nextAll('strong').contains('Excluded').click();
      cy.get(targeting.tarSet.audience.listbox.submitBtn).click();

      cy.get(targeting.tarSet.publisher.switchBtn).click();
      cy.get(targeting.tarSet.publisher.specified.uploadInput).selectFile(pubFile, { force:true });
      cy.get(targeting.tarSet.publisher.specified.inputChip).should('have.length', 100);

      cy.get(targeting.tarSet.submitBtn).click();
      cy.get(targeting.tarSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(targeting.tarSet.successMsg).should('exist').and('have.text', 'SuccessAdd Targeting');
    });
  });
  beforeEach(function() {
    cy.visit(this.path.targeting);
    cy.get(this.targeting.editHref).eq(0).click();
  });
  after(function() {
    cy.deleteAssets(this.path.targeting, this.targeting, targetingName);
    cy.logout();
  });
  context('Click "Edit" button under Targeting Name', function() {
    it('Should be open "Edit Targeting" drawer', function() {
      const tarSet = this.targeting.tarSet;

      cy.get(tarSet.drawer).should('exist');
      cy.get(tarSet.drawerTitle).should('have.text', 'Edit Targeting');
    });
  });
  context('Edit Targeting Name', function() {
    it('Name is correctly shows the value that user set before and editable', function() {
      const name = this.targeting.tarSet.name;

      cy.get(name.title).should('have.text', 'Targeting Name');
      cy.get(name.input).should('have.value', targetingName).and('be.enabled');
    });
  });
  context('Edit Targeting Time', function() {
    it('Time picker is correctly shows the value that user set before and editable', function() {
      const time = this.targeting.tarSet.time;

      cy.get(time.title).should('have.text', 'Targeting Time');
      cy.get(time.picker).find('label>input').should('be.enabled');
      cy.get(time.info).should('have.text', '12:00 - 24:00');
    });
  });
  context('Edit Country', function() {
    it('Country is correctly shows the value that user set before and editable', function() {
      const country = this.targeting.tarSet.country;

      cy.get(country.title).should('have.text', 'Country');
      cy.get(country.selector).find('input').should('be.enabled');
      cy.get(country.selector).find(`input[title="${selectCountry}"]`).should('exist');
    });
  });
  context('Edit Province', function() {
    it('Province is correctly shows the value that user set before and editable', function() {
      const province = this.targeting.tarSet.province;

      cy.get(province.title).should('have.text', 'Province');
      cy.get(province.preview.chip).should('have.text', 'Bali');

      cy.get(province.preview.editBtn).click();
      cy.get(province.listbox.panel).should('exist');
    });
  });
  context('Edit Carrier', function() {
    it('Carrier is correctly shows the value that user set before and editable', function() {
      const carrier = this.targeting.tarSet.carrier;

      cy.get(carrier.title).should('have.text', 'Carrier');
      cy.get(carrier.cludeSelector).find('input').should('be.enabled');
      cy.get(carrier.carSelector).find('input').should('be.enabled');

      cy.get(carrier.cludeSelector).find('span[title="Include"]').should('exist');
      cy.get(carrier.chip).should('exist').and('have.text', selectCarrier);
    });
  });
  context('Edit Deal ID', function() {
    it('ID is correctly shows the value that user set before and editable', function() {
      const id = this.targeting.tarSet.dealID;

      cy.get(id.title).should('have.text', 'Deal ID');
      cy.get(id.input).should('have.value', adgpID).and('be.enabled');
    });
  });
  context('Edit Location', function() {
    it('Location is correctly shows the value that user set before and editable', function() {
      const loc = this.targeting.tarSet.location;

      cy.get(loc.title).should('have.text', 'Targeting Location');
      cy.get(loc.preview.region).then(() => {
        cy.get(loc.preview.title).should('have.text', 'Selected Location');
        cy.get(loc.preview.content).find('p').eq(0).should('have.text', `Latitude - ${this.lat}°N`);
        cy.get(loc.preview.content).find('p').eq(1).should('have.text', `Longitude - ${this.lon}°E `);
        cy.get(loc.preview.content).find('p').eq(2).should('have.text', `Radius - ${this.rad}km`);
      });

      cy.get(loc.preview.editBtn).click();
      cy.get(loc.map.content).should('exist');
    });
  });
  context('Edit Minimum Viewability', function() {
    it('Viewability is correctly shows the value that user set before and editable', function() {
      const view = this.targeting.tarSet.viewability;

      cy.get(view.title).should('have.text', 'Minimum Viewability');
      cy.get(view.selector).find('input').should('be.enabled');
      cy.get(view.selector).find(`input[title="${viewPer}"]`).should('exist');
    });
  });
  context('Edit Exchange', function() {
    it('Exchange is correctly shows the value that user set before and editable', function() {
      const ex = this.targeting.tarSet.exchange;

      cy.get(ex.title).should('have.text', 'Block Exchange');
      cy.get(ex.checkbox).find('label input').should('be.enabled');
      cy.get(ex.checkbox).find('label input').eq(0).should('be.checked');
    });
  });
  context('Edit Handset', function() {
    it('Handset is correctly shows the value that user set before and editable', function() {
      const handset = this.targeting.tarSet.handset;

      cy.get(handset.deviceType.title).should('have.text', 'Device Type');
      cy.get(handset.trafficType.title).should('have.text', 'Traffic Type');
      cy.get(handset.osType.title).should('have.text', 'Handset OS');
      cy.get(handset.brand.title).should('have.text', 'Handset Brand');

      cy.get(handset.deviceType.radio).find('label input').should('be.enabled');
      cy.get(handset.trafficType.radio).find('label input').should('be.enabled');
      cy.get(handset.osType.checkbox).find('label input').should('be.enabled');

      cy.get(handset.deviceType.radio).find('label input').eq(2).should('be.checked');
      cy.get(handset.trafficType.radio).find('label input').eq(0).should('be.checked');
      cy.get(handset.osType.checkbox).find('label input').eq(0).should('be.checked');
      cy.get(handset.brand.preview.chip).should('have.text', selectBrand);

      cy.get(handset.brand.preview.editBtn).click();
      cy.get(handset.brand.listbox.panel).should('exist');
    });
  });
  context('Edit Audience', function() {
    it('Audience value is correctly shows the value that user set before and editable', function() {
      const aud = this.targeting.tarSet.audience;

      cy.get(aud.title).should('have.text', 'Audience Targeted');
      cy.get(aud.preview.chip).eq(0).should('have.text', includeAud);
      cy.get(aud.preview.chip).eq(1).should('have.text', excludeAud);

      cy.get(aud.preview.editBtn).click();
      cy.get(aud.listbox.panel).should('exist');
    });
  });
  context('Edit Publisher', function() {
    it('Publisher value is correctly shows the value that user set before and editable', function() {
      const pub = this.targeting.tarSet.publisher;

      cy.get(pub.title).should('have.text', 'Publisher Targeting');
      cy.get(pub.specified.inputChip).should('have.length', 100);
      cy.get(pub.specified.title).should('have.text', 'Specified Publisher (100)');
    });
  });
  context('Click "OK" button after editing', function() {
    it('Popup a message "Success Edit Targeting", and the settings are updated', function() {
      const tarSet = this.targeting.tarSet;
      const list = this.targeting.pageList;
      const editName = 'Edit Targeting_edited';
      const editCountry = 'Taiwan';
      const editCarrier = '[IDN] Indosat';
      const editView = '0%';

      cy.get(tarSet.name.input).clear();
      cy.get(tarSet.name.input).type(editName);

      cy.get(tarSet.time.picker).find('aside').eq(0).prevAll('label').click({ multiple:true });
      cy.get(tarSet.country.selector).click();
      cy.get(tarSet.country.menu).find(`label[title="${editCountry}"]`).click();
      cy.get(tarSet.carrier.cludeSelector).click();
      cy.get(tarSet.carrier.menu).find('div[title="Exclude"]').click();
      cy.get(tarSet.carrier.carSelector).click();
      cy.get(tarSet.carrier.menu).find(`div[title="${editCarrier}"]`).click();

      cy.get(tarSet.carrier.carSelector).click();
      cy.get(tarSet.dealID.input).clear();

      cy.get(tarSet.location.preview.deleteBtn).click();

      cy.get(tarSet.viewability.selector).click();
      cy.get(tarSet.viewability.menu).find(`label[title="${editView}"]`).click();

      cy.get(tarSet.exchange.checkbox).find('label input').eq(0).uncheck({ force:true });
      cy.get(tarSet.exchange.checkbox).find('label input').eq(1).check({ force:true });

      cy.get(tarSet.handset.deviceType.radio).find('label input').eq(0).check({ force: true });
      cy.get(tarSet.audience.preview.deleteBtn).click();

      cy.get(tarSet.publisher.switchBtn).click();
      cy.get(tarSet.submitBtn).click();
      cy.get(tarSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(tarSet.successMsg).should('exist').and('have.text', 'SuccessEdit Targeting');

      cy.get(list.table).then(() => {
        cy.get(list.nameTd).eq(0).should('have.text', editName);
        cy.get(list.createByTd).eq(0).should('have.text', 'AutoTest');
        cy.get(list.modificationTd).eq(0).should('have.text', Cypress.dayjs().format('DD-MMM-YYYY'));
      });

      cy.get(this.targeting.editHref).eq(0).click();
      cy.get(tarSet.name.input).should('have.value', editName);

      cy.get(tarSet.time.info).should('have.text', '00:00 - 24:00');
      cy.get(tarSet.country.selector).find(`input[title="${editCountry}"]`).should('exist');
      cy.get(tarSet.province.preview.section).should('not.exist');
      cy.get(tarSet.carrier.cludeSelector).find('span[title="Exclude"]').should('exist');
      cy.get(tarSet.carrier.chip).should('exist').and('have.text', editCarrier);
      cy.get(tarSet.dealID.input).should('be.empty');
      cy.get(tarSet.location.preview.region).should('not.exist');
      cy.get(tarSet.viewability.selector).find(`input[title="${editView}"]`).should('exist');
      cy.get(tarSet.exchange.checkbox).find('label input').eq(0).should('not.be.checked');
      cy.get(tarSet.exchange.checkbox).find('label input').eq(1).should('be.checked');
      cy.get(tarSet.handset.deviceType.radio).find('label input').eq(0).should('be.checked');
      cy.get(tarSet.handset.brand.preview.section).should('not.exist');
      cy.get(tarSet.audience.preview.section).should('not.exist');
      cy.get(tarSet.publisher.specified.section).should('not.exist');
    });
  });
  context('Click "OK" button without typing targeting name', function() {
    it('Popup a error message: "Fill Error in the form"', function() {
      const tarSet = this.targeting.tarSet;

      cy.get(tarSet.name.input).clear();
      cy.get(tarSet.name.errorStatus).should('exist');
      cy.get(tarSet.name.errorMsg).should('have.text', 'Is required');
      cy.get(tarSet.submitBtn).click();

      cy.get(tarSet.drawer, { timeout:10000 }).should('exist');
      cy.get(tarSet.errorMsg).should('exist').and('have.text', 'Fill Error in the form');
    });
  });
});