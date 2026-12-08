
const fs = require('fs');
const path = require('path');

const {
  LoginPage,
  loadCredentials
} = require('../pages/Login/login.page');


// =============================================================
// STORAGE DIRECTORY
// =============================================================

const AUTH_DIR = path.join(
  process.cwd(),
  'playwright',
  '.auth'
);


// =============================================================
// GET USER CREDENTIALS
// =============================================================

function getUserCredentials(
  credentials,
  role,
  approverIndex = 0
) {

  if (role === 'approver') {

    const approver =
      credentials.approvers?.[approverIndex];

    if (!approver) {
      throw new Error(
        `Approver ${approverIndex + 1} not configured`
      );
    }

    return approver;
  }

  const user = credentials[role];

  if (!user) {
    throw new Error(
      `Credentials not found for role: ${role}`
    );
  }

  return user;
}


// =============================================================
// GET SESSION FILE PATH
// =============================================================

function getSessionPath(role, email) {

  const safeEmail = email.replace(
    /[^a-zA-Z0-9]/g,
    '_'
  );

  return path.join(
    AUTH_DIR,
    `${role}_${safeEmail}.json`
  );
}


// =============================================================
// GET DASHBOARD URL FROM CREDENTIALS LOGIN URL
// =============================================================

function getDashboardURL(loginUrl) {

  const url = new URL(loginUrl);

  url.pathname = '/app/dashboard';

  url.search = '';
  url.hash = '';

  return url.toString();
}


// =============================================================
// VALIDATE EXISTING SESSION THROUGH UI
// =============================================================

async function isSessionValid(
  page,
  loginPage,
  dashboardURL
) {

  try {

    console.log('Checking existing authentication');

    await page.goto(dashboardURL, {
      waitUntil: 'domcontentloaded'
    });

    // Verify dashboard authentication indicator
    await loginPage.clickUser.waitFor({
      state: 'visible',
      timeout: 10000
    });

    // Verify no redirect to login
    if (/\/signin|\/login/i.test(page.url())) {
      return false;
    }

    console.log('Existing session is valid');

    return true;

  } catch (error) {

    console.log('Existing session is invalid or expired');

    return false;
  }
}


// =============================================================
// CENTRAL AUTHENTICATION FUNCTION
// =============================================================

async function getAuthenticatedContext(
  browser,
  role,
  options = {}
) {

  const {
    approverIndex = 0
  } = options;


  // ===========================================================
  // LOAD CREDENTIALS
  // ===========================================================

  const credentials = loadCredentials();

  const loginUrl = credentials.loginUrl;

  const dashboardURL = getDashboardURL(loginUrl);

  const user = getUserCredentials(
    credentials,
    role,
    approverIndex
  );


  // ===========================================================
  // VALIDATE USER CONFIGURATION
  // ===========================================================

  if (!user.email || !user.password) {
    throw new Error(
      `Email or password missing for role: ${role}`
    );
  }


  // ===========================================================
  // CREATE AUTH DIRECTORY
  // ===========================================================

  fs.mkdirSync(AUTH_DIR, {
    recursive: true
  });


  // ===========================================================
  // GET USER SESSION FILE
  // ===========================================================

  const sessionPath = getSessionPath(
    role,
    user.email
  );


  console.log('\n========================================');

  console.log(`ROLE          : ${role}`);
  console.log(`EMAIL         : ${user.email}`);
  console.log(`LOGIN URL     : ${loginUrl}`);
  console.log(`DASHBOARD URL : ${dashboardURL}`);
  console.log(`SESSION FILE  : ${sessionPath}`);

  console.log('========================================');


  // ===========================================================
  // CREATE CONTEXT WITH EXISTING STORAGE STATE
  // ===========================================================

  let context;

  if (fs.existsSync(sessionPath)) {

    console.log('Existing storage state found');

    try {

      context = await browser.newContext({
        storageState: sessionPath
      });

      console.log('Storage state loaded successfully');

    } catch (error) {

      console.log('Unable to load saved state');

      context = await browser.newContext();
    }

  } else {

    console.log('No existing storage state found');

    context = await browser.newContext();
  }


  const page = await context.newPage();

  const loginPage = new LoginPage(page);


  try {

    // =========================================================
    // CHECK SESSION VALIDITY
    // =========================================================

    const authenticated = await isSessionValid(
      page,
      loginPage,
      dashboardURL
    );


    // =========================================================
    // REUSE EXISTING SESSION
    // =========================================================

    if (authenticated) {

      console.log(
        `[${role}] Reusing existing authenticated session`
      );

    }


    // =========================================================
    // LOGIN AGAIN IF SESSION EXPIRED
    // =========================================================

    else {

      console.log(
        `[${role}] Session expired. Starting UI login`
      );

      await page.goto(loginUrl, {
        waitUntil: 'domcontentloaded'
      });

      await loginPage.waitForLoginPage();

      await loginPage.login(
        user.email,
        user.password
      );

      console.log(
        `[${role}] UI login completed successfully`
      );
    }


    // =========================================================
    // SAVE OR REFRESH STORAGE STATE
    // =========================================================

    await context.storageState({
      path: sessionPath,
      indexedDB: true
    });

    console.log(
      `[${role}] Storage state saved successfully`
    );


    // =========================================================
    // RETURN AUTHENTICATED PAGE
    // =========================================================

    return {
      context,
      page,
      sessionPath,
      role
    };


  } catch (error) {

    console.error(
      `[${role}] Authentication failed: ${error.message}`
    );

    await context.close();

    throw error;
  }

}


// =============================================================
// EXPORT
// =============================================================

module.exports = {
  getAuthenticatedContext,
  getUserCredentials
};
