const { test } = require('@playwright/test');

const {
  assertDefined,
  assertGreaterThan
} = require('../../utils/assertions');

const ApprovalPage =
  require('../../pages/Approvals/approval.page');

const {
  loadCredentials
} = require('../../pages/Login/login.page');

const {
  getAuthenticatedContext
} = require('../../utils/auth.session');

const testData =
  require('../../testdata.json');


test.describe('Approval Flow - Smoke', () => {

  test('should process approval action', async ({ browser }) => {

    const credentials =
      loadCredentials();

    const approvers =
      credentials.approvers;


    // =========================================================
    // VALIDATIONS
    // =========================================================

    assertDefined(
      approvers,
      'Approvers must be configured'
    );

    assertGreaterThan(
      approvers.length,
      0,
      'At least one approver is required'
    );

    assertDefined(
      testData.approvers.number,
      'PR number must be available'
    );


    console.log('\n========================================');
    console.log('        APPROVAL SMOKE FLOW');
    console.log('========================================');

    console.log(
      `PR Number      : ${testData.approvers.number}`
    );

    console.log(
      `Approval Action: Approve`
    );

    console.log(
      `Total Approvers: ${approvers.length}`
    );

    console.log('========================================\n');


    // =========================================================
    // APPROVE FLOW
    // =========================================================

    for (
      let i = 0;
      i < approvers.length;
      i++
    ) {

      const approver =
        approvers[i];

      const isFirstApprover =
        i === 0;

      const approverName =
        approver.name ||
        approver.email;


      console.log('\n========================================');

      console.log(
        `APPROVER ${i + 1} OF ${approvers.length}`
      );

      console.log(
        `Name : ${approverName}`
      );

      console.log(
        `Email: ${approver.email}`
      );

      console.log(
        `First Approver: ${isFirstApprover}`
      );

      console.log('========================================');


      // =======================================================
      // PROCESS APPROVAL
      // =======================================================

      await processApproval(
        browser,
        approver,
        testData,
        isFirstApprover,
        i
      );


      console.log(
        `\n${approverName} completed Approve`
      );


      // =======================================================
      // NEXT APPROVER
      // =======================================================

      if (
        i < approvers.length - 1
      ) {

        const nextApprover =
          approvers[i + 1];

        const nextApproverName =
          nextApprover.name ||
          nextApprover.email;

        console.log(
          `\nPreparing next approver: ${nextApproverName}`
        );

        console.log(
          'Next approval task will be waited for during login/navigation.'
        );
      }
    }


    // =========================================================
    // FINAL COMPLETION
    // =========================================================

    console.log('\n========================================');

    console.log(
      '       APPROVAL SMOKE COMPLETED'
    );

    console.log('========================================');

    console.log(
      `PR ${testData.approvers.number} completed approval flow`
    );

    console.log(
      `Total approvers processed: ${approvers.length}`
    );

    console.log('========================================\n');

  });

});


// =================================================================
// PROCESS APPROVAL
// =================================================================

async function processApproval(
  browser,
  approver,
  testData,
  isFirstApprover,
  approverIndex
) {

  const approverName =
    approver.name ||
    approver.email;

  let session;


  try {

    // ===========================================================
    // STORAGE STATE AUTHENTICATION
    // ===========================================================

    console.log(
      `[${approverName}] Checking saved authentication session`
    );

    session =
      await getAuthenticatedContext(
        browser,
        'approver',
        {
          approverIndex
        }
      );

    const page =
      session.page;


    console.log(
      `[${approverName}] Authenticated session ready`
    );

    console.log(
      `[${approverName}] Current URL: ${page.url()}`
    );


    // ===========================================================
    // APPROVAL PAGE
    // ===========================================================

    const approvalPage =
      new ApprovalPage(page);

    console.log(
      `[${approverName}] Navigating to approval request`
    );

    await approvalPage.navigateToApprovalRequest(
      testData
    );

    console.log(
      `[${approverName}] Approval request opened`
    );


    // ===========================================================
    // APPROVE
    // ===========================================================

    console.log(
      `[${approverName}] Processing Approve`
    );

    await approvalPage.approvePR(
      testData,
      isFirstApprover
    );


    // ===========================================================
    // SUCCESS
    // ===========================================================

    await page.waitForLoadState(
      'networkidle'
    ).catch(() => {});

    console.log(
      `[${approverName}] Approve completed successfully`
    );


  } catch (error) {

    // ===========================================================
    // ERROR DETAILS
    // ===========================================================

    console.error('\n========================================');

    console.error(
      `ERROR FOR APPROVER: ${approverName}`
    );

    console.error(
      `EMAIL            : ${approver.email}`
    );

    console.error(
      `ACTION           : Approve`
    );

    console.error(
      `PR NUMBER        : ${testData.approvers.number}`
    );

    console.error(
      `CURRENT URL      : ${session?.page?.url() || 'Not available'}`
    );

    console.error('========================================');

    console.error(error);

    throw error;

  } finally {

    // ===========================================================
    // CLOSE SESSION
    // ===========================================================

    if (session?.context) {

      console.log(
        `[${approverName}] Closing browser context`
      );

      await session.context.close();

      console.log(
        `[${approverName}] Browser context closed`
      );
    }
  }
}
