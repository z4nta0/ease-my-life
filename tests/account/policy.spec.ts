


// #region Imports

import { creAccFun   } from '../support/account.ts';  // What: Create Account Function. Why: A signed-in screen needs its own emulator account. How: This creates one.
import { EMU_URL_STR } from '../support/servers.ts';  // What: Emulator-Build URL String. Why: The policy check loads a production build that talks to the emulator. How: This is its address.
import { expect      } from '@playwright/test';       // What: Expect. Why: A screen passes only when the policy refuses nothing. How: This asserts on what the browser reported.
import { freSigFun   } from '../support/account.ts';  // What: Fresh Sign-In Function. Why: The unpaid screen starts on a fresh install. How: This opens the app, skips the welcome tour, and signs in.
import { linNeeFun   } from '../support/account.ts';  // What: Link Needs Address Function. Why: The state where a link waits for its address has to be reached. How: This opens a link on a device that doesn't remember the address.
import { linReqFun   } from '../support/account.ts';  // What: Link Request Function. Why: The link-sent state is reached by requesting a link. How: This sends one and leaves the page showing the state.
import { manUrlFun   } from '../support/emulator.ts'; // What: Manifest URL Function. Why: The first-sync choice needs a cloud copy. How: This builds its REST address.
import { opeAppFun   } from '../support/account.ts';  // What: Open App Function. Why: A flow starts on a fresh install with the welcome tour skipped. How: This opens the app and skips the tour.
import { ownFetFun   } from '../support/emulator.ts'; // What: Owner Fetch Function. Why: The cloud copy is written as the emulator's owner. How: This fetches with the owner token.
import { polSetFun   } from '../support/policy.ts';   // What: Policy Setup Function. Why: The pages load under the headers Netlify really sends. How: This adds the headers and the violation listener.
import { polVioFun   } from '../support/policy.ts';   // What: Policy Violation Function. Why: Each screen reads what the browser refused. How: This reads the recorded violations.
import { reaFixFun   } from '../support/fixture.ts';  // What: Read Fixture Function. Why: The first-sync choice needs a device with its own data. How: This reads the backup.
import { sigLinFun   } from '../support/account.ts';  // What: Sign-In Link Function. Why: The signed-in screens are reached by signing in. How: This signs a device in with an emailed link.
import { synWaiFun   } from '../support/account.ts';  // What: Sync Wait Function. Why: The synced screen is checked once synced. How: This waits for the status to read "Synced".
import { test        } from '@playwright/test';       // What: Test. Why: Each flow is its own test. How: This declares them.
import { uniEmaFun   } from '../support/account.ts';  // What: Unique Email Function. Why: Each run needs its own account. How: This builds an example.com address from a prefix and the time.
import { watErrFun   } from '../support/watch.ts';    // What: Watch Errors Function. Why: A violation is also logged as a console error, which outlasts a reload. How: This collects page and console errors.
import { wriStaFun   } from '../support/storage.ts';  // What: Write State Function. Why: The first-sync choice starts from the backup. How: This writes it.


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

const EMU_ADR_ARR = [ 'http://127.0.0.1:8080', 'http://127.0.0.1:9099' ]; // What: Emulator Address Array. Why: The emulator build talks to these, which the live policy rightly never names. How: These are the Firestore and auth emulators' default addresses.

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

	await creAccFun( unpEmaStr, false ); // What: Unpaid Account Call. Why: The unpaid screen shows "Unlock sync". How: This creates the account without the claim.

	await freSigFun( curPagObj, unpEmaStr ); // What: Unpaid Sign-In Call. Why: The screen is signed in, starting on a fresh install. How: This opens the app, skips the welcome tour, and signs in the unpaid account.

	await expect( curPagObj.locator( '[data-element-name-hook~="accBuyBut"]' ) ).toBeVisible(); // What: Unlock Row Wait. Why: The screen is ready once "Unlock sync" shows. How: This waits for it.

	await cheVioFun( curPagObj, 'unpaid' ); // What: Unpaid Check Call. Why: The unpaid screen must load cleanly. How: This checks it.

	// #endregion Unpaid Screen



	// #region Synced Screen

	await curPagObj.locator( '[data-element-name-hook~="accOutBut"]' ).click(); // What: Sign-Out Click. Why: The paid account signs in next on the same device. How: This signs out.

	await creAccFun( paiEmaStr ); // What: Paid Account Call. Why: The paid screens show sync. How: This creates the account with the claim.

	await sigLinFun( curPagObj, paiEmaStr ); // What: Paid Sign-In Call. Why: The screen is signed in. How: This signs in the paid account.

	await synWaiFun( curPagObj ); // What: Sync Wait Call. Why: The paid screen is checked once synced. How: This waits for it.

	await cheVioFun( curPagObj, 'synced' ); // What: Synced Check Call. Why: The synced screen must load cleanly. How: This checks it.

	// #endregion Synced Screen



	// #region Reset Confirm

	await curPagObj.locator( '[data-element-name-hook~="resRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Reset' } ).click(); // What: Reset Open Click. Why: The signed-in confirm has its cloud option. How: This opens it.

	await expect( curPagObj.locator( '[data-element-name-hook~="resCldBut"]' ) ).toBeVisible(); // What: Confirm Wait. Why: The screen is ready once the cloud option shows. How: This waits for it.

	await cheVioFun( curPagObj, 'reset confirm' ); // What: Confirm Check Call. Why: The reset confirm must load cleanly. How: This checks it.

	// #endregion Reset Confirm



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A screen that logged an error failed even if it showed no violation. How: This expects no errors.


} );



test( 'the first-sync choice breaks no rule of the security policy', async ( { page : curPagObj } ) => { // What: Choice Policy Test. Why: A device with its own data joining an account with a cloud copy shows its own screen. How: This sets that up under the policy and checks it.


	// #region Cloud Copy Setup

	const errMesArr = watErrFun( curPagObj );       // What: Error Message Array. Why: A refused resource is also logged as an error. How: This starts watching.
	const emaAdrStr = uniEmaFun( 'csp-choice' );    // What: Email Address String. Why: The screen needs its own account. How: This builds a unique address.
	const uidValStr = await creAccFun( emaAdrStr ); // What: UID Value String. Why: The cloud copy is written under the account's ID. How: This creates the paid account.


	await ownFetFun( manUrlFun( uidValStr ), { // What: Cloud Copy Write. Why: The choice only appears when the account already has a copy. How: This writes an empty manifest into the emulator as its owner.


		method : 'PATCH', // What: Request Method. Why: The document is patched into place. How: This names the patch verb.

		body : JSON.stringify( { fields : { docs : { mapValue : { fields : {} } }, prior : { mapValue : { fields : {} } }, rev : { integerValue : '1' }, savedAt : { integerValue : '1' }, v : { integerValue : '1' } } } ) // What: Request Body. Why: The manifest has to exist for the choice to appear. How: This serializes an empty manifest.


	} );

	// #endregion Cloud Copy Setup



	// #region Choice Screen

	await polSetFun( curPagObj, EMU_ADR_ARR ); // What: Policy Setup Call. Why: The pages have to load under the policy. How: This adds the headers, with the emulator's addresses, and the violation listener.

	await wriStaFun( curPagObj, reaFixFun() ); // What: Backup Load Call. Why: The device has data of its own. How: This writes the backup.

	await curPagObj.goto( '/' ); // What: App Load. Why: The app boots on the backup. How: This opens it.

	await sigLinFun( curPagObj, emaAdrStr ); // What: Sign-In Call. Why: The first sync starts on sign-in. How: This signs in.

	await expect( curPagObj.locator( '[data-element-name-hook~="accChoBut"]' ) ).toBeVisible(); // What: Choice Wait. Why: The screen is ready once the choice shows. How: This waits for it.

	await cheVioFun( curPagObj, 'first-sync choice' ); // What: Choice Check Call. Why: The choice must load cleanly. How: This checks it.

	// #endregion Choice Screen



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A screen that logged an error failed even if it showed no violation. How: This expects no errors.


} );



test( 'the link-sent and link-needs-address screens break no rule of the security policy', async ( { page : curPagObj } ) => { // What: Link Policy Test. Why: The paste and finish forms are never reached by signing in. How: This reaches each under the policy and checks it.


	const emaAdrStr = uniEmaFun( 'csp-link' ); // What: Email Address String. Why: The links need an address the emulator can record them for. How: This builds a unique address.
	const errMesArr = watErrFun( curPagObj );  // What: Error Message Array. Why: A refused resource is also logged as an error. How: This starts watching.


	await polSetFun( curPagObj, EMU_ADR_ARR ); // What: Policy Setup Call. Why: The pages have to load under the policy. How: This adds the headers, with the emulator's addresses, and the violation listener.

	await opeAppFun( curPagObj ); // What: App Open Call. Why: The device starts as a fresh install on the welcome modal. How: This opens the app and skips the tour.

	await linReqFun( curPagObj, emaAdrStr ); // What: Link Request Call. Why: Sending a link shows the paste form. How: This sends one and leaves the page on that state.

	await expect( curPagObj.locator( '[data-element-name-hook~="accPasInp"]' ) ).toBeVisible(); // What: Paste Field Wait. Why: The screen is ready once the paste field shows. How: This waits for it.

	await cheVioFun( curPagObj, 'link-sent' ); // What: Link Sent Check Call. Why: The link-sent screen must load cleanly. How: This checks it.

	await linNeeFun( curPagObj, emaAdrStr ); // What: Link Needs Address Call. Why: Opening a link with no remembered address shows the finish form. How: This reaches that state.

	await cheVioFun( curPagObj, 'link-needs-address' ); // What: Finish Form Check Call. Why: The finish form must load cleanly. How: This checks it.



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A screen that logged an error failed even if it showed no violation. How: This expects no errors.


} );

// #endregion Module Init


