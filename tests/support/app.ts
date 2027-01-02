


// #region Imports

import { CHE_BUT_STR } from './today.ts';       // What: Check Button String. Why: The neighbor lookup reads each card's check button. How: This selects it.
import { expect      } from '@playwright/test'; // What: Expect. Why: Opening a disclosure waits until it reads expanded, retrying a click the page swallowed. How: This asserts on the button's expanded state.
import { insClcFun   } from './clock.ts';       // What: Install Clock Function. Why: Opening the backup starts the fake clock on a fixed day. How: This installs it.
import { locDayFun   } from './clock.ts';       // What: Local Day Function. Why: Generation is confirmed by the Chicago date of its timestamp. How: This reads generatedAt's date.
import { reaFixFun   } from './fixture.ts';     // What: Read Fixture Function. Why: Opening the backup needs its real data. How: This reads the backup.
import { REM_CAR_STR } from './today.ts';       // What: Reminder Card String. Why: The neighbor lookup walks the real reminder cards. How: This selects them, leaving out tutorials.
import { setClcFun   } from './clock.ts';       // What: Set Clock Function. Why: Opening a day moves the fake clock to it first. How: This jumps the clock to the day's hour.
import { waiStaFun   } from './storage.ts';     // What: Wait State Function. Why: The generated list lands on disk a moment after it shows. How: This polls until the day's list is saved.
import { wriStaFun   } from './storage.ts';     // What: Write State Function. Why: Opening the backup writes it into the page. How: This loads it.


import type { Locator   } from '@playwright/test';             // What: Locator. Why: The disclosure helpers take the control or card to open. How: This types their locator parameters.
import type { Page      } from '@playwright/test';             // What: Page. Why: The helpers that drive the app take a Playwright page. How: This types their page parameters.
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

const COA_CAR_STR = '[data-element-name-hook~="coaCarDiv"]:not([aria-hidden="true"])';              // What: Coach Card String. Why: A hidden measuring copy shares the hook. How: This selects the visible card.
const EDI_OPE_STR = '[data-element-name-hook~="ediRaiBut"], [data-element-name-hook~="fooEdiBut"]'; // What: Edit Opener String. Why: Edit Mode opens from the rail's toggle or the footer's button, whichever the width shows. How: This selects both.
const FIX_DAY_STR = '2026-10-05';                                                                   // What: Fixture Day String. Why: The suites open the backup on one Chicago day, after its daily run time, so every list is built the same way. How: This is that date, the fixture's first day.
const HOL_NAM_STR = '[aria-label="Name of the day off to add"]';                                    // What: Holiday Name String. Why: The add form's name field is found by its label wherever a holiday is added or focus returns to it. How: This selects it.
const INT_MOD_STR = '[data-element-name-hook~="intScrDiv"][role="dialog"]';                         // What: Intro Modal String. Why: The Welcome tour and each launcher's tour open from an intro modal. How: This selects it.
const LIV_LOC_STR = '.livRegDiv';                                                                   // What: Live Locator String. Why: The shared live region is created by the app's own script, outside any component. How: This matches its plain class.
const POO_EDI_STR = '[data-element-name-hook~="pooIteDiv"] [aria-label^="Edit "]';                  // What: Pool Edit String. Why: A pool row's edit button carries only an accessible name starting with "Edit". How: This matches the pool's "Edit" buttons by that name.
const SCA_WID_ARR = [ 375, 1280 ];                                                                  // What: Scan Width Array. Why: Pages are scanned and walked at a phone and a desktop width, as the app is. How: This lists the two viewport widths.
const TIP_URL_STR = '/robots.txt?tip-page';                                                         // What: Tip URL String. Why: The "Buy Me a Coffee" button needs a tip page address in tests, and a real one would leave the test server. How: This same-origin placeholder is the test server's VITE_TIP_URL.

// #endregion Constants



// #region Helpers

// #region addIteFun

/**
 * addIteFun = Add Items Function
 *
 * @summary
 * Adds items to a picker being built, the way a person does: for each name it
 * presses the add button, types the name into the new row, and saves the row,
 * then waits for the saved row to commit after its close animation. It expects
 * the form's or draft's Items step open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param scoLocObj - Scope Locator Object: The page or the draft's locator
 *                    that holds the add button and the rows.
 * @param addHooStr - Add Hook String: The identity hook of the add button,
 *                    which the form and the draft name differently.
 * @param iteNamArr - Item Name Array: The names to give the items, in order.
 *
 * @returns A promise that settles once the last row has committed, with no
 *          value.
 *
 * @example
 * ```ts
 * await addIteFun(curPagObj, curPagObj, 'iteAddBut', ['A', 'B'])
 * // => Promise<void>
 * ```
 *
*/

const addIteFun = async ( curPagObj : Page, scoLocObj : Locator | Page, addHooStr : string, iteNamArr : string[] ) : Promise< void > => { // What: Add Items Function. Why: Several suites build a picker with items. How: This adds each named item through its own row.


	for ( const iteNamStr of iteNamArr ) { // What: Item Add Loop. Why: A picker needs its items to be created. How: This adds each in turn.


		await scoLocObj.locator( `[data-element-name-hook~="${ addHooStr }"]` ).click(); // What: Item Add Call. Why: Each item starts from the add button. How: This opens a new row.

		await scoLocObj.locator( '[data-element-name-hook~="rowNamInp"]' ).last().fill( iteNamStr ); // What: Item Name Call. Why: Each item needs a name. How: This types it.

		await scoLocObj.locator( '[data-element-name-hook~="iteSavBut"]' ).last().click(); // What: Item Save Call. Why: The item joins the picker's pool. How: This saves it.

		await curPagObj.waitForTimeout( 600 ); // What: Row Settle Wait. Why: A saved row commits after its close animation. How: This waits for it.


	}


};

// #endregion addIteFun



// #region addRemFun

/**
 * addRemFun = Add Reminder Function
 *
 * @summary
 * Adds a reminder through the Today tab's quick-add form the way a person
 * does: it presses the add button in the Reminders header, types the name,
 * and presses "Add". It expects the Today tab open, and returns once the
 * click lands, without waiting for the reminder to be saved.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param remNamStr - Reminder Name String: The name to give the reminder.
 *
 * @returns A promise that settles once "Add" is clicked, with no value.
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



// #region addRowFun

/**
 * addRowFun = Add Row Function
 *
 * @summary
 * Starts a new row in a Data card the way a person does: it presses the add
 * button and types the name into the new row. It expects the card's rows
 * open, and leaves saving the row to the caller.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param scoLocObj - Scope Locator Object: The card or section that holds the
 *                    add button and the rows.
 * @param rowNamStr - Row Name String: The name to type.
 *
 * @returns A promise that settles once the name is typed, with no value.
 *
 * @example
 * ```ts
 * await addRowFun(conSecLoc, 'Data Conditional') // => Promise<void>
 * ```
 *
*/

const addRowFun = async ( scoLocObj : Locator, rowNamStr : string ) : Promise< void > => { // What: Add Row Function. Why: Several flows start a new conditional or reminder in a Data card. How: This opens a new row and types its name.


	await scoLocObj.locator( '[data-element-name-hook~="rowAddBut"]' ).click(); // What: Add Click Call. Why: A new row starts from the add button. How: This opens it.

	await scoLocObj.locator( '[data-element-name-hook~="rowNamInp"]' ).last().fill( rowNamStr ); // What: Name Fill Call. Why: A row needs a name to be saved. How: This types rowNamStr.


};

// #endregion addRowFun



// #region conDelFun

/**
 * conDelFun = Confirm Delete Function
 *
 * @summary
 * Confirms a delete from the keyboard: presses Enter on the footer's
 * "Delete" button to open the confirm, then on the button again, since the
 * confirm's own "Delete" sits where the footer's did, to remove the row. It
 * expects the button's editor open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param delButLoc - Delete Button Locator: The footer's "Delete" button,
 *                    where the confirm's own button takes its place.
 *
 * @returns A promise that settles once the second press lands, with no value.
 *
 * @example
 * ```ts
 * await conDelFun(delButLoc) // => Promise<void>
 * ```
 *
*/

const conDelFun = async ( delButLoc : Locator ) : Promise< void > => { // What: Confirm Delete Function. Why: Several suites confirm a delete from the keyboard. How: This presses Enter on the button twice.


	await delButLoc.press( 'Enter' ); // What: Delete Press Call. Why: The confirm opens from the button. How: This focuses the button as a keyboard user would and presses Enter on it.
	await delButLoc.press( 'Enter' ); // What: Confirm Press Call. Why: This is the confirmed delete, on the confirm's own "Delete" where the footer's sat. How: This focuses the button as a keyboard user would and presses Enter on it.


};

// #endregion conDelFun



// #region fakInsFun

/**
 * fakInsFun = Fake Install Function
 *
 * @summary
 * Makes the browser offer to install the app, so the "Install app" button
 * shows and its press can be answered by script. It fires the event the app
 * listens for, with a prompt that does nothing and a choice that resolves to
 * the given outcome. It expects the app already loaded.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param outStr    - Outcome String: What the prompt's choice resolves to,
 *                    'accepted' or 'dismissed'.
 *
 * @returns A promise that settles once the event has fired, with no value.
 *
 * @example
 * ```ts
 * await fakInsFun(curPagObj, 'accepted') // => Promise<void>
 * ```
 *
*/

const fakInsFun = async ( curPagObj : Page, outStr : string ) : Promise< void > => { // What: Fake Install Function. Why: The browser offers an install only on its own cue, which a test can't wait for. How: This dispatches a beforeinstallprompt event whose choice resolves to the given outcome.


	await curPagObj.evaluate( ( outValStr ) => { // What: Install Prompt Fire Call. Why: The app captures this event to power its own button. How: This builds the event with a prompt and a choice, and fires it on the window.


		const insEveObj = Object.assign( new Event( 'beforeinstallprompt' ), { // What: Install Event Object. Why: The app calls the event's prompt and reads its choice. How: This builds the event with both.


			prompt     : () => Promise.resolve(),                                     // What: Prompt Function. Why: The app calls it to show the install offer. How: This resolves at once.
			userChoice : Promise.resolve( { outcome : outValStr, platform : 'web' } ) // What: User Choice Promise. Why: The app reads the visitor's answer from it. How: This resolves with the given outcome on the web platform.


		} );


		window.dispatchEvent( insEveObj ); // What: Event Dispatch Call. Why: The app listens for the event on the window. How: This fires it.


	}, outStr );


};

// #endregion fakInsFun



// #region fakPerFun

/**
 * fakPerFun = Fake Persistence Function
 *
 * @summary
 * Replaces the browser's storage persistence with one that starts undecided
 * and answers the app's request the given way, so the "Protect Data" press can
 * be answered by script. The calls sit on the storage manager's prototype,
 * since WebKit ignores a property set on the instance. It has to run before
 * the app loads.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page that will run the app.
 * @param graBoo    - Granted Boolean: Whether the request is granted.
 *
 * @returns A promise that settles once the fake is registered, with no value.
 *
 * @example
 * ```ts
 * await fakPerFun(curPagObj, true) // => Promise<void>
 * ```
 *
*/

const fakPerFun = async ( curPagObj : Page, graBoo : boolean ) : Promise< void > => { // What: Fake Persistence Function. Why: The prompt can't be answered by hand in a test. How: This registers an init script that shares one flag between the persisted and persist calls.


	await curPagObj.addInitScript( ( graValBoo ) => { // What: Persistence Fake Call. Why: The app reads the grant after asking for it. How: This replaces the two calls with ones that share one flag, which starts false.


		let curGraBoo = false; // What: Current Granted Boolean. Why: The app reads the grant after asking for it. How: This starts false and takes the answer on the request.


		Object.defineProperty( Object.getPrototypeOf( navigator.storage ), 'persisted', { // What: Persisted Define Call. Why: The app reads whether persistence is granted through this call. How: This returns the flag.


			configurable : true,                              // What: Configurable Flag. Why: A later call must be able to redefine the property. How: This is true.
			value        : () => Promise.resolve( curGraBoo ) // What: Persisted Value Function. Why: The app reads the grant through it. How: This resolves with the current flag.


		} );


		Object.defineProperty( Object.getPrototypeOf( navigator.storage ), 'persist', { // What: Persist Define Call. Why: The request answers itself. How: This sets the flag to the answer and resolves with it.


			configurable : true, // What: Configurable Flag. Why: A later call must be able to redefine the property. How: This is true.

			value : () => { // What: Persist Value Function. Why: The request answers itself. How: This sets the flag to the answer and resolves with it.


				curGraBoo = graValBoo; // What: Flag Assignment. Why: The app reads the grant afterward. How: This stores the answer.



				return Promise.resolve( graValBoo ); // What: Answer Return. Why: The app awaits the request. How: This resolves with the answer.


			}


		} );


	}, graBoo );


};

// #endregion fakPerFun



// #region filDetFun

/**
 * filDetFun = Fill Details Function
 *
 * @summary
 * Opens the new picker form and fills its Details step the way a person does:
 * it presses "Add New Picker", types the name, picks the group, chooses
 * "Truly Random", and presses "Next". The group is the first existing one,
 * or a new group typed into its own field when a name is given. It expects
 * the Pickers tab open with the form closed.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param picNamStr - Picker Name String: The name to give the picker.
 * @param newGroStr - New Group String: The name of a new group to create for
 *                    the picker, or undefined to use the first existing
 *                    group. Defaults to undefined.
 *
 * @returns A promise that settles once "Next" is clicked, with no value.
 *
 * @example
 * ```ts
 * await filDetFun(curPagObj, 'Test Picker') // => Promise<void>
 * ```
 *
*/

const filDetFun = async ( curPagObj : Page, picNamStr : string, newGroStr? : string ) : Promise< void > => { // What: Fill Details Function. Why: Several suites fill the new picker form's first step. How: This opens the form, fills the name, group, and mode, and moves to the Items step.


	await curPagObj.locator( '[data-element-name-hook~="picAddBut"]' ).click(); // What: Form Open Call. Why: New pickers start from "Add New Picker". How: This opens the form.

	await curPagObj.locator( '#picNamInp' ).fill( picNamStr ); // What: Name Fill Call. Why: A picker needs a name. How: This types picNamStr.



	if ( newGroStr === undefined ) await curPagObj.locator( '[data-element-name-hook~="forGroDiv"] button' ).first().click(); // What: Group Choice Call. Why: A picker needs a group. How: This picks the first existing group when no new one is named.



	if ( newGroStr !== undefined ) { // What: New Group Branch. Why: A new group starts from its own chip and field. How: This opens the field and types the group's name.


		await curPagObj.locator( '[data-element-name-hook~="forGroDiv"]' ).getByRole( 'button', { name : 'New Group' } ).click(); // What: New Group Click. Why: A new group starts from its own chip. How: This opens the inline field.

		await curPagObj.locator( 'input[aria-label="New group name"]' ).fill( newGroStr ); // What: Group Fill Call. Why: The new group needs a name. How: This types newGroStr.


	}



	await curPagObj.locator( '[data-element-name-hook~="modOptLab"][data-mode-option-key="random"]' ).click(); // What: Mode Choice Call. Why: A picker needs a mode. How: This picks "Truly Random".
	await curPagObj.locator( '[data-element-name-hook~="forNexBut"]' ).click();                                // What: Next Click Call. Why: Items come on the second step. How: This moves on.


};

// #endregion filDetFun



// #region crePicFun

/**
 * crePicFun = Create Picker Function
 *
 * @summary
 * Creates a picker through the Pickers tab's form the way a person does: it
 * opens the form, types the name, picks the group, chooses "Truly Random",
 * moves to the Items step, adds the items, and presses "Create Picker". The
 * group is the first existing one, or a new group typed into its own field
 * when a name is given. A check of the filled form can run just before the
 * create click. It expects the Pickers tab open, and returns once the click
 * lands, without waiting for the picker to be saved.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param picNamStr - Picker Name String: The name to give the picker.
 * @param iteNamArr - Item Name Array: The names to give its items, in order.
 * @param newGroStr - New Group String: The name of a new group to create for
 *                    the picker, or undefined to use the first existing
 *                    group. Defaults to undefined.
 * @param befCreFun - Before Create Function: Runs once the items are added,
 *                    before "Create Picker" is pressed. Defaults to
 *                    undefined.
 *
 * @returns A promise that settles once "Create Picker" is clicked, with no
 *          value.
 *
 * @example
 * ```ts
 * await crePicFun(curPagObj, 'Test Picker', ['A', 'B']) // => Promise<void>
 * ```
 *
*/

const crePicFun = async ( curPagObj : Page, picNamStr : string, iteNamArr : string[], newGroStr? : string, befCreFun? : () => Promise< void > ) : Promise< void > => { // What: Create Picker Function. Why: Several suites build a picker through the real form. How: This fills each step of the form and creates the picker.


	await filDetFun( curPagObj, picNamStr, newGroStr ); // What: Details Fill Call. Why: Items come after the Details step. How: This opens the form, fills the name, group, and mode, and moves on.

	await addIteFun( curPagObj, curPagObj, 'iteAddBut', iteNamArr ); // What: Item Add Call. Why: A new picker needs its items. How: This adds each in turn through the form's rows.

	if ( befCreFun ) await befCreFun(); // What: Before Create Call. Why: A caller can check the filled form. How: This runs befCreFun when one is given.



	await curPagObj.locator( '[data-element-name-hook~="forCreBut"]' ).click(); // What: Create Click Call. Why: "Create Picker" saves the picker and its items. How: This clicks it.


};

// #endregion crePicFun



// #region neiRemFun

/**
 * neiRemFun = Neighbor Reminder Function
 *
 * @summary
 * Finds the due reminder card a test removes and the check button that should
 * take focus afterward. It lists the check button labels of every real due
 * card, takes the first card whose label holds the given name, and reads the
 * label after it, else the one before. It expects the Today tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param namKeyStr - Name Key String: Text the target card's check button
 *                    label holds.
 *
 * @returns A promise that resolves with every due card's locator, the target
 *          card's index, and its neighbor's check button label.
 *
 * @example
 * ```ts
 * await neiRemFun(curPagObj, 'Focus Skip A') // => { allCarLoc, ... }
 * ```
 *
*/

const neiRemFun = async ( curPagObj : Page, namKeyStr : string ) => { // What: Neighbor Reminder Function. Why: A removed reminder's focus lands on a neighboring card's check button. How: This finds the card and its neighbor's label.


	const allCarLoc = curPagObj.locator( REM_CAR_STR );                                        // What: All Card Locator. Why: The neighbor is whichever due card follows or precedes the removed one. How: This finds every real reminder card.
	const cheLabArr = await allCarLoc.evaluateAll( ( carEleArr, cheButStr ) => carEleArr.map( ( curRefEle ) => curRefEle.querySelector( cheButStr )?.getAttribute( 'aria-label' ) ?? '' ), CHE_BUT_STR ); // What: Check Label Array. Why: Each card's check button is named for its reminder. How: This reads each card's check label.
	const namIndNum = cheLabArr.findIndex( ( carLabStr ) => carLabStr.includes( namKeyStr ) ); // What: Name Index Number. Why: The neighbor is counted from the removed card's place. How: This finds the first card whose label holds the name.
	const neiLabStr = cheLabArr[ namIndNum + 1 ] ?? cheLabArr[ namIndNum - 1 ];                // What: Neighbor Label String. Why: Focus goes to the next card's check button, else the previous one's. How: This reads the label after the card's, else the one before.



	return { allCarLoc, namIndNum, neiLabStr }; // What: Neighbor Return. Why: The checks need the due cards, the target card's place among them, and its neighbor's label. How: This returns every due card's locator, the target card's index, and the neighbor's label.


};

// #endregion neiRemFun



// #region opeDisFun

/**
 * opeDisFun = Open Disclosure Function
 *
 * @summary
 * Opens a disclosure button, such as a Data card's header or one of its
 * section toggles, only when it reads closed, so it can be called whatever
 * state the part is in. It then waits for the button to read expanded and
 * clicks again when a click did nothing, which a slow load can cause.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param disButLoc - Disclosure Button Locator: The button to open.
 *
 * @returns A promise that settles once the button reads expanded, with no
 *          value.
 *
 * @example
 * ```ts
 * await opeDisFun(togButLoc) // => Promise<void>
 * ```
 *
*/

const opeDisFun = async ( disButLoc : Locator ) : Promise< void > => { // What: Open Disclosure Function. Why: A closed Data part hides what a test needs. How: This presses the button when it doesn't read expanded.


	await expect( async () => { // What: Disclosure Open Retry. Why: A click made while the page is still settling, most often in a slow WebKit load, can be swallowed and leave the part closed, which hid the rows the next step waited on until the test timed out. How: This clicks the button only when it reads closed, then waits for it to read expanded, and runs again when it doesn't.


		if ( await disButLoc.getAttribute( 'aria-expanded' ) !== 'true' ) await disButLoc.click(); // What: Disclosure Open Call. Why: Only a closed part needs opening. How: This clicks the button when it reads closed.



		await expect( disButLoc, 'part reads expanded' ).toHaveAttribute( 'aria-expanded', 'true', { timeout : 3000 } ); // What: Expanded Assertion. Why: The part is open once its button says so. How: This waits up to 3 seconds for aria-expanded to read true, so a click that did nothing is retried rather than waited on.


	} ).toPass( { timeout : 30000 } ); // What: Retry Limit. Why: A button that never opens should fail the test rather than loop. How: This stops retrying after 30 seconds.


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



// #region opeConFun

/**
 * opeConFun = Open Conditional Function
 *
 * @summary
 * Finds the Data tab's Conditionals card and opens it when it reads closed,
 * handing back the card so a check can work inside it. It expects the Data
 * tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 *
 * @returns A promise that resolves with the opened card's locator.
 * @see {@link conSecLoc}
 *
 * @example
 * ```ts
 * await opeConFun(curPagObj) // => the Conditionals card's locator
 * ```
 *
*/

const opeConFun = async ( curPagObj : Page ) : Promise< Locator > => { // What: Open Conditional Function. Why: Several suites work inside the Conditionals card. How: This finds the card and opens it.


	const conSecLoc = curPagObj.locator( '[data-element-name-hook~="conCatSec"]' ); // What: Conditional Section Locator. Why: The Conditionals card is the scope the rest of the work needs. How: This finds it.


	await opeCarFun( conSecLoc ); // What: Card Open Call. Why: A closed card hides its rows and add button. How: This opens it when closed.



	return conSecLoc; // What: Card Return. Why: The caller works within the card. How: This hands it back.


};

// #endregion opeConFun



// #region opeSecFun

/**
 * opeSecFun = Open Section Function
 *
 * @summary
 * Opens one named section of a Data card, such as its Controls or Items, by
 * finding its toggle through the label it holds and opening it only when it
 * reads closed.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param carSecLoc - Card Section Locator: The card holding the section.
 * @param labTexStr - Label Text String: The text of the section's toggle, such
 *                    as "Items".
 *
 * @returns A promise that settles once the section is open, with no value.
 *
 * @example
 * ```ts
 * await opeSecFun(carSecLoc, 'Items') // => Promise<void>
 * ```
 *
*/

const opeSecFun = async ( carSecLoc : Locator, labTexStr : string ) : Promise< void > => { // What: Open Section Function. Why: A closed section hides what a test needs. How: This opens the section's toggle when it reads closed.


	await opeDisFun( carSecLoc.locator( '[data-element-name-hook~="catTogBut"]' ).filter( { hasText : labTexStr } ) ); // What: Section Toggle Open Call. Why: Each section has its own toggle, named for it. How: This finds the toggle holding the label and opens it when closed.


};

// #endregion opeSecFun



// #region opeCasFun

/**
 * opeCasFun = Open Card-Section Function
 *
 * @summary
 * Opens a Data card and then one named section inside it, each only when it
 * reads closed, so the rows of that section can be reached.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param carSecLoc - Card Section Locator: The card to open.
 * @param labTexStr - Label Text String: The text of the section's toggle, such
 *                    as "Items".
 *
 * @returns A promise that settles once the section is open, with no value.
 *
 * @example
 * ```ts
 * await opeCasFun(carSecLoc, 'Items') // => Promise<void>
 * ```
 *
*/

const opeCasFun = async ( carSecLoc : Locator, labTexStr : string ) : Promise< void > => { // What: Open Card-Section Function. Why: Most steps need a card and one of its sections open together. How: This opens the card, then the section.


	await opeCarFun( carSecLoc ); // What: Card Open Call. Why: A closed card hides its sections. How: This opens it when closed.

	await opeSecFun( carSecLoc, labTexStr ); // What: Section Open Call. Why: A closed section hides its rows. How: This opens it when closed.


};

// #endregion opeCasFun



// #region opeTodFun

/**
 * opeTodFun = Open Today Function
 *
 * @summary
 * Opens the app's root with a fresh load and waits for the Today tab, which a
 * launch starts on, to mount.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open the app on.
 *
 * @returns A promise that settles once the Today tab has mounted, with no
 *          value.
 *
 * @example
 * ```ts
 * await opeTodFun(curPagObj) // => Promise<void>
 * ```
 *
*/

const opeTodFun = async ( curPagObj : Page ) : Promise< void > => { // What: Open Today Function. Why: Several flows need a freshly launched app. How: This opens the root and waits for the Today tab.


	await curPagObj.goto( '/' ); // What: App Load Call. Why: A fresh load mounts Today. How: This opens the app's root.

	await curPagObj.locator( '[data-element-name-hook~="todTabDiv"]' ).waitFor(); // What: Today Mount Wait. Why: The app has booted once Today mounts. How: This waits for the Today tab's root.


};

// #endregion opeTodFun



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

	await opeTodFun( curPagObj ); // What: Today Load Call. Why: Generation only runs once a fresh load has mounted Today. How: This opens the root and waits for the Today tab.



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
 *                    the fixture day (`FIX_DAY_STR`, 2026-10-05).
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

const opeFixFun = async ( curPagObj : Page, dayIsoStr : string = FIX_DAY_STR ) : Promise< StaAppTyp > => { // What: Open Fixture Function. Why: Suites need the app on real data at a fixed day. How: This fakes the clock, loads the backup, and opens the day.


	await insClcFun( curPagObj, dayIsoStr, 10 ); // What: Clock Install Call. Why: The day must not depend on when the suite runs. How: This installs the fake clock on the day.

	await wriStaFun( curPagObj, reaFixFun() ); // What: Backup Load Call. Why: Real names and lists show real layouts. How: This writes the backup into the page.



	return opeDayFun( curPagObj, dayIsoStr ); // What: Day Open Return. Why: The caller starts from the generated day. How: This opens the day and returns its state.


};

// #endregion opeFixFun



// #region picCarFun

/**
 * picCarFun = Picker Card Function
 *
 * @summary
 * Finds the first picker's card on the Data tab, which most flows there use.
 * It expects the Data tab open and changes nothing.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 *
 * @returns The first picker card's locator.
 *
 * @example
 * ```ts
 * picCarFun(curPagObj) // => the first picker's card locator
 * ```
 *
*/

const picCarFun = ( curPagObj : Page ) : Locator => curPagObj.locator( '[data-element-name-hook~="datCatSec"][data-picker-row-identifier]' ).first(); // What: Picker Card Function. Why: Most flows use the first picker card. How: This finds it.

// #endregion picCarFun



// #region opePicFun

/**
 * opePicFun = Open Picker Function
 *
 * @summary
 * Opens the first picker's Data card and its first section, Controls, the way
 * a person does, each only when it reads closed, and hands back the card. It
 * expects the Data tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 *
 * @returns A promise that resolves with the opened card's locator.
 * @see {@link carSecLoc}
 *
 * @example
 * ```ts
 * await opePicFun(curPagObj) // => the first picker's card locator
 * ```
 *
*/

const opePicFun = async ( curPagObj : Page ) : Promise< Locator > => { // What: Open Picker Function. Why: Several suites edit the first picker through its controls. How: This opens its card and its first section.


	const carSecLoc = picCarFun( curPagObj ); // What: Card Section Locator. Why: The first picker is edited. How: This finds its card.


	await opeCarFun( carSecLoc ); // What: Card Open Call. Why: A closed card hides its controls. How: This opens it.

	await opeDisFun( carSecLoc.locator( '[data-element-name-hook~="catTogBut"]' ).first() ); // What: Controls Open Call. Why: The first picker's fields live in the controls. How: This opens them.



	return carSecLoc; // What: Card Return. Why: The caller edits within the card. How: This hands it back.


};

// #endregion opePicFun



// #region picCasFun

/**
 * picCasFun = Picker Card-Section Function
 *
 * @summary
 * Finds the first picker's card on the Data tab and opens it and one named
 * section inside it, each only when it reads closed, handing back the card so
 * a check can work inside it. It expects the Data tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param labTexStr - Label Text String: The text of the section's toggle, such
 *                    as "Items".
 *
 * @returns A promise that resolves with the opened card's locator.
 * @see {@link carSecLoc}
 *
 * @example
 * ```ts
 * await picCasFun(curPagObj, 'Items') // => the first picker's card locator
 * ```
 *
*/

const picCasFun = async ( curPagObj : Page, labTexStr : string ) : Promise< Locator > => { // What: Picker Card-Section Function. Why: Several checks work inside one named section of the first picker's card. How: This finds the card and opens it and the section.


	const carSecLoc = picCarFun( curPagObj ); // What: Card Section Locator. Why: The first picker's card is the scope the rest of the work needs. How: This finds it.


	await opeCasFun( carSecLoc, labTexStr ); // What: Card Section Open Call. Why: A closed card and section hide the rows a step needs. How: This opens the card when closed, then the named section when closed.



	return carSecLoc; // What: Card Section Locator Return. Why: The checks work inside the card. How: This returns it.


};

// #endregion picCasFun



// #region remCarFun

/**
 * remCarFun = Reminder Card Function
 *
 * @summary
 * Finds the Data tab's Reminders card and opens it and one named section
 * inside it, each only when it reads closed, handing back the card so a
 * check can work inside it. It expects the Data tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param labTexStr - Label Text String: The text of the section's toggle, such
 *                    as "Items".
 *
 * @returns A promise that resolves with the opened card's locator.
 * @see {@link remSecLoc}
 *
 * @example
 * ```ts
 * await remCarFun(curPagObj, 'Items') // => the Reminders card's locator
 * ```
 *
*/

const remCarFun = async ( curPagObj : Page, labTexStr : string ) : Promise< Locator > => { // What: Reminder Card Function. Why: Several suites work inside the Reminders card. How: This finds the card and opens it and the named section.


	const remSecLoc = curPagObj.locator( '[data-element-name-hook~="remCatSec"]' ); // What: Reminder Section Locator. Why: The Reminders card is the scope the rest of the work needs. How: This finds it.


	await opeCasFun( remSecLoc, labTexStr ); // What: Card Section Open Call. Why: A closed card and section hide the rows a step needs. How: This opens the card when closed, then the named section when closed.



	return remSecLoc; // What: Card Return. Why: The caller works within the card. How: This hands it back.


};

// #endregion remCarFun



// #region renCarFun

/**
 * renCarFun = Rename Card Function
 *
 * @summary
 * Renames a Data picker card the way a person does: types the name into the
 * card's name field and clicks "Save" in its footer. It expects the card's
 * controls open, and returns once the click lands, without waiting for the
 * save.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param carSecLoc - Card Section Locator: The picker's card.
 * @param newNamStr - New Name String: The name to type.
 *
 * @returns A promise that settles once "Save" is clicked, with no value.
 *
 * @example
 * ```ts
 * await renCarFun(carSecLoc, 'New Name') // => Promise<void>
 * ```
 *
*/

const renCarFun = async ( carSecLoc : Locator, newNamStr : string ) : Promise< void > => { // What: Rename Card Function. Why: Several suites rename a picker on the Data tab. How: This fills the name and saves the card.


	await carSecLoc.locator( '[data-element-name-hook~="basNamInp"]' ).fill( newNamStr ); // What: Name Fill Call. Why: The draft takes the new name. How: This types newNamStr.

	await carSecLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: "Save" commits the draft. How: This clicks it.


};

// #endregion renCarFun



// #region renGroFun

/**
 * renGroFun = Rename Group Function
 *
 * @summary
 * Renames a Today group through its name field: it presses the group's rename
 * button, types the new name, and presses Enter to commit it. It expects Edit
 * Mode open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param namButLoc - Name Button Locator: The rename button of the group.
 * @param newNamStr - New Name String: The name to type.
 *
 * @returns A promise that settles once the name is committed, with no value.
 *
 * @example
 * ```ts
 * await renGroFun(curPagObj, namButLoc, 'Renamed Group') // => Promise<void>
 * ```
 *
*/

const renGroFun = async ( curPagObj : Page, namButLoc : Locator, newNamStr : string ) : Promise< void > => { // What: Rename Group Function. Why: Several suites rename a group in Edit Mode. How: This opens the name field, fills it, and commits.


	const namInpLoc = curPagObj.locator( '[data-element-name-hook~="groNamInp"]' ); // What: Name Input Locator. Why: The new name is typed here. How: This finds the field.


	await namButLoc.click(); // What: Rename Open Call. Why: Renaming happens in the field. How: This opens it.

	await namInpLoc.fill( newNamStr ); // What: Name Fill Call. Why: The group takes a new name. How: This types it.

	await namInpLoc.press( 'Enter' ); // What: Rename Commit Call. Why: Enter commits the rename. How: This presses it.


};

// #endregion renGroFun



// #region colRenFun

/**
 * colRenFun = Collide Rename Function
 *
 * @summary
 * Renames the first Today group to the second group's name, which stages the
 * merge prompt rather than renaming. It expects Edit Mode open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 *
 * @returns A promise that resolves with the second group's name.
 * @see {@link othNamStr}
 *
 * @example
 * ```ts
 * await colRenFun(curPagObj) // => 'Chores'
 * ```
 *
*/

const colRenFun = async ( curPagObj : Page ) : Promise< string > => { // What: Collide Rename Function. Why: Several suites need a rename that collides with another group. How: This reads the second group's name and types it over the first's.


	const namButLoc = curPagObj.locator( '[data-element-name-hook~="groNamBut"]' ); // What: Name Button Locator. Why: A group is renamed into another. How: This finds the rename buttons.
	const othNamStr = ( await namButLoc.nth( 1 ).textContent() )!.trim();           // What: Other Name String. Why: The rename has to collide with a group that already exists. How: This reads the second group's name. // What: Non-Null Note. Why: A button the locator found holds text. How: Its textContent is a string.


	await renGroFun( curPagObj, namButLoc.first(), othNamStr ); // What: Colliding Rename Call. Why: The first group takes the second's name. How: This renames it through the field.



	return othNamStr; // What: Other Name Return. Why: A caller checks the group by this name. How: This hands it back.


};

// #endregion colRenFun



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



// #region opeTabFun

/**
 * opeTabFun = Open Tab Function
 *
 * @summary
 * Opens the app on the real-data backup at the fixture day and switches to
 * the named tab, the start of a check that works on one tab.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open the app on.
 * @param tabIdeStr - Tab Identifier String: The key of the tab to switch to.
 *
 * @returns A promise that settles once the tab is current, with no value.
 *
 * @example
 * ```ts
 * await opeTabFun(curPagObj, 'data') // => Promise<void>
 * ```
 *
*/

const opeTabFun = async ( curPagObj : Page, tabIdeStr : string ) : Promise< void > => { // What: Open Tab Function. Why: Many checks start on one tab with real data. How: This opens the fixture and switches to the tab.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The tab needs real data. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, tabIdeStr ); // What: Tab Call. Why: The caller works on that tab. How: This switches to the tab.


};

// #endregion opeTabFun



// #region odcCarFun

/**
 * odcCarFun = Open-Data-Conditional Card Function
 *
 * @summary
 * Opens the app on the real-data backup at the fixture day, switches to the
 * Data tab, and opens its Conditionals card, handing back the card so a
 * check can work inside it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open the app on.
 *
 * @returns A promise that resolves with the opened card's locator.
 *
 * @example
 * ```ts
 * await odcCarFun(curPagObj) // => the Conditionals card's locator
 * ```
 *
*/

const odcCarFun = async ( curPagObj : Page ) : Promise< Locator > => { // What: Open-Data-Conditional Card Function. Why: Several checks start inside the Data tab's Conditionals card. How: This opens the Data tab and then the card.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The Conditionals live there. How: This loads the backup, opens the app, and switches to the Data tab.



	return opeConFun( curPagObj ); // What: Conditional Card Return. Why: The caller works within the card. How: This opens the Conditionals card and hands it back.


};

// #endregion odcCarFun



// #region opeWriFun

/**
 * opeWriFun = Open Written State Function
 *
 * @summary
 * Starts a page on a given saved state: writes it into storage, opens the app
 * on it, and, when a tab is named, switches to that tab.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param staAppObj - State App Object: The saved state to start on.
 * @param tabIdeStr - Tab Identifier String: The tab to switch to, left out to
 *                    stay on the one the app opens on.
 *
 * @returns A promise that settles once the app is open, with no value.
 *
 * @example
 * ```ts
 * await opeWriFun(curPagObj, staAppObj, 'data') // => Promise<void>
 * ```
 *
*/

const opeWriFun = async ( curPagObj : Page, staAppObj : StaAppTyp, tabIdeStr? : string ) : Promise< void > => { // What: Open Written State Function. Why: Several checks start the app on a state of their own. How: This writes it, opens the app, and switches tabs when asked.


	await wriStaFun( curPagObj, staAppObj ); // What: State Load Call. Why: The app boots on the written state. How: This writes it into storage.

	await curPagObj.goto( '/' ); // What: App Load. Why: The app reads the state at launch. How: This opens it.


	if ( tabIdeStr ) await selTabFun( curPagObj, tabIdeStr ); // What: Tab Switch Branch. Why: Some checks work on one tab. How: This switches to it when one is named.


};

// #endregion opeWriFun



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



// #region sizPagFun

/**
 * sizPagFun = Size Page Function
 *
 * @summary
 * Sizes a page to one width for a layout or tour check: phone-tall, 812px,
 * below tablet width (768px), and 900px tall from there up, since phones are
 * tall and narrow while tablets and desktops are less so.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to size.
 * @param vieWidNum - Viewport Width Number: The width to test at.
 *
 * @returns A promise that settles once the page is sized, with no value.
 *
 * @example
 * ```ts
 * await sizPagFun(curPagObj, 375) // => Promise<void>
 * ```
 *
*/

const sizPagFun = async ( curPagObj : Page, vieWidNum : number ) : Promise< void > => { // What: Size Page Function. Why: Each test runs at one width, with a height that suits it. How: This sizes the viewport, phone-tall below tablet width.


	await curPagObj.setViewportSize({ // What: Viewport Size Call. Why: Phones are tall and narrow, tablets and desktops less so. How: This sets a phone height below tablet width and the width given.


		height : vieWidNum < 768 ? 812 : 900, // What: Height Number. Why: Phones get a shorter viewport than tablets and desktops here. How: This picks 812 below tablet width and 900 otherwise.
		width  : vieWidNum                    // What: Width Number. Why: Each test runs at one width. How: This passes the width given.


	});


};

// #endregion sizPagFun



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


	await curPagObj.locator( HOL_NAM_STR ).fill( holNamStr );                                                 // What: Name Fill Call. Why: A custom holiday needs a name. How: This types holNamStr.
	await curPagObj.locator( '[data-element-name-hook~="holAddDiv"] [aria-label="Date"]' ).fill( holDatStr ); // What: Date Fill Call. Why: A custom holiday needs a date. How: This sets holDatStr.

	await curPagObj.locator( '[data-element-name-hook~="holAddDiv"]' ).getByRole( 'button', { exact : true, name : 'Add' } ).click(); // What: Add Click Call. Why: The holiday is added on click. How: This clicks "Add".


};

// #endregion subHolFun

// #endregion Helpers



// #region Exports

export { addIteFun, addRemFun, addRowFun, COA_CAR_STR, colRenFun, conDelFun, crePicFun, EDI_OPE_STR, fakInsFun, fakPerFun, filDetFun, FIX_DAY_STR, HOL_NAM_STR, INT_MOD_STR, LIV_LOC_STR, neiRemFun, odcCarFun, opeCarFun, opeCasFun, opeConFun, opeDayFun, opeDisFun, opeFixFun, opePicFun, opeSecFun, opeTabFun, opeTodFun, opeWriFun, picCarFun, picCasFun, remCarFun, renCarFun, renGroFun, POO_EDI_STR, SCA_WID_ARR, selTabFun, senFilFun, sizPagFun, subHolFun, TIP_URL_STR }; // What: Named Exports. Why: Suites drive the app through these helpers, such as opening a day, and read its shared constants, such as the tip placeholder. How: This exports the helpers and the constants by name.

// #endregion Exports


