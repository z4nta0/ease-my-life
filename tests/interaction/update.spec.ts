


// #region Imports

import { conChaFun   } from '../support/update.ts'; // What: Controller Change Function. Why: A new version taking control is the event the update flows react to. How: This fires the control change.
import { expect      } from '@playwright/test';     // What: Expect. Why: Each check asserts on what the page shows or did. How: This compares what each check reads with what it should be.
import { fakWorFun   } from '../support/update.ts'; // What: Fake Worker Function. Why: The suites block service workers, so the update flow's inputs are faked. How: This fakes the controller, the registration, and the visibility.
import { isaStiFun   } from '../support/update.ts'; // What: Is-A Still Function. Why: A page that kept its mark was never reloaded. How: This reads the mark.
import { marStiFun   } from '../support/update.ts'; // What: Mark Still Function. Why: A reload would clear anything the page set. How: This marks the page.
import { NOT_MES_STR } from '../support/update.ts'; // What: Note Message String. Why: The note is found by its message. How: This is the text it shows.
import { opeFixFun   } from '../support/app.ts';    // What: Open Fixture Function. Why: The app should hold real data, the way it's used. How: This loads the backup and opens the app.
import { test        } from '@playwright/test';     // What: Test. Why: Each case of the update flow is its own test. How: This declares them.
import { visSetFun   } from '../support/update.ts'; // What: Visibility Set Function. Why: A case that needs the app hidden decides when it counts as hidden. How: This sets the faked visibility and fires its event.


import type { Page } from '@playwright/test'; // What: Page. Why: The helpers drive a Playwright page. How: This types their page parameter.

// #endregion Imports



/**
 * update.spec.ts = Update Spec
 *
 * @summary
 * Checks how the app takes a newly deployed version, in whichever engine the
 * project runs. The suites block service workers, so an init script fakes the
 * parts the app reads: a worker already controlling the page, a registration
 * whose update call it counts, and the page's visibility, which each test
 * switches. The tests cover how a new version is found and taken, such as one
 * taking control of a hidden page with nothing being edited reloading at once.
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

const UPD_MOD_STR = '/src/platform/update.ts'; // What: Update Module String. Why: The sync test reaches the update handling the way the sync runner does. How: This is the module's address on the dev server, which hands the page the same module the app runs.

// #endregion Constants



// #region Helpers

// #region hidAriFun

/**
 * hidAriFun = Hidden Arrival Function
 *
 * @summary
 * Brings a new version in while the app is out of sight: it hides the app,
 * fires the faked control change, and shows the app again, so a test can
 * check what a held-back update leaves on screen.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page whose app takes the
 *                    update.
 *
 * @returns A promise that settles once the app is visible again, with no
 *          value.
 *
 * @example
 * ```ts
 * await hidAriFun(page) // => Promise<void>
 * ```
 *
*/

async function hidAriFun ( curPagObj : Page ) : Promise< void > {


	await visSetFun( curPagObj, 'hidden' ); // What: Hide Call. Why: The app would reload at once if nothing were holding it back. How: This hides the app.

	await conChaFun( curPagObj ); // What: Control Change Call. Why: A new version has taken over. How: This fires the event.

	await visSetFun( curPagObj, 'visible' ); // What: Show Call. Why: The note shows once the person comes back. How: This shows the app again.


}

// #endregion hidAriFun



// #region hidStiFun

/**
 * hidStiFun = Hidden Still Function
 *
 * @summary
 * Hides the app while something holds a new version back and checks that no
 * reload comes: it listens up to 1,000ms for a load as the app hides, then
 * checks the page's mark is still set. It expects the page already marked.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The marked page whose app holds the
 *                    update back.
 *
 * @returns A promise that settles once the mark is checked, with no value.
 *
 * @example
 * ```ts
 * await hidStiFun(page) // => Promise<void>
 * ```
 *
*/

async function hidStiFun ( curPagObj : Page ) : Promise< void > {


	await Promise.all( [ expect( curPagObj.waitForEvent( 'load', { timeout : 1000 } ), 'no reload' ).rejects.toThrow( /Timeout/ ), visSetFun( curPagObj, 'hidden' ) ] ); // What: Hidden No Load Wait. Why: A wrong reload takes a moment to land, so the mark read at once could still be there. How: This listens for a load while hiding the app and expects the wait to time out.

	expect( await isaStiFun( curPagObj ) ).toBe( true ); // What: Hidden No Reload Assertion. Why: Hiding must not reload while the update is held back. How: This checks the mark is still set.


}

// #endregion hidStiFun



// #region notStiFun

/**
 * notStiFun = Note Still Function
 *
 * @summary
 * Checks that a held-back update shows its note and hasn't reloaded the page:
 * the note is visible and the page's mark is still set. It expects the page
 * already marked and visible.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The marked page whose app holds the
 *                    update back.
 *
 * @returns A promise that settles once both are checked, with no value.
 *
 * @example
 * ```ts
 * await notStiFun(page) // => Promise<void>
 * ```
 *
*/

async function notStiFun ( curPagObj : Page ) : Promise< void > {


	await expect( curPagObj.getByText( NOT_MES_STR ) ).toBeVisible(); // What: Note Shown Assertion. Why: The update waits for the person or the task that holds it back. How: This checks the note shows.

	expect( await isaStiFun( curPagObj ) ).toBe( true ); // What: No Reload Assertion. Why: Nothing held back may be lost to a reload. How: This checks the page's mark is still set.


}

// #endregion notStiFun



// #region cheWaiFun

/**
 * cheWaiFun = Check Waiting Function
 *
 * @summary
 * Brings a new version in while the app is out of sight and checks that it
 * waits: the note shows with no reload once the app is visible again, and
 * hiding the app again brings no reload either. It expects the page already
 * marked, with something holding the update back.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The marked page whose app holds the
 *                    update back.
 *
 * @returns A promise that settles once every check passes, with no value.
 *
 * @example
 * ```ts
 * await cheWaiFun(page) // => Promise<void>
 * ```
 *
*/

async function cheWaiFun ( curPagObj : Page ) : Promise< void > {


	await hidAriFun( curPagObj ); // What: Hidden Arrival Call. Why: The update has to reach the app while it's hidden, and its note shows once the person comes back. How: This hides the app, fires the control change, and shows the app again.

	await notStiFun( curPagObj ); // What: Held Note Check Call. Why: The update waits behind its note without reloading. How: This checks the note shows and the page's mark is still set.

	await hidStiFun( curPagObj ); // What: Held Hidden Check Call. Why: Hiding again must not reload while the update is held back. How: This hides the app and checks no reload comes.


}

// #endregion cheWaiFun



// #region opeWorFun

/**
 * opeWorFun = Open Worker Function
 *
 * @summary
 * Fakes the service worker, controlling the page or not, then opens the app
 * on the real-data backup, the start of every update flow.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to fake and open.
 * @param pagConBoo - Page Controlled Boolean: Whether a worker already
 *                    controls the page at load.
 *
 * @returns A promise that settles once the app is open, with no value.
 *
 * @example
 * ```ts
 * await opeWorFun(curPagObj, true) // => Promise<void>
 * ```
 *
*/

const opeWorFun = async ( curPagObj : Page, pagConBoo : boolean ) : Promise< void > => { // What: Open Worker Function. Why: Every update flow starts from a faked worker and real data. How: This fakes the worker, then opens the fixture.


	await fakWorFun( curPagObj, pagConBoo ); // What: Worker Fake Call. Why: The flow needs the page's controller set before anything loads. How: This fakes the worker.

	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The app should hold real data. How: This loads the backup and opens the app.


};

// #endregion opeWorFun



// #region synSetFun

/**
 * synSetFun = Sync Set Function
 *
 * @summary
 * Tells the app's update handling whether account sync is busy, the way the
 * sync runner does while a sync runs or a change waits, by calling its
 * synBusFun through the module the app already loaded.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page whose app to tell.
 * @param synBusBoo - Sync Busy Boolean: Whether sync is busy.
 *
 * @returns A promise that settles once the flag is set, with no value.
 *
 * @example
 * ```ts
 * await synSetFun(page, true) // => Promise<void>
 * ```
 *
*/

async function synSetFun ( curPagObj : Page, synBusBoo : boolean ) : Promise< void > {


	await curPagObj.evaluate( async ( [ modUrlStr, newBusBoo ] ) => { // What: Sync Flag Call. Why: The app holds back a reload while sync is busy. How: This imports the update module and sets its flag.


		const updModObj = await import( modUrlStr ); // What: Update Module Object. Why: The flag lives in the app's own module. How: This imports it from the dev server, which returns the instance the app already runs.


		updModObj.UPD_NAM_OBJ.synBusFun( newBusBoo ); // What: Sync Busy Call. Why: The test stands in for the sync runner. How: This sets the flag.


	}, [ UPD_MOD_STR, synBusBoo ] as const ); // What: Flag Arguments. Why: The page can't read this file's variables. How: This hands in the module's address and the new state. // What: Type Assertion Note. Why: The page function destructures a pair of a string and a boolean. How: The as const keeps each element's own type.


}

// #endregion synSetFun

// #endregion Helpers



// #region Module Init

test( "the update note's status region is in the page and empty on load and holds the message once a new version is ready", async ( { page : curPagObj } ) => { // What: Note Region Test. Why: A live region added at the moment it speaks is often missed. How: This checks the hooked region's role and emptiness on load, fires a control change, and checks the message lands in it.


	const regLoc = curPagObj.locator( '[data-element-name-hook~="updNotDiv"]' ); // What: Region Locator. Why: The note's region is the thing under test. How: This finds it by its hook.


	await opeWorFun( curPagObj, true ); // What: Worker Open Call. Why: The flow needs a controlled page. How: This fakes the worker, loads the backup, and opens the app.



	await expect( regLoc ).toHaveAttribute( 'role', 'status' ); // What: Status Role Assertion. Why: The note has to be announced politely. How: This checks the region's role.
	await expect( regLoc ).toBeEmpty();                         // What: Empty Region Assertion. Why: Nothing is announced before there is news. How: This checks the region holds no text.


	await conChaFun( curPagObj ); // What: Control Change Call. Why: A new version has taken over. How: This fires the event.

	await expect( regLoc ).toContainText( NOT_MES_STR ); // What: Message Region Assertion. Why: The message must reach the region that was in the page all along. How: This checks the region holds it.


} );



test( 'a new version reaching a visible app shows the note, whose "Reload" button reloads', async ( { page : curPagObj } ) => { // What: Visible Update Test. Why: A person using the app chooses when to load a new version. How: This fires a control change with the app visible, checks the note shows, and waits for its "Reload" button's reload.


	await opeWorFun( curPagObj, true ); // What: Worker Open Call. Why: The flow needs a controlled page, and the note shows over a real tab. How: This fakes the worker, loads the backup, and opens the app.



	await conChaFun( curPagObj ); // What: Control Change Call. Why: A new version has taken over. How: This fires the event.

	await expect( curPagObj.getByText( NOT_MES_STR ) ).toBeVisible(); // What: Note Shown Assertion. Why: A visible app doesn't reload under the person. How: This checks the note shows.

	await Promise.all( [ curPagObj.waitForEvent( 'load' ), curPagObj.getByRole( 'button', { exact : true, name : 'Reload' } ).click() ] ); // What: Reload Click Call. Why: The button loads the new version. How: This presses it and waits for the page to load again.


} );



test( 'a new version reaching a hidden app with nothing being edited reloads it', async ( { page : curPagObj } ) => { // What: Hidden Update Test. Why: An app out of sight can take the new version unseen. How: This hides the app, fires a control change, and waits for the reload.


	await opeWorFun( curPagObj, true ); // What: Worker Open Call. Why: The flow needs a controlled page, and the app should hold real data. How: This fakes the worker, loads the backup, and opens the app.



	await visSetFun( curPagObj, 'hidden' ); // What: Hide Call. Why: The quiet reload happens only out of sight. How: This hides the app.

	await Promise.all( [ curPagObj.waitForEvent( 'load' ), conChaFun( curPagObj ) ] ); // What: Hidden Reload Wait. Why: Nothing is being edited, so the app reloads at once. How: This fires the control change and waits for the page to load again.


} );



test( 'a new version reaching a hidden app with an editor open waits and shows the note', async ( { page : curPagObj } ) => { // What: Busy Update Test. Why: A reload would throw away an unsaved edit. How: This opens the reminder form, takes focus off its field, hides the app, fires a control change, checks the note shows, and hides the app again to check no reload comes.


	await opeWorFun( curPagObj, true ); // What: Worker Open Call. Why: The flow needs a controlled page, and the reminder form opens on the Today tab. How: This fakes the worker, loads the backup, and opens the app.



	await curPagObj.locator( '[data-element-name-hook~="remAddBut"]' ).click(); // What: Form Open Call. Why: An open add form is something being edited. How: This opens the reminder form.

	await curPagObj.evaluate( () => ( document.activeElement as HTMLElement ).blur() ); // What: Field Blur Call. Why: A focused text field holds the reload back by itself, and this test is about the open form. How: This takes focus off the form's field. // What: Type Assertion Note. Why: A click on "Add" leaves an element focused. How: The as lets blur be called on it.

	await marStiFun( curPagObj ); // What: Still Mark Call. Why: A reload would clear anything the page set. How: This marks the page.



	await cheWaiFun( curPagObj ); // What: Editor Wait Check Call. Why: The update has to wait while a form is open. How: This checks the note shows and no reload comes.


} );



test( 'a new version reaching a hidden app waits while sync is busy, then reloads once it ends', async ( { page : curPagObj } ) => { // What: Sync Wait Test. Why: A reload would cut off a sync uploading a change or one waiting to. How: This marks sync busy, hides the app, fires a control change, checks no reload comes, then ends the sync while hidden and waits for the reload.


	await opeWorFun( curPagObj, true ); // What: Worker Open Call. Why: The flow needs a controlled page, and the app should hold real data. How: This fakes the worker, loads the backup, and opens the app.



	await synSetFun( curPagObj, true ); // What: Sync Busy Call. Why: A sync is running or a change is waiting. How: This marks sync busy.

	await marStiFun( curPagObj ); // What: Still Mark Call. Why: A reload would clear anything the page set. How: This marks the page.



	await cheWaiFun( curPagObj ); // What: Busy Wait Check Call. Why: The update has to wait while sync is busy. How: This checks the note shows and no reload comes.

	await Promise.all( [ curPagObj.waitForEvent( 'load' ), synSetFun( curPagObj, false ) ] ); // What: Sync End Reload Wait. Why: Once the sync ends, a hidden app takes the new version. How: This ends the sync and waits for the page to load again.


} );



test( 'coming back to the app looks for a new version, and a first install shows nothing', async ( { page : curPagObj } ) => { // What: Update Check Test. Why: An app left open looks for a new version when the person comes back to it, and a first install isn't an update. How: This shows the app twice and checks each asks for an update, then fires a control change with no earlier controller and checks no note shows.


	// #region First Install Setup

	await opeWorFun( curPagObj, false ); // What: Worker Open Call. Why: A first install has no controller at load, and the app should hold real data. How: This fakes the worker, loads the backup, and opens the app.

	// #endregion First Install Setup



	// #region Foreground Returns

	await visSetFun( curPagObj, 'hidden' );  // What: Hide Call. Why: The check runs on coming back. How: This hides the app first.
	await visSetFun( curPagObj, 'visible' ); // What: Show Call. Why: Coming back asks for an update. How: This shows the app.
	await visSetFun( curPagObj, 'hidden' );  // What: Hide Again Call. Why: Each return asks again. How: This hides the app once more.
	await visSetFun( curPagObj, 'visible' ); // What: Show Again Call. Why: The second return asks again. How: This shows the app.

	await expect.poll( () => curPagObj.evaluate( () => window.__updCheNum || 0 ) ).toBe( 2 ); // What: Update Check Assertion. Why: Each return should look for a new version. How: This waits until two checks were counted.

	// #endregion Foreground Returns



	// #region First Install Control Change

	await conChaFun( curPagObj ); // What: Control Change Call. Why: A first install's worker takes control too. How: This fires the event with no earlier controller.

	await expect( curPagObj.locator( '[data-element-name-hook~="updNotDiv"]' ) ).toBeEmpty(); // What: No Note Assertion. Why: A first install isn't a new version. How: This checks the note's region stays empty.

	// #endregion First Install Control Change


} );

// #endregion Module Init


