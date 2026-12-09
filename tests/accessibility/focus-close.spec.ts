


// #region Imports

import { addRemFun   } from '../support/app.ts';    // What: Add Reminder Function. Why: The reminder checks need reminders added through the real form. How: This opens the quick-add form, types the name, and saves it.
import { ALL_STA_ARR } from '../support/states.ts'; // What: All State Array. Why: The checklist state is found in the shared list. How: This is searched by its identifier.
import { conDelFun   } from '../support/app.ts';    // What: Confirm Delete Function. Why: Each delete is confirmed from the keyboard through the footer's button and the confirm's own. How: This focuses and presses each in turn.
import { expect      } from '@playwright/test';     // What: Expect. Why: Each check passes only when focus lands on the control that takes over. How: This asserts on what each check reads.
import { opeCarFun   } from '../support/app.ts';    // What: Open Card Function. Why: A closed Data card hides the controls each check needs. How: This opens the card's header when it reads closed.
import { opeDisFun   } from '../support/app.ts';    // What: Open Disclosure Function. Why: A closed Data section hides the controls each check needs. How: This presses the button when it reads closed.
import { opeFixFun   } from '../support/app.ts';    // What: Open Fixture Function. Why: Each tab needs the app loaded with data. How: This loads the backup and opens the app.
import { opeImpFun   } from '../support/states.ts'; // What: Open Import Function. Why: The import checks need the confirm row open and settled. How: This exports the backup, chooses it on the import row, and waits for the confirm button to hold focus.
import { opeResFun   } from '../support/states.ts'; // What: Open Reset Function. Why: The reset check needs the confirm pair open. How: This presses "Reset" and waits for the pair's "Cancel".
import { opeStaFun   } from '../support/states.ts'; // What: Open State Function. Why: The tutorial cards only show on an empty install, which a state opens. How: This opens the checklist state.
import { selTabFun   } from '../support/app.ts';    // What: Select Tab Function. Why: Each control lives on its own tab. How: This switches to it.
import { subHolFun   } from '../support/app.ts';    // What: Submit Holiday Function. Why: The removal check needs a custom holiday added through the real form. How: This fills the form and presses "Add".
import { test        } from '@playwright/test';     // What: Test. Why: Each check is its own test. How: This declares them.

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
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



test.use( { contextOptions : { reducedMotion : 'reduce' } } ); // What: Reduced Motion Use. Why: The closing parts would otherwise still be animating when the checks read focus. How: This makes every page prefer reduced motion.


test( 'a Data tab picker delete confirm hands focus to "Cancel" and back to "Delete"', async ( { page : curPagObj } ) => { // What: Picker Delete Confirm Test. Why: The footer swaps its focused button for another, and focus must not fall to the page. How: This opens a picker's Controls, steps through the confirm by keyboard, and checks focus each time.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Data tab needs real pickers. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Call. Why: The Controls live there. How: This switches to the tab.

	const picLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"]' ).first(); // What: Picker Locator. Why: Every step works inside one picker's own card. How: This finds the first card.

	await opeCarFun( picLoc ); // What: Card Open Call. Why: The card's disclosures sit inside it once it's open. How: This opens it when closed.

	await opeDisFun( picLoc.locator( '[data-element-name-hook~="catTogBut"]' ).filter( { hasText : 'Controls' } ) ); // What: Controls Open Call. Why: The footer lives inside Controls. How: This opens its toggle when closed.


	const delButLoc = picLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Locator. Why: The footer's "Delete" is where focus should return. How: This finds the button.

	await delButLoc.focus();                         // What: Delete Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );       // What: Delete Press Call. Why: The confirm opens from the button. How: This presses Enter on it.

	await expect( picLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ) ).toBeFocused(); // What: Confirm Focus Assertion. Why: The "Delete" button left the page, so focus moves to the confirm's "Cancel". How: This checks "Cancel" holds it.

	await curPagObj.keyboard.press( 'Enter' ); // What: Cancel Press Call. Why: Backing out closes the confirm. How: This presses Enter on "Cancel".

	await expect( delButLoc ).toBeFocused(); // What: Delete Focus Assertion. Why: Focus must return to where the person started. How: This checks "Delete" holds it again.


} );



test( 'cancelling a Data tab picker draft with the Type filter on "Reminders" hands focus to the chosen Show tab', async ( { page : curPagObj } ) => { // What: Draft Cancel Test. Why: "Create Picker" is hidden while Type is on "Reminders", so the cancelled draft's focus needs another place to land. How: This opens a draft, filters Type to "Reminders", cancels the draft by keyboard, and checks focus lands on the chosen Show tab.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Data tab needs real pickers. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Call. Why: The draft lives there. How: This switches to the tab.

	await curPagObj.locator( '[data-element-name-hook~="datCreBut"]' ).click(); // What: Draft Open Call. Why: The draft opens from "Create Picker". How: This presses it.

	await curPagObj.locator( '[data-element-name-hook~="typFilDiv"]' ).getByRole( 'tab', { name : /^Reminders/ } ).click(); // What: Type Filter Call. Why: The filter hides "Create Picker" and chooses the Reminders tab. How: This presses the "Reminders" pill.

	await expect( curPagObj.locator( '[data-element-name-hook~="datCreBut"]' ) ).toHaveCount( 0 ); // What: Create Hidden Assertion. Why: The check only means something while "Create Picker" is not drawn. How: This checks the button is absent.


	const canButLoc = curPagObj.locator( '[data-picker-row-identifier]:has( [data-element-name-hook~="basNamInp"] )' ).locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ); // What: Cancel Locator. Why: The draft's footer holds the button that closes it. How: This finds "Cancel" in the draft card.

	await canButLoc.focus();                   // What: Cancel Focus Call. Why: A keyboard user reaches "Cancel" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Cancel Press Call. Why: "Cancel" discards the draft. How: This presses Enter on it.

	await expect( curPagObj.locator( '[data-element-name-hook~="scoTabBut"][data-tab-select-active]' ) ).toBeFocused(); // What: Show Tab Focus Assertion. Why: With "Create Picker" hidden, focus must not fall to the page. How: This checks the chosen Show tab holds it.


} );



test( 'a Data tab Controls "Cancel" and the "New Group" close leave focus on a control', async ( { page : curPagObj } ) => { // What: Controls Close Test. Why: Closing the inline create control and then Controls removes the focused button each time. How: This opens a picker's Controls, steps through both closes by keyboard, and checks focus each time.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Data tab needs real pickers. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Call. Why: The Controls live there. How: This switches to the tab.

	const picLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"]' ).first(); // What: Picker Locator. Why: Every step works inside one picker's own card. How: This finds the first card.

	await opeCarFun( picLoc ); // What: Card Open Call. Why: The card's disclosures sit inside it once it's open. How: This opens it when closed.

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

	await addRemFun( curPagObj, 'Focus Reminder' ); // What: Reminder Add Call. Why: The card appears once the reminder is added. How: This adds the reminder through the quick-add form.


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


	await opeCarFun( carLoc.first() ); // What: Card Open Call. Why: The card's disclosures sit inside it once it's open. How: This opens it when closed.

	await opeDisFun( carLoc.first().locator( '[data-element-name-hook~="catTogBut"]' ).filter( { hasText : 'Controls' } ) ); // What: Controls Open Call. Why: The footer lives inside Controls. How: This opens its toggle when closed.


	const delButLoc = carLoc.first().locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Locator. Why: The footer's "Delete" opens the confirm, whose own "Delete" removes the picker. How: This finds the button by its name.


	await conDelFun( curPagObj, delButLoc ); // What: Delete Confirm Call. Why: The footer's "Delete" opens the confirm, whose own "Delete" sits where the footer's did and removes the row. How: This focuses and presses each of the two buttons from the keyboard.

	await expect( curPagObj.locator( '.livRegDiv' ) ).toHaveText( 'Picker deleted.' );                                                              // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared live region.
	await expect( allCarLoc.nth( posIndNum ).locator( '[data-element-name-hook~="catHeaBut"]' ) ).toBeFocused(); // What: Next Card Focus Assertion. Why: The deleted card left the page, so focus lands on the next card's header button. How: This checks that button holds it.


} );



test( 'the odds stepper hands focus to its other button at a limit', async ( { page : curPagObj } ) => { // What: Odds Stepper Limit Test. Why: A press that reaches 90% disables the focused "Raise odds", and focus must not fall to the page. How: This raises a new conditional's odds to the ceiling from the keyboard and checks "Lower odds" holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Data tab needs the app loaded with data. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Call. Why: Conditionals live there. How: This switches to the tab.

	const conSecLoc = curPagObj.locator( '[data-element-name-hook~="conCatSec"]' ); // What: Conditional Section Locator. Why: Conditionals have their own card. How: This finds it.


	await opeCarFun( conSecLoc ); // What: Card Open Call. Why: A closed card hides its add button. How: This opens it when closed.



	await conSecLoc.locator( '[data-element-name-hook~="rowAddBut"]' ).click(); // What: Add Click Call. Why: A new conditional starts from the add button. How: This opens a new row.

	await conSecLoc.locator( '[class*="modNamSpa"]' ).getByText( 'Weighted', { exact : true } ).click(); // What: Mode Choice Call. Why: Only the weighted and dynamic modes have the odds stepper. How: This picks "Weighted".


	const raiButLoc = conSecLoc.getByRole( 'button', { name : 'Raise odds' } ); // What: Raise Button Locator. Why: The presses go through this button. How: This finds it by its name.


	await raiButLoc.focus(); // What: Raise Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.

	for ( let preNum = 0; preNum < 4; preNum++ ) await curPagObj.keyboard.press( 'Enter' ); // What: Raise Press Loop. Why: Odds start at 50% and rise in 10-point steps, so four presses reach the 90% ceiling. How: This presses Enter on the focused button four times.



	await expect( raiButLoc ).toBeDisabled();                                                 // What: Ceiling Assertion. Why: The raise button disables itself at 90%. How: This checks it is disabled.
	await expect( conSecLoc.getByRole( 'button', { name : 'Lower odds' } ) ).toBeFocused(); // What: Lower Focus Assertion. Why: The raise button left the Tab order, so focus lands on the other stepper button. How: This checks "Lower odds" holds it.


} );


test( 'cancelling a new Data tab item hands focus back to "Add to"', async ( { page : curPagObj } ) => { // What: New Item Cancel Test. Why: A new item's "Cancel" goes with its dropped row, and focus must not fall to the page. How: This opens a picker card's Items, adds an item, presses its "Cancel" from the keyboard, and checks the "Add to" button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Data tab needs real pickers. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Call. Why: The Items live there. How: This switches to the tab.

	const picLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"][data-picker-row-identifier]' ).first(); // What: Picker Locator. Why: Every step works inside one picker's own card. How: This finds the first picker card.

	await opeCarFun( picLoc ); // What: Card Open Call. Why: The card's disclosures sit inside it once it's open. How: This opens it when closed.


	const iteTogLoc = picLoc.locator( '[data-element-name-hook~="catTogBut"]' ).filter( { hasText : 'Items' } ); // What: Items Toggle Locator. Why: The "Add to" button lives inside Items. How: This finds the toggle.


	await opeDisFun( iteTogLoc ); // What: Items Open Call. Why: A closed section hides its add button. How: This opens Items when it reads closed.



	const addButLoc = picLoc.locator( '[data-element-name-hook~="rowAddBut"]' ); // What: Add Button Locator. Why: Focus must return to the button that opened the new row. How: This finds the "Add to" button.


	await addButLoc.click(); // What: Add Open Call. Why: A new item starts from the button. How: This opens a new row.

	await picLoc.getByRole( 'button', { exact : true, name : 'Cancel' } ).focus(); // What: Cancel Focus Call. Why: A keyboard user reaches "Cancel" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                     // What: Cancel Press Call. Why: "Cancel" discards the new item. How: This presses Enter on it.

	await expect( addButLoc ).toBeFocused(); // What: Add Focus Assertion. Why: The new row left the page, so focus returns to the button that opened it. How: This checks "Add to" holds it.


} );



test( 'deleting a Today reminder announces it and focuses a neighboring check button', async ( { page : curPagObj } ) => { // What: Reminder Delete Test. Why: A confirmed delete removed the focused "Delete" with its card, and focus must not fall to the page. How: This adds two reminders, deletes one from the keyboard, and checks the announcement and that a neighbor's check button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Reminders list lives on the Today tab, which opens first. How: This loads the backup and opens the app.


	for ( const namStr of [ 'Focus Reminder A', 'Focus Reminder B' ] ) { // What: Reminder Add Loop. Why: A deleted card needs a neighbor on at least one side. How: This adds each reminder through the quick-add form.


		await addRemFun( curPagObj, namStr ); // What: Reminder Add Call. Why: The card appears once the reminder is added. How: This adds the reminder through the quick-add form.


	}



	const allCarLoc = curPagObj.locator( '[data-element-name-hook~="remCarArt"]:not( [data-element-name-hook~="tutCarArt"] )' ); // What: Due Card Locator. Why: The neighbor is whichever due card follows or precedes the deleted one. How: This finds every real reminder card in page order.

	const namArr = await allCarLoc.evaluateAll( ( eleArr ) => eleArr.map( ( eleCur ) => eleCur.querySelector( '[data-element-name-hook~="carCheBut"]' )?.getAttribute( 'aria-label' ) ?? '' ) ); // What: Check Label Array. Why: Each card's check button is named for its reminder, which finds it again after the delete. How: This reads every card's check button label in page order.

	const delIndNum = namArr.findIndex( ( labStr ) => labStr.includes( 'Focus Reminder A' ) ); // What: Delete Index Number. Why: The neighbor is counted from the deleted card's place. How: This finds the first new reminder's card.

	const neiLabStr = namArr[ delIndNum + 1 ] ?? namArr[ delIndNum - 1 ]; // What: Neighbor Label String. Why: Focus goes to the next card's check button, else the previous one's. How: This reads the label after the deleted card's, else the one before.


	await allCarLoc.nth( delIndNum ).getByRole( 'button', { name : 'Edit reminder' } ).click(); // What: Edit Open Call. Why: The editor holds the delete. How: This presses the card's "Edit" button.


	const delButLoc = curPagObj.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Locator. Why: The footer's "Delete" opens the confirm, whose own "Delete" removes the reminder. How: This finds the button.


	await conDelFun( curPagObj, delButLoc ); // What: Delete Confirm Call. Why: The footer's "Delete" opens the confirm, whose own "Delete" sits where the footer's did and removes the row. How: This focuses and presses each of the two buttons from the keyboard.

	await expect( curPagObj.locator( '.livRegDiv' ) ).toHaveText( 'Reminder deleted.' );                  // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared live region.
	await expect( curPagObj.getByRole( 'button', { exact : true, name : neiLabStr } ) ).toBeFocused(); // What: Neighbor Focus Assertion. Why: The deleted card left the page, so focus lands on a neighboring card's check button. How: This checks that button holds focus.


} );



test( 'deleting a Data tab item announces it and focuses the next row', async ( { page : curPagObj } ) => { // What: Item Delete Focus Test. Why: A confirmed delete removed the focused "Delete" with its row, and focus must not fall to the page. How: This confirms a delete on a picker card's first item and checks the announcement and that the next row's header button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Data tab needs real pickers. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Call. Why: The Items live there. How: This switches to the tab.

	const picLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"][data-picker-row-identifier]' ).first(); // What: Picker Locator. Why: Every step works inside one picker's own card. How: This finds the first picker card.

	await opeCarFun( picLoc ); // What: Card Open Call. Why: The card's disclosures sit inside it once it's open. How: This opens it when closed.


	const iteTogLoc = picLoc.locator( '[data-element-name-hook~="catTogBut"]' ).filter( { hasText : 'Items' } ); // What: Items Toggle Locator. Why: The item rows live inside Items. How: This finds the toggle.


	await opeDisFun( iteTogLoc ); // What: Items Open Call. Why: A closed section hides its rows. How: This opens Items when it reads closed.



	const rowLoc = picLoc.locator( '[data-element-name-hook~="lisRowBut"]' ); // What: Row Button Locator. Why: The next row is whichever row follows the deleted one. How: This finds every item row's header button in the card.


	await expect( rowLoc.nth( 1 ) ).toBeVisible(); // What: Next Row Assertion. Why: Focus can only land on a next row if the card holds a second one. How: This checks the second row is there.


	await rowLoc.first().click(); // What: Row Open Call. Why: The editor holds the delete. How: This opens the first item's row.


	const delButLoc = picLoc.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Locator. Why: The footer's "Delete" opens the confirm, whose own "Delete" removes the item. How: This finds the button.


	await conDelFun( curPagObj, delButLoc ); // What: Delete Confirm Call. Why: The footer's "Delete" opens the confirm, whose own "Delete" sits where the footer's did and removes the row. How: This focuses and presses each of the two buttons from the keyboard.

	await expect( curPagObj.locator( '.livRegDiv' ) ).toHaveText( 'Item deleted.' );                           // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared live region.
	await expect( rowLoc.first() ).toBeFocused(); // What: Next Row Focus Assertion. Why: The deleted row left the page, so focus lands on the next row's header button, which is now the first. How: This checks that button holds it.


} );



test( 'a Data tab item editor delete confirm hands focus to "Cancel" and back to "Delete"', async ( { page : curPagObj } ) => { // What: Item Delete Confirm Test. Why: The item editor's footer swaps its focused button for another, and focus must not fall to the page. How: This opens a picker's first item editor, steps through the confirm by keyboard, and checks focus each time.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Data tab needs real pickers. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Call. Why: The Items live there. How: This switches to the tab.

	const picLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"][data-picker-row-identifier]' ).first(); // What: Picker Locator. Why: Every step works inside one picker's own card. How: This finds the first picker card.

	await opeCarFun( picLoc ); // What: Card Open Call. Why: The card's disclosures sit inside it once it's open. How: This opens it when closed.

	await opeDisFun( picLoc.locator( '[data-element-name-hook~="catTogBut"]' ).filter( { hasText : 'Items' } ) ); // What: Items Open Call. Why: A closed section hides its rows. How: This opens Items when it reads closed.

	await picLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click(); // What: Row Open Call. Why: The editor holds the footer. How: This opens the first item's row.


	const fooLoc    = picLoc.locator( '[data-element-name-hook~="ediFooDiv"]' );                  // What: Footer Locator. Why: Both buttons live in the editor's footer, plain or confirming. How: This finds the footer.
	const delButLoc = fooLoc.getByRole( 'button', { exact : true, name : 'Delete' } );            // What: Delete Locator. Why: The footer's "Delete" is where focus should return. How: This finds the button.
	const canButLoc = fooLoc.getByRole( 'button', { exact : true, name : 'Cancel' } );            // What: Cancel Locator. Why: The confirm's "Cancel" is where focus lands first. How: This finds the button.


	await delButLoc.focus();                   // What: Delete Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Delete Press Call. Why: The confirm opens from the button. How: This presses Enter on it.

	await expect( canButLoc ).toBeFocused(); // What: Confirm Focus Assertion. Why: The "Delete" button left the page, so focus moves to the confirm's "Cancel". How: This checks "Cancel" holds it.

	await curPagObj.keyboard.press( 'Enter' ); // What: Cancel Press Call. Why: Backing out closes the confirm. How: This presses Enter on "Cancel".

	await expect( delButLoc ).toBeFocused(); // What: Delete Focus Assertion. Why: Focus must return to where the person started. How: This checks "Delete" holds it again.


} );



test( 'a Data tab conditional delete confirm hands focus to "Cancel" and back to "Delete"', async ( { page : curPagObj } ) => { // What: Conditional Delete Confirm Test. Why: The conditional editor's footer swaps its focused button for another, and focus must not fall to the page when the confirm opens or closes. How: This opens the confirm from "Delete" with the keyboard, checks "Cancel" holds focus, backs out, and checks "Delete" holds it again.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Data tab needs real conditionals. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Call. Why: The Conditionals live there. How: This switches to the tab.

	const conSecLoc = curPagObj.locator( '[data-element-name-hook~="conCatSec"]' ); // What: Conditional Section Locator. Why: Every step works inside the Conditionals card. How: This finds it.

	await opeCarFun( conSecLoc ); // What: Card Open Call. Why: A closed card hides its rows. How: This opens it when closed.

	await conSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click(); // What: Row Open Call. Why: The editor holds the footer. How: This opens the first conditional's row.


	const fooLoc    = conSecLoc.locator( '[data-element-name-hook~="conFooDiv"]' );    // What: Footer Locator. Why: Both buttons live in the editor's footer, plain or confirming. How: This finds the footer.
	const delButLoc = fooLoc.getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Locator. Why: The footer's "Delete" is where focus should return. How: This finds the button.
	const canButLoc = fooLoc.getByRole( 'button', { exact : true, name : 'Cancel' } ); // What: Cancel Locator. Why: The confirm's "Cancel" is where focus lands first. How: This finds the button.


	await delButLoc.focus();                   // What: Delete Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Delete Press Call. Why: The confirm opens from the button. How: This presses Enter on it.

	await expect( canButLoc ).toBeFocused(); // What: Confirm Focus Assertion. Why: The "Delete" button left the page, so focus moves to the confirm's "Cancel". How: This checks "Cancel" holds it.

	await curPagObj.keyboard.press( 'Enter' ); // What: Cancel Press Call. Why: Backing out closes the confirm. How: This presses Enter on "Cancel".

	await expect( delButLoc ).toBeFocused(); // What: Delete Focus Assertion. Why: Focus must return to where the person started. How: This checks "Delete" holds it again.


} );



test( 'deleting a Data tab conditional announces it and focuses the next row', async ( { page : curPagObj } ) => { // What: Conditional Delete Focus Test. Why: A confirmed delete removed the focused "Delete" with its row, and focus must not fall to the page. How: This confirms a delete on the first conditional and checks the announcement and that the next row's header button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Data tab needs real conditionals. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'data' ); // What: Data Tab Call. Why: The Conditionals live there. How: This switches to the tab.

	const conSecLoc = curPagObj.locator( '[data-element-name-hook~="conCatSec"]' ); // What: Conditional Section Locator. Why: Every step works inside the Conditionals card. How: This finds it.


	await opeCarFun( conSecLoc ); // What: Card Open Call. Why: A closed card hides its rows. How: This opens it when closed.



	const rowLoc = conSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ); // What: Row Button Locator. Why: The next row is whichever row follows the deleted one. How: This finds every conditional row's header button.


	await expect( rowLoc.nth( 1 ) ).toBeVisible(); // What: Next Row Assertion. Why: Focus can only land on a next row if the section holds a second one. How: This checks the second row is there.


	await rowLoc.first().click(); // What: Row Open Call. Why: The editor holds the delete. How: This opens the first conditional's row.


	const delButLoc = conSecLoc.locator( '[data-element-name-hook~="conFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Locator. Why: The footer's "Delete" opens the confirm, whose own "Delete" removes the conditional. How: This finds the button.


	await conDelFun( curPagObj, delButLoc ); // What: Delete Confirm Call. Why: The footer's "Delete" opens the confirm, whose own "Delete" sits where the footer's did and removes the row. How: This focuses and presses each of the two buttons from the keyboard.

	await expect( curPagObj.locator( '.livRegDiv' ) ).toHaveText( 'Conditional deleted.' );                              // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared live region.
	await expect( rowLoc.first() ).toBeFocused(); // What: Next Row Focus Assertion. Why: The deleted row left the page, so focus lands on the next row's header button, which is now the first. How: This checks that button holds it.


} );



test( 'skipping a Today reminder announces it and focuses a neighboring check button', async ( { page : curPagObj } ) => { // What: Reminder Skip Test. Why: A confirmed skip removed the focused "Confirm" with its card, and focus must not fall to the page. How: This adds two reminders, skips one from the keyboard, and checks the announcement and that a neighbor's check button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Reminders list lives on the Today tab, which opens first. How: This loads the backup and opens the app.


	for ( const namStr of [ 'Focus Skip A', 'Focus Skip B' ] ) { // What: Reminder Add Loop. Why: A skipped card needs a neighbor on at least one side. How: This adds each reminder through the quick-add form.


		await addRemFun( curPagObj, namStr ); // What: Reminder Add Call. Why: The card appears once the reminder is added. How: This adds the reminder through the quick-add form.


	}



	const allCarLoc = curPagObj.locator( '[data-element-name-hook~="remCarArt"]:not( [data-element-name-hook~="tutCarArt"] )' ); // What: Due Card Locator. Why: The neighbor is whichever due card follows or precedes the skipped one. How: This finds every real reminder card in page order.

	const namArr = await allCarLoc.evaluateAll( ( eleArr ) => eleArr.map( ( eleCur ) => eleCur.querySelector( '[data-element-name-hook~="carCheBut"]' )?.getAttribute( 'aria-label' ) ?? '' ) ); // What: Check Label Array. Why: Each card's check button is named for its reminder, which finds it again after the skip. How: This reads every card's check button label in page order.

	const skiIndNum = namArr.findIndex( ( labStr ) => labStr.includes( 'Focus Skip A' ) ); // What: Skip Index Number. Why: The neighbor is counted from the skipped card's place. How: This finds the first new reminder's card.

	const neiLabStr = namArr[ skiIndNum + 1 ] ?? namArr[ skiIndNum - 1 ]; // What: Neighbor Label String. Why: Focus goes to the next card's check button, else the previous one's. How: This reads the label after the skipped card's, else the one before.


	await allCarLoc.nth( skiIndNum ).getByRole( 'button', { name : 'Skip reminder' } ).click(); // What: Skip Open Call. Why: "Skip reminder" opens the confirm. How: This presses the card's button.


	const conButLoc = curPagObj.getByRole( 'button', { exact : true, name : 'Confirm' } ); // What: Confirm Locator. Why: The confirm sits below the card, outside it, and its "Confirm" is the skip itself. How: This finds the only such button.


	await conButLoc.focus();                   // What: Confirm Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Confirm Press Call. Why: This is the confirmed skip. How: This presses Enter on it.

	await expect( curPagObj.locator( '.livRegDiv' ) ).toHaveText( 'Reminder skipped.' );                  // What: Skipped Announcement Assertion. Why: A screen-reader user must hear the skip worked. How: This checks the shared live region.
	await expect( curPagObj.getByRole( 'button', { exact : true, name : neiLabStr } ) ).toBeFocused(); // What: Neighbor Focus Assertion. Why: The skipped card left the page, so focus lands on a neighboring card's check button. How: This checks that button holds focus.


} );



test( 'closing the Privacy or Terms window hands focus back to its "View" button', async ( { page : curPagObj } ) => { // What: Legal Window Close Test. Why: The window unmounts with its focused control, and focus must not fall to the page. How: This opens each document, closes one with Escape and one with "Close", and checks its "View" button holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Settings tab needs the app loaded with data. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'settings' ); // What: Settings Tab Call. Why: The Legal section lives there. How: This switches to the tab.

	const priButLoc = curPagObj.locator( '[data-element-name-hook~="priRowDiv"] button' ); // What: Privacy View Locator. Why: Focus must return to the button that opened the window. How: This finds the Privacy Policy's "View" button.
	const terButLoc = curPagObj.locator( '[data-element-name-hook~="terRowDiv"] button' ); // What: Terms View Locator. Why: Focus must return to the button that opened the window. How: This finds the Terms of Service's "View" button.


	await priButLoc.focus();                   // What: Privacy Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Privacy Open Call. Why: The window opens from the button. How: This presses Enter on it.

	await expect( curPagObj.getByRole( 'dialog', { name : 'Privacy Policy' } ) ).toBeVisible(); // What: Privacy Open Assertion. Why: The window must be up before it closes. How: This checks the dialog shows.

	await curPagObj.keyboard.press( 'Escape' ); // What: Escape Close Call. Why: Escape dismisses the window. How: This presses Escape.

	await expect( curPagObj.getByRole( 'dialog' ) ).toHaveCount( 0 ); // What: Privacy Closed Assertion. Why: The window must be gone before focus is read. How: This checks no dialog shows.
	await expect( priButLoc ).toBeFocused();                          // What: Privacy Focus Assertion. Why: The window left the page, so focus returns to the button that opened it. How: This checks "View" holds it.


	await terButLoc.focus();                   // What: Terms Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Terms Open Call. Why: The window opens from the button. How: This presses Enter on it.

	await curPagObj.getByRole( 'button', { exact : true, name : 'Close' } ).click(); // What: Close Click Call. Why: The close button dismisses the window. How: This presses "Close".

	await expect( curPagObj.getByRole( 'dialog' ) ).toHaveCount( 0 ); // What: Terms Closed Assertion. Why: The window must be gone before focus is read. How: This checks no dialog shows.
	await expect( terButLoc ).toBeFocused();                          // What: Terms Focus Assertion. Why: The window left the page, so focus returns to the button that opened it. How: This checks "View" holds it.


} );



test( 'leaving help mode with Escape hands focus from a badge to the help toggle', async ( { page : curPagObj } ) => { // What: Help Exit Test. Why: The overlay unmounts with its focused badge, and focus must not fall to the page. How: This turns help mode on, opens a badge's tip from the keyboard, presses Escape twice, and checks the toggle holds focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Today tab needs the app loaded with data. How: This loads the backup and opens the app.

	const togButLoc = curPagObj.locator( '[data-element-name-hook~="helTogBut"]' ).first(); // What: Toggle Locator. Why: Focus must land on the page's help toggle. How: This finds it.

	const badButLoc = curPagObj.locator( '[data-element-name-hook~="helBadBut"]' ).first(); // What: Badge Locator. Why: Focus sits on a badge when Escape leaves help mode. How: This finds the first badge.


	await togButLoc.click(); // What: Help Open Call. Why: The badges show only in help mode. How: This turns it on.

	await badButLoc.focus();                   // What: Badge Focus Call. Why: A keyboard user reaches a badge by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Badge Press Call. Why: The badge opens its tip. How: This presses Enter on it.

	await expect( curPagObj.locator( '[data-element-name-hook~="helTipDiv"]' ) ).toBeVisible(); // What: Tip Open Assertion. Why: The first Escape must have a tip to close. How: This checks the tip shows.

	await curPagObj.keyboard.press( 'Escape' ); // What: Tip Close Call. Why: The first Escape closes the tip. How: This presses Escape.

	await expect( curPagObj.locator( '[data-element-name-hook~="helTipDiv"]' ) ).toHaveCount( 0 ); // What: Tip Closed Assertion. Why: The second Escape must be the one that leaves help mode. How: This checks the tip is gone.

	await curPagObj.keyboard.press( 'Escape' ); // What: Help Exit Call. Why: The second Escape leaves help mode. How: This presses Escape.

	await expect( curPagObj.locator( '[data-element-name-hook~="helBadBut"]' ) ).toHaveCount( 0 ); // What: Help Closed Assertion. Why: The overlay must be gone before focus is read. How: This checks no badge shows.
	await expect( togButLoc ).toBeFocused();                                                       // What: Toggle Focus Assertion. Why: The badge left the page, so focus lands on the help toggle. How: This checks the toggle holds it.


} );



test( 'cancelling a tutorial card hands focus to its undo check', async ( { page : curPagObj } ) => { // What: Tutorial Cancel Test. Why: The "Cancel tutorial" button leaves with its actions area once the card turns cancelled, and focus must not fall to the page. How: This opens the checklist, presses Cancel from the keyboard, and checks the same card's undo check holds focus.


	const staRcdObj = ALL_STA_ARR.find( ( curStaObj ) => curStaObj.ideStr === 'checklist-desktop' )!; // What: State Record Object. Why: The empty install's checklist holds the tutorial cards. How: This finds that state. // What: Non-Null Note. Why: The state list always holds it. How: The lookup cannot miss.

	await opeStaFun( curPagObj, staRcdObj ); // What: State Open Call. Why: The cards show once the Welcome Tour is skipped. How: This opens the state.

	const canButLoc = curPagObj.getByRole( 'button', { exact : true, name : 'Cancel tutorial' } ).first(); // What: Cancel Locator. Why: The first card's Cancel is where focus starts. How: This finds the button.


	await canButLoc.focus();                   // What: Cancel Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Cancel Press Call. Why: The press cancels the card. How: This presses Enter on the button.

	await expect( curPagObj.locator( ':focus' ) ).toHaveAttribute( 'aria-label', /^Undo / ); // What: Undo Focus Assertion. Why: The Cancel button left the page, so focus lands on the card's undo check, the one button named "Undo" in the checklist. How: This checks the focused element's name starts with "Undo".


} );


test( 'the import confirm hands focus back to "Import" after confirming, cancelling, or an unreadable file', async ( { page : curPagObj } ) => { // What: Import Focus Test. Why: The confirm pair's buttons go away on press, and a failed read has no pair at all, so focus has to land on the row's own "Import" button each time. How: This confirms, cancels, and chooses an unreadable file in turn, checking focus after each.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The export that feeds the import needs data. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'settings' ); // What: Settings Tab Call. Why: The import row lives there. How: This switches to the tab.

	const impRowLoc = curPagObj.locator( '[data-element-name-hook~="impRowDiv"]' ); // What: Import Row Locator. Why: Every step works inside the import row. How: This finds it.



	await opeImpFun( curPagObj ); // What: Import Confirm Open Call. Why: The pair holds the "Import" button to confirm. How: This chooses the app's own backup and waits for the pair.

	await impRowLoc.getByRole( 'button', { exact : true, name : 'Import' } ).click(); // What: Import Confirm Click Call. Why: This is the confirmed import. How: This presses the pair's "Import".

	await expect( impRowLoc.getByRole( 'button', { exact : true, name : 'Import' } ) ).toBeFocused(); // What: Confirmed Focus Assertion. Why: The pair is gone, so focus must not fall to the page. How: This checks the row's own "Import" button holds focus.



	await opeImpFun( curPagObj ); // What: Import Confirm Reopen Call. Why: A second pair holds the "Cancel" button. How: This chooses the backup again and waits for the pair.

	await impRowLoc.getByRole( 'button', { exact : true, name : 'Cancel' } ).click(); // What: Import Cancel Click Call. Why: This is the cancelled import. How: This presses the pair's "Cancel".

	await expect( impRowLoc.getByRole( 'button', { exact : true, name : 'Import' } ) ).toBeFocused(); // What: Cancelled Focus Assertion. Why: The pair is gone, so focus must not fall to the page. How: This checks the row's own "Import" button holds focus.



	await impRowLoc.locator( 'input[type="file"]' ).setInputFiles( { buffer : Buffer.from( 'this is not a backup' ), mimeType : 'application/json', name : 'not-a-backup.json' } ); // What: Bad File Choice Call. Why: This is the unreadable file. How: This sets a file of plain words on the row's input.

	await expect( impRowLoc.getByRole( 'button', { exact : true, name : 'Import' } ) ).toBeFocused(); // What: Failure Focus Assertion. Why: A failed read has no pair, so focus must stay on a real control. How: This checks the row's own "Import" button holds focus.


} );



test( 'cancelling the reset confirm hands focus back to "Reset"', async ( { page : curPagObj } ) => { // What: Reset Cancel Focus Test. Why: The confirm pair's "Cancel" goes away on press, so focus has to land on the row's own "Reset" button. How: This opens the pair and presses "Cancel", then checks focus.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: Reset is only offered while the app holds data. How: This loads the backup and opens the app.

	await selTabFun( curPagObj, 'settings' ); // What: Settings Tab Call. Why: The reset row lives there. How: This switches to the tab.

	await opeResFun( curPagObj ); // What: Reset Confirm Open Call. Why: The pair holds the "Cancel" button. How: This presses "Reset" and waits for the pair.



	await curPagObj.locator( '[data-element-name-hook~="resRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ).click(); // What: Reset Cancel Click Call. Why: This is the cancel under test. How: This presses the pair's "Cancel".

	await expect( curPagObj.locator( '[data-element-name-hook~="resRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Reset' } ) ).toBeFocused(); // What: Reset Focus Assertion. Why: The pair is gone, so focus must not fall to the page. How: This checks the row's own "Reset" button holds focus.


} );


