describe('New ad group with Handset', () => {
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
  context('Verify device type', function() {
    it('It has "All", "PC", "Mobile" radio buttons', function() {
      const device = this.adgp.adgpSet.handset.deviceType;

      cy.get(device.title).should('have.text', 'Device Type');
      cy.get(device.radio).find('label').eq(0).should('have.text', 'All');
      cy.get(device.radio).find('label').eq(1).should('have.text', 'PC');
      cy.get(device.radio).find('label').eq(2).should('have.text', 'Mobile');
    });
  });
  context('Verify traffic type', function() {
    it('It has "All", "Web", "Application" radio buttons', function() {
      const traffic = this.adgp.adgpSet.handset.trafficType;

      cy.get(traffic.title).should('have.text', 'Traffic Type');
      cy.get(traffic.radio).find('label').eq(0).should('have.text', 'All');
      cy.get(traffic.radio).find('label').eq(1).should('have.text', 'Web');
      cy.get(traffic.radio).find('label').eq(2).should('have.text', 'Application');
    });
  });
  context('Verify Handset OS', function() {
    it('It has "Android", "Windows", "iOS", "Mac OS" checkboxes', function() {
      const os = this.adgp.adgpSet.handset.osType;

      cy.get(os.title).should('have.text', 'Handset OS');
      cy.get(os.checkbox).find('label').eq(0).should('have.text', 'Android');
      cy.get(os.checkbox).find('label').eq(1).should('have.text', 'Windows');
      cy.get(os.checkbox).find('label').eq(2).should('have.text', 'iOS');
      cy.get(os.checkbox).find('label').eq(3).should('have.text', 'Mac OS');
    });
  });
  context('Verify Handset Brand', function() {
    it('Hover on icon to show tooltip', function() {
      const brand = this.adgp.adgpSet.handset.brand;

      cy.get(brand.title).should('have.text', 'Handset Brand');
      cy.get(brand.tooltip).trigger('mouseover');
      cy.get('div[class="ant-tooltip-inner"]').should('be.visible').and('have.text', 'Handset brand targeting allows you to restrict the handset brand where your ads appear.');
    });
  });
  context('Verify Handset rules', function() {
    it('"All" of Device type is selected as default, Traffic type、OS、Handset Brand are disabled as default', function() {
      const device = this.adgp.adgpSet.handset.deviceType;
      const traffic = this.adgp.adgpSet.handset.trafficType;
      const os = this.adgp.adgpSet.handset.osType;
      const brand = this.adgp.adgpSet.handset.brand;

      cy.get(device.radio).find('label').eq(0).should('have.attr', 'aria-checked', 'true');
      cy.get(traffic.radio).find('label input').should('be.disabled');
      cy.get(os.checkbox).find('label input').should('be.disabled');
      cy.get(brand.button).should('be.disabled');
    });
    it('Select "PC" of Device type, Traffic type、OS、Handset Brand are disabled', function() {
      const device = this.adgp.adgpSet.handset.deviceType;
      const traffic = this.adgp.adgpSet.handset.trafficType;
      const os = this.adgp.adgpSet.handset.osType;
      const brand = this.adgp.adgpSet.handset.brand;

      cy.get(device.radio).find('label input').eq(1).check({ force: true });
      cy.get(traffic.radio).find('label input').should('be.disabled');
      cy.get(os.checkbox).find('label input').should('be.disabled');
      cy.get(brand.button).should('be.disabled');
    });
    it('Select "Mobile" of Device type, Traffic type、OS are editable', function() {
      const device = this.adgp.adgpSet.handset.deviceType;
      const traffic = this.adgp.adgpSet.handset.trafficType;
      const os = this.adgp.adgpSet.handset.osType;
      const brand = this.adgp.adgpSet.handset.brand;

      cy.get(device.radio).find('label input').eq(2).check({ force: true });
      cy.get(traffic.radio).find('label input').should('be.enabled');
      cy.get(os.checkbox).find('label input').should('be.enabled');
      cy.get(brand.button).should('be.disabled');
    });
    it('Select "All", "Web" of Traffic type, OS is editable', function() {
      const device = this.adgp.adgpSet.handset.deviceType;
      const traffic = this.adgp.adgpSet.handset.trafficType;
      const os = this.adgp.adgpSet.handset.osType;
      const brand = this.adgp.adgpSet.handset.brand;

      cy.get(device.radio).find('label input').eq(2).check({ force: true });
      cy.get(traffic.radio).find('label input').eq(0).should('be.checked');
      cy.get(os.checkbox).find('label input').should('be.enabled');
      cy.get(brand.button).should('be.disabled');

      cy.get(traffic.radio).find('label input').eq(1).check({ force: true });
      cy.get(os.checkbox).find('label input').should('be.enabled');
      cy.get(brand.button).should('be.disabled');
    });
    it('Select "Application" of Traffic type, only "Android"、"iOS" of OS can be editable', function() {
      const device = this.adgp.adgpSet.handset.deviceType;
      const traffic = this.adgp.adgpSet.handset.trafficType;
      const os = this.adgp.adgpSet.handset.osType;
      const brand = this.adgp.adgpSet.handset.brand;

      cy.get(device.radio).find('label input').eq(2).check({ force: true });
      cy.get(traffic.radio).find('label input').eq(2).check({ force: true });
      cy.get(os.checkbox).find('label input').eq(0).should('be.enabled').and('be.checked');
      cy.get(os.checkbox).find('label input').eq(1).should('be.disabled');
      cy.get(os.checkbox).find('label input').eq(2).should('be.enabled').and('be.checked');
      cy.get(os.checkbox).find('label input').eq(3).should('be.disabled');
      cy.get(brand.button).should('be.disabled');
    });
    it('Only select Android of OS, Handset brand "+" button can be clickable', function() {
      const device = this.adgp.adgpSet.handset.deviceType;
      const os = this.adgp.adgpSet.handset.osType;
      const brand = this.adgp.adgpSet.handset.brand;

      cy.get(device.radio).find('label input').eq(2).check({ force: true });
      cy.get(os.checkbox).find('label input').should('be.enabled').and('be.checked');
      cy.get(os.checkbox).find('label input').eq(1).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(2).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(3).uncheck({ force: true });
      cy.get(brand.button).should('be.enabled');
    });
  });
  context('Select Handset Brand', function() {
    it('Click "+" button, open "Select Brands" panel and includes 48 brands', function() {
      const device = this.adgp.adgpSet.handset.deviceType;
      const os = this.adgp.adgpSet.handset.osType;
      const brand = this.adgp.adgpSet.handset.brand;
      const arr = ['Acer', 'Advan', 'Alcatel', 'Alldocube', 'Android', 'Asus', 'Benco', 'Cat', 'Generic', 'Google', 'Gplus', 'Honor', 'Htc', 'Huawei', 'Infinix', 'Infocus', 'Itel', 'Karbonn', 'Koobee', 'Lava', 'Leagoo', 'Lenovo', 'Lg', 'Meizu', 'Microsoft', 'Motorola', 'Mpie', 'Nokia', 'Oneplus', 'Oppo', 'Panasonic', 'Poco', 'Razer', 'Realme', 'Samsung', 'Sharp', 'Sony', 'Sugar', 'Symphony', 'Tecno', 'Unihertz', 'Vivo', 'Walton', 'Wiko', 'Xgody', 'Xiaomi', 'Zoji', 'Zte'];

      cy.get(device.radio).find('label input').eq(2).check({ force: true });
      cy.get(os.checkbox).find('label input').should('be.enabled').and('be.checked');
      cy.get(os.checkbox).find('label input').eq(1).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(2).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(3).uncheck({ force: true });

      cy.get(brand.button).click();
      cy.get(brand.listbox.panel).should('be.visible');
      cy.get(brand.listbox.header).should('have.text', 'Select Brands');

      cy.get(brand.listbox.brand).then((list) => {
        cy.get(list).find('b').should('have.text', 'Brands (48)');
        for (let i = 0; i < arr.length; i++) {
          cy.get(list).find('span[class="ght-checkbox-children"]').eq(i).should('have.text', arr[i]);
        }
      });
    });
    it('Selected brand on right side and brand amount increases', function() {
      const device = this.adgp.adgpSet.handset.deviceType;
      const os = this.adgp.adgpSet.handset.osType;
      const brand = this.adgp.adgpSet.handset.brand;

      cy.get(device.radio).find('label input').eq(2).check({ force: true });
      cy.get(os.checkbox).find('label input').should('be.enabled').and('be.checked');
      cy.get(os.checkbox).find('label input').eq(1).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(2).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(3).uncheck({ force: true });

      cy.get(brand.button).click();
      cy.get(brand.listbox.selected).find('b').should('have.text', 'Select (0)');

      cy.get(brand.listbox.label).contains('Asus').prev().find('input').check({ force:true });
      cy.get(brand.listbox.selected).find('b').should('have.text', 'Select (1)');
      cy.get(brand.listbox.chip).should('have.text', 'Asus');
    });
    it('Selected brand and submit, selected brand should be shown on preview', function() {
      const device = this.adgp.adgpSet.handset.deviceType;
      const os = this.adgp.adgpSet.handset.osType;
      const brand = this.adgp.adgpSet.handset.brand;
      const pre = this.adgp.adgpSet.handset.brand.preview;

      cy.get(device.radio).find('label input').eq(2).check({ force: true });
      cy.get(os.checkbox).find('label input').should('be.enabled').and('be.checked');
      cy.get(os.checkbox).find('label input').eq(1).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(2).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(3).uncheck({ force: true });

      cy.get(brand.button).click();
      cy.get(brand.listbox.label).contains('Asus').prev().find('input').check({ force:true });
      cy.get(brand.listbox.submitBtn).click();

      cy.get(pre.section).should('exist');
      cy.get(pre.title).should('have.text', 'Selected Brands (1)');
      cy.get(pre.chip).should('have.text', 'Asus');
    });
  });
  context('Click selected brand on preview', function() {
    it('Selected brand is removed', function() {
      const device = this.adgp.adgpSet.handset.deviceType;
      const os = this.adgp.adgpSet.handset.osType;
      const brand = this.adgp.adgpSet.handset.brand;
      const pre = this.adgp.adgpSet.handset.brand.preview;

      cy.get(device.radio).find('label input').eq(2).check({ force: true });
      cy.get(os.checkbox).find('label input').should('be.enabled').and('be.checked');
      cy.get(os.checkbox).find('label input').eq(1).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(2).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(3).uncheck({ force: true });

      cy.get(brand.button).click();
      cy.get(brand.listbox.label).contains('Asus').prev().find('input').check({ force:true });
      cy.get(brand.listbox.label).contains('Advan').prev().find('input').check({ force:true });
      cy.get(brand.listbox.submitBtn).click();

      cy.get(pre.section).should('exist');
      cy.get(pre.title).should('have.text', 'Selected Brands (2)');
      cy.get(pre.close).eq(0).click();

      cy.get(pre.title).should('have.text', 'Selected Brands (1)');
      cy.get(pre.chip).should('have.length', 1).and('have.text', 'Advan');
    });
  });
  context('Edit selected brands', function() {
    it('Click "Edit" button, open "Select Brands" panel and remains selected brands', function() {
      const device = this.adgp.adgpSet.handset.deviceType;
      const os = this.adgp.adgpSet.handset.osType;
      const brand = this.adgp.adgpSet.handset.brand;
      const pre = this.adgp.adgpSet.handset.brand.preview;

      cy.get(device.radio).find('label input').eq(2).check({ force: true });
      cy.get(os.checkbox).find('label input').should('be.enabled').and('be.checked');
      cy.get(os.checkbox).find('label input').eq(1).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(2).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(3).uncheck({ force: true });

      cy.get(brand.button).click();
      cy.get(brand.listbox.label).contains('Asus').prev().find('input').check({ force:true });
      cy.get(brand.listbox.submitBtn).click();

      cy.get(pre.section).should('exist');
      cy.get(pre.editBtn).click();
      cy.get(brand.listbox.panel).should('exist');
      cy.get(brand.listbox.chip).should('have.text', 'Asus');
    });
    it('Click "x" icon on selected brand and submit, the brand is removed and amount decrease', function() {
      const device = this.adgp.adgpSet.handset.deviceType;
      const os = this.adgp.adgpSet.handset.osType;
      const brand = this.adgp.adgpSet.handset.brand;
      const pre = this.adgp.adgpSet.handset.brand.preview;

      cy.get(device.radio).find('label input').eq(2).check({ force: true });
      cy.get(os.checkbox).find('label input').should('be.enabled').and('be.checked');
      cy.get(os.checkbox).find('label input').eq(1).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(2).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(3).uncheck({ force: true });

      cy.get(brand.button).click();
      cy.get(brand.listbox.label).contains('Asus').prev().find('input').check({ force:true });
      cy.get(brand.listbox.label).contains('Advan').prev().find('input').check({ force:true });
      cy.get(brand.listbox.selected).find('b').should('have.text', 'Select (2)');
      cy.get(brand.listbox.submitBtn).click();

      cy.get(pre.section).should('exist');
      cy.get(pre.title).should('have.text', 'Selected Brands (2)');
      cy.get(pre.editBtn).click();

      cy.get(brand.listbox.chipClose).eq(0).click();
      cy.get(brand.listbox.selected).find('b').should('have.text', 'Select (1)');
      cy.get(brand.listbox.chip).should('have.length', 1).and('have.text', 'Advan');
      cy.get(brand.listbox.submitBtn).click();

      cy.get(pre.title).should('have.text', 'Selected Brands (1)');
      cy.get(pre.chip).should('have.length', 1).and('have.text', 'Advan');
    });
  });
  context('Delete selected brands', function() {
    it('Click "Delete" button, all selected brands and preview section are removed', function() {
      const device = this.adgp.adgpSet.handset.deviceType;
      const os = this.adgp.adgpSet.handset.osType;
      const brand = this.adgp.adgpSet.handset.brand;
      const pre = this.adgp.adgpSet.handset.brand.preview;

      cy.get(device.radio).find('label input').eq(2).check({ force: true });
      cy.get(os.checkbox).find('label input').should('be.enabled').and('be.checked');
      cy.get(os.checkbox).find('label input').eq(1).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(2).uncheck({ force: true });
      cy.get(os.checkbox).find('label input').eq(3).uncheck({ force: true });

      cy.get(brand.button).click();
      cy.get(brand.listbox.label).contains('Asus').prev().find('input').check({ force:true });
      cy.get(brand.listbox.label).contains('Advan').prev().find('input').check({ force:true });
      cy.get(brand.listbox.selected).find('b').should('have.text', 'Select (2)');
      cy.get(brand.listbox.submitBtn).click();

      cy.get(pre.section).should('exist');
      cy.get(pre.deleteBtn).click();
      cy.get(pre.section).should('not.exist');
    });
  });
});