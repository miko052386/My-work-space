describe('Edit profile', () => {
  const avatarFile = 'cypress/fixtures/settings/avatar.jpeg';
  const avatarBefore = 'cypress/fixtures/settings/avatarBefore.png';

  before(function() {
    cy.clearAllCookies();
    cy.fixture('path.json').then((path) => {
      this.path = path;
      cy.visit(path.login);
    });
    cy.fixture('account.json').then((account) => {
      this.account = account;
      cy.login(account.autotest.email, account.autotest.password);
    });
    cy.fixture('advertiser.json').then((ad) => {
      cy.selectAd(ad.brand.autoTest, ad.advertiser.autoTest);
    });
    cy.fixture('navBarSelector.json').as('nav');
    cy.fixture('settingSelector.json').as('setting');
    cy.fixture('accountSelector.json').as('accManagement');
    cy.fixture('creativeSelector.json').as('creative');
    cy.fixture('campSelector.json').as('camp');
    cy.fixture('adgpSelector.json').as('adgp');
  });
  beforeEach(function() {
    cy.visit(this.path.setting);
  });
  after(function() {
    const profile = this.setting.profile;
    cy.visit(this.path.setting);

    cy.get(profile.avatar.input).selectFile(avatarBefore, { force:true });
    cy.get(profile.name.input).clear();
    cy.get(profile.name.input).type(this.account.autotest.name);
    cy.get(profile.saveBtn).realClick();
    cy.get(profile.successMsg).should('have.text', 'SuccessUpdate');
    cy.get(profile.successMsg).should('not.exist');

    cy.logout();
  });
  context('Verify Avatar', function() {
    it('Button shows "Change Photo" and upload avatar can be successed', function() {
      const avatar = this.setting.profile.avatar;

      cy.get(avatar.title).should('have.text', 'Avatar');
      cy.get(avatar.btn).should('have.text', 'Change Photo');
      cy.get(avatar.input).selectFile(avatarFile, { force:true });
    });
  });
  context('Edit name', function() {
    it('Name field should shows the value that user set before and editable', function() {
      const name = this.setting.profile.name;

      cy.get(name.title).should('have.text', 'Name');
      cy.get(name.input).should('have.value', this.account.autotest.name).and('be.enabled');
    });
  });
  context('Edit email', function() {
    it('Email field should shows the value that user set before and disabled', function() {
      const email = this.setting.profile.email;

      cy.get(email.title).should('have.text', 'Email');
      cy.get(email.input).should('have.value', this.account.autotest.email).and('be.disabled');
    });
  });
  context('Verify Password', function() {
    it('Click "Change Password button", page should be navigated to "Change Password" page', function() {
      const password = this.setting.profile.password;

      cy.get(password.title).should('have.text', 'Password');
      cy.get(password.btn).should('have.text', 'Change Password');

      cy.get(password.btn).click();
      cy.url().should('include', this.path.changePwd);
    });
  });
  context('Edit profile and save', function() {
    it('Popup success message "Success Update", and account settings in profile, navBar', function() {
      const profile = this.setting.profile;
      const account = this.nav.account;
      const accManage = this.accManagement;
      const editName = `${this.account.autotest.name}_Edit`;

      cy.get(profile.avatar.input).selectFile(avatarFile, { force:true });
      cy.get(profile.name.input).clear();
      cy.get(profile.name.input).type(editName);
      cy.get(profile.saveBtn).click();
      cy.get(profile.successMsg).should('have.text', 'SuccessUpdate');
      cy.get(profile.successMsg).should('not.exist');

      // cy.get(profile.avatar.img).toMatchImageSnapshot();
      // cy.get(account.img).toMatchImageSnapshot();
      cy.get(profile.name.input).should('have.value', editName);
      cy.get(account.name).should('have.text', editName);

      cy.visit(this.path.account);
      cy.get(accManage.searchBar).type(editName);
      // cy.get(accManage.pageList.userNameTd).find('img[alt="User-Icon"]').toMatchImageSnapshot();
      cy.get(accManage.pageList.nameTd).should('have.text', editName);
    });
  });
});