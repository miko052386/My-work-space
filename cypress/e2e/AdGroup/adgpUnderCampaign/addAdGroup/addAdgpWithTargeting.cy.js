describe('New ad group with targeting', () => {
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
    cy.fixture('targetingSelector.json').as('targeting');
  });
  beforeEach(function() {
    cy.visit(this.adgpURL);
    cy.get(this.adgp.addBtn).click();
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Click Targeting List', function() {
    it('Drop down menu with all targeting lists', function() {
      const name = this.adgp.adgpSet.targetingList;
      const tar = this.targeting.pageList;
      const list = [];

      cy.visit(this.path.targeting);
      cy.get(tar.table).should('be.visible');
      cy.get(tar.loading).should('not.exist');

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
            cy.get(name.title).should('have.text', 'Targeting Name');
            cy.get(name.selector).find('input').should('have.attr', 'placeholder', 'Search Targeting');
            cy.get(name.selector).click();
            cy.get(name.menu).then((menu) => {
              for (let arrlen = 0; arrlen < list.length; arrlen++) {
                cy.get(menu).find(`label[title="${list[arrlen]}"]`).should('be.visible');
              }
            });
          });
        } else {
          cy.visit(this.adgpURL);
          cy.get(this.adgp.addBtn).click();
          cy.get(name.title).should('have.text', 'Targeting Name');
          cy.get(name.selector).find('input').should('have.text', 'placeholder', 'Search Targeting');
          cy.get(name.selector).click();
          cy.get(name.menu).then((menu) => {
            for (let arrlen = list.length; arrlen >= 0; arrlen--) {
              cy.get(menu).find('div[class$="ant-empty-normal"]').should('be.visible');
            }
          });
        }
      });
    });
  });
  context('Verify Targeting Time', function() {
    it('All time is checked as default', function() {
      const time = this.adgp.adgpSet.time;

      cy.get(time.title).should('have.text', 'Targeting Time');
      cy.get(time.picker).find('label>span').should('have.css', 'background-color', 'rgb(186, 242, 121)');
      cy.get(time.info).should('have.text', '00:00 - 24:00');
    });
    it('Uncheck "AM" time, "AM" time is unchecked', function() {
      const time = this.adgp.adgpSet.time;

      cy.get(time.picker).find('aside').eq(0).prevAll('label').click({ multiple:true });
      cy.get(time.picker).find('aside').eq(0).prevAll('label').find('span').should('have.css', 'background-color', 'rgb(242, 242, 242)');
      cy.get(time.info).should('have.text', '12:00 - 24:00');
    });
  });
  context('Verify country', function() {
    it('Click selector, drop down country menu', function() {
      const country = this.adgp.adgpSet.country;
      const arr = ['Bangladesh', 'Hong Kong', 'Indonesia', 'Macao', 'Malaysia', 'Philippines', 'Singapore', 'Thailand', 'Taiwan', 'Viet Nam'];

      cy.get(country.title).should('have.text', 'Country');
      cy.get(country.selector).find('input').should('have.attr', 'placeholder', 'World wide Countries');
      cy.get(country.selector).click();

      cy.get(country.menu).then((menu) => {
        for (let i = 0; i < arr.length; i++) {
          cy.get(menu).find(`label[title="${arr[i]}"]`).should('be.exist');
        }
      });
    });
  });
  context('Verify province', function() {
    it('Select "Indonesia" country, targeting list should shows province setting', function() {
      const country = this.adgp.adgpSet.country;
      const province = this.adgp.adgpSet.province;

      cy.get(country.title).should('have.text', 'Country');
      cy.get(country.selector).click();
      cy.get(country.menu).find('label[title="Indonesia"]').click();

      cy.get(province.title).should('have.text', 'Province');
      cy.get(province.button).should('be.visible');
    });
    it('Click "+" button, open "Select Province" panel and includes 17 provinces', function() {
      const country = this.adgp.adgpSet.country;
      const province = this.adgp.adgpSet.province;
      const arr = ['Bali', 'Jambi', 'West Java', 'East Java', 'Jakarta', 'Central Java', 'Kalimantan', 'South Kalimantan', 'Lampung', 'West Nusa Tenggara', 'Riau', 'North Sulawesi', 'South Sulawesi', 'South Sumatra', 'North Sumatra', 'Special Region of Yogyakarta', 'Aceh'];

      cy.get(country.selector).click();
      cy.get(country.menu).find('label[title="Indonesia"]').click();
      cy.get(province.button).click();

      cy.get(province.listbox.panel).should('exist');
      cy.get(province.listbox.header).should('have.text', 'Select Province');

      cy.get(province.listbox.province).then((list) => {
        cy.get(list).find('b').should('have.text', 'Province (17)');
        for (let i = 0; i < arr.length; i++) {
          cy.get(list).find('span[class="ght-checkbox-children"]').eq(i).should('have.text', arr[i]);
        }
      });
    });
    it('Selected province on right side and province amount increases', function() {
      const country = this.adgp.adgpSet.country;
      const province = this.adgp.adgpSet.province;

      cy.get(country.selector).click();
      cy.get(country.menu).find('label[title="Indonesia"]').click();
      cy.get(province.button).click();

      cy.get(province.listbox.panel).should('exist');
      cy.get(province.listbox.selected).find('b').should('have.text', 'Select (0)');

      cy.get(province.listbox.label).contains('Bali').prev().find('input').check({ force:true });
      cy.get(province.listbox.selected).find('b').should('have.text', 'Select (1)');
      cy.get(province.listbox.chip).should('have.text', 'Bali');
    });
    it('Selected province and submit, selected province should be shown on preview', function() {
      const country = this.adgp.adgpSet.country;
      const province = this.adgp.adgpSet.province;
      const pre = this.adgp.adgpSet.province.preview;

      cy.get(country.selector).click();
      cy.get(country.menu).find('label[title="Indonesia"]').click();
      cy.get(province.button).click();
      cy.get(province.listbox.label).contains('Bali').prev().find('input').check({ force:true });
      cy.get(province.listbox.submitBtn).click();

      cy.get(pre.section).should('exist');
      cy.get(pre.title).should('have.text', 'Selected Province (1)');
      cy.get(pre.chip).should('have.text', 'Bali');
    });
  });
  context('Click selected province on preview', function() {
    it('Selected province is removed', function() {
      const country = this.adgp.adgpSet.country;
      const province = this.adgp.adgpSet.province;
      const pre = this.adgp.adgpSet.province.preview;

      cy.get(country.selector).click();
      cy.get(country.menu).find('label[title="Indonesia"]').click();
      cy.get(province.button).click();
      cy.get(province.listbox.label).contains('Bali').prev().find('input').check({ force:true });
      cy.get(province.listbox.label).contains('Jambi').prev().find('input').check({ force:true });
      cy.get(province.listbox.submitBtn).click();

      cy.get(pre.section).should('exist');
      cy.get(pre.title).should('have.text', 'Selected Province (2)');
      cy.get(pre.close).eq(0).click();

      cy.get(pre.title).should('have.text', 'Selected Province (1)');
      cy.get(pre.chip).should('have.length', 1).and('have.text', 'Jambi');
    });
  });
  context('Edit selected province', function() {
    it('Click "Edit" button, open "Select Province" panel and remains selected province', function() {
      const country = this.adgp.adgpSet.country;
      const province = this.adgp.adgpSet.province;
      const pre = this.adgp.adgpSet.province.preview;

      cy.get(country.selector).click();
      cy.get(country.menu).find('label[title="Indonesia"]').click();
      cy.get(province.button).click();
      cy.get(province.listbox.label).contains('Bali').prev().find('input').check({ force:true });
      cy.get(province.listbox.submitBtn).click();

      cy.get(pre.section).should('exist');
      cy.get(pre.editBtn).click();
      cy.get(province.listbox.panel).should('exist');
      cy.get(province.listbox.chip).should('have.text', 'Bali');
    });
    it('Click "x" icon on selected province and submit, the province is removed and amount decrease', function() {
      const country = this.adgp.adgpSet.country;
      const province = this.adgp.adgpSet.province;
      const pre = this.adgp.adgpSet.province.preview;

      cy.get(country.selector).click();
      cy.get(country.menu).find('label[title="Indonesia"]').click();
      cy.get(province.button).click();
      cy.get(province.listbox.label).contains('Bali').prev().find('input').check({ force:true });
      cy.get(province.listbox.label).contains('Jambi').prev().find('input').check({ force:true });
      cy.get(province.listbox.selected).find('b').should('have.text', 'Select (2)');
      cy.get(province.listbox.submitBtn).click();

      cy.get(pre.section).should('exist');
      cy.get(pre.title).should('have.text', 'Selected Province (2)');
      cy.get(pre.editBtn).click();

      cy.get(province.listbox.chipClose).eq(0).click();
      cy.get(province.listbox.chip).should('have.length', 1).and('have.text', 'Jambi');
      cy.get(province.listbox.selected).find('b').should('have.text', 'Select (1)');
      cy.get(province.listbox.submitBtn).click();

      cy.get(pre.title).should('have.text', 'Selected Province (1)');
      cy.get(pre.chip).should('have.length', 1).and('have.text', 'Jambi');
    });
  });
  context('Delete selected provinces', function() {
    it('Click "Delete" button, all selected provinces and preview section are removed', function() {
      const country = this.adgp.adgpSet.country;
      const province = this.adgp.adgpSet.province;
      const pre = this.adgp.adgpSet.province.preview;

      cy.get(country.selector).click();
      cy.get(country.menu).find('label[title="Indonesia"]').click();
      cy.get(province.button).click();
      cy.get(province.listbox.label).contains('Bali').prev().find('input').check({ force:true });
      cy.get(province.listbox.label).contains('Jambi').prev().find('input').check({ force:true });
      cy.get(province.listbox.selected).find('b').should('have.text', 'Select (2)');
      cy.get(province.listbox.submitBtn).click();

      cy.get(pre.section).should('exist');
      cy.get(pre.deleteBtn).click();
      cy.get(pre.section).should('not.exist');
    });
  });
  context('Verify Carrier', function() {
    it('If no select include/exclude, carrier selector is disabled', function() {
      const car = this.adgp.adgpSet.carrier;

      cy.get(car.title).should('have.text', 'Carrier');
      cy.get(car.carSelector).find('input').should('be.disabled');
    });
    it('Selector include/exclude and click carrier selector, dropdown menu contains carrier', function() {
      const car = this.adgp.adgpSet.carrier;
      const clude = ['Include', 'Exclude'];
      const menu = ['[TWN] CHT', '[TWN] TWM', '[TWN] FET', '[IDN] Telekomunikasi', '[IDN] Indosat', '[IDN] Tri Indonesia', '[IDN] XL', '[IDN] Smart'];

      cy.get(car.cludeSelector).click();
      cy.wrap(clude).each((c) => {
        cy.get(car.menu).find(`div[title="${c}"]`).should('exist');
      });

      cy.get(car.menu).find('div[title="Include"]').click();
      cy.get(car.carSelector).find('input').should('be.enabled');

      cy.get(car.carSelector).click();
      cy.wrap(menu).each((m) => {
        cy.get(car.menu).eq(1).find(`div[title="${m}"]`).should('exist');
      });
    });
    it('Carrier as a chip after selecting', function() {
      const car = this.adgp.adgpSet.carrier;

      cy.get(car.cludeSelector).click();
      cy.get(car.menu).find('div[title="Include"]').click();

      cy.get(car.carSelector).click();
      cy.get(car.menu).eq(1).find('div[title="[TWN] CHT"]').click();

      cy.get(car.chip).should('exist').and('have.text', '[TWN] CHT');
    });
    it('Click "x" on chip , the chip will be removed', function() {
      const car = this.adgp.adgpSet.carrier;

      cy.get(car.cludeSelector).click();
      cy.get(car.menu).find('div[title="Include"]').click();

      cy.get(car.carSelector).click();
      cy.get(car.menu).eq(1).find('div[title="[TWN] CHT"]').click();

      cy.get(car.chipClose).click();
      cy.get(car.chip).should('not.exist');
    });
  });
  context('Input Deal ID', function() {
    it('ID should be able to input', function() {
      const id = this.adgp.adgpSet.dealID;

      cy.get(id.title).should('have.text', 'Deal ID');
      cy.get(id.input).should('have.attr', 'placeholder', 'ID').type('Test123').then(($el) => {
        expect($el).to.have.value('Test123');
      });
    });
  });
  context('Verify Location', function() {
    it('Click button, open the map', function() {
      const loc = this.adgp.adgpSet.location;

      cy.get(loc.title).should('have.text', 'Targeting Location');
      cy.get(loc.btn).should('have.text', 'Drop a pin on the map');

      cy.get(loc.btn).click();
      cy.get(loc.map.content).should('exist');
    });
    it('Search province of Taiwan, dropdown menu contains search result', function() {
      const loc = this.adgp.adgpSet.location;
      const taipei = 'Taipei';

      cy.get(loc.btn).click();
      cy.get(loc.map.content).should('exist');
      cy.get(loc.map.searchBar).should('have.attr', 'placeholder', 'Search map (only Taiwan)');
      cy.get(loc.map.searchBar).type(taipei);
      cy.get(loc.map.searchMenu).find('label').invoke('text').should('include', taipei);

      cy.get(loc.map.searchMenu).find('label').eq(0).click();
      cy.get(loc.map.searchBar).invoke('attr', 'value').should('include', taipei);
    });
    it.skip('Adjust lat and log, pin and path on the map will be followed', function() {
      const loc = this.adgp.adgpSet.location;

      cy.get(loc.btn).click();
      cy.get(loc.map.content).should('exist');

      cy.get(loc.map.pin).invoke('attr', 'style').as('pin');
      cy.get(loc.map.path).invoke('attr', 'd').as('path');

      cy.get(loc.map.content).then(() => {
        cy.get(loc.map.lat).clear();
        cy.get(loc.map.lat).type('25.1');
        cy.get(loc.map.lon).clear();
        cy.get(loc.map.lon).type('121.5');

        cy.get(loc.map.pin).invoke('attr', 'style').should('not.equal', this.pin);
        cy.get(loc.map.path).invoke('attr', 'd').should('not.equal', this.path);
      });
    });
    it.skip('Adjust radius, path on the map will be followed', function() {
      const loc = this.adgp.adgpSet.location;

      cy.get(loc.btn).click();
      cy.get(loc.map.content).should('exist');

      cy.get(loc.map.pin).invoke('attr', 'style').as('pin');
      cy.get(loc.map.path).invoke('attr', 'd').as('path');

      cy.get(loc.map.content).then(() => {
        cy.get(loc.map.radius).type('.5');

        cy.get(loc.map.pin).invoke('attr', 'style').should('equal', this.pin);
        cy.get(loc.map.path).invoke('attr', 'd').should('not.equal', this.path);
      });
    });
    it.skip('Click "zoom in" button, the map will zoom in', function() {
      const loc = this.adgp.adgpSet.location;

      cy.get(loc.btn).click();
      cy.get(loc.map.content).should('exist');

      cy.get(loc.map.zoom).invoke('attr', 'style').then((zoom) => {
        const scale = Number(zoom.split('scale')[1].trim().replace(/[();]/g, ''));

        cy.get(loc.map.inBtn).click();
        cy.get(loc.map.zoom).invoke('attr', 'style').should('include', `scale(${scale * 2})`);
      });
    });
    it.skip('Click "zoom out" button, the map will zoom out', function() {
      const loc = this.adgp.adgpSet.location;

      cy.get(loc.btn).click();
      cy.get(loc.map.content).should('exist');

      cy.get(loc.map.zoom).invoke('attr', 'style').then((zoom) => {
        const scale = Number(zoom.split('scale')[1].trim().replace(/[();]/g, ''));

        cy.get(loc.map.outBtn).click();
        cy.get(loc.map.zoom).invoke('attr', 'style').should('include', `scale(${scale / 2})`);
      });
    });
    it.skip('Click "target" button, the map will target the pin', function() {
      const loc = this.adgp.adgpSet.location;

      cy.get(loc.btn).click();
      cy.get(loc.map.content).should('exist');

      cy.get(loc.map.lat).clear();
      cy.get(loc.map.lat).type('26');

      cy.get(loc.map.path).should('have.attr', 'd', 'M0 0');
      cy.get(loc.map.targetBtn).click();
      cy.get(loc.map.path).invoke('attr', 'd').should('not.equal', 'M0 0');
    });
    it.skip('Click "reset" button, the map will reset before setting', function() {
      const loc = this.adgp.adgpSet.location;

      cy.get(loc.btn).click();
      cy.get(loc.map.content).should('exist');

      cy.get(loc.map.lat).invoke('attr', 'value').as('lat');
      cy.get(loc.map.lon).invoke('attr', 'value').as('lon');

      cy.get(loc.map.lat).clear();
      cy.get(loc.map.lat).type('26');
      cy.get(loc.map.lon).clear();
      cy.get(loc.map.lon).type('121');
      cy.get(loc.map.targetBtn).click();

      cy.get(loc.map.reset).click();
      cy.get(loc.map.path).then((path) => {
        cy.get(loc.map.lat).should('have.value', this.lat);
        cy.get(loc.map.lon).should('have.value', this.lon);
        cy.get(path).invoke('attr', 'd').should('not.equal', 'M0 0');
      });
    });
    it('Click "ok" button, location is shown on preview "Selected Location"', function() {
      const loc = this.adgp.adgpSet.location;

      cy.get(loc.btn).click();
      cy.get(loc.map.content).should('exist');

      cy.get(loc.map.lat).invoke('attr', 'value').as('lat');
      cy.get(loc.map.lon).invoke('attr', 'value').as('lon');
      cy.get(loc.map.radius).invoke('attr', 'value').as('rad');

      cy.get(loc.map.submit).click();
      cy.get(loc.btn).should('not.exist');
      cy.get(loc.preview.region).then(() => {
        cy.get(loc.preview.title).should('have.text', 'Selected Location');
        cy.get(loc.preview.content).find('p').eq(0).should('have.text', `Latitude - ${this.lat}°N`);
        cy.get(loc.preview.content).find('p').eq(1).should('have.text', `Longitude - ${this.lon}°E `);
        cy.get(loc.preview.content).find('p').eq(2).should('have.text', `Radius - ${this.rad}km`);
      });
    });
  });
  context('Edit Location', function() {
    it('Click "Edit" button, reopen map and remains location settings', function() {
      const loc = this.adgp.adgpSet.location;

      cy.get(loc.btn).click();
      cy.get(loc.map.content).should('exist');

      cy.get(loc.map.lat).invoke('attr', 'value').as('lat');
      cy.get(loc.map.lon).invoke('attr', 'value').as('lon');
      cy.get(loc.map.radius).invoke('attr', 'value').as('rad');

      cy.get(loc.map.submit).click();
      cy.get(loc.preview.region).should('exist');
      cy.get(loc.preview.editBtn).click();
      cy.get(loc.map.content).then(() => {
        cy.get(loc.map.lat).should('have.value', this.lat);
        cy.get(loc.map.lon).should('have.value', this.lon);
        cy.get(loc.map.radius).should('have.value', this.rad);
      });
    });
    it('Edit lat, lon, radius and submit, location is edited', function() {
      const loc = this.adgp.adgpSet.location;
      const lat = '25.1211';
      const lon = '121.1222';
      const rad = '5';

      cy.get(loc.btn).click();
      cy.get(loc.map.content).should('exist');
      cy.get(loc.map.submit).click();
      cy.get(loc.preview.region).should('exist');
      cy.get(loc.preview.editBtn).click();

      cy.get(loc.map.lat).invoke('val').its('length').then((len) => {
        for (let la = 0; la < len - 1; la++) {
          cy.get(loc.map.lat).type('{Backspace}');
        }
        cy.get(loc.map.lat).type(lat);
      });
      cy.get(loc.map.lon).invoke('val').its('length').then((len) => {
        for (let lo = 0; lo < len - 1; lo++) {
          cy.get(loc.map.lon).type('{Backspace}');
        }
        cy.get(loc.map.lon).type(lon);
      });
      cy.get(loc.map.radius).invoke('val').its('length').then((len) => {
        for (let r = 0; r < len; r++) {
          cy.get(loc.map.radius).type('{Backspace}');
        }
        cy.get(loc.map.radius).click();
        cy.get(loc.map.radius).type(rad);
      });
      cy.get(loc.map.submit).click();

      cy.get(loc.preview.region).then(() => {
        cy.get(loc.preview.title).should('have.text', 'Selected Location');
        cy.get(loc.preview.content).find('p').eq(0).should('have.text', `Latitude - ${lat}°N`);
        cy.get(loc.preview.content).find('p').eq(1).should('have.text', `Longitude - ${lon}°E `);
        cy.get(loc.preview.content).find('p').eq(2).should('have.text', `Radius - ${rad}km`);
      });
    });
  });
  context('Delete Location', function() {
    it('Click "Delete" button, location is removed', function() {
      const loc = this.adgp.adgpSet.location;

      cy.get(loc.btn).click();
      cy.get(loc.map.content).should('exist');
      cy.get(loc.map.submit).click();

      cy.get(loc.preview.region).should('exist');
      cy.get(loc.preview.deleteBtn).click();

      cy.get(loc.btn).should('exist');
      cy.get(loc.preview.region).should('not.exist');
    });
  });
  context('Verify Minimum Viewability', function() {
    it('Hover on info icon to show tooltip', function() {
      const view = this.adgp.adgpSet.viewability;

      cy.get(view.title).should('have.text', 'Minimum Viewability');
      cy.get(view.tooltip).trigger('mouseover');
      cy.get('div[class="ant-tooltip-inner"]').should('be.visible').and('have.text', 'Minimum viewability percentages are related to the least viewable each impression you bid on is likely to be.');
    });
    it('Click selector, dropdown menu contains 0%~100%', function() {
      const view = this.adgp.adgpSet.viewability;
      const percent = ['0%', '10%', '20%', '30%', '40%', '50%', '60%', '70%', '80%', '90%', '100%'];

      cy.get(view.selector).click();
      cy.wrap(percent).each((per, index) => {
        if (index > 1) {
          cy.get(view.menu).trigger('wheel', { deltaY:100 });
        }
        cy.get(view.menu).find(`label[title="${per}"]`).should('exist');
      });
    });
  });
  context('Verify Block Exchange', function() {
    it('"Smaato", "Double Click", "Dable" are all clickable', function() {
      const ex = this.adgp.adgpSet.exchange;

      cy.get(ex.title).should('have.text', 'Block Exchange');
      cy.get(ex.checkbox).find('label input').should('be.enabled');
      cy.get(ex.checkbox).find('label').eq(0).should('have.text', 'Smaato');
      cy.get(ex.checkbox).find('label').eq(1).should('have.text', 'Double Click');
      cy.get(ex.checkbox).find('label').eq(2).should('have.text', 'Dable');
    });
  });
});