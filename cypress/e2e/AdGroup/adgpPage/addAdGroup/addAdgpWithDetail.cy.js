describe('New ad group with detail', () => {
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
    cy.fixture('creativeSelector.json').as('creative');
    cy.fixture('campSelector.json').as('camp');
    cy.fixture('adgpSelector.json').as('adgp');
  });
  beforeEach(function() {
    cy.visit(this.path.adGroup);
    cy.get(this.adgp.addBtn).click();
  });
  after(function() {
    cy.logout();
  });
  context('Input adgroup name', function() {
    it('Name should be able to input', function() {
      const name = this.adgp.adgpSet.name;

      cy.get(name.title).should('have.text', 'AdGroup Name');
      cy.get(name.input).should('have.attr', 'placeholder', 'Ad Group Name').type('Test123').then(($el) => {
        expect($el).to.have.value('Test123');
      });
    });
  });
  context('Verify campaign selector', function() {
    it('Drop down menu with campaign lists', function() {
      const camp = this.adgp.adgpSet.camp;
      const campTable = this.camp.pageList;
      const list = [];

      cy.visit(this.path.campaign);
      cy.get(campTable.table).should('be.visible');
      cy.get(campTable.loading).should('not.exist');

      cy.get('div[class="ght-table-body"]').then(($el) => {
        if ($el.find('tr').length > 0) {
          cy.get($el).find('tr').its('length').then((len) => {
            for (let l = 0; l < len; l++) {
              cy.get('div[role="textbox"]').eq(l).invoke('text').then((text) => {
                list.push(text);
              });
            }
            cy.visit(this.path.adGroup);
            cy.get(this.adgp.addBtn).click();
            cy.get(camp.title).should('have.text', 'Campaign');
            cy.get(camp.selector).find('input').should('have.attr', 'placeholder', 'Search Campaign');
            cy.get(camp.selector).click();
            cy.get(camp.menu).then((menu) => {
              for (let arrlen = 0; arrlen < list.length; arrlen++) {
                cy.get(menu).find(`label[title="${list[arrlen]}"]`).should('be.visible');
              }
            });
          });
        } else {
          cy.visit(this.path.adGroup);
          cy.get(this.adgp.addBtn).click();
          cy.get(camp.title).should('have.text', 'Campaign');
          cy.get(camp.selector).find('input').should('have.attr', 'placeholder', 'Search Campaign');
          cy.get(camp.selector).click();
          cy.get(camp.menu).then((menu) => {
            for (let arrlen = list.length; arrlen >= 0; arrlen--) {
              cy.get(menu).find('div[class$="ant-empty-normal"]').should('be.visible');
            }
          });
        }
      });
    });
  });
  context('Verify creatives', function() {
    it('Click button should be opened panel', function() {
      const cre = this.adgp.adgpSet.creative;

      cy.get(cre.title).should('have.text', 'Creatives');
      cy.get(cre.button).click();
      cy.get(cre.listbox.panel).should('exist');
      cy.get(cre.listbox.header).should('have.text', 'Select Creatives');
    });
    it('Panel has type on left side, creatives on center, selected creatives on right side', function() {
      const filter = this.creative.filter;
      const list = this.creative.pageList;
      const cre = this.adgp.adgpSet.creative;

      cy.visit(this.path.creative);
      cy.get(filter.typeBtn).click();
      cy.get(filter.imageBtn).click();
      cy.get(list.loading).should('not.exist');
      cy.get(list.table).find('tr').its('length').as('imageLen');

      cy.get(filter.typeBtn).click();
      cy.get(filter.nativeBtn).click();
      cy.get(list.loading).should('not.exist');
      cy.get(list.table).find('tr').its('length').as('nativeLen');

      cy.get(filter.typeBtn).click();
      cy.get(filter.videoBtn).click();
      cy.get(list.loading).should('not.exist');
      cy.get(list.table).find('tr').its('length').as('videoLen');

      cy.get(filter.typeBtn).click();
      cy.get(filter.htmlBtn).click();
      cy.get(list.loading).should('not.exist');
      cy.get(list.table).find('tr').its('length').as('htmlLen');

      cy.visit(this.path.adGroup);
      cy.get(this.adgp.addBtn).click();
      cy.get(cre.button).click();

      cy.get(cre.listbox.type.image).find('span[class="ght-menu-label"]').should('have.text', 'Image');
      cy.get(cre.listbox.type.video).find('span[class="ght-menu-label"]').should('have.text', 'Video');
      cy.get(cre.listbox.type.html).find('span[class="ght-menu-label"]').should('have.text', 'Html5');

      cy.get(cre.listbox.type.image).click();
      cy.get(cre.listbox.creative).then(($el) => {
        cy.get($el).find('b').should('have.text', `Creatives (${this.imageLen + this.nativeLen})`);
      });

      cy.get(cre.listbox.type.video).click();
      cy.get(cre.listbox.creative).then(($el) => {
        cy.get($el).find('b').should('have.text', `Creatives (${this.videoLen})`);
      });

      cy.get(cre.listbox.type.html).click();
      cy.get(cre.listbox.creative).then(($el) => {
        cy.get($el).find('b').should('have.text', `Creatives (${this.htmlLen})`);
      });

      cy.get(cre.listbox.selected).then(($el) => {
        cy.get($el).find('b').should('have.text', 'Select (0)');
      });
    });
    it('Selected creatives on right side and creative amount in type column increases', function() {
      const cre = this.adgp.adgpSet.creative;
      const listbox = this.adgp.adgpSet.creative.listbox;

      cy.get(cre.button).click();
      cy.get(listbox.type.image).click();
      cy.get(listbox.label).find('input').eq(0).check({ force:true });
      cy.get(listbox.label).find('span[class="ght-checkbox-children"]').eq(0).invoke('text').then((imageText) => {
        cy.get(listbox.type.image).find('sup[role="meter"]').should('have.text', '1');
        cy.get(listbox.selected).find('b').should('have.text', 'Select (1)');
        cy.get(listbox.chip).should('have.text', imageText);
      });

      cy.get(listbox.type.video).click();
      cy.get(listbox.label).find('input').eq(0).check({ force:true });
      cy.get(listbox.label).find('span[class="ght-checkbox-children"]').eq(0).invoke('text').then((videoText) => {
        cy.get(listbox.type.video).find('sup[role="meter"]').should('have.text', '1');
        cy.get(listbox.selected).find('b').should('have.text', 'Select (1)');
        cy.get(listbox.chip).should('have.text', videoText);
      });

      cy.get(listbox.type.html).click();
      cy.get(listbox.label).find('input').eq(0).check({ force:true });
      cy.get(listbox.label).find('span[class="ght-checkbox-children"]').eq(0).invoke('text').then((htmlText) => {
        cy.get(listbox.type.html).find('sup[role="meter"]').should('have.text', '1');
        cy.get(listbox.selected).find('b').should('have.text', 'Select (1)');
        cy.get(listbox.chip).should('have.text', htmlText);
      });
    });
    it('Selected creatives and submit, creatives should be shown on preview', function() {
      const cre = this.adgp.adgpSet.creative;
      const listbox = this.adgp.adgpSet.creative.listbox;
      const pre = this.adgp.adgpSet.creative.preview;

      cy.get(cre.button).click();

      cy.get(listbox.type.image).click();
      cy.get(listbox.label).find('input').eq(0).check({ force:true });
      cy.get(listbox.label).find('span[class="ght-checkbox-children"]').eq(0).invoke('text').as('imageText');

      cy.get(listbox.type.video).click();
      cy.get(listbox.label).find('input').eq(0).check({ force:true });
      cy.get(listbox.label).find('span[class="ght-checkbox-children"]').eq(0).invoke('text').as('videoText');

      cy.get(listbox.type.html).click();
      cy.get(listbox.label).find('input').eq(0).check({ force:true });
      cy.get(listbox.label).find('span[class="ght-checkbox-children"]').eq(0).invoke('text').as('htmlText');

      cy.get(listbox.submitBtn).click();
      cy.get(pre.section).then(() => {
        const img = this.imageText.substring(0, this.imageText.indexOf('(') - 1);
        const imageSize = `${this.imageText.substring(this.imageText.indexOf('(') + 1, this.imageText.indexOf('x'))} x ${this.imageText.substring(this.imageText.indexOf('x') + 1, this.imageText.indexOf(')'))}`;
        const video = this.videoText.substring(0, this.videoText.indexOf('(') - 1);
        const videoSize = `${this.videoText.substring(this.videoText.indexOf('(') + 1, this.videoText.indexOf('x'))} x ${this.videoText.substring(this.videoText.indexOf('x') + 1, this.videoText.indexOf(')'))}`;
        const html5 = this.htmlText.substring(0, this.htmlText.indexOf('(') - 1);
        const htmlSize = `${this.htmlText.substring(this.htmlText.indexOf('(') + 1, this.htmlText.indexOf('x'))} x ${this.htmlText.substring(this.htmlText.indexOf('x') + 1, this.htmlText.indexOf(')'))}`;

        cy.get(pre.type.image).click();
        cy.get(pre.type.image).find('span>sup').should('have.attr', 'aria-valuenow', 1);
        cy.get(pre.creative).find('div[role="document"]').should('have.text', img + imageSize);

        cy.get(pre.type.video).click();
        cy.get(pre.type.video).find('span>sup').should('have.attr', 'aria-valuenow', 1);
        cy.get(pre.creative).find('div[role="document"]').should('have.text', video + videoSize);

        cy.get(pre.type.html).click();
        cy.get(pre.type.html).find('span>sup').should('have.attr', 'aria-valuenow', 1);
        cy.get(pre.creative).find('div[role="document"]').should('have.text', html5 + htmlSize);
      });
    });
  });
  context('Hover on the creative preview', function() {
    it('should be shown "x" button, click "x" button then creative should be removed', function() {
      const cre = this.adgp.adgpSet.creative;
      const listbox = this.adgp.adgpSet.creative.listbox;
      const pre = this.adgp.adgpSet.creative.preview;

      cy.get(cre.button).click();

      cy.get(listbox.type.image).click();
      cy.get(listbox.label).find('input').eq(0).check({ force:true });
      cy.get(listbox.label).find('input').eq(1).check({ force:true });

      cy.get(listbox.submitBtn).click();
      cy.get(pre.type.image).find('span>sup').should('have.attr', 'aria-valuenow', 2);

      cy.get(pre.creative).eq(0).find('div[role="document"]').invoke('text').as('selected');
      cy.get(pre.creative).eq(0).realHover();
      cy.get(pre.creative).eq(0).find('button').should('be.visible').then(() => {
        cy.get(pre.creative).eq(0).find('button').realClick();
        cy.get(pre.type.image).find('span>sup').should('have.attr', 'aria-valuenow', 1);
        cy.get(pre.creative).eq(0).find('div[role="document"]').should('not.equal', this.selected);
      });
    });
  });
  context('Edit selected creatives', function() {
    it('Click "Edit" button, open "Select Creatives" panel and remains selected creatives', function() {
      const cre = this.adgp.adgpSet.creative;
      const listbox = this.adgp.adgpSet.creative.listbox;
      const pre = this.adgp.adgpSet.creative.preview;

      cy.get(cre.button).click();

      cy.get(listbox.type.image).click();
      cy.get(listbox.label).find('input').eq(0).check({ force:true });
      cy.get(listbox.label).find('span[class="ght-checkbox-children"]').eq(0).invoke('text').as('imageText');

      cy.get(listbox.type.video).click();
      cy.get(listbox.label).find('input').eq(0).check({ force:true });
      cy.get(listbox.label).find('span[class="ght-checkbox-children"]').eq(0).invoke('text').as('videoText');

      cy.get(listbox.type.html).click();
      cy.get(listbox.label).find('input').eq(0).check({ force:true });
      cy.get(listbox.label).find('span[class="ght-checkbox-children"]').eq(0).invoke('text').as('htmlText');
      cy.get(listbox.submitBtn).click();

      cy.get(pre.editBtn).click();
      cy.get(cre.listbox.panel).should('exist');
      cy.get(listbox.selected).then(($el) => {
        cy.get(listbox.type.image).click();
        cy.get($el).find('b').should('have.text', 'Select (1)');
        cy.get(listbox.chip).should('have.text', this.imageText);

        cy.get(listbox.type.video).click();
        cy.get($el).find('b').should('have.text', 'Select (1)');
        cy.get(listbox.chip).should('have.text', this.videoText);

        cy.get(listbox.type.html).click();
        cy.get($el).find('b').should('have.text', 'Select (1)');
        cy.get(listbox.chip).should('have.text', this.htmlText);
      });
    });
    it('Click "x" icon on selected creative and submit, the creative is removed and amount decrease', function() {
      const cre = this.adgp.adgpSet.creative;
      const listbox = this.adgp.adgpSet.creative.listbox;
      const pre = this.adgp.adgpSet.creative.preview;

      cy.get(cre.button).click();

      cy.get(listbox.type.image).click();
      cy.get(listbox.label).find('input').eq(0).check({ force:true });
      cy.get(listbox.label).find('input').eq(1).check({ force:true });
      cy.get(listbox.label).find('span[class="ght-checkbox-children"]').eq(1).invoke('text').as('imageText');

      cy.get(listbox.submitBtn).click();
      cy.get(pre.type.image).find('span>sup').should('have.attr', 'aria-valuenow', 2);

      cy.get(pre.editBtn).click();
      cy.get(listbox.selected).then(($el) => {
        const img = this.imageText.substring(0, this.imageText.indexOf('(') - 1);
        const imageSize = `${this.imageText.substring(this.imageText.indexOf('(') + 1, this.imageText.indexOf('x'))} x ${this.imageText.substring(this.imageText.indexOf('x') + 1, this.imageText.indexOf(')'))}`;

        cy.get(listbox.type.image).click();
        cy.get($el).find('b').should('have.text', 'Select (2)');

        cy.get(listbox.chipClose).eq(0).click();
        cy.get($el).find('b').should('have.text', 'Select (1)');
        cy.get(listbox.chip).should('have.length', 1).and('have.text', this.imageText);

        cy.get(listbox.label).find('input').eq(0).should('not.be.checked');
        cy.get(listbox.type.image).find('sup[role="meter"]').should('have.text', '1');
        cy.get(listbox.submitBtn).click();

        cy.get(pre.type.image).find('span>sup').should('have.attr', 'aria-valuenow', 1);
        cy.get(pre.creative).find('div[role="document"]').should('have.text', img + imageSize);
      });
    });
  });
  context('Delete selected creatives', function() {
    it('Click "Delete" button, all selected creatives are removed', function() {
      const cre = this.adgp.adgpSet.creative;
      const listbox = this.adgp.adgpSet.creative.listbox;
      const pre = this.adgp.adgpSet.creative.preview;

      cy.get(cre.button).click();
      cy.get(listbox.type.image).click();
      cy.get(listbox.label).find('input').eq(0).check({ force:true });

      cy.get(listbox.type.video).click();
      cy.get(listbox.label).find('input').eq(0).check({ force:true });

      cy.get(listbox.type.html).click();
      cy.get(listbox.label).find('input').eq(0).check({ force:true });
      cy.get(listbox.submitBtn).click();

      cy.get(pre.deleteBtn).click();
      cy.get(pre.section).should('not.exist');
    });
  });
  context('Input daily budget', function() {
    it('Budget should be able to input', function() {
      const budget = this.adgp.adgpSet.dailyBudget;

      cy.get(budget.title).should('have.text', 'Daily Budget');
      cy.get(budget.input).should('have.attr', 'placeholder', '$ USD').type('10').then(($el) => {
        expect($el).to.have.value('10');
      });
    });
  });
  context('Input Bid Price Limit (Max CPM)', function() {
    it('Price should be able to input', function() {
      const bidPrice = this.adgp.adgpSet.bidPrice;

      cy.get(bidPrice.title).should('have.text', 'Bid Price Limit (Max CPM)');
      cy.get(bidPrice.input).should('have.attr', 'placeholder', '$ USD').type('10').then(($el) => {
        expect($el).to.have.value('10');
      });
    });
  });
  context('Click bidder selector and input bid price', function() {
    it('Drop down bidder menu and price should be able to input', function() {
      const bidder = this.adgp.adgpSet.bidder;

      cy.get(bidder.title).should('have.text', 'Optimization');

      cy.get(bidder.selector).find('input').should('have.attr', 'value', 'CPC');
      cy.get(bidder.input).should('have.attr', 'placeholder', 'eCPC $(USD)').type('10').then(($el) => {
        expect($el).to.have.value('10');
      });

      cy.get(bidder.selector).click();
      cy.get(bidder.menu.click).click();
      cy.get(bidder.selector).find('input').should('have.attr', 'value', 'Click');
      cy.get(bidder.input).should('have.attr', 'placeholder', 'eCPC $(USD)').type('10').then(($el) => {
        expect($el).to.have.value('10');
      });

      cy.get(bidder.selector).click();
      cy.get(bidder.menu.cpm).click();
      cy.get(bidder.selector).find('input').should('have.attr', 'value', 'CPM');
      cy.get(bidder.input).should('have.attr', 'placeholder', 'eCPM $(USD)').type('10').then(($el) => {
        expect($el).to.have.value('10');
      });

      cy.get(bidder.selector).click();
      cy.get(bidder.menu.impression).click();
      cy.get(bidder.selector).find('input').should('have.attr', 'value', 'Impression');
      cy.get(bidder.input).should('have.attr', 'placeholder', 'eCPM $(USD)').type('10').then(($el) => {
        expect($el).to.have.value('10');
      });
    });
  });
});