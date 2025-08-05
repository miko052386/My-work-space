describe('Filter notification activity', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('audienceSelector.json').as('audience');
    cy.fixture('campSelector.json').as('campaign');
    cy.fixture('adgpSelector.json').as('adgroup');
    cy.fixture('brandSelector.json').as('brand');
    cy.fixture('navBarSelector.json').as('navBar');
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    // login
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotest.email, account.autotest.password);
    });
    // select advertiser
    cy.fixture('advertiser.json').then((ad) => {
      this.ad = ad;
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
  });
  after(function() {
    cy.logout();
  });

  context('When checking filter activity button', function() {
    it('should be selected as default with green color', function() {
      const navBar = this.navBar;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.filterBtn).click();

      // assert buttons are selected as default and green
      cy.get(navBar.activity.filterDetail.run).eq(0).then(($btn) => {
        const btnDefaultColor = getComputedStyle($btn[0]).backgroundColor;
        expect(btnDefaultColor).to.equal('rgb(108, 179, 27)');
        cy.get($btn).should('have.attr', 'aria-checked', 'true');
      });
      cy.get(navBar.activity.filterDetail.add).eq(1).then(($btn) => {
        const btnDefaultColor = getComputedStyle($btn[0]).backgroundColor;
        expect(btnDefaultColor).to.equal('rgb(108, 179, 27)');
        cy.get($btn).should('have.attr', 'aria-checked', 'true');
      });
      cy.get(navBar.activity.filterDetail.update).eq(2).then(($btn) => {
        const btnDefaultColor = getComputedStyle($btn[0]).backgroundColor;
        expect(btnDefaultColor).to.equal('rgb(108, 179, 27)');
        cy.get($btn).should('have.attr', 'aria-checked', 'true');
      });
    });
  });

  context('When click on any button to disable filter', function() {
    it('button should be disabled with grey color', function() {
      const navBar = this.navBar;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.filterBtn).click();

      cy.get(navBar.activity.filterDetail.run).eq(0).click();
      cy.get(navBar.activity.filterDetail.add).eq(1).click();
      cy.get(navBar.activity.filterDetail.update).eq(2).click();

      // assert buttons are grey color
      cy.get(navBar.activity.filterDetail.run).eq(0).then(($btn) => {
        cy.get($btn).should('have.css', 'background-color', 'rgb(189, 189, 189)');
        cy.get($btn).should('have.attr', 'aria-checked', 'false');
      });
      cy.get(navBar.activity.filterDetail.add).eq(1).then(($btn) => {
        cy.get($btn).should('have.css', 'background-color', 'rgb(189, 189, 189)');
        cy.get($btn).should('have.attr', 'aria-checked', 'false');
      });
      cy.get(navBar.activity.filterDetail.update).eq(2).then(($btn) => {
        cy.get($btn).should('have.css', 'background-color', 'rgb(189, 189, 189)');
        cy.get($btn).should('have.attr', 'aria-checked', 'false');
      });
    });
  });

  context('When disable all filter options', function() {
    it('should show "No data"', function() {
      const navBar = this.navBar;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.filterBtn).click();

      cy.get(navBar.activity.filterDetail.campaign).eq(0).click();
      cy.get(navBar.activity.filterDetail.adgroup).eq(1).click();
      cy.get(navBar.activity.filterDetail.ad).eq(2).click();
      cy.get(navBar.activity.toolbar).click();
      cy.get(navBar.activity.noDataImg).should('exist');
      cy.get(navBar.activity.noDataImg).find('div[class="ant-empty-description"]').contains('No data').should('exist');
    });
  });

  context('When enable option(Run campaign)', function() {
    it('should show in activity list', function() {
      const navBar = this.navBar;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.filterBtn).click();

      // disable add, update button
      cy.get(navBar.activity.filterDetail.add).eq(1).click();
      cy.get(navBar.activity.filterDetail.update).eq(2).click();

      // disable adgroup, ad button
      cy.get(navBar.activity.filterDetail.adgroup).eq(1).click();
      cy.get(navBar.activity.filterDetail.ad).eq(2).click();

      cy.get(navBar.activity.toolbar).click();
      cy.get(navBar.activity.contentList).find('div>p').contains('Run Campaign').should('exist');
    });
  });

  context('When enable option(Add campaign)', function() {
    it('should show in activity list', function() {
      const navBar = this.navBar;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.filterBtn).click();

      // disable run, update button
      cy.get(navBar.activity.filterDetail.run).eq(0).click();
      cy.get(navBar.activity.filterDetail.update).eq(2).click();

      // disable adgroup, ad button
      cy.get(navBar.activity.filterDetail.adgroup).eq(1).click();
      cy.get(navBar.activity.filterDetail.ad).eq(2).click();

      cy.get(navBar.activity.toolbar).click();
      cy.get(navBar.activity.contentList).find('div>p').contains('Add Campaign').should('exist');
    });
  });

  context('When enable option(Update campaign)', function() {
    it('should show in activity list', function() {
      const navBar = this.navBar;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.filterBtn).click();

      // disable run, add button
      cy.get(navBar.activity.filterDetail.run).eq(0).click();
      cy.get(navBar.activity.filterDetail.add).eq(1).click();

      // disable adgroup, ad button
      cy.get(navBar.activity.filterDetail.adgroup).eq(1).click();
      cy.get(navBar.activity.filterDetail.ad).eq(2).click();

      cy.get(navBar.activity.toolbar).click();
      cy.get(navBar.activity.contentList).find('div>p').contains('Update Campaign').should('exist');
    });
  });

  context('When enable option(Run adgroup)', function() {
    it('should show in activity list', function() {
      const navBar = this.navBar;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.filterBtn).click();

      // disable add, update button
      cy.get(navBar.activity.filterDetail.add).eq(1).click();
      cy.get(navBar.activity.filterDetail.update).eq(2).click();

      // disable campaign, ad button
      cy.get(navBar.activity.filterDetail.campaign).eq(0).click();
      cy.get(navBar.activity.filterDetail.ad).eq(2).click();

      cy.get(navBar.activity.toolbar).click();
      cy.get(navBar.activity.contentList).find('div>p').contains('Run AdGroup').should('exist');
    });
  });

  context('When enable option(Add adgroup)', function() {
    it('should show in activity list', function() {
      const navBar = this.navBar;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.filterBtn).click();

      // disable run, update button
      cy.get(navBar.activity.filterDetail.run).eq(0).click();
      cy.get(navBar.activity.filterDetail.update).eq(2).click();

      // disable campaign, ad button
      cy.get(navBar.activity.filterDetail.campaign).eq(0).click();
      cy.get(navBar.activity.filterDetail.ad).eq(2).click();

      cy.get(navBar.activity.toolbar).click();
      cy.get(navBar.activity.contentList).find('div>p').contains('Add AdGroup').should('exist');
    });
  });

  context('When enable option(Update adgroup)', function() {
    it('should show in activity list', function() {
      const navBar = this.navBar;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.filterBtn).click();

      // disable run, add button
      cy.get(navBar.activity.filterDetail.run).eq(0).click();
      cy.get(navBar.activity.filterDetail.add).eq(1).click();

      // disable campaign, ad button
      cy.get(navBar.activity.filterDetail.campaign).eq(0).click();
      cy.get(navBar.activity.filterDetail.ad).eq(2).click();

      cy.get(navBar.activity.toolbar).click();
      cy.get(navBar.activity.contentList).find('div>p').contains('Update AdGroup').should('exist');
    });
  });

  context('When enable option(Run ad)', function() {
    it('should show in activity list', function() {
      const navBar = this.navBar;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.filterBtn).click();

      // disable add, update button
      cy.get(navBar.activity.filterDetail.add).eq(1).click();
      cy.get(navBar.activity.filterDetail.update).eq(2).click();

      // disable campaign, adgroup button
      cy.get(navBar.activity.filterDetail.campaign).eq(0).click();
      cy.get(navBar.activity.filterDetail.adgroup).eq(1).click();

      cy.get(navBar.activity.toolbar).click();
      cy.get(navBar.activity.noDataImg).should('exist');
    });
  });

  context('When enable option(Add ad)', function() {
    it('should show in activity list', function() {
      const navBar = this.navBar;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.filterBtn).click();

      // disable run, update button
      cy.get(navBar.activity.filterDetail.run).eq(0).click();
      cy.get(navBar.activity.filterDetail.update).eq(2).click();

      // disable campaign, adgroup button
      cy.get(navBar.activity.filterDetail.campaign).eq(0).click();
      cy.get(navBar.activity.filterDetail.adgroup).eq(1).click();

      cy.get(navBar.activity.toolbar).click();
      cy.get(navBar.activity.contentList).find('div>p').contains('Add Ad').should('exist');
    });
  });

  context('When enable option(Update ad)', function() {
    it('should show in activity list', function() {
      const navBar = this.navBar;

      cy.get(navBar.activity.activityBtn).click();
      cy.get(navBar.activity.filterBtn).click();

      // disable run, add button
      cy.get(navBar.activity.filterDetail.run).eq(0).click();
      cy.get(navBar.activity.filterDetail.add).eq(1).click();

      // disable campaign, adgroup button
      cy.get(navBar.activity.filterDetail.campaign).eq(0).click();
      cy.get(navBar.activity.filterDetail.adgroup).eq(1).click();

      cy.get(navBar.activity.toolbar).click();
      cy.get(navBar.activity.contentList).find('div>p').contains('Update Ad').should('exist');
    });
  });
});