


// #region Imports

import { bacUplFun   } from '../support/account.ts';         // What: Backup Upload Function. Why: The device signs in on the backup and uploads before the change. How: This writes the state, opens the app, signs in, and waits for the sync.
import { conChaFun   } from '../support/update.ts';          // What: Controller Change Function. Why: A new version taking control starts the flow. How: This fires the control change.
import { creAccFun   } from '../support/account.ts';         // What: Create Account Function. Why: The flow needs its own paid emulator account. How: This creates one.
import { EMU_PRO_STR } from '../../src/emulator-project.ts'; // What: Emulator Project String. Why: The manifest's address names the project. How: This is the demo project.
import { expect      } from '@playwright/test';              // What: Expect. Why: Each step asserts on what the page and the cloud hold. How: This makes the assertions.
import { fakWorFun   } from '../support/update.ts';          // What: Fake Worker Function. Why: The suites block service workers, so the update flow's inputs are faked. How: This fakes the controller, the registration, and the visibility.
import { FIR_EMU_STR } from '../support/emulator.ts';        // What: Firestore Emulator String. Why: The test reads the manifest straight from the Firestore emulator. How: This is its address.
import { FIX_DAY_STR } from '../support/app.ts';             // What: Fixture Day String. Why: The device's daily list is built on a known day before the change. How: This is that Chicago date.
import { insClcFun   } from '../support/clock.ts';           // What: Install Clock Function. Why: The flow runs on a chosen day, so its daily list is built at a known moment. How: This fakes the page's clock before it loads.
import { locDayFun   } from '../support/clock.ts';           // What: Local Day Function. Why: The flow checks which day a list was built on. How: This reads a timestamp's Chicago date.
import { NOT_MES_STR } from '../support/update.ts';          // What: Note Message String. Why: The note is found by its message. How: This is the text it shows.
import { reaFixFun   } from '../support/fixture.ts';         // What: Read Fixture Function. Why: The device starts on real data. How: This reads the backup.
import { subHolFun   } from '../support/app.ts';             // What: Submit Holiday Function. Why: A custom holiday is added through the Settings form. How: This names, dates, and adds it.
import { test        } from '@playwright/test';              // What: Test. Why: The flow is its own test. How: This declares it.
import { uniEmaFun   } from '../support/account.ts';         // What: Unique Email Function. Why: Each run needs its own account. How: This builds an example.com address from a prefix and the time.
import { visSetFun   } from '../support/update.ts';          // What: Visibility Set Function. Why: Hiding the app is what starts both the upload and the quiet reload. How: This sets the faked visibility and fires its event.
import { waiStaFun   } from '../support/storage.ts';         // What: Wait State Function. Why: The change has to be saved before it waits to sync. How: This waits for it in storage.
import { watErrFun   } from '../support/watch.ts';           // What: Watch Errors Function. Why: The flow fails on a page error before the reload. How: This collects them.


import type { Page } from '@playwright/test'; // What: Page. Why: The helpers drive the device's page. How: This types their page parameter.

// #endregion Imports



/**
 * update.spec.ts = Account Update Spec
 *
 * @summary
 * Checks that an app update doesn't reload over an account sync that is
 * waiting or under way, and doesn't wait on one with nothing left to upload,
 * against the Firebase Emulator, which npm run test:account starts and stops
 * around this suite. In each test a paid device signs in on a chosen day and
 * uploads, waits for that day's list, makes a change that waits to sync, and
 * receives a new version while visible, so the update note shows. Hiding the
 * app then starts the waiting upload, whose commit requests a route holds.
 * Each test then checks when the page reloads, such as only once the held
 * commit lands and the manifest's revision moves.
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

const HOL_NAM_STR = 'Update Holiday'; // What: Holiday Name String. Why: The change that waits to sync must be found in storage. How: This names the holiday it adds.
const HOL_TWO_STR = 'Rerun Holiday';  // What: Holiday Two String. Why: The change made during the held upload must be found in storage. How: This names the second holiday the rerun test adds.

// #endregion Constants



// #region Helpers

// #region devSetFun

/**
 * devSetFun = Device Setup Function
 *
 * @summary
 * Readies a paid device on the backup: creates a paid account with its own
 * address, fakes the clock at noon on day one and a controlled worker, opens
 * the app, signs in through the emailed link, and waits for the first upload
 * and day one's list. It starts watching for page errors first, and hands
 * back the error list and the manifest's address in the emulator.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 *
 * @returns A promise that resolves with the error list and the manifest's
 *          REST address.
 *
 * @example
 * ```ts
 * await devSetFun(curPagObj) // => { errMesArr, manUrlStr }
 * ```
 *
*/

async function devSetFun ( curPagObj : Page ) : Promise< { errMesArr : string[], manUrlStr : string } > {


	// #region Account Setup

	const emaAdrStr = uniEmaFun( 'update' );                                                                              // What: Email Address String. Why: Each run needs its own account. How: This builds a unique address.
	const errMesArr = watErrFun( curPagObj );                                                                             // What: Error Message Array. Why: The flow fails on a page error before the reload. How: This starts watching.
	const uidValStr = await creAccFun( emaAdrStr );                                                                       // What: UID Value String. Why: The manifest is read by the account's ID. How: This creates the paid account.
	const manUrlStr = `${ FIR_EMU_STR }/v1/projects/${ EMU_PRO_STR }/databases/(default)/documents/users/${ uidValStr }`; // What: Manifest URL String. Why: The test reads the emulator's copy directly. How: This is the manifest's REST address.

	// #endregion Account Setup



	// #region Device Boot And Sync

	await insClcFun( curPagObj, FIX_DAY_STR, 12 ); // What: Clock Install Call. Why: The device starts at noon on day one, so it builds that day's list. How: This fakes its clock before anything loads.

	await fakWorFun( curPagObj, true ); // What: Worker Fake Call. Why: The update flow needs a controlled page. How: This fakes one before anything loads.

	await bacUplFun( curPagObj, emaAdrStr, reaFixFun() ); // What: First Upload Call. Why: The device's copy has to be in the cloud before the change, and only a signed-in paid device syncs. How: This writes the backup, opens the app, signs in, and waits for the first upload.

	await waiStaFun( curPagObj, ( staAppObj ) => !!staAppObj.today.generatedAt && locDayFun( staAppObj.today.generatedAt ) === FIX_DAY_STR, "day one's list built on the device" ); // What: Day List Wait. Why: A list built while the upload is held would start a fresh two-minute wait and hold the reload past the test. How: This waits for day one's list before the change.

	// #endregion Device Boot And Sync



	return { errMesArr, manUrlStr }; // What: Setup Return. Why: Each test checks the errors and reads the manifest. How: This hands back both.


}

// #endregion devSetFun



// #region holAddFun

/**
 * holAddFun = Holiday Add Function
 *
 * @summary
 * Adds a custom holiday on the Settings tab the way a person does, naming it,
 * dating it, and pressing "Add", then waits for it in storage. The holiday is
 * the change that waits to sync. It expects the Settings tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param holNamStr - Holiday Name String: The holiday's name.
 * @param holDatStr - Holiday Date String: The holiday's ISO date.
 *
 * @returns A promise that settles once the holiday is saved, with no value.
 *
 * @example
 * ```ts
 * await holAddFun(curPagObj, HOL_NAM_STR, '2026-11-03') // => Promise<void>
 * ```
 *
*/

async function holAddFun ( curPagObj : Page, holNamStr : string, holDatStr : string ) : Promise< void > {


	await subHolFun( curPagObj, holNamStr, holDatStr ); // What: Holiday Submit Call. Why: The device makes a change that waits to sync, starting the two-minute wait on click. How: This names, dates, and adds the holiday.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.holidays.custom.some( ( holCusObj ) => holCusObj.name === holNamStr ), 'the holiday saved on the device' ); // What: Holiday Save Wait. Why: The change has to be saved and waiting. How: This waits for the holiday in storage.

	await curPagObj.evaluate( () => ( document.activeElement as HTMLElement ).blur() ); // What: Field Blur Call. Why: The form leaves focus in the empty holiday name field, and the app holds a reload while a text field has focus, which a person has moved off before hiding the app. How: This blurs the focused element, so the hidden app can reload. // What: Type Assertion Note. Why: activeElement types as Element, which has no blur. How: Every element that can hold focus in this app is an HTMLElement.


}

// #endregion holAddFun



// #region revReaFun

/**
 * revReaFun = Revision Read Function
 *
 * @summary
 * Reads the account's manifest from the Firestore emulator as its owner and
 * returns its revision number, which moves each time an upload commits.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param manUrlStr - Manifest URL String: The manifest's REST address in the
 *                    emulator.
 *
 * @returns A promise that resolves with the manifest's revision.
 *
 * @example
 * ```ts
 * await revReaFun(manUrlStr) // => 3
 * ```
 *
*/

const revReaFun = ( manUrlStr : string ) : Promise< number > => fetch( manUrlStr, { headers : { 'Authorization' : 'Bearer owner' } } ).then( ( resCurObj ) => resCurObj.json() ).then( ( manDocObj ) => Number( manDocObj.fields.rev.integerValue ) ); // What: Revision Read Function. Why: An upload lands when the manifest's revision moves. How: This reads the manifest from the emulator as its owner and returns its revision.

// #endregion revReaFun



type CmtHolTyp = { // What: Commit Hold Type. Why: Both tests go on from a held upload with the same values. How: This is the shape cmtHolFun hands back.


	begRevNum : number;     // What: Begin Revision Number. Why: Each test checks the revision moved past it. How: This is the revision after the first upload.
	cmtRelFun : () => void; // What: Commit Release Function. Why: Each test lets the held commit go at its own moment. How: This releases it.
	errMesArr : string[];   // What: Error Message Array. Why: The flow fails on a page error before the reload. How: This is the list the setup started.
	manUrlStr : string;     // What: Manifest URL String. Why: Each test reads the emulator's copy directly. How: This is the manifest's REST address.


};

// #region cmtHolFun

/**
 * cmtHolFun = Commit Hold Function
 *
 * @summary
 * Readies a paid device mid-upload with an update waiting: sets the device up
 * through devSetFun, adds a holiday that waits to sync, brings in a new
 * version while visible and checks the update note shows, then holds every
 * commit request behind a route, marks the page so a reload would show, hides
 * the app, and waits for the held commit to be sent. It hands back the
 * revision from before the upload and the release for the held commit.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 *
 * @returns A promise that resolves with the starting revision, the commit
 *          release, the error list, and the manifest's REST address.
 *
 * @example
 * ```ts
 * await cmtHolFun(curPagObj) // => { begRevNum, cmtRelFun, errMesArr, ... }
 * ```
 *
*/

async function cmtHolFun ( curPagObj : Page ) : Promise< CmtHolTyp > {


	// #region Device And Release Setup

	const { errMesArr, manUrlStr } = await devSetFun( curPagObj ); // What: Error Message Array. Why: The flow fails on a page error before the reload. How: This is the list the setup started. // What: Manifest URL String. Why: The test reads the emulator's copy directly. How: This is the manifest's REST address.



	let cmtRelFun = () => {}; // What: Commit Release Function. Why: The held commit goes through only once the test lets it. How: The promise below replaces this with its resolver.


	const cmtRelPro = new Promise< void >( ( resProFun ) => { cmtRelFun = () => resProFun(); } ); // What: Commit Release Promise. Why: The route holds the commit until the test lets it go. How: This settles once cmtRelFun is called.



	const begRevNum = await revReaFun( manUrlStr ); // What: Begin Revision Number. Why: The held upload must move the revision past this. How: This reads it after the first upload.

	// #endregion Device And Release Setup



	// #region Pending Change And Note

	await holAddFun( curPagObj, HOL_NAM_STR, '2026-11-03' ); // What: Holiday Add Call. Why: The device makes a change that waits to sync. How: This adds a holiday and waits for it in storage.

	await conChaFun( curPagObj ); // What: Control Change Call. Why: A new version takes over while the app is visible. How: This fires the event.

	await expect( curPagObj.getByText( NOT_MES_STR ) ).toBeVisible(); // What: Note Shown Assertion. Why: The update is ready and waiting for the app to be hidden. How: This checks the note shows.

	// #endregion Pending Change And Note



	// #region Held Commit Setup

	await curPagObj.route( /documents:commit/, async ( rouCurObj ) => { // What: Commit Hold Route. Why: The upload has to stay under way while the test checks the page or makes a further change. How: This holds each commit request until the test releases them, after which they pass straight through.


		await cmtRelPro; // What: Release Wait. Why: The commit waits for the test. How: This waits for the release promise.

		await rouCurObj.continue(); // What: Commit Continue Call. Why: Once released, the upload lands. How: This sends the commit on to the emulator.


	} );



	await curPagObj.evaluate( () => { window.__stiMarBoo = true; } ); // What: Still Mark Call. Why: A reload would clear anything the page set. How: This marks the page.


	const cmtReqPro = curPagObj.waitForRequest( /documents:commit/ ); // What: Commit Request Promise. Why: The upload is under way once its commit is sent. How: This waits for the commit request.


	await visSetFun( curPagObj, 'hidden' ); // What: Hide Call. Why: Hiding the app tries the quiet reload and starts the waiting upload. How: This hides the app.

	await cmtReqPro; // What: Commit Request Wait. Why: The test's own steps run while the upload is held. How: This waits for the commit to be sent.

	// #endregion Held Commit Setup



	return { begRevNum, cmtRelFun, errMesArr, manUrlStr }; // What: Hold Return. Why: Each test checks the held upload and then releases it. How: This hands back the revision, the release, the errors, and the address.


}

// #endregion cmtHolFun

// #endregion Helpers



// #region Module Init

test( 'a hidden app holds a new version back while a change syncs, then reloads once the upload lands', async ( { page : curPagObj } ) => { // What: Sync Update Test. Why: A reload would cut off a change waiting to sync or an upload under way. How: This makes a change, readies an update, hides the app with the upload's commit held, checks no reload comes, then lets the commit through and waits for the reload.


	const { begRevNum, cmtRelFun, errMesArr, manUrlStr } = await cmtHolFun( curPagObj ); // What: Begin Revision Number. Why: The change's upload must move the revision past this. How: This is the revision after the first upload. // What: Commit Release Function. Why: The held commit goes through only once the test has checked no reload came. How: This releases it. // What: Error Message Array. Why: The flow fails on a page error before the reload. How: This is the list the setup started. // What: Manifest URL String. Why: The test reads the emulator's copy directly. How: This is the manifest's REST address.



	// #region Held Upload Checks

	expect( await curPagObj.evaluate( () => !!window.__stiMarBoo ) ).toBe( true ); // What: No Reload Assertion. Why: The waiting change and the running upload must hold the reload back. How: This checks the page's mark is still set.
	expect( await revReaFun( manUrlStr ) ).toBe( begRevNum );                      // What: Held Revision Assertion. Why: The upload hasn't landed while its commit is held. How: This checks the revision hasn't moved.
	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] );                     // What: Error Assertion. Why: A flow that logged an error failed even if it finished. How: This expects no errors up to the reload, since the reload aborts Firestore's long-polling requests, which WebKit reports as page errors (measured 2026-11-19).

	// #endregion Held Upload Checks



	// #region Release And Reload

	await Promise.all( [ curPagObj.waitForEvent( 'load' ), cmtRelFun() ] ); // What: Upload Reload Wait. Why: Once the upload lands, a hidden app takes the new version. How: This releases the commit and waits for the page to load again.

	expect( await revReaFun( manUrlStr ) ).toBeGreaterThan( begRevNum ); // What: Landed Revision Assertion. Why: The reload must come after the upload landed. How: This checks the revision moved.

	// #endregion Release And Reload


} );



test( 'a hidden app reloads once a rerun uploads a change made during a sync, without waiting out its two minutes', async ( { page : curPagObj } ) => { // What: Rerun Update Test. Why: A sync uploads every change made before it starts, so the two-minute wait that a change made during the last sync started must not hold the reload once the rerun has uploaded it. How: This hides the app with the first upload's commit held, makes a second change, then lets the commits through and waits for the reload well inside two minutes.


	const { begRevNum, cmtRelFun, errMesArr, manUrlStr } = await cmtHolFun( curPagObj ); // What: Begin Revision Number. Why: Both uploads must move the revision past this. How: This is the revision after the first upload. // What: Commit Release Function. Why: The held commit goes through only once the second change is made. How: This releases it. // What: Error Message Array. Why: The flow fails on a page error before the reload. How: This is the list the setup started. // What: Manifest URL String. Why: The test reads the emulator's copy directly. How: This is the manifest's REST address.



	// #region Second Change During Upload

	await holAddFun( curPagObj, HOL_TWO_STR, '2026-11-04' ); // What: Second Holiday Add Call. Why: A change made during a sync starts its own two-minute wait, and the sync reruns to upload it. How: This adds a second holiday while the commit is held.

	expect( await curPagObj.evaluate( () => !!window.__stiMarBoo ) ).toBe( true ); // What: No Reload Assertion. Why: The running upload must hold the reload back. How: This checks the page's mark is still set.
	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] );                     // What: Error Assertion. Why: A flow that logged an error failed even if it finished. How: This expects no errors up to the reload, since the reload aborts Firestore's long-polling requests, which WebKit reports as page errors (measured 2026-11-19).

	// #endregion Second Change During Upload



	// #region Rerun Reload

	await Promise.all( [ curPagObj.waitForEvent( 'load', { timeout : 30000 } ), cmtRelFun() ] ); // What: Rerun Reload Wait. Why: Once the rerun has uploaded the second change, nothing is left to upload, so a hidden app takes the new version well before the second change's two minutes are up. How: This releases the commits and waits up to 30 seconds for the page to load again.

	expect( await revReaFun( manUrlStr ) ).toBeGreaterThanOrEqual( begRevNum + 2 ); // What: Rerun Revision Assertion. Why: The reload must come after both the first upload and the rerun landed. How: This checks the revision moved by at least two commits.

	// #endregion Rerun Reload


} );

// #endregion Module Init


