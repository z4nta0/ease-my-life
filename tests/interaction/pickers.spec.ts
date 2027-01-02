


// #region Imports

import { addIteFun } from '../support/app.ts';     // What: Add Items Function. Why: One flow adds an item to a built picker. How: This adds it through its own row.
import { crePicFun } from '../support/app.ts';     // What: Create Picker Function. Why: The form flow builds a picker. How: This fills the form and creates the picker.
import { expect    } from '@playwright/test';      // What: Expect. Why: Flows assert on what they changed, such as the sent flash. How: This makes the assertions.
import { filDetFun } from '../support/app.ts';     // What: Fill Details Function. Why: The empty pool note flow fills the new picker form's first step. How: This opens the form, fills the name, group, and mode, and presses "Next".
import { opeTabFun } from '../support/app.ts';     // What: Open Tab Function. Why: Each flow starts on one tab with real data. How: This loads the backup, opens the app, and switches to the tab.
import { picOneFun } from '../support/today.ts';   // What: Pick One Function. Why: Each send starts from a pick the reel has settled on. How: This picks and waits for the send button.
import { rcdAniFun } from '../support/watch.ts';   // What: Record Animations Function. Why: Flows confirm their animations played. How: This starts recording.
import { reaStaFun } from '../support/storage.ts'; // What: Read State Function. Why: Flows compare saved state before and after. How: This reads it.
import { regErrFun } from '../support/watch.ts';   // What: Register Errors Function. Why: A flow fails on any page error. How: This registers the check and hands back the function that starts each test's watcher.
import { seeAniFun } from '../support/watch.ts';   // What: Seen Animation Function. Why: Flows confirm their animations played. How: This checks the record.
import { selTabFun } from '../support/app.ts';     // What: Select Tab Function. Why: The spotlight flow moves between tabs. How: This clicks the tab's button.
import { test      } from '@playwright/test';      // What: Test. Why: Each flow is its own test. How: This declares them.
import { waiStaFun } from '../support/storage.ts'; // What: Wait State Function. Why: Saves land a moment after each action. How: This waits for them.

// #endregion Imports



/**
 * pickers.spec.ts = Pickers Spec
 *
 * @summary
 * Drives the Pickers tab's flows on real data, such as running "Pick One" and
 * sending the result to Today. Each flow fails on any page or console error,
 * and flows such as the pool edit check the saved state in IndexedDB.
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

	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: Every flow runs on the Pickers tab. How: This loads the backup, opens the app, and switches to the Pickers tab.


} );



test( 'pick one and send it to Today', async ( { page : curPagObj } ) => { // What: Pick And Send Test. Why: A manual pick must reach Today. How: This picks, sends, and checks the new entry.


	// #region Pick One

	const preStaObj = ( await reaStaFun( curPagObj ) )!; // What: Previous State Object. Why: The send adds one entry. How: This reads the state first. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.


	await picOneFun( curPagObj ); // What: Pick One Call. Why: The reel has to settle before sending. How: This presses "Pick One" and waits for "Send to Today" to enable.

	// #endregion Pick One



	// #region Send To Today

	await rcdAniFun( curPagObj ); // What: Recording Start Call. Why: The "Sent" flash is confirmed. How: This starts recording.

	await curPagObj.locator( '[data-element-name-hook~="picSenBut"]' ).click(); // What: Send Click Call. Why: Sending adds the pick to Today. How: This clicks it.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.today.entries.length > preStaObj.today.entries.length || staAppObj.pickLog.some( ( logRowObj ) => logRowObj.source === 'manual' && !preStaObj.pickLog.some( ( oldRowObj ) => oldRowObj.id === logRowObj.id ) ), 'manual send saved' ); // What: Send Save Wait. Why: The send must reach storage. How: This waits for a new entry or manual row.

	expect( await seeAniFun( curPagObj, '[data-pick-sent-active]' ), 'sent flash' ).toBe( true ); // What: Sent Flash Assertion. Why: The button flashes "Sent". How: This checks its attribute appeared.

	await expect( curPagObj.locator( '[data-send-return-active]' ), 'picked row eases in' ).toHaveCSS( 'animation-name', /pooSenSpaReturnFadeIn/ ); // What: Row Stand-In Fade Assertion. Why: The picked item's row swaps to its stand-in, which should ease in. How: This checks the one marked stand-in plays its fade.

	// #endregion Send To Today


} );



test( "the drift toggle fades its label and each row's bar", async ( { page : curPagObj } ) => { // What: Drift Toggle Test. Why: The toggle's label and icon and each row's drift bar should ease between showing and hiding. How: This turns the toggle off and on, checking that on the way off the label swaps, an animation starts inside the toggle, and the bars leave, and that the bars return on the way back.


	// #region Toggle Off

	const togButLoc = curPagObj.getByRole( 'button', { name : /drift$/i } );        // What: Toggle Button Locator. Why: The toggle's own words say what a click does. How: This finds the one button whose name ends in "drift".
	const barSpaLoc = curPagObj.locator( '[data-element-name-hook~="driBarSpa"]' ); // What: Bar Span Locator. Why: Each pool row's drift bar sits in one. How: This finds them all.


	await expect( togButLoc, 'toggle reads "Hide drift"' ).toHaveText( 'Hide drift' ); // What: Hide Label Assertion. Why: The bars start showing, so the toggle offers to hide them. How: This checks its text.


	const barCouNum = await barSpaLoc.count(); // What: Bar Count Number. Why: The same bars have to return when the toggle turns back on. How: This counts them while shown.


	expect( barCouNum, 'bars shown' ).toBeGreaterThan( 0 ); // What: Bars Shown Assertion. Why: The test means nothing without bars to fade. How: This checks at least one shows.

	await rcdAniFun( curPagObj ); // What: Recording Start Call. Why: The leave is confirmed. How: This starts recording.


	await curPagObj.evaluate( () => { // What: Label Animation Recorder. Why: The label's animation starts once React commits the click, which can land after the click call returns, so reading the span right away can find none yet. How: This records the name of every animation that starts on an element inside a button whose text ends in "drift".


		const winAnyObj = window as unknown as { __labAniArr : string[] }; // What: Window Any Object. Why: The record lives on the page's window. How: This reads the window with the recorder's field. // What: Type Assertion Note. Why: This test-only field isn't on the app's Window type. How: The window is read as holding it, since this script sets it.


		winAnyObj.__labAniArr = []; // What: Record Reset. Why: Only animations from now on count. How: This empties the record.


		window.addEventListener( 'animationstart', ( aniEveObj ) => { // What: Animation Start Listener. Why: A CSS animation's start reaches the window as an animationstart event. How: This records the animation's name when the animated element sits inside the drift toggle.


			const butAncEle = ( aniEveObj.target as Element ).closest( 'button' ); // What: Button Ancestor Element. Why: Only an animated element inside the toggle counts. How: This finds the button the animated element sits in. // What: Type Assertion Note. Why: An animation's event target is an element. How: The target is read as an Element.


			if ( butAncEle && /drift$/i.test( butAncEle.textContent || '' ) ) winAnyObj.__labAniArr.push( aniEveObj.animationName ); // What: Toggle Animation Record. Why: The toggle's own animation is the one the test confirms. How: This records the animation's name when the button's text ends in "drift".


		} );


	} );


	await togButLoc.evaluate( ( butCurEle ) => { ( butCurEle as HTMLButtonElement ).click(); } ); // What: Hide Click Call. Why: The label and icon fade as the toggle flips. How: This clicks the toggle. // What: Type Assertion Note. Why: The toggle is a button. How: The element is read as a button.

	await expect.poll( () => curPagObj.evaluate( () => ( window as unknown as { __labAniArr : string[] } ).__labAniArr.length ), 'label fades' ).toBeGreaterThan( 0 ); // What: Label Fade Assertion. Why: The label must not swap at once. How: This waits for the recorded list to hold an animation that started inside the toggle. // What: Type Assertion Note. Why: This test-only field isn't on the app's Window type. How: The window is read as holding it.

	expect( await seeAniFun( curPagObj, '[data-drift-leave-active]' ), 'bars leave' ).toBe( true ); // What: Bar Leave Assertion. Why: The bars fade out rather than vanish. How: This checks the leave attribute appeared.

	await expect( barSpaLoc, 'bars gone' ).toHaveCount( 0 );                           // What: Bars Gone Assertion. Why: A hidden bar unmounts once its leave ends. How: This waits for none to remain.
	await expect( togButLoc, 'toggle reads "Show drift"' ).toHaveText( 'Show drift' ); // What: Show Label Assertion. Why: The toggle now offers to show them. How: This checks its text.

	// #endregion Toggle Off



	// #region Toggle On

	await togButLoc.click(); // What: Toggle On Click Call. Why: Turning it on brings the bars back. How: This clicks the toggle.

	await expect( barSpaLoc, 'bars return' ).toHaveCount( barCouNum );                       // What: Bars Return Assertion. Why: Every row shows its bar again. How: This waits for the same count.
	await expect( togButLoc, 'toggle reads "Hide drift" again' ).toHaveText( 'Hide drift' ); // What: Hide Again Assertion. Why: The toggle offers to hide them again. How: This checks its text.

	// #endregion Toggle On


} );



test( "the daily cadence's help bubble fades out and back with the cadence", async ( { page : curPagObj } ) => { // What: Daily Help Fade Test. Why: The bubble belongs to the daily cadence alone, and should ease away and back rather than blink. How: This opens the new picker form, picks "Weekly" and then "Daily", and checks the bubble leaves and returns with its animations.


	await curPagObj.locator( '[data-element-name-hook~="picAddBut"]' ).click(); // What: Form Open Call. Why: The cadence control sits in the new picker form. How: This opens the form.


	const helSpaLoc = curPagObj.locator( '[class*="dayHelSpa"]' ); // What: Help Span Locator. Why: The bubble's wrapper carries its states. How: This finds it by its class.


	await expect( helSpaLoc ).toHaveCount( 1 );                                // What: Bubble Shown Assertion. Why: The form opens on the daily cadence. How: This checks the wrapper is there.
	await expect( helSpaLoc ).not.toHaveAttribute( 'data-help-return-active' ); // What: No First Fade Assertion. Why: The bubble doesn't fade in as the form first opens. How: This checks the return attribute is absent.


	await curPagObj.getByRole( 'button', { exact : true, name : 'Weekly' } ).click(); // What: Weekly Pick Call. Why: The bubble leaves off the daily cadence. How: This picks "Weekly".

	await expect( helSpaLoc ).toHaveCount( 0 ); // What: Bubble Gone Assertion. Why: The wrapper unmounts once its leave ends. How: This waits for none to remain.


	await curPagObj.getByRole( 'button', { exact : true, name : 'Daily' } ).click(); // What: Daily Pick Call. Why: The bubble returns with the daily cadence. How: This picks "Daily".

	await expect( helSpaLoc ).toHaveAttribute( 'data-help-return-active', 'true' );                                            // What: Return Attribute Assertion. Why: A returning bubble fades in. How: This checks the attribute is set.
	expect( await helSpaLoc.evaluate( ( spaCurEle ) => getComputedStyle( spaCurEle ).animationName ) ).not.toBe( 'none' ); // What: Return Animation Assertion. Why: The attribute only means something with a fade behind it. How: This reads the wrapper's animation name.


} );



test( 'a click on the chosen "Add New Conditional" pill keeps the typed name', async ( { page : curPagObj } ) => { // What: Chosen Conditional Pill Test. Why: A second tap on the chosen pill used to throw away what was typed into the new conditional. How: This types a name into a new conditional, clicks its pill again, and checks the name stays.


	await curPagObj.locator( '[data-element-name-hook~="picAddBut"]' ).click();       // What: Form Open Call. Why: The conditional rail sits in the new picker form. How: This opens the form.
	await curPagObj.getByRole( 'switch', { name : /conditional/i } ).first().click(); // What: Attach Switch Click. Why: The rail opens from the attach switch. How: This turns it on.


	const newButLoc = curPagObj.locator( '[data-element-name-hook~="conRaiDiv"]' ).getByRole( 'button', { name : 'Add New Conditional' } ); // What: New Button Locator. Why: This pill is pressed twice. How: This finds it in the rail.
	const namInpLoc = curPagObj.locator( 'input[id^="conNamInp--"]' );                                                                      // What: Name Input Locator. Why: The typed name is what a reseed would lose. How: This finds the new conditional's field.


	await newButLoc.click(); // What: New Conditional Click. Why: The name field opens from the new-conditional pill. How: This clicks it.

	await namInpLoc.fill( 'Typed Gate Name' ); // What: Name Fill Call. Why: A typed name differs from the seeded one. How: This types it.

	await newButLoc.click(); // What: Chosen Pill Click. Why: This is the click under test. How: This clicks the chosen pill again.

	await expect( namInpLoc ).toHaveValue( 'Typed Gate Name' ); // What: Name Kept Assertion. Why: The second click must not reseed the draft. How: This checks the typed name is still there.


} );



test( 'the empty pool note and "Add Item" fade back in once the new item card closes', async ( { page : curPagObj } ) => { // What: Empty Note Arrival Test. Why: The note returns after "Cancel" and should ease in rather than reappear at once. How: This opens the new picker form's items step, opens and cancels a new item, and checks that the note and "Add Item" play a fade, which the button doesn't on first showing.


	await filDetFun( curPagObj, 'Empty Note Picker' ); // What: Details Fill Call. Why: Items come after the Details step. How: This opens the form, fills the name, group, and mode, and moves on.


	const addButLoc = curPagObj.locator( '[data-element-name-hook~="iteAddBut"]' ); // What: Add Button Locator. Why: The button returns too. How: This finds it by its hook.


	await expect( addButLoc ).not.toHaveAttribute( 'data-add-return-active' ); // What: No First Fade Assertion. Why: The button doesn't fade in as the step first shows. How: This checks the return attribute is absent.


	await curPagObj.locator( '[data-element-name-hook~="iteAddBut"]' ).click(); // What: Item Add Call. Why: The note leaves while a new item is edited. How: This opens the new item card.

	await curPagObj.locator( '[data-element-name-hook~="iteAddDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ).click(); // What: Cancel Call. Why: Cancelling brings the note back. How: This presses the card's "Cancel".


	const empDivLoc = curPagObj.locator( '[class*="pooEmpDiv"]' ); // What: Empty Div Locator. Why: The note is what returns. How: This finds it by its class.


	await expect( empDivLoc ).toBeVisible();                                                                     // What: Note Back Assertion. Why: The note returns once the card closes. How: This waits for it to show.
	expect( await empDivLoc.evaluate( ( divCurEle ) => getComputedStyle( divCurEle ).animationName ) ).not.toBe( 'none' ); // What: Note Animation Assertion. Why: The note should fade in. How: This reads its animation name.
	expect( await addButLoc.evaluate( ( butCurEle ) => getComputedStyle( butCurEle ).animationName ) ).not.toBe( 'none' );  // What: Button Animation Assertion. Why: The returning button should fade in. How: This reads its animation name.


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



	const creStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.pickers.some( ( curPicObj ) => curPicObj.name === 'Form Picker' ), 'picker created' ); // What: Created State Object. Why: The picker must reach storage. How: This waits for it.
	const newPicObj = creStaObj.pickers.find( ( curPicObj ) => curPicObj.name === 'Form Picker' )!;                                                                 // What: New Picker Object. Why: Its items and mode are checked. How: This looks it up. // What: Non-Null Note. Why: The wait above just found it. How: The ! tells TypeScript it exists.


	expect( newPicObj.mode, 'mode saved' ).toBe( 'random' ); // What: Mode Assertion. Why: The chosen mode is saved. How: This checks it.
	expect( creStaObj.items.filter( ( curIteObj ) => curIteObj.pickerId === newPicObj.id ).map( ( curIteObj ) => curIteObj.name ).sort(), 'items saved' ).toEqual( [ 'Form Item A', 'Form Item B' ] ); // What: Items Assertion. Why: Both items are saved with the picker. How: This compares their names.


} );



test( "a row's delete control fades in as it swaps with its tip", async ( { page : curPagObj } ) => { // What: Delete Swap Test. Why: At 2 items each "Delete" gives way to a tip and comes back with a third, and neither should swap at once. How: This creates a picker with 3 items, deletes one, adds one, and checks each swapped control plays its fade.


	await crePicFun( curPagObj, 'Swap Picker', [ 'Swap Item A', 'Swap Item B', 'Swap Item C' ] ); // What: Picker Create Call. Why: The swap happens at the 2-item floor. How: This builds a picker with 3 items.


	const delButLoc = curPagObj.getByRole( 'button', { name : 'Delete Swap Item A' } );      // What: Delete Button Locator. Why: One delete takes the pool to its floor. How: This finds the first item's button.
	const swaConLoc = curPagObj.locator( '[data-swap-arrive-active]' );                      // What: Swapped Control Locator. Why: Each swapped control carries the attribute. How: This finds them all.


	await expect( delButLoc ).toBeVisible(); // What: Row Shown Assertion. Why: The new picker's pool has to be on screen. How: This waits for the first item's button.
	await expect( swaConLoc ).toHaveCount( 0 ); // What: No First Fade Assertion. Why: A control doesn't fade in as its row first shows. How: This checks none is marked.


	await delButLoc.click(); // What: Delete Click Call. Why: The delete starts from the row. How: This opens the confirm.

	await curPagObj.locator( POO_DIV_STR ).getByRole( 'button', { exact : true, name : 'Delete' } ).click(); // What: Confirm Click Call. Why: The confirm removes the item. How: This presses its "Delete".


	await expect( swaConLoc ).toHaveCount( 2 ); // What: Tips Marked Assertion. Why: Both remaining rows swap to the tip. How: This waits for two marked controls.

	await expect( swaConLoc.first() ).toHaveCSS( 'animation-name', /pooDelSwapFadeIn/ ); // What: Tip Fade Assertion. Why: The tip eases in. How: This checks its animation.


	await addIteFun( curPagObj, curPagObj, 'iteAddBut', [ 'Swap Item D' ] ); // What: Item Add Call. Why: A third item brings "Delete" back. How: This adds it through a new row.


	await expect( curPagObj.getByRole( 'button', { name : 'Delete Swap Item B' } ) ).toHaveCSS( 'animation-name', /pooDelSwapFadeIn/ ); // What: Button Fade Assertion. Why: The returning button eases in. How: This checks its animation.


} );



test( 'the spotlight settles on a pick past its tenth item', async ( { page : curPagObj } ) => { // What: Spotlight Window Test. Why: The spotlight lists at most 10 names, so a pick further down the pool could be left out or mismarked. How: This draws picks on both sides of the tenth item and checks the highlighted name.


	// #region Long Spotlight Picker

	const iteNamArr = Array.from( Array( 12 ).keys(), ( indValNum ) => `Spot Item ${ indValNum + 1 }` ); // What: Item Name Array. Why: The pool has to be longer than the spotlight's list. How: This names 12 items in order.


	await selTabFun( curPagObj, 'settings' );                                                                              // What: Settings Tab Call. Why: The pick animation is chosen there. How: This switches to it.

	await curPagObj.locator( '[data-element-name-hook~="picAniDiv"]' ).getByText( 'Spotlight', { exact : true } ).click(); // What: Style Choice Call. Why: The check is of the spotlight style. How: This picks "Spotlight".

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.appearance.pickAnim === 'spotlight', 'spotlight saved' );       // What: Style Save Wait. Why: The choice must land before picking. How: This waits for it in storage.

	await selTabFun( curPagObj, 'picker' );                                                                                // What: Pickers Tab Call. Why: The picks run there. How: This switches back.

	await crePicFun( curPagObj, 'Spot Picker', iteNamArr );                                                                // What: Picker Create Call. Why: A "Truly Random" pool's draw maps straight to one item. How: This creates it with the 12 items.

	await curPagObj.locator( '[data-element-name-hook~="picTabDiv"] [data-element-name-hook~="picTabBut"]', { hasText : 'Spot Picker' } ).click(); // What: Picker Pill Call. Why: The picks must come from the new picker. How: This selects its pill.

	// #endregion Long Spotlight Picker



	// #region Picks Around The Tenth Item

	const senButLoc = curPagObj.locator( '[data-element-name-hook~="picSenBut"]' );                               // What: Send Button Locator. Why: It leaves while the strip cycles and returns once it settles. How: This finds "Send to Today".
	const higRowLoc = curPagObj.locator( '[data-element-name-hook~="picRunDiv"] [data-row-highlight-active]' ); // What: Highlight Row Locator. Why: The settled highlight names the pick. How: This finds the marked row.


	for ( const [ ranValNum, iteIndNum, butHooStr ] of [ [ 0.96, 11, 'picOneBut' ], [ 0.875, 10, 'picRerBut' ], [ 0.8, 9, 'picRerBut' ], [ 0.01, 0, 'picRerBut' ], [ 0.96, 11, 'picRerBut' ] ] as const ) { // What: Draw Loop. Why: Picks are needed on both sides of the tenth item. How: Each row gives a fixed draw, the item it lands on, and the button that runs it. // What: Type Assertion Note. Why: Without it each row's values widen to one shared union. How: The literal rows are read as tuples.


		await curPagObj.evaluate( ( fixRanNum ) => { Math.random = () => fixRanNum; }, ranValNum ); // What: Fixed Draw Call. Why: The pick has to be known ahead. How: This makes every draw return ranValNum.

		await curPagObj.locator( `[data-element-name-hook~="${ butHooStr }"]` ).click(); // What: Pick Click Call. Why: Each draw needs a new pick. How: This presses the row's button.

		await expect( senButLoc ).toHaveCount( 0 ); // What: Cycle Start Assertion. Why: The previous pick's frame must be gone first. How: This waits for "Send to Today" to leave.

		await expect( senButLoc ).toBeEnabled(); // What: Cycle Settle Assertion. Why: The highlight is only final once the strip settles. How: This waits for "Send to Today" to return.

		await expect( higRowLoc, 'highlighted row' ).toHaveText( iteNamArr[ iteIndNum ] ); // What: Highlight Assertion. Why: The settled highlight must name the drawn item. How: This checks the one marked row.


	}

	// #endregion Picks Around The Tenth Item



	// #region Result Match

	await senButLoc.click(); // What: Send Click Call. Why: The sent confirmation names the result. How: This sends the last pick.

	await expect( curPagObj.locator( '[data-element-name-hook~="picRunDiv"] [class*="senNamDiv"]' ), 'sent name' ).toHaveText( iteNamArr[ 11 ] ); // What: Result Name Assertion. Why: The highlighted name and the result must agree. How: This checks the sent name is the last drawn item's.

	// #endregion Result Match


} );



// #endregion Module Init


