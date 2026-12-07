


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

// #endregion Module Init


