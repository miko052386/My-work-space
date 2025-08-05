// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --

// Login
Cypress.Commands.add('login', (email, password) => {
  cy.fixture('loginSelector.json').then((login) => {
    if (email) {
      cy.get(login.emailInput).type(email);
    }
    if (password) {
      cy.get(login.passwordInput).type(password);
    }
    cy.get(login.loginBtn).click();
  });
});

// Logout
Cypress.Commands.add('logout', () => {
  cy.fixture('navBarSelector.json').then((nav) => {
    const account = nav.account;
    cy.visit(Cypress.config('baseUrl'));
    cy.get(account.btn).click();
    cy.get(account.logout.btn).click();
    cy.get(account.logout.window.submit).click();

    cy.url().should('include', 'login');
  });
});
// Select Brand / Advertiser
Cypress.Commands.add('selectAd', (brand, advertiser) => {
  cy.fixture('navBarSelector.json').then((nav) => {
    const selectAd = nav.selectAd;

    cy.wrap(selectAd.btn).should('not.be.undefined');
    cy.get(selectAd.btn).then((ad) => {
      if (ad.find('span').text() !== `${brand} / ${advertiser}`) {
        cy.get(selectAd.btn).click();
        cy.get(selectAd.brand).contains(brand).click();
        cy.get(selectAd.advertiser).contains(advertiser).click();
        cy.get(selectAd.submit).click();
      }
    });
  });
});

// -- Add creative --
Cypress.Commands.add('selectCreativeType', (type) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    cy.get(creative.addBtn).click();
    cy.get(type).click();
  });
});

Cypress.Commands.add('verifycreativePageTitle', (path, title) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    cy.get(creative.creativePage.path).should('have.text', path);
    cy.get(creative.creativePage.pageTitle).should('have.text', title);
  });
});

Cypress.Commands.add('creativeSetName', (nameTitle, creativeName) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const name = creative.creativePage.name;

    cy.get(name.title).should('have.text', nameTitle);
    cy.get(name.input).type(creativeName);
    cy.get(name.input).should('have.value', creativeName);
  });
});

Cypress.Commands.add('addLandingUrl', (urlTitle, landingUrl) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const url = creative.creativePage.landingPageUrl;

    cy.get(url.title).should('have.text', urlTitle);
    cy.get(url.textarea).should('have.attr', 'placeholder', 'https://');
    cy.get(url.textarea).type(landingUrl);
    cy.get(url.textarea).should('have.value', landingUrl);
  });
});

Cypress.Commands.add('add3PartyTrackingTag', (tagTitle, tagValue) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const tag = creative.creativePage.thirdPartyTrackingTag;

    cy.get(tag.title).should('have.text', tagTitle);
    cy.get(tag.btn).click({ force:true });
    cy.get(tag.textarea).should('exist');
    cy.get(tag.textarea).type(tagValue).then(($el) => {
      expect($el).to.have.value(tagValue);
    });
    cy.get(tag.btn).click({ force:true });
    cy.get(tag.textarea).should('have.length', 2);
  });
});

Cypress.Commands.add('delete3PartyTrackingTagWhenAdding', () => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const tag = creative.creativePage.thirdPartyTrackingTag;

    cy.get(tag.btn).click({ force:true });
    cy.get(tag.textarea).should('exist');
    cy.get(tag.delete).trigger('click');
    cy.get(tag.textarea).should('not.exist');
  });
});

Cypress.Commands.add('verifyUploadSection', () => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const upload = creative.creativePage.upload;
    cy.get(upload.title).should('have.text', 'Upload Creative');
    cy.get(upload.browse).should('have.text', 'browse');
  });
});

Cypress.Commands.add('uploadCreative', (filePath, uploadFn, file) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const upload = creative.creativePage.upload;

    cy.get(upload.input).selectFile(filePath, { action: uploadFn, force: true });
    cy.get(upload.uploadList).find('div[role="listitem"]').eq(0).should('have.text', `${file}The file pasted`);
  });
});

Cypress.Commands.add('clickOkToVerifySuccess', (fileNum, text) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const creativePage = creative.creativePage;

    cy.get(creativePage.submitBtn).should('have.text', `Submit (${fileNum})`);
    cy.get(creativePage.submitBtn).realClick();
    cy.get(creativePage.successMsg).should('exist').and('have.text', text);
  });
});

Cypress.Commands.add('verifyCreativeOnListPage', (index, name, url, type, size) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const list = creative.pageList;

    cy.get(list.table).then(($table) => {
      cy.get($table).find(`tr:nth-child(${index})>${list.nameTd}`).should('have.text', name);
      cy.get($table).find(`tr:nth-child(${index})>${list.statusTd}`).should('have.text', 'Reviewing');
      cy.get($table).find(`tr:nth-child(${index})>${list.typeTd}`).should('have.text', type);
      cy.get($table).find(`tr:nth-child(${index})>${list.sizeTd}`).should('have.text', size);
      cy.get($table).find(`tr:nth-child(${index})>${list.landingUrlTd}`).should('have.text', url);
      cy.get($table).find(`tr:nth-child(${index})>${list.uploadedTimeTd}`).should('have.text', Cypress.dayjs().format('DD-MMM-YYYY'));
    });
  });
});
// -- Add native creative --
Cypress.Commands.add('inputAllRequiredNativeSettungs', (headlinesInput, imagePath, bodyInput, advertiserInput, logoPath) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const headlines = creative.creativePage.native.headlines;
    const image = creative.creativePage.native.image;
    const body = creative.creativePage.native.body;
    const advertiser = creative.creativePage.native.advertiser;
    const logo = creative.creativePage.native.logo;

    cy.get(headlines.input).type(headlinesInput);
    cy.get(image.input).selectFile(imagePath, { force:true });
    cy.get(body.textarea).type(bodyInput);
    cy.get(advertiser.input).type(advertiserInput);
    cy.get(logo.input).selectFile(logoPath, { force:true });
  });
});

Cypress.Commands.add('verifynativeSetSettingsTextField', (selectorTitle, title, selectorInput, placeholder, selectorTextLimit, limit) => {
  cy.fixture('creativeSelector.json').then(() => {
    cy.get(selectorTitle).should('have.text', title);
    cy.get(selectorInput).should('have.attr', 'placeholder', placeholder);
    cy.get(selectorTextLimit).should('have.text', `0/${limit}`);
  });
});

Cypress.Commands.add('verifynativeSetSettingsInput', (selectorInput, inputValue, selectorTextLimit, limit) => {
  cy.fixture('creativeSelector.json').then(() => {
    cy.get(selectorInput).type(inputValue);
    cy.get(selectorInput).should('have.value', inputValue);
    cy.get(selectorTextLimit).should('have.text', `${inputValue.length}/${limit}`);
  });
});

Cypress.Commands.add('verifynativeSetSettingsPreview', (selectorInput, inputValue, preview) => {
  cy.fixture('creativeSelector.json').then(() => {
    cy.get(selectorInput).type(inputValue);
    cy.get(preview).should('have.text', inputValue);
  });
});

//  -- Edit creative --

Cypress.Commands.add('opencreativeSetDrawer', (creativeName) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    cy.get(creative.searchBar).type(creativeName);
    cy.get(creative.pageList.loading).should('not.exist');
    cy.get(creative.pageList.nameTd).eq(0).should('have.text', creativeName);
    cy.get(creative.pageList.nameTd).realHover();
    cy.get(creative.editBtn).eq(0).click({ force:true });
  });
});

Cypress.Commands.add('verifyCreativeOriginalSetting', (titlePath, fieldTitle, inputPath, value, able) => {
  cy.get(titlePath).should('have.text', fieldTitle);
  cy.get(inputPath).should('have.value', value).and(able);
});

Cypress.Commands.add('verifyEditingCreativePreview', (ele) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const preview = creative.creativePage.preview;
    cy.get(preview.title).should('have.text', 'Preview');
    cy.get(preview.section).then(($pre) => {
      cy.get($pre).find(ele).should('exist');
      // cy.get($pre).find(ele).toMatchImageSnapshot();
    });
  });
});

Cypress.Commands.add('creativeSetAndSubmit', (editName, url) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const creativePage = creative.creativePage;
    const list = creative.pageList;
    const name = creative.creativePage.name;
    const landingUrl = creative.creativePage.landingPageUrl;

    cy.get(name.input).clear();
    cy.get(name.input).type(editName);
    cy.get(landingUrl.textarea).clear();
    cy.get(landingUrl.textarea).type(url);

    cy.get(creativePage.submitBtn).click({ force:true });
    cy.get(creative.popUpWindow.window).should('exist');
    cy.get(creative.popUpWindow.submitBtn).click({ force:true });

    cy.get(creativePage.successMsg).should('exist').and('have.text', 'SuccessUpdate Creative');
    cy.get(`tr:nth-child(1)>${list.nameTd}`).should('have.text', editName);
    cy.get(`tr:nth-child(1)>${list.landingUrlTd}`).should('have.text', url);
    cy.get(creativePage.successMsg).should('not.exist');
  });
});

Cypress.Commands.add('editNativeSettings', (editHeadline, editBody, editAdvertiser, editAction) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const headlines = creative.creativePage.native.headlines;
    const body = creative.creativePage.native.body;
    const advertiser = creative.creativePage.native.advertiser;
    const action = creative.creativePage.native.callToAction;

    cy.get(headlines.input).clear();
    cy.get(headlines.input).type(editHeadline);

    cy.get(body.textarea).clear();
    cy.get(body.textarea).type(editBody);

    cy.get(advertiser.input).clear();
    cy.get(advertiser.input).type(editAdvertiser);

    cy.get(action.input).clear();
    cy.get(action.input).type(editAction);
  });
});

// Creative for error settings
Cypress.Commands.add('creativeErrorForSubmitting', (msg) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const creativePage = creative.creativePage;

    cy.get(creativePage.submitBtn).realClick();
    cy.get(creativePage.upload.errorStatus).should('exist');
    cy.get(creativePage.errorMsg).should('have.text', msg);
  });
});

Cypress.Commands.add('uploadErrorCreative', (filePath, file, errMsg) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const creativePage = creative.creativePage;
    const upload = creative.creativePage.upload;

    cy.get(creativePage.upload.input).selectFile(filePath, { force: true });
    cy.get(upload.uploadList).find('div[role="listitem"]').should('have.text', `${file}${errMsg}`);
    cy.get(creativePage.submitBtn).realClick();
  });
});

Cypress.Commands.add('editErrorNativeSettings', (input, text, errSta, errMsg, errText) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const creativePage = creative.creativePage;

    cy.get(input).clear();
    cy.get(input).type(text);
    cy.get(creativePage.submitBtn).realClick();
    cy.get(creative.popUpWindow.window).should('exist');
    cy.get(creative.popUpWindow.submitBtn).click({ force:true });

    cy.get(errSta).should('exist');
    cy.get(errMsg).should('have.text', errText);
    cy.get(creativePage.errorMsg).should('have.text', 'Fill Error in the form');
  });
});

// Resubmit Creative
Cypress.Commands.add('searchCreativeToResubmit', (creativeName) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const resubmit = creative.popUpWindow;

    cy.get(creative.searchBar).type(creativeName);
    cy.wait(500);
    cy.get(creative.pageList.loading).should('not.exist');

    cy.get('tr').its('length').then(($len) => {
      for (let a = 1; a < $len; a++) {
        cy.get(`tr:nth-child(${a}) ${creative.pageList.checkboxTd}`).check({ force:true });
      }
    });
    cy.get(creative.reviewBtn).click();
    cy.get(resubmit.submitBtn).click();
    cy.get(creative.creativePage.successMsg).should('exist').and('have.text', 'SuccessReview');

    cy.get('tr').its('length').then(($len) => {
      for (let b = 1; b < $len; b++) {
        cy.get(`tr:nth-child(${b}) ${creative.pageList.statusTd}`).should('have.text', 'Reviewing');
      }
    });
  });
});

// Search Creative
Cypress.Commands.add('filterCreative', (btn, filter, btnText, td, type) => {
  cy.fixture('creativeSelector.json').then((creative) => {
    const pageList = creative.pageList;

    cy.get(btn).click();
    cy.get(filter).click();
    cy.get(btn).find('input').should('have.attr', 'value', btnText);
    cy.get(pageList.loading).should('not.exist');

    cy.get(pageList.table).then(($table) => {
      if ($table.find('tr').length > 0) {
        cy.get($table).find('tr').its('length').then((len) => {
          for (let i = 1; i < len + 1; i++) {
            cy.get(`tr:nth-child(${i})`).find(td).should('have.text', type);
          }
        });
      }
    });
  });
});

// Delete
Cypress.Commands.add('deleteAssets', (path, asset, search) => {
  cy.visit(path);
  cy.get(asset.searchBar).should('be.visible').type(search);
  cy.wait(500);
  cy.get(asset.pageList.loading).should('not.exist');

  cy.get(asset.pageList.table).then((table) => {
    if (table.find('tr').length > 0) {
      cy.get(asset.pageList.table).find('tr').its('length').then((len) => {
        for (let l = 0; l < len; l++) {
          cy.get(asset.pageList.checkboxTd).eq(l).check({ force:true });
        }
      });
      cy.get(asset.deleteBtn).should('be.enabled').click();
      cy.get(asset.popUpWindow.submitBtn).click();
    }
  });
});
Cypress.Commands.add('deleteForSingle', (path, asset, search) => {
  cy.visit(path);
  cy.get(asset.pageList.table).find('tr').its('length').then((len) => {
    for (let i = 0; i < len; i++) {
      cy.get(asset.pageList.nameTd).eq(0).invoke('text').then((name) => {
        if (name === search) {
          cy.get(asset.deleteBtn).eq(0).click();
          cy.get(asset.popUpWindow.submitBtn).click();
          cy.get(asset.proSet.successMsg).should('exist').and('have.text', 'SuccessDelete');
          cy.get(asset.proSet.successMsg).should('not.exist');
        }
      });
    }
  });
});

Cypress.Commands.add('deleteUser', (search) => {
  cy.fixture('path.json').as('path').then((path) => {
    cy.fixture('accountSelector.json').then((acc) => {
      cy.visit(path.account);
      cy.get(acc.searchBar).should('be.visible').type(search);
      cy.wait(500);
      cy.get(acc.pageList.loading).should('not.exist');

      cy.get(acc.pageList.nameTd).should('have.text', search);
      cy.get(acc.deleteBtn).eq(0).click();
      cy.get(acc.popUpWindow.submitBtn).click();
      cy.get(acc.accountSet.successMsg).should('exist').and('have.text', 'SuccessDelete');
      cy.get(acc.accountSet.successMsg).should('not.exist');
    });
  });
});

// Campaign
Cypress.Commands.add('campSettings', (campName, budget, capping, tel, markup, projectName, event, today, endDate) => {
  cy.fixture('campSelector.json').then((camp) => {
    const campSet = camp.campSet;
    cy.get(campSet.name.input).clear();
    cy.get(campSet.budget.input).clear();
    cy.get(campSet.capping.input).clear();
    cy.get(campSet.telcoMarkup.input).clear();
    cy.get(campSet.markup.input).eq(1).clear();

    cy.get(campSet.name.input).type(campName);
    cy.get(campSet.budget.input).type(budget);
    cy.get(campSet.capping.input).type(capping);
    cy.get(campSet.telcoMarkup.input).type(tel);
    cy.get(campSet.markup.input).eq(1).type(markup);

    cy.get(campSet.project.selector).click();
    cy.get(campSet.project.menu).find(`label[title='${projectName}']`).click();
    cy.get(campSet.project.event.selector).click();
    cy.get(campSet.project.event.menu).find(`label[title='${event}']`).click();

    cy.get(campSet.date.start).click();
    cy.get(campSet.date.table).find(`tr>td[title=${today.format('YYYY-MM-DD')}]`).eq(0).click();
    cy.get(campSet.date.table).find(`tr>td[title=${endDate.format('YYYY-MM-DD')}]`).eq(0).click();

    cy.get(campSet.chooseDate.btn).click();
    cy.get(campSet.chooseDate.listbox.panel).then((panel) => {
      cy.get(campSet.chooseDate.listbox.table).find(`td[title=${today.format('YYYY-MM-DD')}]`).eq(0).click();
      if (today.format('MM') !== endDate.format('MM')) {
        cy.get(panel).find(campSet.chooseDate.listbox.nextMonthBtn).click();
      }
      cy.get(campSet.chooseDate.listbox.table).find(`td[title=${endDate.format('YYYY-MM-DD')}]`).eq(0).click();
      cy.get(campSet.chooseDate.btn).click();
    });

    cy.get(campSet.submitBtn).realClick();
    cy.get(campSet.drawer, { timeout:10000 }).should('not.exist');
  });
});

Cypress.Commands.add('campStatusFilter', (btn, status) => {
  cy.fixture('campSelector.json').then((camp) => {
    cy.get(camp.filter.statusBtn).click();
    cy.get(btn).click();
    cy.get(camp.filter.statusBtn).find('input').should('have.attr', 'value', status);
    cy.get(camp.pageList.loading).should('not.exist');

    cy.get(camp.pageList.table).then(($table) => {
      if ($table.find('tr').length > 0) {
        cy.get($table).find('tr').its('length').then((len) => {
          for (let i = 1; i < len + 1; i++) {
            cy.get(`tr:nth-child(${i})`).find(camp.pageList.statusTd).should('have.text', status);
          }
        });
      }
    });
  });
});

// Ad Group
Cypress.Commands.add('adgpStatusFilter', (btn, status) => {
  cy.fixture('adgpSelector.json').then((adgp) => {
    cy.get(adgp.filter.statusBtn).click();
    cy.get(btn).click();
    cy.get(adgp.filter.statusBtn).find('input').should('have.attr', 'value', status);
    cy.get(adgp.pageList.loading).should('not.exist');

    cy.get(adgp.pageList.table).then(($table) => {
      if ($table.find('tr').length > 0) {
        cy.get($table).find('tr').its('length').then((len) => {
          for (let i = 1; i < len + 1; i++) {
            cy.get(`tr:nth-child(${i})`).find(adgp.pageList.statusTd).should('have.text', status);
          }
        });
      }
    });
  });
});

Cypress.Commands.add('adgpStatusFilterFromAdgpPage', (btn, status) => {
  cy.fixture('adgpSelector.json').then((adgp) => {
    cy.get(adgp.filter.statusBtn).click();
    cy.get(btn).click();
    cy.get(adgp.filter.statusBtn).find('input').should('have.attr', 'value', status);
    cy.get(adgp.pageList.loading).should('not.exist');

    cy.get(adgp.pageList.table).then(($table) => {
      if ($table.find('tr').length > 0) {
        cy.get($table).find('tr').its('length').then((len) => {
          for (let i = 1; i < len + 1; i++) {
            cy.get(`tr:nth-child(${i})`).find(adgp.pageList.statusTd).should('have.text', status);
          }
        });
      }
    });
  });
});

Cypress.Commands.add('addAnnouncement', (titleMsg, descriptionMsg) => {
  cy.fixture('navBarSelector.json').then((nav) => {
    cy.get(nav.announcement.icon).click();
    cy.get(nav.announcement.addAnnouncementBtn).click();
    cy.get(nav.announcement.title.column).type(titleMsg);
    cy.get(nav.announcement.description.column).type(descriptionMsg);
    cy.wait(500);
    cy.get(nav.announcement.submitBtn).click();
  });
});

//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })