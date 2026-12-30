


// #region Imports

import { expect    } from '@playwright/test';      // What: Expect. Why: The chevron check asserts on the turns counted. How: This makes the assertions.
import { opeCarFun } from '../support/app.ts';     // What: Open Card Function. Why: A closed Data card hides its sections. How: This opens the card's header when it reads closed.
import { opeConFun } from '../support/app.ts';     // What: Open Conditional Function. Why: The Conditionals card must be open for its add button. How: This finds the card and opens it when it reads closed.
import { opeDisFun } from '../support/app.ts';     // What: Open Disclosure Function. Why: A closed Data section hides the editor a flow needs. How: This presses the button when it reads closed.
import { opePicFun } from '../support/app.ts';     // What: Open Picker Function. Why: The rename flow edits the first picker through its controls. How: This opens its card and controls.
import { opeTabFun } from '../support/app.ts';     // What: Open Tab Function. Why: Each flow starts on one tab with real data. How: This loads the backup, opens the app, and switches to the tab.
import { picCarFun } from '../support/app.ts';     // What: Picker Card Function. Why: Most flows use the first picker card. How: This finds it.
import { reaStaFun } from '../support/storage.ts'; // What: Read State Function. Why: Flows compare saved state before and after. How: This reads it.
import { regErrFun } from '../support/watch.ts';   // What: Register Errors Function. Why: A flow fails on any page error. How: This registers the check and hands back the function that starts each test's watcher.
import { test      } from '@playwright/test';      // What: Test. Why: Each flow is its own test. How: This declares them.
import { waiStaFun } from '../support/storage.ts'; // What: Wait State Function. Why: Saves land a moment after each action. How: This waits for them.

// #endregion Imports



/**
 * data.spec.ts = Data Spec
 *
 * @summary
 * Drives the Data tab's editors on real data, such as a picker's controls,
 * whose draft commits on "Save" and when they close. Every flow checks the
 * saved state in IndexedDB, and fails on any page or console error.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



const staErrFun = regErrFun(); // What: Start Errors Function. Why: Each test's page errors are checked when it ends, so every flow starts the watch the same way. How: This registers the after-each check and hands back the function that starts each test's watcher.


test.beforeEach( async ( { page : curPagObj } ) => { // What: Setup Hook. Why: Every flow starts on the Data tab with errors watched. How: This starts the watcher, opens the backup, and switches tabs.


	staErrFun( curPagObj ); // What: Error Watch Call. Why: Errors are collected from the start. How: This attaches the watcher.

	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: Every flow runs on the Data tab. How: This loads the backup, opens the app, and switches to the Data tab.


} );



test( 'picker controls save a rename on "Save"', async ( { page : curPagObj } ) => { // What: Controls Rename Test. Why: Controls are a draft until saved. How: This renames a picker, saves, and waits for IndexedDB to hold the new name.


	const carSecLoc = await opePicFun( curPagObj ); // What: Card Section Locator. Why: The first picker is renamed, and its name lives in the controls. How: This opens its card and controls, and hands the card back.


	await carSecLoc.locator( '[data-element-name-hook~="basNamInp"]' ).fill( 'Data Renamed' ); // What: Rename Fill Call. Why: The draft takes the new name. How: This types it.

	await carSecLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: "Save" commits the draft. How: This clicks it.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.pickers.some( ( curPicObj ) => curPicObj.name === 'Data Renamed' ), 'controls rename saved' ); // What: Rename Save Wait. Why: The rename must reach storage. How: This waits for it.


} );



test( "a closed section's summary fades out as it opens and back in as it closes", async ( { page : curPagObj } ) => { // What: Summary Fade Test. Why: The count beside a closed "Items" toggle should ease away and back rather than blink. How: This opens the first picker card, opens and closes its Items section, and checks the summary leaves and returns.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The toggles live there. How: This loads the backup, opens the app, and switches to the Data tab.


	const picCarLoc = picCarFun( curPagObj ); // What: Picker Card Locator. Why: The toggles sit in a picker's card. How: This finds the first one.


	await opeCarFun( picCarLoc ); // What: Card Open Call. Why: A closed card hides its toggles. How: This opens it.


	const togButLoc = picCarLoc.locator( '[data-element-name-hook~="catTogBut"]' ).filter( { hasText : 'Items' } ); // What: Toggle Button Locator. Why: The summary sits in this button. How: This finds the "Items" toggle.
	const sumSpaLoc = togButLoc.locator( '[class*="togSumSpa"]' );                                                  // What: Summary Span Locator. Why: The summary carries the fade. How: This finds it by its class.


	await expect( sumSpaLoc ).toHaveCount( 1 ); // What: Summary Shown Assertion. Why: The section starts closed. How: This checks the summary is there.

	await togButLoc.click(); // What: Section Open Call. Why: Opening hides the summary. How: This presses the toggle.

	await expect( sumSpaLoc ).toHaveCount( 0 ); // What: Summary Gone Assertion. Why: The span unmounts once its leave ends. How: This waits for none to remain.


	await togButLoc.click(); // What: Section Close Call. Why: Closing brings the summary back. How: This presses the toggle again.

	expect( await sumSpaLoc.evaluate( ( spaCurEle ) => getComputedStyle( spaCurEle ).animationName ) ).not.toBe( 'none' ); // What: Summary Animation Assertion. Why: The returning summary fades in. How: This reads its animation name.


} );



test( 'closing the controls commits a toggle', async ( { page : curPagObj } ) => { // What: Controls Commit Test. Why: Closing the controls saves the draft too. How: This flips a toggle, collapses the controls, and waits for IndexedDB to hold the change.


	// #region Card Lookup

	const carSecLoc = picCarFun( curPagObj );                                                                                      // What: Card Section Locator. Why: The first picker is changed. How: This finds its card.
	const picIdeStr = ( await carSecLoc.getAttribute( 'data-picker-row-identifier' ) )!;                                           // What: Picker Identifier String. Why: The saved picker is checked afterwards. How: This reads the card's picker ID. // What: Non-Null Note. Why: The card was selected by that attribute. How: The ! tells TypeScript it's present.
	const preSkiBoo = ( await reaStaFun( curPagObj ) )!.pickers.find( ( curPicObj ) => curPicObj.id === picIdeStr )!.skipHolidays; // What: Previous Skip Boolean. Why: The toggle flips it. How: This reads it first. // What: Non-Null Note. Why: The state was saved and the card names a real picker. How: Each ! tells TypeScript the value exists.

	// #endregion Card Lookup



	// #region Toggle Commit

	await opeCarFun( carSecLoc ); // What: Card Open Call. Why: A closed card hides its sections. How: This opens it when closed.

	await opeDisFun( carSecLoc.locator( '[data-element-name-hook~="catTogBut"]' ).nth( 0 ) ); // What: Controls Open Call. Why: The toggle lives in the controls. How: This opens them.



	await carSecLoc.locator( '[data-element-name-hook~="togSwiBut"][aria-label="Skip on holidays"]' ).click(); // What: Toggle Click Call. Why: The draft flips the holiday setting. How: This clicks the switch.
	await carSecLoc.locator( '[data-element-name-hook~="catTogBut"]' ).nth( 0 ).click();                       // What: Controls Close Call. Why: Closing commits the draft. How: This collapses the controls.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.pickers.find( ( curPicObj ) => curPicObj.id === picIdeStr )?.skipHolidays === !preSkiBoo, 'controls toggle committed' ); // What: Commit Wait. Why: The toggle must reach storage on close. How: This waits for the flipped setting.

	// #endregion Toggle Commit


} );



test( 'the vacation button switches a whole picker off', async ( { page : curPagObj } ) => { // What: Vacation Test. Why: A picker's items can all be deactivated at once. How: This clicks the vacation button and waits for IndexedDB to show the picker switched off.


	const carSecLoc = picCarFun( curPagObj );                                            // What: Card Section Locator. Why: The first picker is switched off. How: This finds its card.
	const picIdeStr = ( await carSecLoc.getAttribute( 'data-picker-row-identifier' ) )!; // What: Picker Identifier String. Why: Its items are checked afterwards. How: This reads the ID. // What: Non-Null Note. Why: The card was selected by that attribute. How: The ! tells TypeScript it's present.


	await carSecLoc.locator( '[aria-label^="Active: all items in"]' ).click(); // What: Vacation Click Call. Why: The button deactivates every item. How: This clicks it while it still reads "Active", the name its visible label leads.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.items.filter( ( curIteObj ) => curIteObj.pickerId === picIdeStr ).every( ( curIteObj ) => curIteObj.vacation ), 'vacation saved' ); // What: Vacation Save Wait. Why: Every item must be off in storage. How: This waits for it.


} );



test( 'an item row renames through its editor', async ( { page : curPagObj } ) => { // What: Item Row Test. Why: Item rows edit as drafts. How: This renames an item, saves, and waits for IndexedDB to hold the new name.


	const carSecLoc = picCarFun( curPagObj ); // What: Card Section Locator. Why: The first picker's first item is renamed. How: This finds its card.


	await opeCarFun( carSecLoc ); // What: Card Open Call. Why: A closed card hides its sections. How: This opens it when closed.

	await opeDisFun( carSecLoc.locator( '[data-element-name-hook~="catTogBut"]' ).nth( 1 ) ); // What: Items Open Call. Why: Items live in their own section. How: This opens it.



	await carSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click(); // What: Row Open Call. Why: An item opens its editor from its row. How: This clicks the first row.

	await carSecLoc.locator( '[data-element-name-hook~="rowNamInp"]' ).first().fill( 'Row Renamed' ); // What: Rename Fill Call. Why: The draft takes the new name. How: This types it.

	await carSecLoc.locator( '[data-element-name-hook~="iteSavBut"]' ).first().click(); // What: Save Click Call. Why: "Save" commits the draft. How: This clicks it.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.items.some( ( curIteObj ) => curIteObj.name === 'Row Renamed' ), 'row rename saved' ); // What: Rename Save Wait. Why: The rename must reach storage. How: This waits for it.


} );



test( 'a new conditional saves', async ( { page : curPagObj } ) => { // What: Conditional Add Test. Why: Conditionals can be created from Data. How: This adds and saves one, then waits for IndexedDB to hold it.


	// #region Conditional Lookup

	const conSecLoc = await opeConFun( curPagObj );                          // What: Conditional Section Locator. Why: Conditionals have their own card. How: This opens the Conditionals card and finds it.
	const preConNum = ( await reaStaFun( curPagObj ) )!.conditionals.length; // What: Previous Conditional Number. Why: The add raises the count. How: This reads it first. // What: Non-Null Note. Why: The state was already saved when the tab opened. How: The ! tells TypeScript a state exists.

	// #endregion Conditional Lookup



	// #region Conditional Add

	await conSecLoc.locator( '[data-element-name-hook~="rowAddBut"]' ).click(); // What: Add Click Call. Why: New conditionals start from the add button. How: This opens a new row.

	await conSecLoc.locator( '[data-element-name-hook~="rowNamInp"]' ).last().fill( 'Data Conditional' ); // What: Name Fill Call. Why: A conditional needs a name. How: This types one.

	await conSecLoc.locator( '[data-element-name-hook~="conFooDiv"]' ).last().getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: The conditional is created on save. How: This clicks it.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.conditionals.length === preConNum + 1 && staAppObj.conditionals.some( ( curConObj ) => curConObj.name === 'Data Conditional' ), 'conditional added' ); // What: Add Save Wait. Why: The conditional must reach storage. How: This waits for it.

	// #endregion Conditional Add


} );



test( 'under reduced motion, saving a new conditional or reminder keeps focus on its row', async ( { page : curPagObj } ) => { // What: Reduced Motion Save Focus Test. Why: With no collapse to play, the new row's editor leaves in the same commit, taking the focused "Save" with it. How: This adds one of each under reduced motion, presses "Save" from the keyboard, and checks focus lands on the new row's button.


	await curPagObj.emulateMedia( { reducedMotion : 'reduce' } ); // What: Reduced Motion Emulation. Why: The close runs with no animation. How: This sets the preference.


	const conSecLoc = await opeConFun( curPagObj ); // What: Conditional Section Locator. Why: Conditionals have their own card. How: This opens the Conditionals card and finds it.



	// #region Conditional Save

	await conSecLoc.locator( '[data-element-name-hook~="rowAddBut"]' ).click(); // What: Add Click Call. Why: New conditionals start from the add button. How: This opens a new row.

	await conSecLoc.locator( '[data-element-name-hook~="rowNamInp"]' ).last().fill( 'Focus Conditional' ); // What: Name Fill Call. Why: A conditional needs a name. How: This types one.

	await conSecLoc.locator( '[data-element-name-hook~="conFooDiv"]' ).last().getByRole( 'button', { exact : true, name : 'Save' } ).press( 'Enter' ); // What: Save Press Call. Why: A keyboard user saves. How: This presses Enter on "Save".

	await expect( conSecLoc.locator( '[data-element-name-hook~="lisRowBut"]', { hasText : 'Focus Conditional' } ) ).toBeFocused(); // What: Conditional Focus Assertion. Why: Focus must not fall to the page. How: This checks the new row's button holds it.

	// #endregion Conditional Save



	// #region Reminder Save

	const remSecLoc = curPagObj.locator( '[data-element-name-hook~="remCatSec"]' ); // What: Reminder Section Locator. Why: Reminders have their own card. How: This finds it.


	await opeCarFun( remSecLoc ); // What: Card Open Call. Why: A closed card hides its sections. How: This opens it when closed.

	await opeDisFun( remSecLoc.locator( '[data-element-name-hook~="catTogBut"]' ).last() ); // What: Items Open Call. Why: The reminder rows sit in the last section. How: This opens it.

	await remSecLoc.locator( '[data-element-name-hook~="rowAddBut"]' ).click(); // What: Reminder Add Click Call. Why: New reminders start from the add button. How: This opens a new row.

	await remSecLoc.locator( '[data-element-name-hook~="rowNamInp"]' ).last().fill( 'Focus Reminder' ); // What: Reminder Name Fill Call. Why: A named row is easy to find. How: This types one.

	await remSecLoc.locator( '[data-element-name-hook~="inlEdiDiv"]' ).last().getByRole( 'button', { exact : true, name : 'Save' } ).press( 'Enter' ); // What: Reminder Save Press Call. Why: A keyboard user saves. How: This presses Enter on "Save".

	await expect( remSecLoc.locator( '[data-element-name-hook~="lisRowBut"]', { hasText : 'Focus Reminder' } ) ).toBeFocused(); // What: Reminder Focus Assertion. Why: Focus must not fall to the page. How: This checks the new row's button holds it.

	// #endregion Reminder Save


} );



test( 'the reminder options matrix saves', async ( { page : curPagObj } ) => { // What: Reminder Options Test. Why: Reminder class options save from the matrix. How: This flips one option, saves, and waits for IndexedDB to hold the change.


	// #region Matrix Lookup

	const remSecLoc = curPagObj.locator( '[data-element-name-hook~="remCatSec"]' );     // What: Reminder Section Locator. Why: The matrix lives in the Reminders card. How: This finds it.
	const preOptStr = JSON.stringify( ( await reaStaFun( curPagObj ) )!.reminderOpts ); // What: Previous Options String. Why: The save changes the options. How: This records them first. // What: Non-Null Note. Why: The state was already saved when the tab opened. How: The ! tells TypeScript a state exists.

	// #endregion Matrix Lookup



	// #region Matrix Save

	await opeCarFun( remSecLoc ); // What: Card Open Call. Why: A closed card hides its sections. How: This opens it when closed.

	await opeDisFun( remSecLoc.locator( '[data-element-name-hook~="catTogBut"]' ).nth( 0 ) ); // What: Matrix Open Call. Why: The matrix is the first section. How: This opens it.



	await remSecLoc.locator( '[data-element-name-hook~="remMatDiv"] [data-element-name-hook~="togSwiBut"]' ).first().click();          // What: Option Flip Call. Why: One option changes. How: This clicks the first switch.
	await remSecLoc.locator( '[data-element-name-hook~="matFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: The matrix saves on "Save". How: This clicks it.

	await waiStaFun( curPagObj, ( staAppObj ) => JSON.stringify( staAppObj.reminderOpts ) !== preOptStr, 'reminder options saved' ); // What: Options Save Wait. Why: The change must reach storage. How: This waits for the options to differ.

	// #endregion Matrix Save


} );



test( 'the section sort is remembered', async ( { page : curPagObj } ) => { // What: Sort Test. Why: The chosen sort persists. How: This changes the sort and checks it saved.


	// #region Sort Options Lookup

	const sorSelLoc = curPagObj.locator( '[data-element-name-hook~="sorBarDiv"] [data-element-name-hook~="sorDroSel"]' ).first();                                     // What: Sort Select Locator. Why: The section sort is the top dropdown. How: This finds it.
	const optValArr = await sorSelLoc.locator( 'option' ).evaluateAll( ( optEleArr ) => optEleArr.map( ( optDomEle ) => ( optDomEle as HTMLOptionElement ).value ) ); // What: Option Value Array. Why: A different option is chosen. How: This lists the values. // What: Type Assertion Note. Why: Every match is an option element. How: It's read as an option, since the selector names option.
	const curValStr = await sorSelLoc.inputValue(); // What: Current Value String. Why: The new choice must differ. How: This reads the current one.
	const newValStr = optValArr.find( ( optValStr ) => optValStr !== curValStr )!;                                                                                    // What: New Value String. Why: A different sort is chosen. How: This takes the first other value. // What: Non-Null Note. Why: The sort offers more than one option. How: The ! tells TypeScript one exists.

	// #endregion Sort Options Lookup



	// #region Sort Change

	await sorSelLoc.selectOption( newValStr ); // What: Sort Choice Call. Why: The sort changes. How: This selects the new value.

	await waiStaFun( curPagObj, ( staAppObj ) => JSON.stringify( staAppObj.ui ).includes( newValStr ), 'sort saved' ); // What: Sort Save Wait. Why: The sort must reach storage. How: This waits for the value in the saved UI settings.

	// #endregion Sort Change


} );



test( 'a list row chevron turns as the row opens and closes', async ( { page : curPagObj } ) => { // What: Row Chevron Turn Test. Why: The chevron is a new element in each state, which would otherwise appear already turned. How: This records the turns that start while the first item row opens and closes, and checks one starts each time.


	// #region Turn Watch Setup

	const carSecLoc = picCarFun( curPagObj ); // What: Card Section Locator. Why: The first picker's first item row is toggled. How: This finds its card.


	await opeCarFun( carSecLoc ); // What: Card Open Call. Why: A closed card hides its sections. How: This opens it when closed.

	await opeDisFun( carSecLoc.locator( '[data-element-name-hook~="catTogBut"]' ).nth( 1 ) ); // What: Items Open Call. Why: Items live in their own section. How: This opens it.

	await curPagObj.evaluate( () => { // What: Turn Listener Add. Why: A turn is over too quickly to catch by reading the style. How: This counts each transform transition that starts on a toggled chevron.


		const winTurObj = window as unknown as { __chvTurNum : number }; // What: Window Turn Object. Why: The count is kept where the test can read it. How: This views the window with its counter. // What: Type Assertion Note. Why: The window has no such field in its type. How: The as names the one set here.


		winTurObj.__chvTurNum = 0; // What: Turn Count Reset. Why: Each run starts at none. How: This sets it to zero.


		document.addEventListener( 'transitionrun', ( traEveObj ) => { // What: Transition Listener. Why: The browser reports each transition that starts. How: This counts the ones turning a toggled chevron.


			if ( traEveObj.propertyName === 'transform' && ( traEveObj.target as Element ).matches( '[data-chevron-turn-active]' ) ) winTurObj.__chvTurNum++; // What: Chevron Turn Count. Why: Only a chevron's turn counts. How: This adds one. // What: Type Assertion Note. Why: An event's target is typed as a plain event target. How: A transition's target is always an element.


		} );


	} );


	const turCouFun = () => curPagObj.evaluate( () => ( window as unknown as { __chvTurNum : number } ).__chvTurNum ); // What: Turn Count Function. Why: Each half of the check reads the count. How: This reads it off the window. // What: Type Assertion Note. Why: The window has no such field in its type. How: The as names the one set above.

	// #endregion Turn Watch Setup



	// #region Open And Close

	await carSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click(); // What: Row Open Call. Why: Opening should turn the chevron down. How: This clicks the first row.

	await expect.poll( turCouFun, { message : 'the chevron turns as the row opens' } ).toBe( 1 ); // What: Open Turn Assertion. Why: The open row's chevron must turn. How: This waits for one turn.

	await carSecLoc.locator( '[data-element-name-hook~="lisRowDiv"]' ).getByRole( 'button', { name : 'Collapse' } ).click(); // What: Row Close Call. Why: Closing should turn the chevron back. How: This clicks the open row's chevron.

	await expect.poll( turCouFun, { message : 'the chevron turns as the row closes' } ).toBe( 2 ); // What: Close Turn Assertion. Why: The closed row's chevron must turn back. How: This waits for a second turn.

	// #endregion Open And Close


} );


