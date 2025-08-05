describe('Edit campagin, browse log', () => {
  beforeEach(function() {
    cy.clearAllCookies();
    cy.fixture('advertiserSelector.json').as('advertiser');
    cy.fixture('campSelector.json').as('campaign');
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
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.campaign);
    });
  });
  after(function() {
    const editCampName = 'testCampaign__edit';
    cy.deleteAssets(this.path.campaign, this.campaign, editCampName);
    cy.logout();
  });

  context('When edit campagin and browse log', function() {
    it('Should navigate to log window and show log on top', function() {
      const campaign = this.campaign;
      const campSet = this.campaign.campSet;
      const pageList = this.campaign.pageList;
      const campName = 'testCampaign';
      const editCampName = 'testCampaign__edit';
      const budget = '10';
      const editBudget = '11';
      const freqCapping = '10';
      const editFreqCapping = '8';
      const telcoMarkup = '3';
      const editTelcoMarkup = '4';
      const markup = '1';
      const editMarkup = '2';
      const firstCamp = 'tbody > tr > td';

      // add campaign
      cy.get(campaign.addBtn).click();
      cy.get(campSet.name.input).type(campName);
      cy.get(campSet.budget.input).type(budget);
      cy.get(campSet.submitBtn).realClick();
      cy.get(pageList.nameTd).eq(0).should('have.text', `${campName}`);

      cy.get(firstCamp).eq(1).realHover();
      cy.wait(500);
      cy.get(campaign.editHref).eq(0).click();
      cy.get(campaign.editBtn).click();
      cy.get(campSet.name.input).click().then((nameInput) => {
        cy.get(nameInput).clear().type(editCampName);
      });
      cy.get(campSet.budget.input).click().then((budgetInput) => {
        cy.get(budgetInput).clear().type(editBudget);
      });
      cy.get(campSet.capping.input).click().then((cappingInput) => {
        cy.get(cappingInput).clear().type(editFreqCapping);
      });
      cy.get(campSet.telcoMarkup.input).click().then((telcoMarkupInput) => {
        cy.get(telcoMarkupInput).clear().type(editTelcoMarkup);
      });
      cy.get(campSet.markup.input).eq(1).click().then((markupInput) => {
        cy.get(markupInput).clear().type(editMarkup);
      });
      cy.get(campSet.submitBtn).click();

      cy.visit(this.path.campaign);

      cy.get(campaign.logs).realClick();
      cy.get(campaign.logWindow.content).eq(1).should('have.text', 'Update').and('exist');
      cy.get(campaign.logWindow.addBtn).click();
      cy.get(campaign.logWindow.nameColumn).should('have.text', `${campName}` + ' to ' + `${editCampName}`).and('exist');
      cy.get(campaign.logWindow.budgetColumn).should('have.text', `${budget}` + ' to ' + `${editBudget}`).and('exist');
      cy.get(campaign.logWindow.imprCapColumn).should('have.text', `${freqCapping}` + ' to ' + `${editFreqCapping}`).and('exist');
      cy.get(campaign.logWindow.telcoMarupColumn).should('have.text', `${telcoMarkup}` + ' to ' + `${editTelcoMarkup}`).and('exist');
      cy.get(campaign.logWindow.agencyMarupColumn).should('have.text', `${markup}` + ' to ' + `${editMarkup}`).and('exist');
    });
  });

  context('When turn on/off campagin action and browse log', function() {
    it('log should show true to false/false to true', function() {
      const campaign = this.campaign;
      const actionSwitch = 'tbody > tr > td:nth(3)';

      cy.visit(this.path.campaign);

      cy.get(actionSwitch).find('label').then(($switch) => {
        const ariaChecked = $switch.attr('aria-checked');

        // check action switch is off, turn on and check log
        if (ariaChecked === 'false') {
          cy.get(actionSwitch).find('label').click();
          cy.get(campaign.logs).realClick();
          cy.get(campaign.logWindow.content).eq(1).should('have.text', 'Run').and('exist');
          cy.get(campaign.logWindow.addBtn).click();
          cy.get(campaign.logWindow.nameColumn).should('have.text', 'true to false').and('exist');
          cy.visit(this.path.campaign);

          cy.get(actionSwitch).find('label').then(($switch) => {
            const ariaChecked = $switch.attr('aria-checked');
            // check action switch is on, turn off and check log
            if (ariaChecked === 'true') {
              cy.get(actionSwitch).find('label').click();
              cy.get(campaign.logs).realClick();
              cy.get(campaign.logWindow.content).eq(1).should('have.text', 'Run').and('exist');
              cy.get(campaign.logWindow.addBtn).click();
              cy.get(campaign.logWindow.nameColumn).should('have.text', 'false to true').and('exist');
            }
          });
        }
      });
    });
  });

  context('When edit columns to empy value in campagin and browse log', function() {
    it('telco & agency markup should back to default value', function() {
      const campaign = this.campaign;
      const campSet = this.campaign.campSet;
      const pageList = this.campaign.pageList;
      const editCampName = 'testCampaign__edit';
      const telcoMarkup = '3';
      const editTelcoMarkup = '4';
      const markup = '1';
      const editMarkup = '2';
      const firstCamp = 'tbody > tr > td';
      const telcoMarupColumn = 'table[class="ght-descriptions-table"] > tbody > tr:nth(0) > td > div > p';
      const agencyMarupColumn = 'table[class="ght-descriptions-table"] > tbody > tr:nth(1) > td > div > p';

      cy.get(pageList.nameTd).eq(0).should('have.text', `${editCampName}`);

      cy.get(firstCamp).eq(1).realHover();
      cy.wait(500);
      cy.get(campaign.editHref).eq(0).click();
      cy.get(campaign.editBtn).click();

      cy.get(campSet.telcoMarkup.input).click().then((telcoMarkupInput) => {
        cy.get(telcoMarkupInput).clear();
      });
      cy.get(campSet.markup.input).eq(1).click().then((markupInput) => {
        cy.get(markupInput).clear();
      });
      cy.get(campSet.submitBtn).click();

      cy.visit(this.path.campaign);

      cy.get(campaign.logs).realClick();
      cy.get(campaign.logWindow.content).eq(1).should('have.text', 'Update').and('exist');
      cy.get(campaign.logWindow.addBtn).click();
      cy.get(telcoMarupColumn).should('have.text', `${editTelcoMarkup}` + ' to ' + `${telcoMarkup}`).and('exist');
      cy.get(agencyMarupColumn).should('have.text', `${editMarkup}` + ' to ' + `${markup}`).and('exist');
    });
  });
});