// const { test } = require('@playwright/test');
// const Create_Bid=require('../../pages/PR_BID/bidsRFQ.page');
// const {LoginPage,loadCredentials}=require('../../pages/Login/login.page');
// const JsonWriter = require('../../utils/JsonWriter');

// const testData=require('../../testdata.json');
// test.describe('Create Bid Flow',()=>{
//     test.beforeEach(async({page})=>{
//         const loginPage=new LoginPage(page); 
//         const credentials = loadCredentials();
//         await page.goto(credentials.loginUrl);
//         await loginPage.login(credentials.buyer.email, credentials.buyer.password);
//     });

//     test('should navigate to create bid and search for the PR number',async({page})=>{
//         const create_bid_page=new Create_Bid(page);
//         await create_bid_page.createBid(testData);
//         console.log(`Searching for PR Number: ${testData.addLine.prNumber}`);
//          // Read Bid Number and save to JSON
//         const bidNumber = await create_bid_page.getBIDNumber();

//         console.log(`RFQ Number Saved: ${bidNumber}`);

//     });
// })

const { test } = require('@playwright/test');
const Create_Bid = require('../../pages/PR_BID/bidsRFQ.page');
const { getAuthenticatedContext } = require('../../utils/auth.session');
const testData = require('../../testdata.json');

test.describe('Create RFQ Bid Flow', () => {

    test(' Bid RFQ Creation', async ({ browser }) => {

        console.log('========================================');
        console.log('        RFQ CREATION STARTED');
        console.log('========================================');

        // =============================================
        // BUYER STORAGE STATE SESSION
        // =============================================

        const session = await getAuthenticatedContext(
            browser,
            'buyer'
        );

        const page = session.page;

        try {

            console.log('Buyer session ready.');


            // =============================================
            // CREATE RFQ BID
            // =============================================

            const create_bid_page = new Create_Bid(page);
            await create_bid_page.createBid(testData);


            console.log(`Searching for PR Number: ${testData.addLine.prNumber}`);
            // Read Bid Number and save to JSON
            const bidNumber = await create_bid_page.getBIDNumber();

            console.log(`RFQ Number Saved: ${bidNumber}`);



            console.log('========================================');
            console.log('   RFQ CREATION COMPLETED');
            console.log('========================================');

        } finally {

            // =============================================
            // CLOSE CONTEXT WITHOUT LOGOUT
            // =============================================

            await session.context.close();

            console.log(
                'Buyer browser context closed.'
            );
        }

    });

});
