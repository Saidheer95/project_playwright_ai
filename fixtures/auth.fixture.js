
// const base = require('@playwright/test');

// const {
//   getAuthenticatedContext
// } = require('../utils/auth.session');


// // =============================================================
// // CUSTOM AUTHENTICATION FIXTURE
// // =============================================================

// const test = base.test.extend({

//   // Default role
//   authRole: [
//     'user',
//     { option: true }
//   ],

//   // Multiple approvers
//   approverIndex: [
//     0,
//     { option: true }
//   ],


//   // ===========================================================
//   // AUTHENTICATED CONTEXT
//   // ===========================================================

//   authSession: async (
//     {
//       browser,
//       authRole,
//       approverIndex
//     },
//     use
//   ) => {

//     const session = await getAuthenticatedContext(
//       browser,
//       authRole,
//       {
//         approverIndex
//       }
//     );

//     try {

//       await use(session);

//     } finally {

//       await session.context.close();

//       console.log(
//         `[${authRole}] Browser context closed`
//       );
//     }
//   },


//   // ===========================================================
//   // AUTHENTICATED PAGE
//   // ===========================================================

//   authPage: async (
//     {
//       authSession
//     },
//     use
//   ) => {

//     await use(authSession.page);
//   }

// });


// module.exports = {
//   test,
//   expect: base.expect
// };
