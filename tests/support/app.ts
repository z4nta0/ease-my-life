


// #region Imports

import { insClcFun } from './clock.ts';   // What: Install Clock Function. Why: Opening the backup starts the fake clock on a fixed day. How: This installs it.
import { locDayFun } from './clock.ts';   // What: Local Day Function. Why: Generation is confirmed by the Chicago date of its timestamp. How: This reads generatedAt's date.
import { reaFixFun } from './fixture.ts'; // What: Read Fixture Function. Why: Opening the backup needs its real data. How: This reads the backup.
import { setClcFun } from './clock.ts';   // What: Set Clock Function. Why: Opening a day moves the fake clock to it first. How: This jumps the clock to the day's hour.
import { waiStaFun } from './storage.ts'; // What: Wait State Function. Why: The generated list lands on disk a moment after it shows. How: This polls until the day's list is saved.
import { wriStaFun } from './storage.ts'; // What: Write State Function. Why: Opening the backup writes it into the page. How: This loads it.


import type { Page      } from '@playwright/test';             // What: Page. Why: Every helper drives a Playwright page. How: This types each helper's page parameter.
import type { StaAppTyp } from '../../src/core/data-model.ts'; // What: State App Type. Why: Opening a day hands back the saved state it produced. How: This types opeDayFun's result.

// #endregion Imports



/**
 * app.ts = App
 *
 * @summary
 * Moves around the running app the way a person would, such as opening a
 * chosen Chicago day, which moves the fake clock, loads the page fresh so the
 * Today tab runs its own new-day check, and waits for that day's list to be
 * saved. It also holds the placeholder tip page address the test server builds
 * the app with, and the helpers that drive a form the way a person does, such
 * as sending the support form with the server's answer faked.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const TIP_URL_STR = '/robots.txt?tip-page'; // What: Tip URL String. Why: The "Buy Me a Coffee" button needs a tip page address in tests, and a real one would leave the test server. How: This same-origin placeholder is the test server's VITE_TIP_URL.

// #endregion Constants



// #region Helpers

// #region opeDayFun

/**
 * opeDayFun = Open Day Function
 *
 * @summary
 * Opens the app on a Chicago date at the given hour and waits for that day's
 * list. The app generates on its own once the day's run time has passed, but
 * only while the Today tab is mounted, so the page is loaded fresh on Today
 * after the clock moves. Waiting on the saved state rather than the screen
 * means the caller gets the list exactly as it was committed, generatedAt
 * included.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open the day on.
 * @param dayIsoStr - Day ISO String: The Chicago date, as YYYY-MM-DD.
 * @param houValNum - Hour Value Number: The Chicago hour to open at,
 *                    defaulting to 10, after the usual run times.
 *
 * @returns A promise that resolves with the saved state once the day's list
 *          is generated.
 *
 * @example
 * ```ts
 * await opeDayFun(curPagObj, '2026-10-06') // => saved state for that day
 * ```
 *
*/

const opeDayFun = async ( curPagObj : Page, dayIsoStr : string, houValNum : number = 10 ) : Promise< StaAppTyp > => { // What: Open Day Function. Why: The simulation advances one day at a time. How: This moves the clock, reloads on Today, and waits for the day's list to be saved.


	await setClcFun( curPagObj, dayIsoStr, houValNum ); // What: Clock Move Call. Why: The app decides the day from its clock. How: This jumps the fake clock to the day's hour.

	await curPagObj.goto( '/' ); // What: App Load Call. Why: A fresh load mounts Today, which checks for a new day on mount. How: This opens the app's root.

	await curPagObj.locator( '[data-element-name-hook~="todTabDiv"]' ).waitFor(); // What: Today Mount Wait. Why: Generation only runs once Today has mounted. How: This waits for the Today tab's root.



	return waiStaFun( curPagObj, ( staAppObj ) => !!staAppObj.today.generatedAt && locDayFun( staAppObj.today.generatedAt ) === dayIsoStr, `list generated for ${ dayIsoStr }` ); // What: Generated State Return. Why: The caller checks the list exactly as it was committed. How: This waits until generatedAt falls on the day, then returns that state.


};

// #endregion opeDayFun



// #region opeFixFun

/**
 * opeFixFun = Open Fixture Function
 *
 * @summary
 * Opens the app on the real-data backup at a fixed Chicago day, so a suite
 * sees real names and a real list without depending on today's date. It
 * installs the fake clock, writes the backup into the page, and opens the day,
 * which generates its list.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open the app on.
 * @param dayIsoStr - Day ISO String: The Chicago date to open, defaulting to
 *                    2026-10-05.
 *
 * @returns A promise that resolves with the saved state once the day's list
 *          is generated.
 *
 * @example
 * ```ts
 * await opeFixFun(curPagObj) // => saved state on the fixed day
 * ```
 *
*/

const opeFixFun = async ( curPagObj : Page, dayIsoStr : string = '2026-10-05' ) : Promise< StaAppTyp > => { // What: Open Fixture Function. Why: Suites need the app on real data at a fixed day. How: This fakes the clock, loads the backup, and opens the day.


	await insClcFun( curPagObj, dayIsoStr, 10 ); // What: Clock Install Call. Why: The day must not depend on when the suite runs. How: This installs the fake clock on the day.

	await wriStaFun( curPagObj, reaFixFun() ); // What: Backup Load Call. Why: Real names and lists show real layouts. How: This writes the backup into the page.



	return opeDayFun( curPagObj, dayIsoStr ); // What: Day Open Return. Why: The caller starts from the generated day. How: This opens the day and returns its state.


};

// #endregion opeFixFun



// #region selTabFun

/**
 * selTabFun = Select Tab Function
 *
 * @summary
 * Switches to a tab through its navigation button and waits until the
 * button reports itself as the current page. The tab IDs are `today`,
 * `picker`, `stats`, `data`, and `settings`; the Pickers tab is `picker`,
 * singular.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to switch tabs on.
 * @param tabIdeStr - Tab Identifier String: The tab to switch to.
 *
 * @returns A promise that settles once the tab is current, with no value.
 *
 * @example
 * ```ts
 * await selTabFun(curPagObj, 'stats') // => Promise<void>
 * ```
 *
*/

const selTabFun = async ( curPagObj : Page, tabIdeStr : string ) : Promise< void > => { // What: Select Tab Function. Why: Tests move between tabs the way a person does. How: This clicks the tab's navigation button and waits for it to be current.


	const tabButLoc = curPagObj.locator( `[data-element-name-hook~="navTabBut"][data-tab-button-key="${ tabIdeStr }"]` ).first(); // What: Tab Button Locator. Why: The navigation can render more than one bar during a placement change. How: This finds the tab's button and takes the first.


	await tabButLoc.click(); // What: Tab Click Call. Why: Switching tabs goes through the real button. How: This clicks it.

	await curPagObj.locator( `[data-element-name-hook~="navTabBut"][data-tab-button-key="${ tabIdeStr }"][aria-current="page"]` ).first().waitFor(); // What: Current Tab Wait. Why: The tab renders only once it's current. How: This waits for its button to report aria-current.


};

// #endregion selTabFun



// #region senFilFun

/**
 * senFilFun = Send Filled Function
 *
 * @summary
 * Fills the open form's subject and message, answers the form's POST to the
 * app's root with the given status, or drops the connection when the status
 * is 0, and presses "Send".
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page whose form is open.
 * @param resStaNum - Response Status Number: The status to answer with, or 0
 *                    to drop the connection.
 *
 * @returns A promise that settles once "Send" is pressed, with no value.
 *
 * @example
 * ```ts
 * await senFilFun(page, 200) // => Promise<void>
 * ```
 *
*/

async function senFilFun ( curPagObj : Page, resStaNum : number ) : Promise< void > {


	await curPagObj.route( '**/', ( rouReqObj ) => { // What: Post Route Call. Why: The send has to reach no real server, with its answer chosen by the test. How: This answers the root's POST, and lets every other request through.


		if ( rouReqObj.request().method() !== 'POST' ) return rouReqObj.fallback(); // What: Non-Post Guard. Why: The page itself loads from the same address. How: This passes any other request on.



		return resStaNum ? rouReqObj.fulfill( { status : resStaNum } ) : rouReqObj.abort(); // What: Post Answer Return. Why: Each test fakes one server answer. How: This answers with the status, or drops the connection for 0.


	} );


	await curPagObj.getByPlaceholder( 'What’s going on?' ).fill( 'Audit check' );                   // What: Subject Fill Call. Why: Both fields are needed to send. How: This types a subject.
	await curPagObj.getByPlaceholder( 'The more detail, the better.' ).fill( 'Testing the form.' ); // What: Message Fill Call. Why: Both fields are needed to send. How: This types a message.

	await curPagObj.getByRole( 'button', { exact : true, name : 'Send' } ).click(); // What: Send Click Call. Why: The form sends from its "Send" button. How: This presses it.


}

// #endregion senFilFun



// #region subHolFun

/**
 * subHolFun = Submit Holiday Function
 *
 * @summary
 * Adds a custom holiday through the Settings tab's form the way a person
 * does: it types the name, sets the date, and presses "Add". It expects the
 * Settings tab open, and returns once the click lands, without waiting for
 * the holiday to be saved.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param holNamStr - Holiday Name String: The holiday's name.
 * @param holDatStr - Holiday Date String: The holiday's ISO date.
 *
 * @returns A promise that settles once "Add" is clicked, with no value.
 *
 * @example
 * ```ts
 * await subHolFun(curPagObj, 'Test Holiday', '2026-11-03') // => Promise<void>
 * ```
 *
*/

const subHolFun = async ( curPagObj : Page, holNamStr : string, holDatStr : string ) : Promise< void > => { // What: Submit Holiday Function. Why: A test adds a custom holiday through the real form as its change. How: This fills the add form and clicks "Add".


	await curPagObj.locator( '[aria-label="Name of the day off to add"]' ).fill( holNamStr );                 // What: Name Fill Call. Why: A custom holiday needs a name. How: This types holNamStr.
	await curPagObj.locator( '[data-element-name-hook~="holAddDiv"] [aria-label="Date"]' ).fill( holDatStr ); // What: Date Fill Call. Why: A custom holiday needs a date. How: This sets holDatStr.

	await curPagObj.locator( '[data-element-name-hook~="holAddDiv"]' ).getByRole( 'button', { exact : true, name : 'Add' } ).click(); // What: Add Click Call. Why: The holiday is added on click. How: This clicks "Add".


};

// #endregion subHolFun

// #endregion Helpers



// #region Exports

export { opeDayFun, opeFixFun, selTabFun, senFilFun, subHolFun, TIP_URL_STR }; // What: Named Exports. Why: Days are opened, the backup loaded, tabs switched, holidays added, and the tip placeholder read through these. How: This exports opeDayFun, opeFixFun, selTabFun, subHolFun, and TIP_URL_STR by name.

// #endregion Exports


