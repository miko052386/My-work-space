describe('DKT bidder in adgp drawer', () => {
  const adgpName = 'New adgp with conversion2';
  const campName = 'Camp with new adgp';
  const budget = '10';
  const adgpBudget = '10';
  const keyword = 'Keyword';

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
    cy.fixture('adgp/keywords100.txt').as('keywords100');
  });
  beforeEach(function() {
    const adgp = this.adgp;

    cy.visit(this.adgpURL);
    cy.get(adgp.addBtn).click();
    cy.get(adgp.adgpSet.bidder.selector).click();
    cy.get(adgp.adgpSet.bidder.menu.conversion2).click();
    cy.get(adgp.adgpSet.bidder.selector).find('input').should('have.attr', 'value', 'DKT');
  });
  after(function() {
    cy.deleteAssets(this.path.campaign, this.camp, campName);
    cy.logout();
  });
  context('Verify DKT bidder', function() {
    it('Show keywords textarea and title "DKT Keywords"', function() {
      const conversion = this.adgp.adgpSet.bidder.conversion;

      cy.get(conversion.section).should('exist');
      cy.get(conversion.title).should('have.text', 'DKT Keywords');
    });
  });
  context('Hover on info', function() {
    it('Show tooltip about keyword', function() {
      const conversion = this.adgp.adgpSet.bidder.conversion;

      cy.get(conversion.tooltip).trigger('mouseover');
      cy.get('div[class="ant-tooltip-inner"]').then((tooltip) => {
        cy.get(tooltip).find('li').eq(0).should('have.text', 'You can use half-width commas or the enter key to separate keywords.');
        cy.get(tooltip).find('li').eq(1).should('have.text', 'The maximum keyword length is 100 characters.');
        cy.get(tooltip).find('li').eq(2).should('have.text', 'The limit for quantity is 100.');
      });
    });
  });
  context('Verify message under message', function() {
    it('Show message "Training Conditions Reminder"', function() {
      const conversion = this.adgp.adgpSet.bidder.conversion;

      cy.get(conversion.message).then((msg) => {
        cy.get(msg).find('div[class="ght-prompt-message"]').should('have.text', 'Training Conditions Reminder:');
        cy.get(msg).find('div[class="ght-prompt-description"] li').eq(0).should('have.text', 'The training period for system keywords is AM 00:00, and it remains the same after changing the keywords.');
        cy.get(msg).find('div[class="ght-prompt-description"] li').eq(1).should('have.text', 'The minimum required time for system keyword training is at least 2 hours.');
      });
    });
  });
  context('Keywords textarea', function() {
    it('Input keyword in textarea and enter, keyword as a chip in textarea', function() {
      const conversion = this.adgp.adgpSet.bidder.conversion;

      cy.get(conversion.textarea).type(keyword);
      cy.get(conversion.textarea).type('{enter}');
      cy.get(conversion.chip).should('have.text', keyword);
    });
    it('Input keyword in textarea and press ",", keyword as a chip in textarea', function() {
      const conversion = this.adgp.adgpSet.bidder.conversion;

      cy.get(conversion.textarea).type(`${keyword},`);
      cy.get(conversion.chip).should('have.text', keyword);
    });
    it('Copy keywords to textarea, keywords as chip are copied in textarea', function() {
      const conversion = this.adgp.adgpSet.bidder.conversion;

      cy.get(conversion.textarea).then((textarea) => {
        cy.window().then((win) => {
          cy.get(textarea).focus();
          return win.navigator.clipboard.writeText(this.keywords100).then(() => {
            return win.navigator.clipboard.readText().then((copiedText) => {
              cy.get(textarea).invoke('val', copiedText).trigger('input');
            });
          });
        });
        cy.get(conversion.chip).should('have.length', 100);
      });
    });
    it('Input keyword includes half /full width, keyword as a chip in textarea', function() {
      const conversion = this.adgp.adgpSet.bidder.conversion;
      const full = 'Ｋｅｙｗｏｒｄｓ１００';

      cy.get(conversion.textarea).type(`${keyword},`);
      cy.get(conversion.chip).should('have.text', keyword);

      cy.get(conversion.textarea).type(`${full},`);
      cy.get(conversion.chip).eq(1).should('have.text', full);
    });
    it('Input keyword includes special character, keyword as a chip in textarea', function() {
      const conversion = this.adgp.adgpSet.bidder.conversion;
      const special = `${keyword}!@#$%^&*()`;

      cy.get(conversion.textarea).type(`${special},`);
      cy.get(conversion.chip).should('have.text', special);
    });
    it('Input keywords over 100 and enter, Only previous 100 can be entered', function() {
      const conversion = this.adgp.adgpSet.bidder.conversion;
      cy.get(conversion.textarea).then((textarea) => {
        cy.window().then((win) => {
          cy.get(textarea).focus();
          return win.navigator.clipboard.writeText(this.keywords100).then(() => {
            return win.navigator.clipboard.readText().then((copiedText) => {
              cy.get(textarea).invoke('val', copiedText).trigger('input');
            });
          });
        });
        cy.get(textarea).type(`${keyword},`);
        cy.get(conversion.chip).should('have.length', 100);
      });
    });
    it('Input space in front of /center / on the back of keyword and enter, Keyword only keeps center of space', function() {
      const conversion = this.adgp.adgpSet.bidder.conversion;
      const space = ` ${keyword} space `;

      cy.get(conversion.textarea).type(`${space},`);
      cy.get(conversion.chip).should('have.text', `${keyword} space`);
    });
    it('Click x button on chip, The keyword will be removed', function() {
      const conversion = this.adgp.adgpSet.bidder.conversion;

      cy.get(conversion.textarea).type(`${keyword},${keyword}2,`);
      cy.get(conversion.chip).eq(0).should('have.text', keyword);
      cy.get(conversion.chip).eq(1).should('have.text', `${keyword}2`);

      cy.get(conversion.close).eq(0).click();
      cy.get(conversion.chip).should('have.length', 1).and('have.text', `${keyword}2`);
    });
  });
  context('Switch to other bidder option and back to DKT', function() {
    it('DKT Keyword textarea is disappeared fist and textarea should be cleared', function() {
      const bidder = this.adgp.adgpSet.bidder;

      cy.get(bidder.conversion.textarea).type(`${keyword},`);
      cy.get(bidder.conversion.chip).should('exist');
      cy.get(bidder.selector).click();
      cy.get(bidder.menu.cpc).click();
      cy.get(bidder.conversion.section).should('not.exist');

      cy.get(bidder.selector).click();
      cy.get(bidder.menu.conversion2).click();
      cy.get(bidder.conversion.section).should('exist');
      cy.get(bidder.conversion.chip).should('not.exist');
    });
  });
  context('Select DKT and submit adgp', function() {
    it('Popup a success message: "Success Add Adgroup" and close drawer', function() {
      const adgpSet = this.adgp.adgpSet;
      const list = this.adgp.pageList;

      cy.get(adgpSet.name.input).type(adgpName);
      cy.get(adgpSet.dailyBudget.input).type(adgpBudget);
      cy.get(adgpSet.bidPrice.input).type(adgpBudget);
      cy.get(adgpSet.bidder.input).type(adgpBudget);
      cy.get(adgpSet.bidder.conversion.textarea).type(`${keyword},`);
      cy.get(adgpSet.submitBtn).click();

      cy.get(adgpSet.drawer, { timeout:10000 }).should('not.exist');
      cy.get(adgpSet.successMsg).should('exist').and('have.text', 'SuccessAdd Adgroup');

      cy.get(list.table).find(`tr:first-child>${list.optimizationTd}`).should('have.text', 'DKT');
    });
  });
});