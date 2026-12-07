


// #region Imports

import { expect    } from '@playwright/test';  // What: Expect. Why: Each check passes only when focus lands on the control that takes over. How: This asserts on what each check reads.
import { opeFixFun } from '../support/app.ts'; // What: Open Fixture Function. Why: Each tab needs the app loaded with data. How: This loads the backup and opens the app.
import { selTabFun } from '../support/app.ts'; // What: Select Tab Function. Why: Each control lives on its own tab. How: This switches to it.
import { subHolFun } from '../support/app.ts'; // What: Submit Holiday Function. Why: The removal check needs a custom holiday added through the real form. How: This fills the form and presses "Add".
import { test      } from '@playwright/test';  // What: Test. Why: Each check is its own test. How: This declares them.

// #endregion Imports



/**
 * focus-close.spec.ts = Focus Close Spec
 *
 * @summary
 * Checks that closing a part of a screen from the keyboard never drops
 * focus to the page: the control that was focused is replaced, so focus
 * lands on the control that opened the closed part or on what took its
 * place, such as a delete confirm's "Cancel" handing focus back to "Delete".
 *
 * Sections:
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Module Init

test.use( { contextOptions : { reducedMotion : 'reduce' } } ); // What: Reduced Motion Use. Why: The closing parts would otherwise still be animating when the checks read focus. How: This makes every page prefer reduced motion.


test( 'a Data tab picker delete confirm hands focus to "Cancel" and back to "Delete"', async ( { page : curPagObj } ) => { // What: Picker Delete Confirm Test. Why: The footer swaps its focused button for another, and focus must not fall to the page. How: This opens a picker's Controls, steps through the confirm by keyboard, and checks focus each time.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Data tab needs real pickers. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Call. Why: The Controls live there. How: This switches to the tab.

	const picLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"]' ).first(); // What: Picker Locator. Why: Every step works inside one picker's own card. How: This finds the first card.

	await picLoc.locator( '[data-element-name-hook~="catHeaBut"]' ).click(); // What: Card Open Call. Why: The card's disclosures sit inside it once it's open. How: This presses the card's header.

	await picLoc.locator( '[data-element-name-hook~="catTogBut"]' ).filter( { hasText : 'Controls' } ).click(); // What: Controls Open Call. Why: The footer lives inside Controls. How: This presses its toggle.


	const delButLoc = picLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Locator. Why: The footer's "Delete" is where focus should return. How: This finds the button.

	await delButLoc.focus();                         // What: Delete Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );       // What: Delete Press Call. Why: The confirm opens from the button. How: This presses Enter on it.

	await expect( picLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ) ).toBeFocused(); // What: Confirm Focus Assertion. Why: The "Delete" button left the page, so focus moves to the confirm's "Cancel". How: This checks "Cancel" holds it.

	await curPagObj.keyboard.press( 'Enter' ); // What: Cancel Press Call. Why: Backing out closes the confirm. How: This presses Enter on "Cancel".

	await expect( delButLoc ).toBeFocused(); // What: Delete Focus Assertion. Why: Focus must return to where the person started. How: This checks "Delete" holds it again.


} );



test( 'a Data tab Controls "Cancel" and the "New Group" close leave focus on a control', async ( { page : curPagObj } ) => { // What: Controls Close Test. Why: Closing the inline create control and then Controls removes the focused button each time. How: This opens a picker's Controls, steps through both closes by keyboard, and checks focus each time.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Data tab needs real pickers. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Call. Why: The Controls live there. How: This switches to the tab.

	const picLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"]' ).first(); // What: Picker Locator. Why: Every step works inside one picker's own card. How: This finds the first card.

	await picLoc.locator( '[data-element-name-hook~="catHeaBut"]' ).click(); // What: Card Open Call. Why: The card's disclosures sit inside it once it's open. How: This presses the card's header.

	const conTogLoc = picLoc.locator( '[data-element-name-hook~="catTogBut"]' ).filter( { hasText : 'Controls' } ); // What: Controls Toggle Locator. Why: Closing Controls should hand focus back to it. How: This finds the toggle.

	await conTogLoc.click(); // What: Controls Open Call. Why: The group row and footer live inside Controls. How: This presses its toggle.



	// #region New Group Close

	const newPilLoc = picLoc.locator( '[data-element-name-hook~="groPilBut"]' ).last(); // What: New Group Pill Locator. Why: The dashed pill ends the group row. How: This finds the last pill.

	await newPilLoc.focus();                   // What: Pill Focus Call. Why: A keyboard user reaches the pill by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Pill Press Call. Why: The inline create control opens in its place. How: This presses Enter on it.

	await picLoc.locator( '[aria-label="Group name"]' ).press( 'Escape' ); // What: Create Escape Call. Why: Escape discards the typed text and closes the create control. How: This presses Escape in the input.

	await expect( newPilLoc ).toBeFocused(); // What: Pill Focus Assertion. Why: The input left the page, so focus returns to the pill that takes its place. How: This checks the pill holds it.

	// #endregion New Group Close



	await picLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ).focus(); // What: Cancel Focus Call. Why: A keyboard user reaches "Cancel" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                                                                            // What: Cancel Press Call. Why: "Cancel" closes Controls. How: This presses Enter on it.

	await expect( conTogLoc ).toBeFocused(); // What: Toggle Focus Assertion. Why: The footer left the page, so focus returns to the toggle that opened Controls. How: This checks the toggle holds it.


} );



test( "removing a custom holiday moves focus to the add form's name field", async ( { page : curPagObj } ) => { // What: Holiday Removed Test. Why: The "Remove" button leaves with its row, and focus must not fall to the page. How: This adds one holiday, removes it by keyboard, and checks focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Settings tab needs the app loaded with data. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'settings' ); // What: Settings Tab Call. Why: The holiday list lives there. How: This switches to the tab.

	await subHolFun( curPagObj, 'Focus Holiday', '2026-11-03' ); // What: Holiday Submit Call. Why: The removal needs a custom holiday. How: This names, dates, and adds one.

	await curPagObj.locator( '[aria-label="Remove Focus Holiday"]' ).focus(); // What: Remove Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                 // What: Remove Press Call. Why: Pressing it removes the row. How: This presses Enter on it.

	await expect( curPagObj.locator( '[aria-label="Remove Focus Holiday"]' ) ).toHaveCount( 0 ); // What: Row Gone Assertion. Why: The removal must have run. How: This checks the button is gone.
	await expect( curPagObj.locator( '[aria-label="Name of the day off to add"]' ) ).toBeFocused(); // What: Name Focus Assertion. Why: No custom row follows, so focus goes to the add form's name field. How: This checks it holds focus.


} );

test( 'a Today reminder edit "Cancel" hands focus back to its "Edit" button', async ( { page : curPagObj } ) => { // What: Reminder Edit Cancel Test. Why: Closing a card's inline editor removed the focused "Cancel", and focus must not fall to the page. How: This adds a reminder, opens its editor from the keyboard, cancels, and checks the card's own "Edit" button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Reminders list lives on the Today tab, which opens first. How: This loads the backup and opens the app.



	// #region Reminder Add Steps

	await curPagObj.locator( '[data-element-name-hook~="remAddBut"]' ).click(); // What: Add Open Call. Why: The quick-add form opens from the Reminders header. How: This presses its add button.

	await curPagObj.locator( '[data-element-name-hook~="addNamInp"]' ).fill( 'Focus Reminder' ); // What: Name Fill Call. Why: A reminder needs a name to save. How: This types one.

	await curPagObj.locator( '[data-element-name-hook~="remSavBut"]' ).click(); // What: Add Save Call. Why: The card appears once the reminder is added. How: This saves it.

	// #endregion Reminder Add Steps



	const carLoc = curPagObj.locator( '[data-element-name-hook~="remCarArt"]' ).filter( { hasText : 'Focus Reminder' } ); // What: Reminder Card Locator. Why: The editor opens from this one card's own buttons. How: This finds the card by the new reminder's name.

	const ediButLoc = carLoc.getByRole( 'button', { name : 'Edit reminder' } ); // What: Edit Button Locator. Why: Focus must return to the button that opened the editor. How: This finds the card's "Edit" button.


	await ediButLoc.focus();                   // What: Edit Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Edit Press Call. Why: The editor opens from the button. How: This presses Enter on it.

	await curPagObj.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ).focus(); // What: Cancel Focus Call. Why: A keyboard user reaches "Cancel" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                                                                           // What: Cancel Press Call. Why: "Cancel" closes the editor. How: This presses Enter on it.

	await expect( ediButLoc ).toBeFocused(); // What: Edit Focus Assertion. Why: The editor left the page, so focus returns to the button that opened it. How: This checks the card's "Edit" button holds it.


} );



test( 'the Today quick-add "Cancel" hands focus back to "Add a Reminder"', async ( { page : curPagObj } ) => { // What: Quick-Add Cancel Test. Why: Cancelling the quick-add form removed the focused "Cancel", and focus must not fall to the page. How: This opens the form, cancels from the keyboard, and checks the add button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Reminders list lives on the Today tab, which opens first. How: This loads the backup and opens the app.

	const addButLoc = curPagObj.locator( '[data-element-name-hook~="remAddBut"]' ); // What: Add Button Locator. Why: Focus must return to the button that opened the form. How: This finds the Reminders add button.


	await addButLoc.click(); // What: Add Open Call. Why: The quick-add form opens from the button. How: This presses it.

	await curPagObj.locator( '[data-element-name-hook~="remAddDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ).focus(); // What: Cancel Focus Call. Why: A keyboard user reaches "Cancel" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                                                                           // What: Cancel Press Call. Why: "Cancel" closes the form. How: This presses Enter on it.

	await expect( addButLoc ).toBeFocused(); // What: Add Focus Assertion. Why: The form left the page, so focus returns to the button that opened it. How: This checks the add button holds it.


} );



test( 'deleting a Data tab picker announces it and focuses the next card', async ( { page : curPagObj } ) => { // What: Picker Delete Focus Test. Why: A confirmed delete removed the focused "Delete" with its card, and focus must not fall to the page. How: This confirms a delete on the first card and checks the announcement and the next card's header button.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Data tab needs real pickers. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Call. Why: The Controls live there. How: This switches to the tab.

	const allCarLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"]' );                      // What: Card Locator. Why: The next card is whatever card follows the deleted one in the list, a picker or not. How: This finds every card in page order.
	const carLoc    = curPagObj.locator( '[data-element-name-hook~="datCatSec"][data-picker-row-identifier]' ); // What: Picker Card Locator. Why: The delete works on the first picker card. How: This finds every picker card.

	const posIndNum = ( await allCarLoc.evaluateAll( ( eleArr ) => eleArr.map( ( eleCur ) => eleCur.hasAttribute( 'data-picker-row-identifier' ) ) ) ).indexOf( true ); // What: Position Index Number. Why: Once the first picker card is gone, the card that follows it takes its place in the list. How: This reads the list position of the first picker card.


	await carLoc.first().locator( '[data-element-name-hook~="catHeaBut"]' ).click(); // What: Card Open Call. Why: The card's disclosures sit inside it once it's open. How: This presses the card's header.

	await carLoc.first().locator( '[data-element-name-hook~="catTogBut"]' ).filter( { hasText : 'Controls' } ).click(); // What: Controls Open Call. Why: The footer lives inside Controls. How: This presses its toggle.


	const delButLoc = carLoc.first().locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Locator. Why: The footer's "Delete" opens the confirm, whose own "Delete" removes the picker. How: This finds the button by its name.


	await delButLoc.focus();                   // What: Delete Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Delete Press Call. Why: The confirm opens from the button. How: This presses Enter on it.

	await delButLoc.focus();                   // What: Confirm Focus Call. Why: The confirm's own "Delete" sits where the footer's did. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Confirm Press Call. Why: This is the confirmed delete. How: This presses Enter on it.

	await expect( curPagObj.locator( '.livRegDiv' ) ).toHaveText( 'Picker deleted.' );                                                              // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared live region.
	await expect( allCarLoc.nth( posIndNum ).locator( '[data-element-name-hook~="catHeaBut"]' ) ).toBeFocused(); // What: Next Card Focus Assertion. Why: The deleted card left the page, so focus lands on the next card's header button. How: This checks that button holds it.


} );



test( 'the odds stepper hands focus to its other button at a limit', async ( { page : curPagObj } ) => { // What: Odds Stepper Limit Test. Why: A press that reaches 90% disables the focused "Raise odds", and focus must not fall to the page. How: This raises a new conditional's odds to the ceiling from the keyboard and checks "Lower odds" holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Data tab needs the app loaded with data. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Call. Why: Conditionals live there. How: This switches to the tab.

	const conSecLoc = curPagObj.locator( '[data-element-name-hook~="conCatSec"]' ); // What: Conditional Section Locator. Why: Conditionals have their own card. How: This finds it.


	const heaButLoc = conSecLoc.locator( '[data-element-name-hook~="catHeaBut"]' ).first(); // What: Header Button Locator. Why: The header opens the card. How: This finds it.


	if ( await heaButLoc.getAttribute( 'aria-expanded' ) !== 'true' ) await heaButLoc.click(); // What: Card Open Guard. Why: A closed card hides its add button. How: This opens it when closed.



	await conSecLoc.locator( '[data-element-name-hook~="rowAddBut"]' ).click(); // What: Add Click Call. Why: A new conditional starts from the add button. How: This opens a new row.

	await conSecLoc.locator( '[class*="modNamSpa"]' ).getByText( 'Weighted', { exact : true } ).click(); // What: Mode Choice Call. Why: Only the weighted and dynamic modes have the odds stepper. How: This picks "Weighted".


	const raiButLoc = conSecLoc.getByRole( 'button', { name : 'Raise odds' } ); // What: Raise Button Locator. Why: The presses go through this button. How: This finds it by its name.


	await raiButLoc.focus(); // What: Raise Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.

	for ( let preNum = 0; preNum < 4; preNum++ ) await curPagObj.keyboard.press( 'Enter' ); // What: Raise Press Loop. Why: Odds start at 50% and rise in 10-point steps, so four presses reach the 90% ceiling. How: This presses Enter on the focused button four times.



	await expect( raiButLoc ).toBeDisabled();                                                 // What: Ceiling Assertion. Why: The raise button disables itself at 90%. How: This checks it is disabled.
	await expect( conSecLoc.getByRole( 'button', { name : 'Lower odds' } ) ).toBeFocused(); // What: Lower Focus Assertion. Why: The raise button left the Tab order, so focus lands on the other stepper button. How: This checks "Lower odds" holds it.


} );

// #endregion Module Init


