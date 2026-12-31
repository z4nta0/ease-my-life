


// #region Imports

import { AUT_EMU_STR } from '../support/emulator.ts'; // What: Authentication Emulator String. Why: The added policy names the auth emulator. How: This is its address.
import { EMU_URL_STR } from '../support/servers.ts';  // What: Emulator-Build URL String. Why: The policy check loads a production build that talks to the emulator. How: This is its address.
import { expect      } from '@playwright/test';       // What: Expect. Why: A screen passes only when the policy refuses nothing. How: This asserts on what the browser reported.
import { FIR_EMU_STR } from '../support/emulator.ts'; // What: Firestore Emulator String. Why: The added policy names the Firestore emulator. How: This is its address.
import { linNeeFun   } from '../support/account.ts';  // What: Link Needs Address Function. Why: The state where a link waits for its address has to be reached. How: This opens a link on a device that doesn't remember the address.
import { linSenFun   } from '../support/account.ts';  // What: Link Sent Function. Why: The link-sent screen is checked on a fresh install. How: This reaches it.
import { opeUnpFun   } from '../support/account.ts';  // What: Open Unpaid Function. Why: The unpaid screen is reached the same way in both account specs. How: This creates an unpaid account and signs in.
import { polSetFun   } from '../support/policy.ts';   // What: Policy Setup Function. Why: The pages load under the headers Netlify really sends. How: This adds the headers and the violation listener.
import { polVioFun   } from '../support/policy.ts';   // What: Policy Violation Function. Why: Each screen reads what the browser refused. How: This reads the recorded violations.
import { resOpeFun   } from '../support/account.ts';  // What: Reset Open Function. Why: The signed-in reset confirm is checked. How: This opens it.
import { setChoFun   } from '../support/account.ts';  // What: Set Choice Function. Why: The first-sync choice needs its account and data. How: This prepares both.
import { sigLinFun   } from '../support/account.ts';  // What: Sign-In Link Function. Why: The signed-in screens are reached by signing in. How: This signs a device in with an emailed link.
import { swiPaiFun   } from '../support/account.ts';  // What: Switch Paid Function. Why: The paid screens follow the unpaid one on the same device. How: This signs out and signs in a new paid account.
import { test        } from '@playwright/test';       // What: Test. Why: Each flow is its own test. How: This declares them.
import { uniEmaFun   } from '../support/account.ts';  // What: Unique Email Function. Why: Each run needs its own account. How: This builds an example.com address from a prefix and the time.
import { watErrFun   } from '../support/watch.ts';    // What: Watch Errors Function. Why: A violation is also logged as a console error, which outlasts a reload. How: This collects page and console errors.


import type { Page } from '@playwright/test'; // What: Page. Why: The helpers drive one page. How: This types their page parameter.

// #endregion Imports



/**
 * policy.spec.ts = Account Policy Spec
 *
 * @summary
 * Checks that the signed-in Account screens work under the app's own security
 * policy, which the security suite can't reach, since they need the Firebase
 * Emulator that npm run test:account starts around this suite. The pages load
 * from a production build made for the emulator, with the headers the built
 * dist/_headers sends, and the emulator's local addresses added to the policy
 * for this check alone. It therefore proves the app's own code, styles, and
 * frames load under the policy, not the live Firebase addresses the policy
 * names.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const EMU_ADR_ARR = [ FIR_EMU_STR, AUT_EMU_STR ]; // What: Emulator Address Array. Why: The emulator build talks to these, which the live policy rightly never names. How: These are the Firestore and auth emulators' addresses.

// #endregion Constants



// #region Helpers

// #region cheVioFun

/**
 * cheVioFun = Check Violations Function
 *
 * @summary
 * Checks the policy refused nothing on the screen showing. It reads the
 * violations recorded since the page last loaded, so a screen reached after a
 * load is checked before the next one.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page showing the screen.
 * @param scrNamStr - Screen Name String: The screen's name, for a failure.
 *
 * @returns A promise that settles once the check passed, with no value.
 *
 * @example
 * ```ts
 * await cheVioFun(curPagObj, 'unpaid') // => Promise<void>
 * ```
 *
*/

async function cheVioFun ( curPagObj : Page, scrNamStr : string ) : Promise< void > {


	expect( await polVioFun( curPagObj ), `violations on the ${ scrNamStr } screen` ).toEqual( [] ); // What: No Violation Assertion. Why: Everything the screen loads should be allowed by the policy. How: This checks none was refused.


}

// #endregion cheVioFun

// #endregion Helpers



// #region Module Init

test.use( { baseURL : EMU_URL_STR } ); // What: Base URL Use. Why: These checks load the emulator production build rather than the dev server. How: This points the pages at it.



test.beforeEach( async ( { browserName : engNamStr, context : curConObj } ) => { // What: Local Access Grant Hook. Why: Chromium refuses a page answered by the test's own route the loopback emulator, since it can't tell where that page came from. How: This grants Chromium's local network permission, which the other engines don't have.


	if ( engNamStr === 'chromium' ) await curConObj.grantPermissions( [ 'local-network-access' ] ); // What: Permission Grant Check. Why: Only Chromium has the permission. How: This grants it there.


} );



test( 'the signed-in Account screens break no rule of the security policy', async ( { page : curPagObj } ) => { // What: Signed-In Policy Test. Why: The security suite only reaches the signed-out section. How: This loads the build under the policy, signs in unpaid, then paid, and checks each screen and the reset confirm.


	// #region Test Setup

	const errMesArr = watErrFun( curPagObj );     // What: Error Message Array. Why: A refused resource is also logged as an error. How: This starts watching.
	const unpEmaStr = uniEmaFun( 'csp-unpaid' );  // What: Unpaid Email String. Why: The unpaid screen needs its own account. How: This builds a unique address.
	const paiEmaStr = uniEmaFun( 'csp-paid' );    // What: Paid Email String. Why: The paid screens need their own account. How: This builds a unique address.


	await polSetFun( curPagObj, EMU_ADR_ARR ); // What: Policy Setup Call. Why: The pages have to load under the policy. How: This adds the headers, with the emulator's addresses, and the violation listener.

	// #endregion Test Setup



	// #region Unpaid Screen

	await opeUnpFun( curPagObj, unpEmaStr ); // What: Unpaid Open Call. Why: The unpaid screen is the one checked. How: This creates the account, signs a fresh install in, and waits for "Unlock sync".

	await cheVioFun( curPagObj, 'unpaid' ); // What: Unpaid Check Call. Why: The unpaid screen must load cleanly. How: This checks it.

	// #endregion Unpaid Screen



	// #region Synced Screen

	await swiPaiFun( curPagObj, paiEmaStr ); // What: Paid Switch Call. Why: The paid screens show sync. How: This signs out, signs in a new paid account, and waits for the sync.

	await cheVioFun( curPagObj, 'synced' ); // What: Synced Check Call. Why: The synced screen must load cleanly. How: This checks it.

	// #endregion Synced Screen



	// #region Reset Confirm

	await resOpeFun( curPagObj ); // What: Reset Open Call. Why: The signed-in confirm has its cloud option. How: This opens it and waits for that option.

	await cheVioFun( curPagObj, 'reset confirm' ); // What: Confirm Check Call. Why: The reset confirm must load cleanly. How: This checks it.

	// #endregion Reset Confirm



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A screen that logged an error failed even if it showed no violation. How: This expects no errors.


} );



test( 'the first-sync choice breaks no rule of the security policy', async ( { page : curPagObj } ) => { // What: Choice Policy Test. Why: A device with its own data joining an account with a cloud copy shows its own screen. How: This sets that up under the policy and checks it.


	const errMesArr = watErrFun( curPagObj ); // What: Error Message Array. Why: A refused resource is also logged as an error. How: This starts watching.



	await polSetFun( curPagObj, EMU_ADR_ARR ); // What: Policy Setup Call. Why: The pages have to load under the policy. How: This adds the headers, with the emulator's addresses, and the violation listener.


	const emaAdrStr = await setChoFun( curPagObj, 'csp-choice' ); // What: Email Address String. Why: The sign-in needs an account with a cloud copy and a device with its own data. How: This prepares both and holds the address.


	await sigLinFun( curPagObj, emaAdrStr ); // What: Sign-In Call. Why: The first sync starts on sign-in. How: This signs in.

	await expect( curPagObj.locator( '[data-element-name-hook~="accChoBut"]' ) ).toBeVisible(); // What: Choice Wait. Why: The screen is ready once the choice shows. How: This waits for it.

	await cheVioFun( curPagObj, 'first-sync choice' ); // What: Choice Check Call. Why: The choice must load cleanly. How: This checks it.



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A screen that logged an error failed even if it showed no violation. How: This expects no errors.


} );



test( 'the link-sent and link-needs-address screens break no rule of the security policy', async ( { page : curPagObj } ) => { // What: Link Policy Test. Why: The paste and finish forms are never reached by signing in. How: This reaches each under the policy and checks it.


	const emaAdrStr = uniEmaFun( 'csp-link' ); // What: Email Address String. Why: The links need an address the emulator can record them for. How: This builds a unique address.
	const errMesArr = watErrFun( curPagObj );  // What: Error Message Array. Why: A refused resource is also logged as an error. How: This starts watching.


	await polSetFun( curPagObj, EMU_ADR_ARR ); // What: Policy Setup Call. Why: The pages have to load under the policy. How: This adds the headers, with the emulator's addresses, and the violation listener.



	// #region Link Sent Screen

	await linSenFun( curPagObj, emaAdrStr ); // What: Link Sent Call. Why: Sending a link shows the paste form. How: This reaches that state on a fresh install.

	await cheVioFun( curPagObj, 'link-sent' ); // What: Link Sent Check Call. Why: The link-sent screen must load cleanly. How: This checks it.

	// #endregion Link Sent Screen



	// #region Link Needs Address Screen

	await linNeeFun( curPagObj, emaAdrStr ); // What: Link Needs Address Call. Why: Opening a link with no remembered address shows the finish form. How: This reaches that state.

	await cheVioFun( curPagObj, 'link-needs-address' ); // What: Finish Form Check Call. Why: The finish form must load cleanly. How: This checks it.

	// #endregion Link Needs Address Screen



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A screen that logged an error failed even if it showed no violation. How: This expects no errors.


} );

// #endregion Module Init


