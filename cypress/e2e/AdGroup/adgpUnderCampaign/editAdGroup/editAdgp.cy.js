describe('Edit AdGroup', () => {
  const campName = 'Edit AdGroup under campaign';
  const budget = '10';
  const adgpName = 'Edit AdGroup';
  const adgpBudget = '10';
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
    cy.fixture('adgpSelector.json').then((adgp) => {
      this.adgp = adgp;

      cy.visit(this.adgpURL);
      cy.get(adgp.addBtn).click();
      cy.get(adgp.adgpSet.name.input).type(adgpName);
      cy.get(adgp.adgpSet.dailyBudget.input).type(adgpBudget);
      cy.get(adgp.adgpSet.bidPrice.input).type(adgpBudget);
      cy.get(adgp.adgpSet.bidder.input).type(adgpBudget);

      cy.get(adgp.adgpSet.creative.button).click();
      cy.get(adgp.adgpSet.creative.listbox.type.image).click();
      cy.get(adgp.adgpSet.creative.listbox.label).find('input').eq(0).check({ force:true });
      cy.get(adgp.adgpSet.creative.listbox.label).find('span[class="ght-checkbox-children"]').eq(0).invoke('text').as('imageText');
      cy.get(adgp.adgpSet.creative.listbox.submitBtn).click();

      cy.get(adgp.adgpSet.time.picker).find('aside').eq(0).prevAll('label').click({ multiple:true });

      cy.get(adgp.adgpSet.country.selector).click();
      cy.get(adgp.adgpSet.country.menu).find(`label[title="${selectCountry}"]`).click();

      cy.get(adgp.adgpSet.province.button).click();
      cy.get(adgp.adgpSet.province.listbox.label).contains('Bali').prev().find('input').check({ force:true });
      cy.get(adgp.adgpSet.province.listbox.submitBtn).click();

      cy.get(adgp.adgpSet.carrier.cludeSelector).click();
      cy.get(adgp.adgpSet.carrier.menu).find('div[title="Include"]').click();
      cy.get(adgp.adgpSet.carrier.carSelector).find('input').should('be.enabled');
      cy.get(adgp.adgpSet.carrier.carSelector).click();
      cy.get(adgp.adgpSet.carrier.menu).find(`div[title="${selectCarrier}"]`).click();

      cy.get(adgp.adgpSet.drawerTitle).click();
      cy.get(adgp.adgpSet.dealID.input).type(adgpID);

      cy.get(adgp.adgpSet.location.btn).click();
      cy.get(adgp.adgpSet.location.map.lat).invoke('attr', 'value').as('lat');
      cy.get(adgp.adgpSet.location.map.lon).invoke('attr', 'value').as('lon');
      cy.get(adgp.adgpSet.location.map.radius).invoke('attr', 'value').as('rad');
      cy.get(adgp.adgpSet.location.map.submit).click();

      cy.get(adgp.adgpSet.viewability.selector).click();
      cy.get(adgp.adgpSet.viewability.menu).find(`label[title="${viewPer}"]`).click();

      cy.get(adgp.adgpSet.exchange.checkbox).find('label input').eq(0).check({ force:true });

      cy.get(adgp.adgpSet.handset.deviceType.radio).find('label input').eq(2).check({ force: true });
      cy.get(adgp.adgpSet.handset.osType.checkbox).find('label input').should('be.enabled').and('be.checked');
      cy.get(adgp.adgpSet.handset.osType.checkbox).find('label input').eq(1).uncheck({ force: true });
      cy.get(adgp.adgpSet.handset.osType.checkbox).find('label input').eq(2).uncheck({ force: true });
      cy.get(adgp.adgpSet.handset.osType.checkbox).find('label input').eq(3).uncheck({ force: true });
      cy.get(adgp.adgpSet.handset.brand.button).click();
      cy.get(adgp.adgpSet.handset.brand.listbox.label).contains(selectBrand).prev().find('input').check({ force:true });
      cy.get(adgp.adgpSet.handset.brand.listbox.submitBtn).click();

      cy.get(adgp.adgpSet.audience.button).click();
      cy.get(adgp.adgpSet.audience.listbox.item).find('div').contains(includeAud).nextAll('strong').contains('Included').click();
      cy.get(adgp.adgpSet.audience.listbox.item).find('div').contains(excludeAud).nextAll('strong').contains('Excluded').click();
      cy.get(adgp.adgpSet.audience.listbox.submitBtn).click();

      cy.get(adgp.adgpSet.publisher.switchBtn).click();
      cy.get(adgp.adgpSet.publisher.specified.uploadInput).selectFile(pubFile, { force:true });
      cy.get(adgp.adgpSet.publisher.specified.inputChip).should('have.length', 100);

      cy.get(adgp.adgpSet.submitBtn).click();
      cy.get(adgp.adgpSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adgp.adgpSet.successMsg).should('exist').and('have.text', 'SuccessAdd Adgroup');
    });
  });
  beforeEach(function() {
    cy.visit(this.adgpURL);
    cy.get(this.adgp.editHref).click();
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Click "Edit" button under Adgroup name', function() {
    it('Should be open "Edit Adgroup" drawer', function() {
      const adgp = this.adgp.adgpSet;

      cy.get(adgp.drawer).should('exist');
      cy.get(adgp.drawerTitle).should('have.text', 'Edit Adgroup');
    });
  });
  context('Edit Adgroup name', function() {
    it('Name is correctly shows the value that user set before and editable', function() {
      const name = this.adgp.adgpSet.name;

      cy.get(name.title).should('have.text', 'AdGroup Name');
      cy.get(name.input).should('have.value', adgpName).and('be.enabled');
    });
  });
  context('Edit Campaign name', function() {
    it('Set the current Campaign as deafult and the field is disabled', function() {
      const camp = this.adgp.adgpSet.camp;

      cy.get(camp.title).should('have.text', 'Campaign');
      cy.get(camp.input).should('have.attr', 'value', campName).and('be.disabled');
    });
  });
  context('Edit Creatives', function() {
    it('Creatives are correctly shows the value that user set before and editable', function() {
      const cre = this.adgp.adgpSet.creative;
      const img = this.imageText.substring(0, this.imageText.indexOf('(') - 1);
      const imageSize = `${this.imageText.substring(this.imageText.indexOf('(') + 1, this.imageText.indexOf('x'))} x ${this.imageText.substring(this.imageText.indexOf('x') + 1, this.imageText.indexOf(')'))}`;

      cy.get(cre.title).should('have.text', 'Creatives');
      cy.get(cre.preview.section).then(() => {
        cy.get(cre.preview.creative).find('div[role="document"]').should('have.text', img + imageSize);
      });

      cy.get(cre.preview.editBtn).click();
      cy.get(cre.listbox.panel).should('exist');
    });
  });
  context('Edit Daily Budget', function() {
    it('Budget is correctly shows the value that user set before and editable', function() {
      const budget = this.adgp.adgpSet.dailyBudget;

      cy.get(budget.title).should('have.text', 'Daily Budget');
      cy.get(budget.input).should('have.value', adgpBudget).and('be.enabled');
    });
  });
  context('Edit Bid Price Limit (Max CPM)', function() {
    it('Price is correctly shows the value that user set before and editable', function() {
      const price = this.adgp.adgpSet.bidPrice;

      cy.get(price.title).should('have.text', 'Bid Price Limit (Max CPM)');
      cy.get(price.input).should('have.value', adgpBudget).and('be.enabled');
    });
  });
  context('Edit Optimization', function() {
    it('Bidder and Price are correctly shows the value that user set before and editable', function() {
      const bid = this.adgp.adgpSet.bidder;

      cy.get(bid.title).should('have.text', 'Optimization');
      cy.get(bid.selector).find('input').should('have.attr', 'value', 'CPC');
      cy.get(bid.input).should('have.value', adgpBudget).and('be.enabled');
    });
  });
  context('Edit Targeting Name', function() {
    it('Selector is null', function() {
      const tar = this.adgp.adgpSet.targetingList;

      cy.get(tar.title).should('have.text', 'Targeting Name');
      cy.get(tar.selector).find('input').should('have.attr', 'placeholder', 'Search Targeting').and('be.enabled');
    });
  });
  context('Edit Targeting Time', function() {
    it('Time picker is correctly shows the value that user set before and editable', function() {
      const time = this.adgp.adgpSet.time;

      cy.get(time.title).should('have.text', 'Targeting Time');
      cy.get(time.picker).find('label>input').should('be.enabled');
      cy.get(time.info).should('have.text', '12:00 - 24:00');
    });
  });
  context('Edit Country', function() {
    it('Country is correctly shows the value that user set before and editable', function() {
      const country = this.adgp.adgpSet.country;

      cy.get(country.title).should('have.text', 'Country');
      cy.get(country.selector).find('input').should('have.attr', 'title', selectCountry).and('be.enabled');
    });
  });
  context('Edit Province', function() {
    it('Province is correctly shows the value that user set before and editable', function() {
      const province = this.adgp.adgpSet.province;

      cy.get(province.title).should('have.text', 'Province');
      cy.get(province.preview.chip).should('have.text', 'Bali');

      cy.get(province.preview.editBtn).click();
      cy.get(province.listbox.panel).should('exist');
    });
  });
  context('Edit Carrier', function() {
    it('Carrier is correctly shows the value that user set before and editable', function() {
      const carrier = this.adgp.adgpSet.carrier;

      cy.get(carrier.title).should('have.text', 'Carrier');
      cy.get(carrier.cludeSelector).find('input').should('be.enabled');
      cy.get(carrier.carSelector).find('input').should('be.enabled');

      cy.get(carrier.cludeSelector).find('span[title="Include"]').should('exist');
      cy.get(carrier.chip).should('exist').and('have.text', selectCarrier);
    });
  });
  context('Edit Deal ID', function() {
    it('ID is correctly shows the value that user set before and editable', function() {
      const id = this.adgp.adgpSet.dealID;

      cy.get(id.title).should('have.text', 'Deal ID');
      cy.get(id.input).should('have.value', adgpID).and('be.enabled');
    });
  });
  context('Edit Location', function() {
    it('Location is correctly shows the value that user set before and editable', function() {
      const loc = this.adgp.adgpSet.location;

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
      const view = this.adgp.adgpSet.viewability;

      cy.get(view.title).should('have.text', 'Minimum Viewability');
      cy.get(view.selector).find('input').should('have.attr', 'value', viewPer).and('be.enabled');
    });
  });
  context('Edit Exchange', function() {
    it('Exchange is correctly shows the value that user set before and editable', function() {
      const ex = this.adgp.adgpSet.exchange;

      cy.get(ex.title).should('have.text', 'Block Exchange');
      cy.get(ex.checkbox).find('label input').should('be.enabled');
      cy.get(ex.checkbox).find('label input').eq(0).should('be.checked');
    });
  });
  context('Edit Handset', function() {
    it('Handset is correctly shows the value that user set before and editable', function() {
      const handset = this.adgp.adgpSet.handset;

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
      const aud = this.adgp.adgpSet.audience;

      cy.get(aud.title).should('have.text', 'Audience Targeted');
      cy.get(aud.preview.chip).eq(0).should('have.text', includeAud);
      cy.get(aud.preview.chip).eq(1).should('have.text', excludeAud);

      cy.get(aud.preview.editBtn).click();
      cy.get(aud.listbox.panel).should('exist');
    });
  });
  context('Edit Publisher', function() {
    it('Publisher value is correctly shows the value that user set before and editable', function() {
      const pub = this.adgp.adgpSet.publisher;

      cy.get(pub.title).should('have.text', 'Publisher Targeting');
      cy.get(pub.specified.inputChip).should('have.length', 100);
      cy.get(pub.specified.title).should('have.text', 'Specified Publisher (100)');
    });
  });
  context('Verify "Save as New Targeting List"', function() {
    it('The field is exist and checkbox is disabled', function() {
      const saveTa = this.adgp.adgpSet.saveTargeting;
      cy.get(saveTa.title).should('have.text', 'Save as New Targeting List');

      cy.get(saveTa.text).should('have.text', 'Save and Update Current Items in the Targeting Template List.');
      cy.get(saveTa.checkbox).should('be.disabled');
    });
  });
  context('Click "OK" button after editing', function() {
    it('Popup a message "Success Edit AdGroup", and the settings are updated', function() {
      const adgpSet = this.adgp.adgpSet;
      const list = this.adgp.pageList;
      const editName = 'After editing AdGroup';
      const editBudget = '5';
      const editCountry = 'Taiwan';
      const editCarrier = '[IDN] Indosat';
      const editView = '0%';

      cy.get(adgpSet.name.input).clear();
      cy.get(adgpSet.name.input).type(editName);
      cy.get(adgpSet.dailyBudget.input).clear({ force:true });
      cy.get(adgpSet.dailyBudget.input).type(editBudget);
      cy.get(adgpSet.bidPrice.input).clear({ force:true });
      cy.get(adgpSet.bidPrice.input).type(editBudget);
      cy.get(adgpSet.bidder.selector).click();
      cy.get(adgpSet.bidder.menu.impression).click();
      cy.get(adgpSet.bidder.input).type(editBudget);

      cy.get(adgpSet.creative.preview.deleteBtn).click();

      cy.get(adgpSet.time.picker).find('aside').eq(0).prevAll('label').click({ multiple:true });

      cy.get(adgpSet.country.selector).click();
      cy.get(adgpSet.country.menu).find(`label[title="${editCountry}"]`).click();

      cy.get(adgpSet.carrier.cludeSelector).click();
      cy.get(adgpSet.carrier.menu).find('div[title="Exclude"]').click();
      cy.get(adgpSet.carrier.carSelector).click();
      cy.get(adgpSet.carrier.menu).find(`div[title="${editCarrier}"]`).click();

      cy.get(adgpSet.carrier.carSelector).click();
      cy.get(adgpSet.dealID.input).clear();

      cy.get(adgpSet.location.preview.deleteBtn).click();

      cy.get(adgpSet.viewability.selector).click();
      cy.get(adgpSet.viewability.menu).find(`label[title="${editView}"]`).click();

      cy.get(adgpSet.exchange.checkbox).find('label input').eq(0).uncheck({ force:true });
      cy.get(adgpSet.exchange.checkbox).find('label input').eq(1).check({ force:true });

      cy.get(adgpSet.handset.deviceType.radio).find('label input').eq(0).check({ force: true });

      cy.get(adgpSet.audience.preview.deleteBtn).click();

      cy.get(adgpSet.publisher.switchBtn).click();
      cy.get(adgpSet.submitBtn).click();
      cy.get(adgpSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adgpSet.successMsg).should('exist').and('have.text', 'SuccessEdit Adgroup');

      cy.get(list.table).then(($table) => {
        cy.get($table).find(`tr:first-child>${list.nameTd}`).should('have.text', editName);
        cy.get($table).find(`tr:first-child>${list.statusTd}`).should('have.text', 'Campaign Off');
        cy.get($table).find(`tr:first-child>${list.actionTd}`).should('have.attr', 'aria-checked', 'false');
        cy.get($table).find(`tr:first-child>${list.optimizationTd}`).should('have.text', 'Impression');
        cy.get($table).find(`tr:first-child>${list.spendingStateTd} span`).eq(0).should('have.text', 'No Spend');
        cy.get($table).find(`tr:first-child>${list.spendingStateTd} div[class*='progress_detail']`).eq(0).should('have.text', `$0 / $${editBudget}`);
        cy.get($table).find(`tr:first-child>${list.dailyBudgetTd}`).should('have.text', `$${editBudget}`);
      });

      cy.visit(this.adgpURL);
      cy.get(this.adgp.editHref).click({ force:true });
      cy.get(adgpSet.name.input).should('have.value', editName);
      cy.get(adgpSet.dailyBudget.input).should('have.value', editBudget);
      cy.get(adgpSet.bidPrice.input).should('have.value', editBudget);
      cy.get(adgpSet.bidder.selector).find('input').should('have.attr', 'value', 'Impression');
      cy.get(adgpSet.bidder.input).should('have.value', editBudget);

      cy.get(adgpSet.time.info).should('have.text', '00:00 - 24:00');
      cy.get(adgpSet.country.selector).find(`input[title="${editCountry}"]`).should('exist');
      cy.get(adgpSet.province.preview.section).should('not.exist');
      cy.get(adgpSet.carrier.cludeSelector).find('span[title="Exclude"]').should('exist');
      cy.get(adgpSet.carrier.chip).should('exist').and('have.text', editCarrier);
      cy.get(adgpSet.dealID.input).should('be.empty');
      cy.get(adgpSet.location.preview.region).should('not.exist');
      cy.get(adgpSet.viewability.selector).find(`input[title="${editView}"]`).should('exist');
      cy.get(adgpSet.exchange.checkbox).find('label input').eq(0).should('not.be.checked');
      cy.get(adgpSet.exchange.checkbox).find('label input').eq(1).should('be.checked');
      cy.get(adgpSet.handset.deviceType.radio).find('label input').eq(0).should('be.checked');
      cy.get(adgpSet.handset.brand.preview.section).should('not.exist');
      cy.get(adgpSet.audience.preview.section).should('not.exist');
      cy.get(adgpSet.publisher.specified.section).should('not.exist');
    });
  });
});