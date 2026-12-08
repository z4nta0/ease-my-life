


// #region Imports

import { insClcFun } from './clock.ts';   // What: Install Clock Function. Why: Opening the backup starts the fake clock on a fixed day. How: This installs it.
import { locDayFun } from './clock.ts';   // What: Local Day Function. Why: Generation is confirmed by the Chicago date of its timestamp. How: This reads generatedAt's date.
import { reaFixFun } from './fixture.ts'; // What: Read Fixture Function. Why: Opening the backup needs its real data. How: This reads the backup.
import { setClcFun } from './clock.ts';   // What: Set Clock Function. Why: Opening a day moves the fake clock to it first. How: This jumps the clock to the day's hour.
import { waiStaFun } from './storage.ts'; // What: Wait State Function. Why: The generated list lands on disk a moment after it shows. How: This polls until the day's list is saved.
import { wriStaFun } from './storage.ts'; // What: Write State Function. Why: Opening the backup writes it into the page. How: This loads it.


import type { Locator   } from '@playwright/test';             // What: Locator. Why: The disclosure helpers take the control or card to open. How: This types their locator parameters.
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

// #region addRemFun

/**
 * addRemFun = Add Reminder Function
 *
 * @summary
 * Adds a reminder through the Today tab's quick-add form the way a person
 * does: it presses the add button in the Reminders header, types the name,
 * and presses "Save". It expects the Today tab open, and returns once the
 * click lands, without waiting for the reminder to be saved.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param remNamStr - Reminder Name String: The name to give the reminder.
 *
 * @returns A promise that settles once "Save" is clicked, with no value.
 *
 * @example
 * ```ts
 * await addRemFun(curPagObj, 'Test Reminder') // => Promise<void>
 * ```
 *
*/

const addRemFun = async ( curPagObj : Page, remNamStr : string ) : Promise< void > => { // What: Add Reminder Function. Why: Several suites add a reminder through the real quick-add form. How: This opens the form, types the name, and saves it.


	await curPagObj.locator( '[data-element-name-hook~="remAddBut"]' ).click(); // What: Add Open Call. Why: The quick-add form opens from the Reminders header. How: This presses its add button.

	await curPagObj.locator( '[data-element-name-hook~="addNamInp"]' ).fill( remNamStr ); // What: Name Fill Call. Why: A reminder needs a name to save. How: This types remNamStr.

	await curPagObj.locator( '[data-element-name-hook~="remSavBut"]' ).click(); // What: Add Save Call. Why: The reminder is created on save. How: This saves it.


};

// #endregion addRemFun



// #region conDelFun

/**
 * conDelFun = Confirm Delete Function
 *
 * @summary
 * Confirms a delete from the keyboard: focuses the footer's "Delete" button
 * and presses Enter to open the confirm, then focuses the button again, since
 * the confirm's own "Delete" sits where the footer's did, and presses Enter
 * to remove the row. It expects the button's editor open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param delButLoc - Delete Button Locator: The footer's "Delete" button,
 *                    where the confirm's own button takes its place.
 *
 * @returns A promise that settles once the second press lands, with no value.
 *
 * @example
 * ```ts
 * await conDelFun(curPagObj, delButLoc) // => Promise<void>
 * ```
 *
*/

const conDelFun = async ( curPagObj : Page, delButLoc : Locator ) : Promise< void > => { // What: Confirm Delete Function. Why: Several suites confirm a delete from the keyboard. How: This focuses and presses the button, then focuses and presses it again.


	await delButLoc.focus();                   // What: Delete Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Delete Press Call. Why: The confirm opens from the button. How: This presses Enter on it.

	await delButLoc.focus();                   // What: Confirm Focus Call. Why: The confirm's own "Delete" sits where the footer's did. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Confirm Press Call. Why: This is the confirmed delete. How: This presses Enter on it.


};

// #endregion conDelFun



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



// #region opeDisFun

/**
 * opeDisFun = Open Disclosure Function
 *
 * @summary
 * Opens a disclosure button, such as a Data card's header or one of its
 * section toggles, only when it reads closed, so it can be called whatever
 * state the part is in.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param disButLoc - Disclosure Button Locator: The button to open.
 *
 * @returns A promise that settles once the button is open, with no value.
 *
 * @example
 * ```ts
 * await opeDisFun(togButLoc) // => Promise<void>
 * ```
 *
*/

const opeDisFun = async ( disButLoc : Locator ) : Promise< void > => { // What: Open Disclosure Function. Why: A closed Data part hides what a test needs. How: This presses the button when it doesn't read expanded.


	if ( await disButLoc.getAttribute( 'aria-expanded' ) !== 'true' ) await disButLoc.click(); // What: Disclosure Open Call. Why: Only a closed part needs opening. How: This clicks the button when it reads closed.


};

// #endregion opeDisFun



// #region opeCarFun

/**
 * opeCarFun = Open Card Function
 *
 * @summary
 * Opens a Data card through its header when the card reads closed, so it can
 * be called on a card in any state.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param carSecLoc - Card Section Locator: The card to open.
 *
 * @returns A promise that settles once the card is open, with no value.
 *
 * @example
 * ```ts
 * await opeCarFun(carSecLoc) // => Promise<void>
 * ```
 *
*/

const opeCarFun = async ( carSecLoc : Locator ) : Promise< void > => { // What: Open Card Function. Why: Data cards start closed and hide their sections. How: This opens the card's header when closed.


	await opeDisFun( carSecLoc.locator( '[data-element-name-hook~="catHeaBut"]' ).first() ); // What: Header Open Call. Why: The header opens the card. How: This opens the first header button when closed.


};

// #endregion opeCarFun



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

export { addRemFun, conDelFun, opeCarFun, opeDayFun, opeDisFun, opeFixFun, selTabFun, senFilFun, subHolFun, TIP_URL_STR }; // What: Named Exports. Why: Suites open days and Data cards, load the backup, switch tabs, and add reminders and holidays through these helpers, and read the tip placeholder. How: This exports the helpers and the tip placeholder by name.

// #endregion Exports


