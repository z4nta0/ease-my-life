


// #region Imports

import { crePicFun } from '../support/app.ts';     // What: Create Picker Function. Why: The form flow builds a picker. How: This fills the form and creates the picker.
import { expect    } from '@playwright/test';      // What: Expect. Why: Flows and the error check assert on what they changed and on page errors. How: This makes the assertions.
import { opeFixFun } from '../support/app.ts';     // What: Open Fixture Function. Why: Each flow starts from real data. How: This opens the backup on a fixed day.
import { rcdAniFun } from '../support/watch.ts';   // What: Record Animations Function. Why: Flows confirm their animations played. How: This starts recording.
import { reaStaFun } from '../support/storage.ts'; // What: Read State Function. Why: Flows compare saved state before and after. How: This reads it.
import { regErrFun } from '../support/watch.ts';   // What: Register Errors Function. Why: A flow fails on any page error. How: This registers the check and starts each test's watcher.
import { seeAniFun } from '../support/watch.ts';   // What: Seen Animation Function. Why: Flows confirm their animations played. How: This checks the record.
import { selTabFun } from '../support/app.ts';     // What: Select Tab Function. Why: Every flow runs on the Pickers tab. How: This switches to it.
import { test      } from '@playwright/test';      // What: Test. Why: Each flow is its own test. How: This declares them.
import { waiStaFun } from '../support/storage.ts'; // What: Wait State Function. Why: Saves land a moment after each action. How: This waits for them.

// #endregion Imports



/**
 * pickers.spec.ts = Pickers Spec
 *
 * @summary
 * Drives the Pickers tab's flows on real data, such as running "Pick One" and
 * sending the result to Today. Every flow checks the saved state in IndexedDB,
 * and fails on any page or console error.
 *
 * Sections:
 *  - Constants
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const POO_DIV_STR = '[data-element-name-hook~="pooIteDiv"]'; // What: Pool Division String. Why: Pool actions live in the pool list. How: This selects it.

// #endregion Constants



// #region Module Init

const staErrFun = regErrFun(); // What: Start Errors Function. Why: Each test's page errors are checked when it ends, so every flow starts the watch the same way. How: This registers the after-each check and hands back the function that starts each test's watcher.



test.beforeEach( async ( { page : curPagObj } ) => { // What: Setup Hook. Why: Every flow starts on the Pickers tab with errors watched. How: This starts the watcher, opens the backup, and switches tabs.


	staErrFun( curPagObj ); // What: Error Watch Call. Why: Errors are collected from the start. How: This attaches the watcher.


	await opeFixFun( curPagObj ); // What: App Open Call. Why: Flows start on the fixed day. How: This opens the backup.

	await selTabFun( curPagObj, 'picker' ); // What: Tab Switch Call. Why: Every flow runs on the Pickers tab. How: This switches to it.


} );



test( 'pick one and send it to Today', async ( { page : curPagObj } ) => { // What: Pick And Send Test. Why: A manual pick must reach Today. How: This picks, sends, and checks the new entry.


	// #region Pick One

	const preStaObj = ( await reaStaFun( curPagObj ) )!; // What: Previous State Object. Why: The send adds one entry. How: This reads the state first. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.


	await curPagObj.locator( '[data-element-name-hook~="picOneBut"]' ).click(); // What: Pick Click Call. Why: "Pick One" runs the picker. How: This clicks it.

	await expect( curPagObj.locator( '[data-element-name-hook~="picSenBut"]' ), 'send button' ).toBeEnabled( { timeout : 15000 } ); // What: Send Ready Assertion. Why: "Send to Today" unlocks once the reel settles. How: This waits for it to enable.

	// #endregion Pick One



	// #region Send To Today

	await rcdAniFun( curPagObj ); // What: Recording Start Call. Why: The "Sent" flash is confirmed. How: This starts recording.

	await curPagObj.locator( '[data-element-name-hook~="picSenBut"]' ).click(); // What: Send Click Call. Why: Sending adds the pick to Today. How: This clicks it.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.today.entries.length > preStaObj.today.entries.length || staAppObj.pickLog.some( ( logRowObj ) => logRowObj.source === 'manual' && !preStaObj.pickLog.some( ( oldRowObj ) => oldRowObj.id === logRowObj.id ) ), 'manual send saved' ); // What: Send Save Wait. Why: The send must reach storage. How: This waits for a new entry or manual row.

	expect( await seeAniFun( curPagObj, '[data-pick-sent-active]' ), 'sent flash' ).toBe( true ); // What: Sent Flash Assertion. Why: The button flashes "Sent". How: This checks its attribute appeared.

	// #endregion Send To Today


} );



test( 'a pool item can be edited and deleted', async ( { page : curPagObj } ) => { // What: Pool Item Test. Why: Pool edits and deletes must save. How: This renames an item, then deletes it, waiting for IndexedDB to show each change.


	// #region Pool Item Rename

	const ediButLoc = curPagObj.locator( `${ POO_DIV_STR } [aria-label^="Edit "]` ).first(); // What: Edit Button Locator. Why: The first pool item is edited. How: This finds its "Edit" button.


	await ediButLoc.click(); // What: Editor Open Call. Why: Renaming happens in the editor. How: This opens it.

	await curPagObj.locator( '[data-element-name-hook~="lisIteDiv"] [data-element-name-hook~="rowNamInp"]' ).first().fill( 'Pool Renamed' ); // What: Rename Fill Call. Why: The draft takes the new name. How: This types it.

	await curPagObj.locator( '[data-element-name-hook~="iteSavBut"]' ).first().click(); // What: Save Click Call. Why: "Save" commits the draft. How: This clicks it.


	const renStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.items.some( ( curIteObj ) => curIteObj.name === 'Pool Renamed' ), 'pool rename saved' ); // What: Renamed State Object. Why: The rename must reach storage. How: This waits for it.

	// #endregion Pool Item Rename



	// #region Pool Item Delete

	await curPagObj.locator( `${ POO_DIV_STR } [aria-label="Delete Pool Renamed"]` ).click();                // What: Delete Open Call. Why: Deleting asks to confirm first. How: This opens the confirm.
	await curPagObj.locator( POO_DIV_STR ).getByRole( 'button', { exact : true, name : 'Delete' } ).click(); // What: Delete Confirm Call. Why: The item is deleted once confirmed. How: This clicks "Delete".

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.items.length === renStaObj.items.length - 1 && !staAppObj.items.some( ( curIteObj ) => curIteObj.name === 'Pool Renamed' ), 'pool delete saved' ); // What: Delete Save Wait. Why: The delete must reach storage. How: This waits for the item to go.

	// #endregion Pool Item Delete


} );



test( 'the form creates a new picker with items', async ( { page : curPagObj } ) => { // What: Picker Form Test. Why: Building a picker is the main setup flow. How: This fills the form, creates a picker, and checks its mode and items in IndexedDB.


	await crePicFun( curPagObj, 'Form Picker', [ 'Form Item A', 'Form Item B' ] ); // What: Picker Create Call. Why: Building a picker through the form is the flow under test. How: This fills the form, adds two items, and creates it.



	// #region Picker Creation Check

	const creStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.pickers.some( ( curPicObj ) => curPicObj.name === 'Form Picker' ), 'picker created' ); // What: Created State Object. Why: The picker must reach storage. How: This waits for it.
	const newPicObj = creStaObj.pickers.find( ( curPicObj ) => curPicObj.name === 'Form Picker' )!;                                                                 // What: New Picker Object. Why: Its items and mode are checked. How: This looks it up. // What: Non-Null Note. Why: The wait above just found it. How: The ! tells TypeScript it exists.


	expect( newPicObj.mode, 'mode saved' ).toBe( 'random' ); // What: Mode Assertion. Why: The chosen mode is saved. How: This checks it.
	expect( creStaObj.items.filter( ( curIteObj ) => curIteObj.pickerId === newPicObj.id ).map( ( curIteObj ) => curIteObj.name ).sort(), 'items saved' ).toEqual( [ 'Form Item A', 'Form Item B' ] ); // What: Items Assertion. Why: Both items are saved with the picker. How: This compares their names.

	// #endregion Picker Creation Check


} );

// #endregion Module Init


