


// #region Imports

import { expect      } from '@playwright/test';            // What: Expect. Why: A screen passes only with no violations and no sideways scroll. How: This makes the assertions.
import { fieProFun   } from '../support/scripted.ts';      // What: Field Problems Function. Why: The Account screens' text fields need labels and placeholder text, as the main suite checks. How: This lists each field problem on the page.
import { keyProFun   } from '../support/scripted.ts';      // What: Keyboard Problems Function. Why: The Account screens must be usable without a mouse, as the main suite checks. How: This walks the page with the Tab key and lists each problem.
import { linNeeFun   } from '../support/account.ts';       // What: Link Needs Address Function. Why: The state where a link waits for its address has to be reached. How: This opens a link on a device that doesn't remember the address.
import { linReqFun   } from '../support/account.ts';       // What: Link Request Function. Why: The link-sent state is reached by requesting a link. How: This sends one and leaves the page showing the state.
import { linSenFun   } from '../support/account.ts';       // What: Link Sent Function. Why: The link-sent screen is checked on a fresh install. How: This reaches it.
import { LIV_LOC_STR } from '../support/app.ts';           // What: Live Locator String. Why: Results are announced through the app's shared live region. How: This matches it.
import { namProFun   } from '../support/scripted.ts';      // What: Name Problems Function. Why: Every link and button on the Account screens needs a clean announced name, as the main suite checks. How: This lists each name problem on the page.
import { opeAppFun   } from '../support/account.ts';       // What: Open App Function. Why: A flow starts on a fresh install with the welcome tour skipped. How: This opens the app and skips the tour.
import { opeUnpFun   } from '../support/account.ts';       // What: Open Unpaid Function. Why: The unpaid screen is reached the same way in both account specs. How: This creates an unpaid account and signs in.
import { pasLinFun   } from '../support/account.ts';       // What: Paste Link Function. Why: The pasted link signs in the same way in both account specs. How: This fills the paste field and presses Enter.
import { REF_WID_NUM } from '../support/accessibility.ts'; // What: Reflow Width Number. Why: WCAG's reflow criterion asks for no sideways scrolling at 320 CSS pixels, as the main suite checks. How: This is the width the reflow check opens each screen at.
import { resOpeFun   } from '../support/account.ts';       // What: Reset Open Function. Why: The signed-in reset confirm is checked. How: This opens it.
import { scaAxeFun   } from '../support/accessibility.ts'; // What: Scan Axe Function. Why: The Account screens get the shared axe-core scan, limited to what signing in changes. How: This runs it on the chosen parts of the page.
import { selTabFun   } from '../support/app.ts';           // What: Select Tab Function. Why: The Account section is opened before a sign-in that keeps it mounted. How: This switches to a tab.
import { setChoFun   } from '../support/account.ts';       // What: Set Choice Function. Why: The first-sync choice needs its account and data. How: This prepares both.
import { sidOveFun   } from '../support/accessibility.ts'; // What: Sideways Overflow Function. Why: The reflow check measures overflow the way the main suite does. How: This reads how far the page reaches past the viewport.
import { sigLinFun   } from '../support/account.ts';       // What: Sign-In Link Function. Why: The signed-in screens are reached by signing in. How: This signs a device in with an emailed link.
import { swiPaiFun   } from '../support/account.ts';       // What: Switch Paid Function. Why: The paid screens follow the unpaid one on the same device. How: This signs out and signs in a new paid account.
import { tabTopFun   } from '../support/scripted.ts';      // What: Tab Top Function. Why: A click moves the Tab starting point, and the keyboard walk should begin at the top. How: This puts it back there.
import { test        } from '@playwright/test';            // What: Test. Why: Each flow is its own test. How: This declares them.
import { uniEmaFun   } from '../support/account.ts';       // What: Unique Email Function. Why: Each run needs its own account. How: This builds an example.com address from a prefix and the time.
import { vioLinFun   } from '../support/accessibility.ts'; // What: Violation Lines Function. Why: A failure should say what broke and where. How: This lists each violation by rule and target.
import { watErrFun   } from '../support/watch.ts';         // What: Watch Errors Function. Why: A screen fails on any page error. How: This collects them.


import type { Page } from '@playwright/test'; // What: Page. Why: The helpers drive one page. How: This types their page parameter.

// #endregion Imports



/**
 * accessibility.spec.ts = Account Accessibility Spec
 *
 * @summary
 * Scans the Settings tab's Account screens that the main accessibility suite
 * can't reach, since most need the Firebase Emulator that npm run test:account
 * starts around this suite. Each screen gets the main suite's axe-core scan,
 * limited to the Account section and the reset row, since the main suite scans
 * the rest of Settings (WCAG 2.2 AA plus best practices, zero violations) at
 * 1,280px and 375px wide, and a reflow check at 320px. The screens cover the
 * section's states past the plain signed-out one, such as the first-sync
 * choice for a device with its own data joining an account that already has a
 * cloud copy, and further tests check where focus lands on that choice.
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

const LIS_PAT_REG = /Firestore\/Listen\//; // What: Listen Pattern Regular-Expression. Why: The choice tests hold or drop the sync's read requests. How: This matches Firestore's Listen address.

// #endregion Constants



// #region Helpers

// #region opeChoFun

/**
 * opeChoFun = Open Choice Function
 *
 * @summary
 * Reaches the first-sync choice: creates a paid account whose cloud copy
 * already exists, loads the real-data backup on the device, signs in, and
 * waits for the choice button to show.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 *
 * @returns A promise that settles once the choice shows, with no value.
 *
 * @example
 * ```ts
 * await opeChoFun(curPagObj) // => Promise<void>
 * ```
 *
*/

async function opeChoFun ( curPagObj : Page ) : Promise< void > {


	const emaAdrStr = await setChoFun( curPagObj, 'a11y-choice' ); // What: Email Address String. Why: The sign-in needs the account set up for the choice. How: This prepares it and holds its address.


	await sigLinFun( curPagObj, emaAdrStr ); // What: Sign-In Call. Why: The first sync starts on sign-in. How: This signs in.

	await expect( curPagObj.locator( '[data-element-name-hook~="accChoBut"]' ) ).toBeVisible(); // What: Choice Wait. Why: The screen is ready once the choice shows. How: This waits for it.


}

// #endregion opeChoFun



// #region setWidFun

/**
 * setWidFun = Set Width Function
 *
 * @summary
 * Sizes the page to one width, 900px tall, and waits 400ms for container
 * queries and transitions to finish.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to size.
 * @param widValNum - Width Value Number: The viewport width in CSS pixels.
 *
 * @returns A promise that settles once the wait ends, with no value.
 *
 * @example
 * ```ts
 * await setWidFun(curPagObj, 375) // => Promise<void>
 * ```
 *
*/

async function setWidFun ( curPagObj : Page, widValNum : number ) : Promise< void > {


	await curPagObj.setViewportSize( { height : 900, width : widValNum } ); // What: Width Set Call. Why: Each check reads one width. How: This resizes the page.

	await curPagObj.waitForTimeout( 400 ); // What: Settle Wait. Why: Container queries and transitions finish after a resize. How: This waits a moment.


}

// #endregion setWidFun



// #region chePagFun

/**
 * chePagFun = Check Page Function
 *
 * @summary
 * Checks the screen showing on a page at each width: an axe-core scan at
 * 1,280px and 375px of what signing in changes (the Account section and the
 * reset row), which must find no violations, and at 320px a check that the
 * page doesn't scroll sideways, measured as the main suite measures it. It
 * reports the violations by rule and target, so a failure says what to fix.
 * It also runs the main suite's scripted checks at desktop width: the names
 * of every link and button, a label and placeholder text for every text
 * field, and a Tab walk under reduced motion.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page showing the screen.
 * @param engNamStr - Engine Name String: The browser the project runs in.
 *
 * @returns A promise that settles once every width passed, with no value.
 *
 * @example
 * ```ts
 * await chePagFun(curPagObj, 'chromium') // => Promise<void>
 * ```
 *
*/

async function chePagFun ( curPagObj : Page, engNamStr : string ) : Promise< void > {


	for ( const widValNum of [ 1280, 375 ] ) { // What: Width Loop. Why: The section lays out differently on a phone. How: This scans at desktop and phone widths.


		await setWidFun( curPagObj, widValNum ); // What: Width Set Call. Why: Each width is scanned. How: This resizes the page and waits for it to settle.


		const axeResObj = await scaAxeFun( curPagObj, [ '[data-element-name-hook~="setAccSec"]', '[data-element-name-hook~="resRowDiv"]' ] ); // What: Axe Result Object. Why: The scan decides the test, and covers only what signing in changes, since the main suite scans the rest of Settings. How: This runs axe-core with the suite's tags on the Account section and the reset row.


		expect( vioLinFun( axeResObj.violations ), `axe at ${ widValNum.toLocaleString( 'en-US' ) }px` ).toEqual( [] ); // What: Violation Assertion. Why: A screen passes only with none. How: This lists each by rule and target.


	}



	// #region Scripted Checks

	await setWidFun( curPagObj, 1280 ); // What: Width Set Call. Why: The scripted checks run at desktop width, where the loop above ended on the phone's. How: This resizes the page and waits for it to settle.

	expect( await namProFun( curPagObj ), 'link and button names' ).toEqual( [] );              // What: No Name Problems Assertion. Why: A screen passes only with clean names. How: This compares the problems with an empty list, so a failure prints each one.
	expect( await fieProFun( curPagObj ), 'text field labels and placeholders' ).toEqual( [] ); // What: No Field Problems Assertion. Why: A screen passes only when every shown text field has a label and placeholder text. How: This compares the problems with an empty list, so a failure prints each one.

	// #endregion Scripted Checks



	// #region Keyboard Walk

	await curPagObj.emulateMedia( { reducedMotion : 'reduce' } ); // What: Reduced Motion Emulation. Why: The walk expects the page to jump to each stop rather than glide. How: This makes the page match prefers-reduced-motion.

	await tabTopFun( curPagObj ); // What: Tab Start Reset Call. Why: The walk should begin at the top, not at the control an earlier step clicked. How: This moves the Tab starting point there.

	expect( await keyProFun( curPagObj, engNamStr, null ), 'keyboard walk' ).toEqual( [] ); // What: No Keyboard Problems Assertion. Why: A screen passes only when its keyboard walk finds no problems. How: This compares the problems with an empty list, so a failure prints each one.

	await curPagObj.emulateMedia( { reducedMotion : null } ); // What: Motion Restore Call. Why: Later steps and screens run with the visitor's usual motion. How: This clears the emulation.

	// #endregion Keyboard Walk



	// #region Reflow Check

	await setWidFun( curPagObj, REF_WID_NUM ); // What: Width Set Call. Why: WCAG reflow allows no sideways scroll at 320px. How: This resizes the page and waits for it to settle.

	expect( await sidOveFun( curPagObj ), `sideways overflow at ${ REF_WID_NUM }px` ).toEqual( [] ); // What: Reflow Assertion. Why: The page passes only when nothing reaches past its sides, measured the way the main suite does. How: This expects no overflow problems.

	// #endregion Reflow Check


}

// #endregion chePagFun

// #endregion Helpers



// #region Module Init

test( 'the signed-in Account screens pass the accessibility checks', async ( { browserName : engNamStr, page : curPagObj } ) => { // What: Signed-In Screens Test. Why: The main suite only reaches the signed-out section. How: This signs in unpaid, then paid, and checks each screen and the reset confirm.


	// #region Test Setup

	const errMesArr = watErrFun( curPagObj );     // What: Error Message Array. Why: A screen fails on any page error. How: This starts watching.
	const unpEmaStr = uniEmaFun( 'a11y-unpaid' ); // What: Unpaid Email String. Why: The unpaid screen needs its own account. How: This builds a unique address.
	const paiEmaStr = uniEmaFun( 'a11y-paid' );   // What: Paid Email String. Why: The paid screens need their own account. How: This builds a unique address.

	// #endregion Test Setup



	// #region Unpaid Screen

	await opeUnpFun( curPagObj, unpEmaStr ); // What: Unpaid Open Call. Why: The unpaid screen is the one checked. How: This creates the account, signs a fresh install in, and waits for "Unlock sync".

	await chePagFun( curPagObj, engNamStr ); // What: Unpaid Check Call. Why: The unpaid screen must pass. How: This checks it.

	// #endregion Unpaid Screen



	// #region Paid Screens

	await curPagObj.setViewportSize( { height : 900, width : 1280 } ); // What: Width Reset Call. Why: The earlier check left the page at a narrow width, so the sign-out and sign-in run at the desktop width. How: This restores the width.

	await swiPaiFun( curPagObj, paiEmaStr ); // What: Paid Switch Call. Why: The paid screens show sync. How: This signs out, signs in a new paid account, and waits for the sync.

	await chePagFun( curPagObj, engNamStr ); // What: Paid Check Call. Why: The synced screen must pass. How: This checks it.

	// #endregion Paid Screens



	// #region Reset Confirm

	await curPagObj.setViewportSize( { height : 900, width : 1280 } ); // What: Width Reset Call. Why: The reset row is opened at desktop width. How: This restores the width.

	await resOpeFun( curPagObj ); // What: Reset Open Call. Why: The signed-in confirm has its cloud option. How: This opens it and waits for that option.

	await chePagFun( curPagObj, engNamStr ); // What: Confirm Check Call. Why: The reset confirm must pass. How: This checks it.

	// #endregion Reset Confirm



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A screen that logged an error failed even if it passed. How: This expects no errors.


} );



test( 'the first-sync choice passes the accessibility checks', async ( { browserName : engNamStr, page : curPagObj } ) => { // What: Choice Screen Test. Why: A device with its own data joining an account with a cloud copy asks which to keep. How: This sets that up and checks the choice.


	const errMesArr = watErrFun( curPagObj ); // What: Error Message Array. Why: A screen fails on any page error. How: This starts watching.


	await opeChoFun( curPagObj ); // What: Choice Open Call. Why: The choice screen is the one checked. How: This reaches it.



	await chePagFun( curPagObj, engNamStr ); // What: Choice Check Call. Why: The choice must pass. How: This checks it.



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A screen that logged an error failed even if it passed. How: This expects no errors.


} );



test( 'the first-sync choice hands focus on and announces the result', async ( { page : curPagObj } ) => { // What: Choice Focus Test. Why: Pressing the choice removes the row holding focus, which must not fall to the page. How: This reaches the choice, presses it from the keyboard, and checks the announced result and where focus lands.


	const errMesArr = watErrFun( curPagObj ); // What: Error Message Array. Why: A screen fails on any page error. How: This starts watching.


	await opeChoFun( curPagObj ); // What: Choice Open Call. Why: The choice is the control pressed. How: This reaches it.



	await curPagObj.locator( '[data-element-name-hook~="accChoBut"]' ).focus(); // What: Choice Focus Call. Why: A keyboard user presses the choice with focus on it. How: This focuses the choice button.
	await curPagObj.keyboard.press( 'Enter' );                                  // What: Choice Press Call. Why: The press removes the choice row. How: This presses Enter on the focused button.

	await expect( curPagObj.locator( LIV_LOC_STR ), 'the first sync’s result is announced' ).toHaveText( /^Synced at / );                                // What: Result Announcement Assertion. Why: The choice starts a sync whose result a screen reader user has to hear. How: This checks the live region holds the synced sentence.
	await expect( curPagObj.locator( '[data-element-name-hook~="accNowBut"]' ), 'focus lands on "Sync now" once the choice row is gone' ).toBeFocused(); // What: Handoff Assertion. Why: Focus must not fall to the page when the choice row unmounts. How: This waits for "Sync now" to hold focus once its sync ends.



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A screen that logged an error failed even if it passed. How: This expects no errors.


} );



test( 'the first-sync choice announces its question when it appears', async ( { page : curPagObj } ) => { // What: Choice Question Test. Why: Sync waits on this answer, which a screen reader user has to hear. How: This signs in by pasting the link, so the Account section stays mounted, and checks the live region holds the question.


	const errMesArr = watErrFun( curPagObj ); // What: Error Message Array. Why: A screen fails on any page error. How: This starts watching.


	const emaAdrStr = await setChoFun( curPagObj, 'a11y-choice' ); // What: Email Address String. Why: The sign-in needs the account set up for the choice. How: This prepares it and holds its address.


	await selTabFun( curPagObj, 'settings' ); // What: Settings Open Call. Why: The Account section has to be mounted before the sign-in. How: This opens the Settings tab.

	const linAdrStr = await linReqFun( curPagObj, emaAdrStr ); // What: Link Address String. Why: The paste field takes the emailed link. How: This requests a link and reads it back.


	await pasLinFun( curPagObj, linAdrStr ); // What: Link Sign-In Call. Why: Pasting the link signs in without a reload. How: This pastes it and submits.

	await expect( curPagObj.locator( LIV_LOC_STR ), 'the choice’s question is announced' ).toHaveText( 'Which data should this account keep?', { timeout : 30000 } ); // What: Question Announcement Assertion. Why: The sign-in and the first sync both have to finish first. How: This checks the live region holds the question.



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A screen that logged an error failed even if it passed. How: This expects no errors.


} );



test( 'the first-sync choice keeps focus when the window regains focus', async ( { page : curPagObj } ) => { // What: Choice Window Focus Test. Why: Returning to the window starts a sync run, which must not swap the waiting choice row away from a keyboard user's button. How: This reaches the choice, focuses a button, fires the window's focus event, lets the run settle, and checks the button still holds focus.


	const errMesArr = watErrFun( curPagObj ); // What: Error Message Array. Why: A screen fails on any page error. How: This starts watching.


	await opeChoFun( curPagObj ); // What: Choice Open Call. Why: The choice is the control focused. How: This reaches it.



	const choButObj = curPagObj.locator( '[data-element-name-hook~="accChoBut"]' ); // What: Choice Button Object. Why: The same button is checked before and after the run. How: This finds the choice button.


	await choButObj.focus(); // What: Choice Focus Call. Why: A keyboard user rests on the choice. How: This focuses the button.

	await curPagObj.evaluate( () => window.dispatchEvent( new Event( 'focus' ) ) );            // What: Window Focus Call. Why: Returning to the window pulls a sync, which reads the account again. How: This fires the window's focus event the sync listens for.
	await curPagObj.evaluate( () => new Promise( ( finFun ) => setTimeout( finFun, 1500 ) ) ); // What: Run Settle Wait. Why: The run's remount, if any, happens a moment after the event. How: This waits 1,500ms in the page, which gives the run time to finish.

	await expect( choButObj, 'the choice button still holds focus after the window-focus sync' ).toBeFocused(); // What: Focus Kept Assertion. Why: A remounted row would leave focus on the page. How: This expects the same button focused.



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A screen that logged an error failed even if it passed. How: This expects no errors.


} );



test( 'a first-sync choice made while a run is in flight still settles', async ( { page : curPagObj } ) => { // What: Choice In Flight Test. Why: A choice pressed during another sync run used to be dropped, leaving the question up and nothing announced. How: This holds the window focus run's read of the cloud, presses the choice meanwhile, releases the read, and checks the first sync finishes.


	const errMesArr = watErrFun( curPagObj ); // What: Error Message Array. Why: A screen fails on any page error. How: This starts watching.


	await opeChoFun( curPagObj ); // What: Choice Open Call. Why: The choice is what gets pressed. How: This reaches it.



	// #region Held Run

	const relFunArr : Array< () => void > = []; // What: Release Function Array. Why: Each held request is let through later. How: This collects one release per request.


	await curPagObj.route( LIS_PAT_REG, async ( rouCurObj ) => { // What: Read Hold Route. Why: The focus run has to stay under way while the choice is pressed. How: This holds each read request until the test releases it.


		await new Promise< void >( ( relCurFun ) => { relFunArr.push( relCurFun ); } ); // What: Release Wait. Why: The request waits for the test. How: This records its release.

		await rouCurObj.continue().catch( () => {} ); // What: Request Continue. Why: A released request goes on to the emulator, unless the page already gave it up. How: This continues it, ignoring a closed one.


	} );

	await curPagObj.evaluate( () => window.dispatchEvent( new Event( 'focus' ) ) ); // What: Window Focus Call. Why: Returning to the window starts a run with no choice. How: This fires the window's focus event.

	await expect.poll( () => relFunArr.length, { message : 'the focus run is waiting on the cloud' } ).toBeGreaterThan( 0 ); // What: Held Run Assertion. Why: The press has to land while that run is under way. How: This waits for its read to be held.

	// #endregion Held Run



	// #region Choice Press

	await curPagObj.locator( '[data-element-name-hook~="accChoBut"]' ).click(); // What: Choice Press Call. Why: This is the press that was dropped. How: This clicks the choice.

	await curPagObj.unroute( LIS_PAT_REG ); // What: Route Removal. Why: Later reads pass freely. How: This removes the hold.

	for ( const relCurFun of relFunArr ) relCurFun(); // What: Release Loop. Why: The held run can now finish. How: This lets each held request through.


	await expect( curPagObj.locator( LIV_LOC_STR ), 'the first sync’s result is announced' ).toHaveText( /^Synced at /, { timeout : 30000 } ); // What: Result Announcement Assertion. Why: The kept choice has to run. How: This checks the live region holds the synced sentence.
	await expect( curPagObj.locator( '[data-element-name-hook~="accChoBut"]' ), 'the choice row is gone' ).toHaveCount( 0 );                   // What: Row Gone Assertion. Why: The question is answered. How: This checks the choice button left.

	// #endregion Choice Press



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A screen that logged an error failed even if it passed. How: This expects no errors.


} );



test( 'a retried first sync that stops to ask announces the question and focuses a choice', async ( { page : curPagObj } ) => { // What: Retried First Sync Test. Why: "Sync now" after a failed first sync can end at the question, which unmounts the button. How: This fails the first sync's cloud reads, presses "Sync now" from the keyboard once they pass, and checks the announcement and focus.


	const errMesArr = watErrFun( curPagObj ); // What: Error Message Array. Why: A screen fails on any page error. How: This starts watching.



	// #region Failed First Sync

	const emaAdrStr = await setChoFun( curPagObj, 'a11y-choice' ); // What: Email Address String. Why: The sign-in needs the account set up for the choice. How: This prepares it and holds its address.


	await curPagObj.route( LIS_PAT_REG, ( rouCurObj ) => rouCurObj.abort() ); // What: Read Abort Route. Why: The first sync has to fail. How: This drops each read request.

	await sigLinFun( curPagObj, emaAdrStr ); // What: Sign-In Call. Why: The first sync starts on sign-in. How: This signs in.

	await expect( curPagObj.locator( '[data-element-name-hook~="accStaSpa"]' ) ).toHaveText( /^The last sync didn’t finish/, { timeout : 30000 } ); // What: Failed Sync Wait. Why: The retry starts from the error status. How: This waits for the error sentence.

	// #endregion Failed First Sync



	// #region Retried Sync

	await curPagObj.unroute( LIS_PAT_REG ); // What: Route Removal. Why: The retry has to reach the cloud. How: This removes the abort.


	errMesArr.length = 0; // What: Staged Error Clear. Why: The browser logs the dropped requests, which the test caused. How: This empties the list before the retry.


	await curPagObj.locator( '[data-element-name-hook~="accNowBut"]' ).press( 'Enter' ); // What: Sync Now Press Call. Why: A keyboard user retries. How: This presses Enter on "Sync now".

	await expect( curPagObj.locator( '[data-element-name-hook~="accChoBut"]' ) ).toBeFocused( { timeout : 30000 } );                               // What: Choice Focus Assertion. Why: "Sync now" unmounted while it held focus. How: This checks the first choice holds focus.
	await expect( curPagObj.locator( LIV_LOC_STR ), 'the question is what stays announced' ).toHaveText( 'Which data should this account keep?' ); // What: Question Announcement Assertion. Why: The status sentence must not replace the question. How: This checks the shared region.

	// #endregion Retried Sync



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A retry that logged an error failed even if it passed. How: This expects no errors.


} );



test( 'the link-sent and link-needs-address screens pass the accessibility checks', async ( { browserName : engNamStr, page : curPagObj } ) => { // What: Link Screens Test. Why: A signed-out device shows a paste form once a link is sent and a finish form when a link opens where it wasn't requested, and neither is reached by signing in. How: This reaches each and checks it.


	const emaAdrStr = uniEmaFun( 'a11y-link' ); // What: Email Address String. Why: The links need an address the emulator can record them for. How: This builds a unique address.
	const errMesArr = watErrFun( curPagObj );   // What: Error Message Array. Why: A screen fails on any page error. How: This starts watching.



	// #region Link Sent Screen

	await linSenFun( curPagObj, emaAdrStr ); // What: Link Sent Call. Why: Sending a link shows the paste form. How: This reaches that state on a fresh install.

	await chePagFun( curPagObj, engNamStr ); // What: Link Sent Check Call. Why: The link-sent screen must pass. How: This checks it.

	// #endregion Link Sent Screen



	// #region Link Needs Address Screen

	await curPagObj.setViewportSize( { height : 900, width : 1280 } ); // What: Width Reset Call. Why: The earlier check left the page at a narrow width. How: This restores the width.

	await linNeeFun( curPagObj, emaAdrStr ); // What: Link Needs Address Call. Why: Opening a link with no remembered address shows the finish form. How: This reaches that state.

	await chePagFun( curPagObj, engNamStr ); // What: Finish Form Check Call. Why: The finish form must pass. How: This checks it.

	// #endregion Link Needs Address Screen



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A screen that logged an error failed even if it passed. How: This expects no errors.


} );



test( "the Account section's error state passes the accessibility checks", async ( { browserName : engNamStr, page : curPagObj } ) => { // What: Error Screen Test. Why: A failed sign-in adds a message no other screen shows. How: This pastes a link that isn't a sign-in link and checks the screen with its error.


	const emaAdrStr = uniEmaFun( 'a11y-error' ); // What: Email Address String. Why: The link needs an address the emulator can record it for. How: This builds a unique address.
	const errMesArr = watErrFun( curPagObj );    // What: Error Message Array. Why: A screen fails on any page error. How: This starts watching.


	await opeAppFun( curPagObj ); // What: App Open Call. Why: The device starts as a fresh install on the welcome modal. How: This opens the app and skips the tour.

	await linReqFun( curPagObj, emaAdrStr ); // What: Link Request Call. Why: Sending a link shows the paste form. How: This sends one and leaves the page on that state.



	await pasLinFun( curPagObj, 'https://example.com/' ); // What: Wrong Link Paste Call. Why: An address that isn't a sign-in link fails without a request. How: This types it into the paste field and presses Enter.

	await expect( curPagObj.locator( '[data-element-name-hook~="accErrPar"]' ) ).toHaveText( 'That isn’t a sign-in link from Ease My Life.' ); // What: Error Wait. Why: The screen is ready once the message shows. How: This waits for the alert region's sentence.



	await chePagFun( curPagObj, engNamStr ); // What: Error Check Call. Why: The error state must pass. How: This checks it.



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A screen that logged an error failed even if it passed. How: This expects no errors.


} );

// #endregion Module Init


