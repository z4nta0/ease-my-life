


// #region Imports

import { addIteFun   } from '../support/app.ts';     // What: Add Items Function. Why: The draft picker needs two items. How: This adds them through the draft's rows.
import { addRemFun   } from '../support/app.ts';     // What: Add Reminder Function. Why: The reminder results need a reminder added through the real form. How: This opens the quick-add form, types the name, and saves it.
import { conDelFun   } from '../support/app.ts';     // What: Confirm Delete Function. Why: Each delete is confirmed from the keyboard through the footer's button and the confirm's own. How: This focuses and presses each in turn.
import { crePicFun   } from '../support/app.ts';     // What: Create Picker Function. Why: The announced picker is made through the form. How: This fills it and creates the picker.
import { ENT_CAR_STR } from '../support/today.ts';   // What: Entry Card String. Why: The Today item editor opens from an entry card. How: This selects the day's cards.
import { expect      } from '@playwright/test';      // What: Expect. Why: The checks assert what each result announces, and many also assert where focus lands. How: This asserts on what each check reads.
import { fakInsFun   } from '../support/app.ts';     // What: Fake Install Function. Why: The install results need the browser's install offer faked. How: This fires the install event with an outcome.
import { fakPerFun   } from '../support/app.ts';     // What: Fake Persistence Function. Why: The protect results need the browser's persistence request faked. How: This registers a fake that answers the request.
import { HOL_NAM_STR } from '../support/app.ts';     // What: Holiday Name String. Why: Focus returns to the add form's name field. How: This selects it.
import { odcCarFun   } from '../support/app.ts';     // What: Open-Data-Conditional Card Function. Why: A conditional check works inside the Conditionals card of the opened Data tab. How: This opens the Data tab and then the card.
import { opeCarFun   } from '../support/app.ts';     // What: Open Card Function. Why: A closed Data card hides the rows a result needs. How: This opens the card's header when it reads closed.
import { opeCasFun   } from '../support/app.ts';     // What: Open Card-Section Function. Why: A card and one of its sections open together. How: This opens the card, then the section.
import { opeDisFun   } from '../support/app.ts';     // What: Open Disclosure Function. Why: A closed Data section hides the rows a result needs. How: This presses the button when it reads closed.
import { opeFixFun   } from '../support/app.ts';     // What: Open Fixture Function. Why: A check that starts on the Today tab needs the app loaded with data. How: This loads the backup and opens the app.
import { opeImpFun   } from '../support/states.ts';  // What: Open Import Function. Why: The import results need the confirm row open and settled. How: This exports the backup, chooses it on the import row, and waits for the confirm button to hold focus.
import { opeResFun   } from '../support/states.ts';  // What: Open Reset Function. Why: The reset result needs the confirm pair open and settled. How: This presses the reset row's "Reset" and waits for the pair.
import { opeSupFun   } from '../support/states.ts';  // What: Open Support Function. Why: The form opens from its Settings row. How: This presses "Contact Support".
import { opeTabFun   } from '../support/app.ts';     // What: Open Tab Function. Why: A check starts on one tab with real data. How: This loads the backup, opens the app, and switches to the tab.
import { picCarFun   } from '../support/app.ts';     // What: Picker Card Function. Why: A picker check works in the first picker's card. How: This finds the card.
import { reaStaFun   } from '../support/storage.ts'; // What: Read State Function. Why: The duplicate-name checks type a conditional's name that is already saved. How: This reads the saved state out of IndexedDB.
import { REM_CAR_STR } from '../support/today.ts';   // What: Reminder Card String. Why: The skip works on a real reminder card. How: This selects it, leaving out tutorials.
import { remCarFun   } from '../support/app.ts';     // What: Reminder Card Function. Why: The reminder results work inside the Reminders card. How: This opens the card and its section and hands the card back.
import { senFilFun   } from '../support/app.ts';     // What: Send Filled Function. Why: The failed, sent, and copied checks send the form with the server's answer faked. How: This fills the open form, fakes the answer, and presses "Send".
import { subHolFun   } from '../support/app.ts';     // What: Submit Holiday Function. Why: The holiday result needs a holiday added through the real form. How: This fills the form and presses "Add".
import { test        } from '@playwright/test';      // What: Test. Why: Each check is its own test. How: This declares them.


import type { Page } from '@playwright/test'; // What: Page. Why: The helpers drive a Playwright page. How: This types their page parameter.

// #endregion Imports



/**
 * announce.spec.ts = Announce Spec
 *
 * @summary
 * Checks that the app's forms and buttons tell screen reader users what
 * happened once they're used, in whichever engine the project runs. The shared
 * live region starts out in the page and empty, each form's own regions start
 * out the same way, and each kind of result fills its region or the shared
 * one. Many results also check that focus lands on what replaces the control
 * it came from, such as a failed send putting the fallback note in the alert
 * region and handing focus back to "Send".
 * Adapted from TechGeek.support's own.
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

const ADD_LOC_STR = '[class*="todLisDiv"] > [role="status"]';                      // What: Added Locator String. Why: The reminder form's note sits in its own classless region at the top of the Reminders list. How: This matches that status region by its place in the list.
const ALE_LOC_STR = '[class*="supAleSpa"]';                                        // What: Alert Locator String. Why: The tab holds other alert and status regions, so the form's own is found by its class. How: This matches the alert region's module class, which the dev server keeps in the hashed name.
const LIV_LOC_STR = '.livRegDiv';                                                  // What: Live Locator String. Why: The shared live region is created by the app's own script, outside any component. How: This matches its plain class.
const POO_EDI_STR = '[data-element-name-hook~="pooIteDiv"] [aria-label^="Edit "]'; // What: Pool Edit String. Why: A pool row's edit button carries only an accessible name starting with "Edit". How: This matches the pool's "Edit" buttons by that name.
const STA_LOC_STR = '[class*="senStaSpa"]';                                        // What: Status Locator String. Why: The sent note's region sits in the support row, beside the tab's other status regions. How: This matches its module class.
const VIS_LOC_STR = '[class*="visLivDiv"][role="status"]';                         // What: Visibility Locator String. Why: The schedule editor's visibility note sits in its own status region, and every instance of it shares this module class. How: This matches the regions by that class and their role.

// #endregion Constants



// #region Helpers

// #region opeForFun

/**
 * opeForFun = Open Form Function
 *
 * @summary
 * Loads the app with the backup, switches to the Settings tab, and presses
 * "Contact Support", waiting until the form's alert region is in the page.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open the form on.
 *
 * @returns A promise that settles once the form is open, with no value.
 *
 * @example
 * ```ts
 * await opeForFun(page) // => Promise<void>
 * ```
 *
*/

async function opeForFun ( curPagObj : Page ) : Promise< void > {


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The form lives there. How: This loads the backup, opens the app, and switches to the Settings tab.

	await opeSupFun( curPagObj ); // What: Support Open Call. Why: The form opens from its row. How: This presses the button.

	await curPagObj.locator( ALE_LOC_STR ).waitFor( { state : 'attached' } ); // What: Alert Region Wait. Why: The form mounts as it opens. How: This waits for its alert region.


}

// #endregion opeForFun

// #endregion Helpers



// #region Module Init

test.use( { contextOptions : { reducedMotion : 'reduce' } } ); // What: Reduced Motion Use. Why: The form's collapse and the notes' pops would otherwise still be running when the checks read them. How: This makes each page prefer reduced motion.


test( 'the status and alert regions are in the page and empty before anything is sent', async ( { page : curPagObj } ) => { // What: Empty Regions Test. Why: A live region added at the moment it speaks is often missed. How: This opens the form and checks both regions hold no text.


	await opeForFun( curPagObj ); // What: Form Open Call. Why: The alert region lives in the open form. How: This opens it.



	await expect( curPagObj.locator( STA_LOC_STR ) ).toHaveAttribute( 'role', 'status' ); // What: Status Role Assertion. Why: The sent note has to be announced politely. How: This checks the region's role.
	await expect( curPagObj.locator( STA_LOC_STR ) ).toBeEmpty();                         // What: Empty Status Assertion. Why: Nothing has been sent yet. How: This checks the region holds no text.
	await expect( curPagObj.locator( ALE_LOC_STR ) ).toHaveAttribute( 'role', 'alert' );  // What: Alert Role Assertion. Why: A refused or failed send is an error. How: This checks the region's role.
	await expect( curPagObj.locator( ALE_LOC_STR ) ).toBeEmpty();                         // What: Empty Alert Assertion. Why: Nothing has gone wrong yet. How: This checks the region holds no text.


} );



test( 'an empty send puts the validation note in the alert region', async ( { page : curPagObj } ) => { // What: Empty Send Test. Why: Screen reader users have to hear why nothing was sent. How: This presses "Send" with both fields empty and checks the alert region and the focus.


	await opeForFun( curPagObj ); // What: Form Open Call. Why: The form has to be open to send. How: This opens it.



	await curPagObj.getByRole( 'button', { exact : true, name : 'Send' } ).click(); // What: Send Click Call. Why: An empty send is refused. How: This presses "Send" with nothing typed.

	await expect( curPagObj.locator( ALE_LOC_STR ) ).toHaveText( 'Please fill out both form fields.' ); // What: Validation Alert Assertion. Why: The alert region announces the refusal. How: This checks it holds the validation note.
	await expect( curPagObj.getByRole( 'button', { exact : true, name : 'Send' } ) ).toBeFocused();     // What: Send Focus Assertion. Why: Focus never falls to the page. How: This checks "Send" still holds it.


} );



test( 'a second empty send shows the validation note anew', async ( { page : curPagObj } ) => { // What: Repeat Empty Send Test. Why: The same note staying on screen would say nothing to a screen reader user on a second refusal. How: This presses "Send" twice with nothing typed and checks the second note is a new element.


	await opeForFun( curPagObj ); // What: Form Open Call. Why: The form has to be open to send. How: This opens it.



	await curPagObj.getByRole( 'button', { exact : true, name : 'Send' } ).click(); // What: First Send Click Call. Why: An empty send is refused. How: This presses "Send" with nothing typed.

	await expect( curPagObj.locator( `${ ALE_LOC_STR } span` ) ).toHaveText( 'Please fill out both form fields.' ); // What: First Note Assertion. Why: The note must show before it can be replaced. How: This checks its sentence.


	const firNotEle = ( await curPagObj.locator( `${ ALE_LOC_STR } span` ).elementHandle() )!; // What: First Note Element. Why: A region announces what is added to it, so the second note must not be this element. How: This holds the first note. // What: Non-Null Note. Why: The assertion above proved the note is there. How: The ! tells TypeScript the handle is set.


	await curPagObj.getByRole( 'button', { exact : true, name : 'Send' } ).click(); // What: Second Send Click Call. Why: The second refusal is the case under test. How: This presses "Send" again.

	await expect.poll( () => firNotEle.evaluate( ( notCurEle ) => notCurEle.isConnected ), 'the first note is replaced' ).toBe( false );     // What: Old Note Gone Assertion. Why: Only a new element is announced again. How: This checks the first note left the page.
	await expect( curPagObj.locator( `${ ALE_LOC_STR } span` ), 'one note shows' ).toHaveText( 'Please fill out both form fields.' ); // What: Second Note Assertion. Why: The refusal must still be told. How: This checks the new note holds the sentence.


} );



test( 'a failed send puts the fallback note in the alert region and hands focus back to "Send"', async ( { page : curPagObj } ) => { // What: Failed Send Test. Why: Screen reader users have to hear that the message didn't go through. How: This sends with the connection dropped and checks the alert region and the focus.


	await opeForFun( curPagObj ); // What: Form Open Call. Why: The form has to be open to send. How: This opens it.



	await senFilFun( curPagObj, 0 ); // What: Failed Send Call. Why: The fallback note shows only after a failed send. How: This sends with the connection dropped.

	await expect( curPagObj.locator( ALE_LOC_STR ) ).toContainText( 'Couldn’t send.' );             // What: Fallback Alert Assertion. Why: The alert region announces the failure. How: This checks it holds the fallback note.
	await expect( curPagObj.getByRole( 'button', { exact : true, name : 'Send' } ) ).toBeFocused(); // What: Send Focus Assertion. Why: The person can retry from where they were. How: This checks focus came back to "Send".


} );



test( 'a sent message fills the status region and moves focus to "Contact Support"', async ( { page : curPagObj } ) => { // What: Sent Message Test. Why: The focused "Send" button leaves with the closing form, and the result must be announced. How: This sends with a 200 answer and checks the status region and the focus.


	await opeForFun( curPagObj ); // What: Form Open Call. Why: The form has to be open to send. How: This opens it.



	await senFilFun( curPagObj, 200 ); // What: Sent Send Call. Why: The note shows only after a sent message. How: This sends with the root's POST answered by a 200.

	await expect( curPagObj.locator( STA_LOC_STR ) ).toHaveText( 'Message sent, thanks! I’ll be in touch.' );  // What: Sent Status Assertion. Why: The status region announces the send. How: This checks it holds the sent note.
	await expect( curPagObj.getByRole( 'button', { exact : true, name : 'Contact Support' } ) ).toBeFocused(); // What: Contact Focus Assertion. Why: Focus never falls to the page as the form closes. How: This checks "Contact Support" holds it.


} );



test( "the reminder form's status region is empty on load and fills once a reminder is added", async ( { page : curPagObj } ) => { // What: Reminder Note Test. Why: The note after adding a reminder has to reach screen reader users. How: This checks the region is empty on load, adds a reminder, and checks the region holds the note.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Reminders list lives on the Today tab, which opens first. How: This loads the backup and opens the app.



	await expect( curPagObj.locator( ADD_LOC_STR ) ).toHaveCount( 1 ); // What: One Region Assertion. Why: The region has to be in the list from the first render. How: This checks exactly one is there.
	await expect( curPagObj.locator( ADD_LOC_STR ) ).toBeEmpty();      // What: Empty Region Assertion. Why: Nothing has been added yet. How: This checks it holds no text.

	await addRemFun( curPagObj, 'Announced Reminder' ); // What: Reminder Add Call. Why: The note shows once the reminder is added. How: This adds the reminder through the quick-add form.

	await expect( curPagObj.locator( ADD_LOC_STR ) ).not.toBeEmpty();                           // What: Filled Region Assertion. Why: The region announces where the reminder went. How: This checks it now holds the note.
	await expect( curPagObj.locator( '[data-element-name-hook~="remAddBut"]' ) ).toBeFocused(); // What: Add Focus Assertion. Why: Focus never falls to the page as the quick-add form closes. How: This checks the "Add a Reminder" button holds focus.


} );



test( 'the shared live region is in the page and empty on load', async ( { page : curPagObj } ) => { // What: Shared Region Test. Why: A live region added at the moment it speaks is often missed. How: This opens the app and checks the shared region's role and that it holds no text.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The region has to be there from a normal launch. How: This loads the backup and opens the app.



	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveCount( 1 );                    // What: One Region Assertion. Why: Two regions would announce twice. How: This checks exactly one is there.
	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveAttribute( 'role', 'status' ); // What: Region Role Assertion. Why: The region has to announce politely. How: This checks its role.
	await expect( curPagObj.locator( LIV_LOC_STR ) ).toBeEmpty();                         // What: Empty Region Assertion. Why: Nothing has been announced yet. How: This checks it holds no text.


} );



test( "a Today group header's merge status and name alert regions are in the page and empty, and the status holds the merge prompt once staged", async ( { page : curPagObj } ) => { // What: Group Header Regions Test. Why: A live region added at the moment it speaks is often missed, and the merge prompt is the result of a same-name rename. How: This checks both regions on the first header, then renames a group to another's name in Edit Mode and checks the status region holds the prompt.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The group headers live on the Today tab, which opens first. How: This loads the backup and opens the app.



	const aleLoc = curPagObj.locator( '[class*="banAleDiv"][role="alert"]' ).first();  // What: Alert Locator. Why: The name-collision region is the first header's alert region. How: This finds it by its class and role.
	const staLoc = curPagObj.locator( '[class*="banAleDiv"][role="status"]' ).first(); // What: Status Locator. Why: The merge-confirm region is the first header's status region. How: This finds it by its class and role.


	await expect( aleLoc ).toBeEmpty(); // What: Empty Alert Assertion. Why: No rename has collided yet, and a real group header's rename merges instead of blocking, so this alert only has its empty state to check here. How: This checks the region holds no text.
	await expect( staLoc ).toBeEmpty(); // What: Empty Status Assertion. Why: No rename is pending yet. How: This checks the region holds no text.

	await curPagObj.locator( '[data-element-name-hook~="ediRaiBut"], [data-element-name-hook~="fooEdiBut"]' ).first().click(); // What: Edit Open Call. Why: A group's name only becomes a rename button in Edit Mode. How: This opens Edit Mode.


	const othNamStr = ( await curPagObj.locator( '[data-element-name-hook~="groNamBut"]' ).nth( 1 ).textContent() )!.trim(); // What: Other Name String. Why: The rename has to collide with a group that already exists. How: This reads the second group's name from its rename button. // What: Non-Null Note. Why: A button's text content is never null. How: The ! tells TypeScript it is a string.


	await curPagObj.locator( '[data-element-name-hook~="groNamBut"]' ).first().click(); // What: Rename Open Call. Why: Renaming happens in the field. How: This opens it.

	await curPagObj.locator( '[data-element-name-hook~="groNamInp"]' ).fill( othNamStr ); // What: Name Fill Call. Why: The name matches another group. How: This types it.

	await curPagObj.locator( '[data-element-name-hook~="groNamInp"]' ).press( 'Enter' ); // What: Rename Commit Call. Why: Enter commits the rename, which stages the merge prompt. How: This presses it.

	await expect( staLoc ).toHaveAttribute( 'role', 'status' ); // What: Status Role Assertion. Why: The prompt has to be announced politely. How: This checks the region's role.
	await expect( staLoc ).toContainText( 'already exists' );   // What: Merge Prompt Assertion. Why: The staged merge must reach the region that was in the page all along. How: This checks the region holds the prompt.


} );



test( 'a confirmed Today group merge is announced and focus lands on the other group\u2019s rename button', async ( { page : curPagObj } ) => { // What: Groups Merged Test. Why: The merged group and its "Merge" button go away, so the result has to be announced and focus must not fall to the page. How: This renames the first group to the second's name in Edit Mode, presses "Merge" from the keyboard, and checks the shared region and the rename button.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The group headers live on the Today tab, which opens first. How: This loads the backup and opens the app.



	await curPagObj.locator( '[data-element-name-hook~="ediRaiBut"], [data-element-name-hook~="fooEdiBut"]' ).first().click(); // What: Edit Open Call. Why: A group's name only becomes a rename button in Edit Mode. How: This opens Edit Mode.


	const namButLoc = curPagObj.locator( '[data-element-name-hook~="groNamBut"]' ); // What: Name Button Locator. Why: Each group's rename button holds its name. How: This finds them.
	const othNamStr = ( await namButLoc.nth( 1 ).textContent() )!.trim();           // What: Other Name String. Why: The rename has to collide with a group that already exists. How: This reads the second group's name from its rename button. // What: Non-Null Note. Why: A button's text content is never null. How: The ! tells TypeScript it is a string.


	await namButLoc.first().click(); // What: Rename Open Call. Why: Renaming happens in the field. How: This opens it.

	await curPagObj.locator( '[data-element-name-hook~="groNamInp"]' ).fill( othNamStr ); // What: Name Fill Call. Why: The name matches another group. How: This types it.

	await curPagObj.locator( '[data-element-name-hook~="groNamInp"]' ).press( 'Enter' ); // What: Rename Commit Call. Why: Enter commits the rename, which stages the merge prompt. How: This presses it.

	await curPagObj.getByRole( 'button', { exact : true, name : 'Merge' } ).press( 'Enter' ); // What: Merge Press Call. Why: This is the confirmed merge under test. How: This presses Enter on "Merge".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Groups merged.' ); // What: Merged Announcement Assertion. Why: A screen-reader user must hear the merge worked. How: This checks the shared region holds the note.

	await expect( namButLoc.filter( { hasText : othNamStr } ) ).toBeFocused(); // What: Rename Focus Assertion. Why: Focus moves to the group the other merged into. How: This checks its rename button holds it.


} );



test( 'a skipped Today item is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Item Skipped Test. Why: A skipped card goes away, so the result has to be announced. How: This presses the first card's "Skip" from the keyboard and checks the shared region.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The cards live on the Today tab, which opens first. How: This loads the backup and opens the app.


	await curPagObj.locator( `${ ENT_CAR_STR } [aria-label="Skip"]:not( :disabled )` ).first().press( 'Enter' ); // What: Skip Press Call. Why: A keyboard user skips the card. How: This presses Enter on "Skip".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Item skipped.' ); // What: Skipped Announcement Assertion. Why: A screen-reader user must hear the skip worked. How: This checks the shared region holds the note.


} );



test( 'a deleted Today item is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Today Item Deleted Test. Why: A confirmed delete removes the card with the focused "Delete", so the result has to be announced. How: This opens a card's item editor, confirms its delete from the keyboard, and checks the shared region and where focus lands.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The cards live on the Today tab, which opens first. How: This loads the backup and opens the app.


	await curPagObj.locator( `${ ENT_CAR_STR } [aria-label="Edit"]:not( :disabled )` ).first().press( 'Enter' ); // What: Editor Open Call. Why: The delete lives in the card's editor. How: This presses Enter on "Edit".


	const delButLoc = curPagObj.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Button Locator. Why: The editor's footer holds the delete and its confirm. How: This finds the button.


	await conDelFun( curPagObj, delButLoc ); // What: Delete Confirm Call. Why: This is the confirmed delete under test. How: This presses the footer's button and the confirm's own.

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Item deleted.' ); // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared region holds the note.

	await expect( curPagObj.locator( ':focus' ) ).toHaveAttribute( 'aria-label', 'Edit' ); // What: Focus Assertion. Why: Focus must not fall to the page. How: This checks a neighboring card's "Edit" button holds it.


} );



test( "a Data tab conditional editor's name alert region is in the page and empty, and holds the message once a duplicate name is typed", async ( { page : curPagObj } ) => { // What: Conditional Editor Alert Test. Why: A live region added at the moment it speaks is often missed. How: This opens the first conditional's row, checks the region, then types another conditional's name and checks the region holds the message.


	const conSecLoc = await odcCarFun( curPagObj );                             // What: Conditional Section Locator. Why: The steps that act on a row work inside the Conditionals card. How: This opens the Data tab and the Conditionals card and finds it.
	const othNamStr = ( await reaStaFun( curPagObj ) )!.conditionals[ 1 ].name; // What: Other Name String. Why: The typed name has to collide with a conditional that is already saved. How: This reads the second conditional's name from the saved state. // What: Non-Null Note. Why: The backup is loaded and saved before the card opens. How: The ! tells TypeScript the state exists.


	await conSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click(); // What: Row Open Call. Why: The editor holds the alert region. How: This opens the first conditional's row.


	const aleLoc = conSecLoc.locator( '[class*="namErrPar"]' ); // What: Alert Locator. Why: The editor's name error is its only paragraph of that class. How: This finds it by its class.


	await expect( aleLoc ).toHaveAttribute( 'role', 'alert' ); // What: Alert Role Assertion. Why: A refused name is an error. How: This checks the region's role.
	await expect( aleLoc ).toBeEmpty();                        // What: Empty Alert Assertion. Why: No name has collided yet. How: This checks the region holds no text.

	await conSecLoc.locator( '[data-element-name-hook~="rowNamInp"]' ).first().fill( othNamStr ); // What: Name Fill Call. Why: The name matches another conditional. How: This types it.

	await expect( aleLoc ).toContainText( 'already exists' ); // What: Duplicate Message Assertion. Why: The error must reach the region that was in the page all along. How: This checks the region holds the message.


} );



test( "the picker form's new conditional name alert region is in the page and empty, and holds the message once a duplicate name is typed", async ( { page : curPagObj } ) => { // What: Form Conditional Alert Test. Why: A live region added at the moment it speaks is often missed. How: This opens the new-conditional editor in the picker form, checks the region, then types a saved conditional's name and checks the region holds the message.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The form lives there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	const othNamStr = ( await reaStaFun( curPagObj ) )!.conditionals[ 0 ].name; // What: Other Name String. Why: The typed name has to collide with a conditional that is already saved. How: This reads the first conditional's name from the saved state. // What: Non-Null Note. Why: The backup is loaded and saved before the tab opens. How: The ! tells TypeScript the state exists.


	await curPagObj.locator( '[data-element-name-hook~="picAddBut"]' ).first().click();                                                 // What: Form Open Call. Why: The editor lives in the open form. How: This presses the first "Add New Picker" tab.
	await curPagObj.getByRole( 'switch', { name : /conditional/i } ).first().click();                                                   // What: Attach Switch Click. Why: The conditional rail opens from the attach switch. How: This turns the first conditional switch on.
	await curPagObj.locator( '[data-element-name-hook~="conRaiDiv"]' ).getByRole( 'button', { name : 'Add New Conditional' } ).click(); // What: New Conditional Click. Why: The name field opens from the new-conditional pill. How: This presses it.


	const aleLoc = curPagObj.locator( '[class*="forErrPar"]' ); // What: Alert Locator. Why: The editor's name error is its only paragraph of that class. How: This finds it by its class.


	await expect( aleLoc ).toHaveAttribute( 'role', 'alert' ); // What: Alert Role Assertion. Why: A refused name is an error. How: This checks the region's role.
	await expect( aleLoc ).toBeEmpty();                        // What: Empty Alert Assertion. Why: No name has collided yet. How: This checks the region holds no text.

	await curPagObj.locator( 'input[id^="conNamInp--"]' ).fill( othNamStr ); // What: Name Fill Call. Why: The name matches a saved conditional. How: This types it.

	await expect( aleLoc ).toContainText( 'already exists' ); // What: Duplicate Message Assertion. Why: The error must reach the region that was in the page all along. How: This checks the region holds the message.


} );



test( 'a created picker is announced and focus moves to its heading', async ( { page : curPagObj } ) => { // What: Picker Created Test. Why: The create form disappears on save, so the result has to be announced and focus has to land on what replaces it. How: This creates a picker on the Pickers tab and checks the shared region and the focus.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The form lives there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	await crePicFun( curPagObj, 'Announced Picker', [ 'Announced Item A', 'Announced Item B' ] ); // What: Picker Create Call. Why: A created picker is what gets announced. How: This fills the form, adds two items, and creates it.

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Picker created.' );           // What: Created Announcement Assertion. Why: The shared region announces the create. How: This checks it holds the note.
	await expect( curPagObj.locator( '[data-element-name-hook~="picTitHea"]' ) ).toBeFocused(); // What: Heading Focus Assertion. Why: Focus never falls to the page as the form closes. How: This checks the new picker's heading holds it.


} );



test( 'a saved picker edit is announced and focus moves to its heading', async ( { page : curPagObj } ) => { // What: Picker Saved Test. Why: The edit form disappears on save, so the result has to be announced and focus has to land on what replaces it. How: This saves an edit on the Pickers tab and checks the shared region and the focus.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The edit button lives there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	await curPagObj.locator( '[data-element-name-hook~="picEdiBut"]' ).click();                                                        // What: Edit Open Call. Why: The edit form opens from the picker's own button. How: This presses it.
	await curPagObj.locator( '[data-element-name-hook~="forActDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Edit Save Click Call. Why: Saving closes the form. How: This presses "Save" with the details as they were.

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Picker saved.' );             // What: Saved Announcement Assertion. Why: The shared region announces the save. How: This checks it holds the note.
	await expect( curPagObj.locator( '[data-element-name-hook~="picTitHea"]' ) ).toBeFocused(); // What: Heading Focus Assertion. Why: Focus never falls to the page as the form closes. How: This checks the picker's heading holds it.


} );



test( 'a created Data tab picker is announced and focus moves to its card', async ( { page : curPagObj } ) => { // What: Data Picker Created Test. Why: The draft's controls disappear on save, so the result has to be announced and focus has to land on what replaces them. How: This saves a draft on the Data tab and checks the shared region and the focus.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The draft lives there. How: This loads the backup, opens the app, and switches to the Data tab.



	// #region Draft Create Steps

	await curPagObj.locator( '[data-element-name-hook~="datCreBut"]' ).click(); // What: Draft Open Call. Why: The draft opens from "Create Picker". How: This presses it.


	const draCarLoc = curPagObj.locator( '[data-picker-row-identifier]:has( [data-element-name-hook~="basNamInp"] )' ); // What: Draft Card Locator. Why: The steps after the draft opens work inside the draft's own card. How: This finds the card holding the name field.


	await draCarLoc.locator( '[data-element-name-hook~="basNamInp"]' ).fill( 'Announced Draft' ); // What: Name Fill Call. Why: A picker needs a name. How: This types one.

	await draCarLoc.locator( '[data-element-name-hook~="groPilBut"]' ).first().click();                                                     // What: Group Choice Call. Why: A picker needs a group before its items. How: This picks the first existing group.
	await draCarLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Add Items' } ).click(); // What: Add Items Click Call. Why: The Items section has to open before a draft can save. How: This presses "Add Items".

	await addIteFun( curPagObj, draCarLoc, 'rowAddBut', [ 'Draft Item A', 'Draft Item B' ] ); // What: Item Add Call. Why: A draft needs two items. How: This adds each in turn through the draft's rows.

	await draCarLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Draft Save Click Call. Why: "Save" creates the picker. How: This presses it.

	// #endregion Draft Create Steps



	// #region Draft Create Checks

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Picker created.' );                                                     // What: Created Announcement Assertion. Why: The shared region announces the create. How: This checks it holds the note.
	await expect( curPagObj.locator( '[data-element-name-hook~="catHeaBut"]' ).filter( { hasText : 'Announced Draft' } ) ).toBeFocused(); // What: Card Focus Assertion. Why: Focus never falls to the page as the draft closes. How: This checks the new card's header button holds it.

	// #endregion Draft Create Checks


} );



test( 'an added holiday is announced and focus moves to the name field', async ( { page : curPagObj } ) => { // What: Holiday Added Test. Why: Adding a holiday disables the focused "Add" button, so the result has to be announced and focus has to move on. How: This adds a holiday on the Settings tab and checks the shared region and the focus.


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The holiday form lives there. How: This loads the backup, opens the app, and switches to the Settings tab.



	await subHolFun( curPagObj, 'Announced Holiday', '2026-11-03' ); // What: Holiday Submit Call. Why: The note shows once a holiday is added. How: This names, dates, and adds one.

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Added Announced Holiday.' ); // What: Added Announcement Assertion. Why: The shared region announces the holiday. How: This checks it holds the note.
	await expect( curPagObj.locator( HOL_NAM_STR ) ).toBeFocused();                            // What: Name Focus Assertion. Why: Focus never falls to the page as the "Add" button disables. How: This checks the name field holds it.


} );



test( 'a copied address is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Address Copied Test. Why: The button's label swap to "Copied" isn't announced while the button holds focus. How: This fails a send, copies the address with the clipboard faked, and checks the shared region.


	await opeForFun( curPagObj ); // What: Form Open Call. Why: The copy button shows after a failed send. How: This opens the form.


	await curPagObj.evaluate( () => { // What: Clipboard Fake Call. Why: The copy has to succeed for the note to show, whatever the engine's clipboard permissions. How: This replaces the page's clipboard with an object whose write always succeeds.


		Object.defineProperty( navigator, 'clipboard', { // What: Clipboard Define Call. Why: The app writes the address through this call. How: This swaps in the fake.


			configurable : true,                                   // What: Configurable Boolean. Why: The fake has to replace the browser's own clipboard property. How: This lets the definition overwrite it.
			value        : { writeText : () => Promise.resolve() } // What: Value Object. Why: The copy only needs a write that succeeds. How: This holds a writeText that resolves at once.


		} );


	} );



	await senFilFun( curPagObj, 0 ); // What: Failed Send Call. Why: The copy button only shows beside the fallback note. How: This sends with the connection dropped.

	await curPagObj.getByRole( 'button', { exact : true, name : 'Copy address' } ).click(); // What: Copy Click Call. Why: The copy is what gets announced. How: This presses the button.

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Address copied.' );                 // What: Copied Announcement Assertion. Why: The shared region announces the copy. How: This checks it holds the note.
	await expect( curPagObj.getByRole( 'button', { exact : true, name : 'Copied' } ) ).toBeFocused(); // What: Copy Focus Assertion. Why: Focus stays on the button whose label changed. How: This checks it still holds focus.


} );



test( 'a deleted Data tab reminder is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Reminder Deleted Test. Why: A confirmed delete removes the row with the focused "Delete", so the result has to be announced. How: This opens the first reminder's row, confirms its delete from the keyboard, and checks the shared region holds the note.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The Reminders section lives there. How: This loads the backup, opens the app, and switches to the Data tab.



	const remSecLoc = await remCarFun( curPagObj, 'Items' ); // What: Reminder Section Locator. Why: The steps that act on a row work inside the Reminders card. How: This opens the card and the named section, then hands the card back.



	await remSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click(); // What: Row Open Call. Why: The editor holds the delete. How: This opens the first reminder's row.


	const delButLoc = remSecLoc.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Button Locator. Why: The footer's "Delete" opens the confirm, whose own "Delete" removes the reminder. How: This finds the button.


	await conDelFun( curPagObj, delButLoc ); // What: Delete Confirm Call. Why: The footer's "Delete" opens the confirm, whose own "Delete" sits where the footer's did and removes the row. How: This focuses and presses each of the two buttons from the keyboard.

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Reminder deleted.' );                 // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared region holds the note.
	await expect( remSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first() ).toBeFocused(); // What: Next Row Focus Assertion. Why: The deleted row left the page, so focus lands on the next row's header button, which is now the first. How: This checks that button holds it.


} );



test( 'a saved Data tab reminder is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Reminder Saved Test. Why: "Save" closes the row with the focused button, so the result has to be announced. How: This opens the first reminder's row and presses its "Save", then checks the shared region.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The Reminders section lives there. How: This loads the backup, opens the app, and switches to the Data tab.



	const remSecLoc = await remCarFun( curPagObj, 'Items' ); // What: Reminder Section Locator. Why: The steps that act on a row work inside the Reminders card. How: This opens the card and the named section, then hands the card back.



	await remSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click();                                                // What: Row Open Call. Why: The editor holds the "Save". How: This opens the first reminder's row.
	await remSecLoc.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: This is the commit under test. How: This presses the footer's "Save".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Reminder saved.' );                   // What: Saved Announcement Assertion. Why: A screen-reader user must hear the save worked. How: This checks the shared region holds the note.
	await expect( remSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first() ).toBeFocused(); // What: Row Button Focus Assertion. Why: Focus never falls to the page as the saved row closes. How: This checks the closed row's button holds focus.


} );



test( 'a saved Data tab conditional is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Conditional Saved Test. Why: "Save" closes the row with the focused button, so the result has to be announced. How: This opens the first conditional's row and presses its "Save", then checks the shared region.


	const conSecLoc = await odcCarFun( curPagObj ); // What: Conditional Section Locator. Why: The steps that act on a row work inside the Conditionals card. How: This opens the Data tab and the Conditionals card and finds it.



	await conSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click();                                                // What: Row Open Call. Why: The editor holds the "Save". How: This opens the first conditional's row.
	await conSecLoc.locator( '[data-element-name-hook~="conFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: This is the commit under test. How: This presses the footer's "Save".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Conditional saved.' );                // What: Saved Announcement Assertion. Why: A screen-reader user must hear the save worked. How: This checks the shared region holds the note.
	await expect( conSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first() ).toBeFocused(); // What: Row Button Focus Assertion. Why: Focus never falls to the page as the saved row closes. How: This checks the closed row's button holds focus.


} );



test( "a saved Data tab picker's Controls section is announced through the shared live region", async ( { page : curPagObj } ) => { // What: Picker Controls Saved Test. Why: "Save" closes Controls with the focused button, so the result has to be announced. How: This opens the first picker card's Controls and presses its "Save", then checks the shared region.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The pickers live there. How: This loads the backup, opens the app, and switches to the Data tab.



	const picCarLoc = picCarFun( curPagObj ); // What: Picker Card Locator. Why: The steps that act on a row work inside one picker's own card. How: This finds the first picker card.


	await opeCarFun( picCarLoc ); // What: Card Open Call. Why: The card's disclosures sit inside it once it's open. How: This opens it when closed.

	await opeDisFun( picCarLoc.locator( '[data-element-name-hook~="catTogBut"]' ).nth( 0 ) ); // What: Controls Open Call. Why: The "Save" lives in Controls. How: This opens the first disclosure, Controls, when it reads closed.



	await picCarLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: This is the commit under test. How: This presses the footer's "Save".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Picker saved.' );                      // What: Saved Announcement Assertion. Why: A screen-reader user must hear the save worked. How: This checks the shared region holds the note.
	await expect( picCarLoc.locator( '[data-element-name-hook~="catTogBut"]' ).nth( 0 ) ).toBeFocused(); // What: Controls Toggle Focus Assertion. Why: Focus never falls to the page as the saved Controls closes. How: This checks the Controls toggle holds focus.


} );



test( 'a saved Data tab item is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Item Saved Test. Why: "Save" closes the row with the focused button, so the result has to be announced. How: This opens the first picker card's first item row and presses its "Save", then checks the shared region.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The Items live there. How: This loads the backup, opens the app, and switches to the Data tab.



	const picCarLoc = picCarFun( curPagObj ); // What: Picker Card Locator. Why: The steps that act on a row work inside one picker's own card. How: This finds the first picker card.


	await opeCasFun( picCarLoc, 'Items' ); // What: Card Section Open Call. Why: A closed card and section hide the rows a step needs. How: This opens the card when closed, then the named section when closed.



	await picCarLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click();                                                // What: Row Open Call. Why: The editor holds the "Save". How: This opens the first item's row.
	await picCarLoc.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: This is the commit under test. How: This presses the footer's "Save".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Item saved.' );                       // What: Saved Announcement Assertion. Why: A screen-reader user must hear the save worked. How: This checks the shared region holds the note.
	await expect( picCarLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first() ).toBeFocused(); // What: Row Button Focus Assertion. Why: Focus never falls to the page as the saved row closes. How: This checks the closed row's button holds focus.


} );



test( 'a deleted Data tab item is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Item Deleted Test. Why: A confirmed delete removes the row with the focused "Delete", so the result has to be announced. How: This opens the first picker card's first item row, confirms its delete from the keyboard, and checks the shared region holds the note.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The Items live there. How: This loads the backup, opens the app, and switches to the Data tab.



	const picCarLoc = picCarFun( curPagObj ); // What: Picker Card Locator. Why: The steps that act on a row work inside one picker's own card. How: This finds the first picker card.


	await opeCasFun( picCarLoc, 'Items' ); // What: Card Section Open Call. Why: A closed card and section hide the rows a step needs. How: This opens the card when closed, then the named section when closed.



	await picCarLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click(); // What: Row Open Call. Why: The editor holds the delete. How: This opens the first item's row.


	const delButLoc = picCarLoc.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Button Locator. Why: The footer's "Delete" opens the confirm, whose own "Delete" removes the item. How: This finds the button.


	await conDelFun( curPagObj, delButLoc ); // What: Delete Confirm Call. Why: The footer's "Delete" opens the confirm, whose own "Delete" sits where the footer's did and removes the row. How: This focuses and presses each of the two buttons from the keyboard.

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Item deleted.' ); // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared region holds the note.


} );



test( 'a deleted Data tab conditional is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Conditional Deleted Test. Why: A confirmed delete removes the row with the focused "Delete", so the result has to be announced. How: This opens the first conditional's row, confirms its delete from the keyboard, and checks the shared region holds the note.


	const conSecLoc = await odcCarFun( curPagObj ); // What: Conditional Section Locator. Why: The steps that act on a row work inside the Conditionals card. How: This opens the Data tab and the Conditionals card and finds it.



	await conSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click(); // What: Row Open Call. Why: The editor holds the delete. How: This opens the first conditional's row.


	const delButLoc = conSecLoc.locator( '[data-element-name-hook~="conFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ); // What: Delete Button Locator. Why: The footer's "Delete" opens the confirm, whose own "Delete" removes the conditional. How: This finds the button.


	await conDelFun( curPagObj, delButLoc ); // What: Delete Confirm Call. Why: The footer's "Delete" opens the confirm, whose own "Delete" sits where the footer's did and removes the row. How: This focuses and presses each of the two buttons from the keyboard.

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Conditional deleted.' ); // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared region holds the note.


} );



test( 'a saved Data tab Reminders Controls matrix is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Reminders Settings Saved Test. Why: "Save" closes the Controls body with the focused button, so the result has to be announced. How: This opens the Reminders card's Controls and presses its "Save", then checks the shared region.


	await opeTabFun( curPagObj, 'data' ); // What: Data Tab Open Call. Why: The Reminders section lives there. How: This loads the backup, opens the app, and switches to the Data tab.



	const remSecLoc = await remCarFun( curPagObj, 'Controls' ); // What: Reminder Section Locator. Why: The steps that act on a row work inside the Reminders card. How: This opens the card and the named section, then hands the card back.



	await remSecLoc.getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: This is the commit under test. How: This presses the matrix's "Save".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Reminders settings saved.' );                                    // What: Saved Announcement Assertion. Why: A screen-reader user must hear the save worked. How: This checks the shared region holds the note.
	await expect( remSecLoc.locator( '[data-element-name-hook~="catTogBut"]' ).filter( { hasText : 'Controls' } ) ).toBeFocused(); // What: Controls Toggle Focus Assertion. Why: Focus never falls to the page as the saved Controls body closes. How: This checks the Controls toggle holds focus.


} );



test( 'a saved Today reminder is announced and focus returns to its "Edit reminder" button', async ( { page : curPagObj } ) => { // What: Today Reminder Saved Test. Why: "Save" closes the card's editor with the focused button, so the result has to be announced and focus must not fall to the page. How: This adds a reminder, opens its editor from the keyboard, presses "Save" from the keyboard, and checks the shared region and the card's "Edit reminder" button.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Reminders list lives on the Today tab, which opens first. How: This loads the backup and opens the app.

	await addRemFun( curPagObj, 'Save Reminder' ); // What: Reminder Add Call. Why: The card appears once the reminder is added. How: This adds the reminder through the quick-add form.


	const remCarLoc = curPagObj.locator( '[data-element-name-hook~="remCarArt"]' ).filter( { hasText : 'Save Reminder' } ); // What: Reminder Card Locator. Why: The editor opens from this one card's own buttons. How: This finds the card by the new reminder's name.
	const ediButLoc = remCarLoc.getByRole( 'button', { name : 'Edit reminder' } );                                          // What: Edit Button Locator. Why: Focus must return to the button that opened the editor. How: This finds the card's "Edit reminder" button.


	await ediButLoc.focus();                   // What: Edit Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Edit Press Call. Why: The editor opens from the button. How: This presses Enter on it.

	await curPagObj.locator( '[data-element-name-hook~="ediFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).focus(); // What: Save Focus Call. Why: A keyboard user reaches "Save" by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' );                                                                                         // What: Save Press Call. Why: "Save" commits the draft and closes the editor. How: This presses Enter on it.

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Reminder saved.' ); // What: Saved Announcement Assertion. Why: A screen-reader user must hear the save worked. How: This checks the shared region holds the note.
	await expect( ediButLoc ).toBeFocused();                                          // What: Edit Focus Assertion. Why: The editor left the page, so focus returns to the button that opened it. How: This checks the card's "Edit reminder" button holds it.


} );



test( 'a saved Pickers tab pool item is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Pool Item Saved Test. Why: "Save" closes the pool row's editor with the focused button, so the result has to be announced. How: This opens the first pool item's editor and presses its "Save", then checks the shared region.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The pool lives there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	await curPagObj.locator( POO_EDI_STR ).first().click();                             // What: Editor Open Call. Why: The editor holds the "Save". How: This opens the first pool item's editor.
	await curPagObj.locator( '[data-element-name-hook~="iteSavBut"]' ).first().click(); // What: Save Click Call. Why: This is the commit under test. How: This presses "Save".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Item saved.' ); // What: Saved Announcement Assertion. Why: A screen-reader user must hear the save worked. How: This checks the shared region holds the note.
	await expect( curPagObj.locator( POO_EDI_STR ).first() ).toBeFocused();       // What: Pool Edit Focus Assertion. Why: The saved editor left the page, so focus returns to the row's "Edit" button that opened it. How: This checks the first pool item's "Edit" button holds it.


} );



test( 'a saved new Pickers tab pool item is announced through the shared live region', async ( { page : curPagObj } ) => { // What: New Pool Item Saved Test. Why: "Save" closes a new item's editor with the focused button, so the result has to be announced. How: This adds an item to the pool and presses its "Save", then checks the shared region.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The pool lives there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	await curPagObj.locator( '[data-element-name-hook~="iteAddBut"]' ).click(); // What: Item Add Call. Why: A new item starts from the add button. How: This opens a new row.

	await curPagObj.locator( '[data-element-name-hook~="rowNamInp"]' ).last().fill( 'Announced New Item' ); // What: Item Name Call. Why: A new item needs a name. How: This types it.

	await curPagObj.locator( '[data-element-name-hook~="iteSavBut"]' ).last().click(); // What: Item Save Call. Why: This is the commit under test. How: This presses "Save".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Item saved.' );               // What: Saved Announcement Assertion. Why: A screen-reader user must hear the save worked. How: This checks the shared region holds the note.
	await expect( curPagObj.locator( '[data-element-name-hook~="iteAddBut"]' ) ).toBeFocused(); // What: Add Focus Assertion. Why: The saved editor left the page, so focus lands on the "Add Item" button that took its slot back. How: This checks that button holds it.


} );



test( "a saved new item in the picker form's pool is announced through the shared live region", async ( { page : curPagObj } ) => { // What: Form Item Saved Test. Why: "Save" closes a new item's editor in the create form with the focused button, so the result has to be announced. How: This opens the create form's Items step, adds an item, and checks the shared region.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The form lives there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	await curPagObj.locator( '[data-element-name-hook~="picAddBut"]' ).click(); // What: Form Open Call. Why: New pickers start from "Add New Picker". How: This opens the form.

	await curPagObj.locator( '#picNamInp' ).fill( 'Announced Form Picker' ); // What: Name Fill Call. Why: The form needs a name before the Items step. How: This types it.

	await curPagObj.locator( '[data-element-name-hook~="forGroDiv"] button' ).first().click();                 // What: Group Choice Call. Why: The form needs a group before the Items step. How: This picks the first group.
	await curPagObj.locator( '[data-element-name-hook~="modOptLab"][data-mode-option-key="random"]' ).click(); // What: Mode Choice Call. Why: The form needs a mode before the Items step. How: This picks "Truly Random".
	await curPagObj.locator( '[data-element-name-hook~="forNexBut"]' ).click();                                // What: Next Click Call. Why: Items come on the second step. How: This moves on.

	await addIteFun( curPagObj, curPagObj, 'iteAddBut', [ 'Announced Form Item' ] ); // What: Item Add Call. Why: The saved item is what gets announced. How: This adds it through the form's row and presses its "Save".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Item saved.' );               // What: Saved Announcement Assertion. Why: A screen-reader user must hear the save worked. How: This checks the shared region holds the note.
	await expect( curPagObj.locator( '[data-element-name-hook~="iteAddBut"]' ) ).toBeFocused(); // What: Add Focus Assertion. Why: The saved editor left the page, so focus lands on the "Add Item" button that took its slot back. How: This checks that button holds it.


} );



test( 'a deleted Pickers tab pool item is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Pool Item Deleted Test. Why: A confirmed delete removes the row with the focused "Delete", so the result has to be announced. How: This confirms the first pool item's delete from the keyboard and checks the shared region and the focus.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The pool lives there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	const pooDelLoc = curPagObj.locator( '[data-element-name-hook~="pooIteDiv"] [aria-label^="Delete "]' ); // What: Pool Delete Locator. Why: Each row's delete button is named for its item. How: This finds every row's "Delete" button.


	const secLabStr = ( await pooDelLoc.nth( 1 ).getAttribute( 'aria-label' ) )!; // What: Second Label String. Why: The next row takes the deleted row's place. How: This reads the second row's delete name. // What: Non-Null Note. Why: The locator only matches buttons that carry it. How: The ! tells TypeScript it is set.


	await pooDelLoc.first().press( 'Enter' );                                                                                                     // What: Delete Press Call. Why: A keyboard user opens the confirm. How: This presses Enter on the first row's "Delete".
	await curPagObj.locator( '[data-element-name-hook~="pooIteDiv"]' ).getByRole( 'button', { exact : true, name : 'Delete' } ).press( 'Enter' ); // What: Confirm Press Call. Why: This is the confirmed delete. How: This presses Enter on the confirm's "Delete".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Item deleted.' );                                           // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared region holds the note.
	await expect( curPagObj.locator( `[data-element-name-hook~="pooIteDiv"] [aria-label="${ secLabStr }"]` ) ).toBeFocused(); // What: Next Focus Assertion. Why: The removed row took its confirm with it, so focus lands on the next row's "Delete". How: This checks that button holds it.


} );



test( "a deleted item in the picker form's pool is announced through the shared live region", async ( { page : curPagObj } ) => { // What: Form Item Deleted Test. Why: A confirmed delete removes the create form's row with the focused "Delete", so the result has to be announced. How: This adds three items in the create form's Items step, confirms the first one's delete from the keyboard, and checks the shared region and the focus.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The form lives there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	await curPagObj.locator( '[data-element-name-hook~="picAddBut"]' ).click(); // What: Form Open Call. Why: New pickers start from "Add New Picker". How: This opens the form.

	await curPagObj.locator( '#picNamInp' ).fill( 'Announced Form Picker' ); // What: Name Fill Call. Why: The form needs a name before the Items step. How: This types it.

	await curPagObj.locator( '[data-element-name-hook~="forGroDiv"] button' ).first().click();                 // What: Group Choice Call. Why: The form needs a group before the Items step. How: This picks the first group.
	await curPagObj.locator( '[data-element-name-hook~="modOptLab"][data-mode-option-key="random"]' ).click(); // What: Mode Choice Call. Why: The form needs a mode before the Items step. How: This picks "Truly Random".
	await curPagObj.locator( '[data-element-name-hook~="forNexBut"]' ).click();                                // What: Next Click Call. Why: Items come on the second step. How: This moves on.

	await addIteFun( curPagObj, curPagObj, 'iteAddBut', [ 'Gone Item', 'Next Item', 'Last Item' ] ); // What: Items Add Call. Why: A delete is offered only above the two item floor. How: This adds each through the form's row and presses its "Save".

	await curPagObj.getByRole( 'button', { exact : true, name : 'Delete Gone Item' } ).press( 'Enter' ); // What: Delete Press Call. Why: A keyboard user opens the confirm. How: This presses Enter on the row's "Delete".
	await curPagObj.getByRole( 'button', { exact : true, name : 'Delete' } ).press( 'Enter' );           // What: Confirm Press Call. Why: This is the confirmed delete. How: This presses Enter on the confirm's "Delete".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Item deleted.' );                           // What: Deleted Announcement Assertion. Why: A screen-reader user must hear the delete worked. How: This checks the shared region holds the note.
	await expect( curPagObj.getByRole( 'button', { exact : true, name : 'Edit Next Item' } ) ).toBeFocused(); // What: Edit Focus Assertion. Why: Two items remain, so the next row's "Delete" gives way to a tip and focus lands on its "Edit". How: This checks that button holds it.


} );



test( 'a settled pick\u2019s "Send to Today" is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Pick Sent Test. Why: The sent confirmation is only drawn on the stage, so the result has to be announced. How: This runs a pick, sends it from the keyboard, and checks the shared region and the focus.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The pickers live there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	const oneButLoc = curPagObj.locator( '[data-element-name-hook~="picOneBut"]' ); // What: One Button Locator. Why: A run starts from it and focus returns to it. How: This finds "Pick One".
	const senButLoc = curPagObj.locator( '[data-element-name-hook~="picSenBut"]' ); // What: Send Button Locator. Why: A settled pick is sent with it. How: This finds "Send to Today".


	await oneButLoc.press( 'Enter' ); // What: Pick Press Call. Why: A keyboard user runs the picker. How: This presses Enter on it.

	await expect( senButLoc ).toBeFocused( { timeout : 15000 } ); // What: Settled Focus Assertion. Why: The send is offered once the run settles. How: This waits for "Send to Today" to hold focus.

	await senButLoc.press( 'Enter' ); // What: Send Press Call. Why: This is the send under test. How: This presses Enter on it.

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Added to Today.' ); // What: Added Announcement Assertion. Why: A screen-reader user must hear the send worked. How: This checks the shared region holds the note.
	await expect( oneButLoc ).toBeFocused( { timeout : 15000 } );                     // What: Sent Focus Assertion. Why: "Pick One" returns after the sent phase. How: This waits for it to hold focus.


} );



test( 'a pool row\u2019s "Send to Today" is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Row Sent Test. Why: A sent row only swaps its button for a checkmark, so the result has to be announced. How: This sends a pool item from the keyboard and checks the shared region and the focus.


	await opeTabFun( curPagObj, 'picker' ); // What: Pickers Tab Open Call. Why: The pool lives there. How: This loads the backup, opens the app, and switches to the Pickers tab.



	const senRowLoc = curPagObj.locator( '[data-element-name-hook~="pooIteDiv"] button[aria-label^="Send "]' ).first(); // What: Send Row Locator. Why: The send works on a pool item not yet on Today. How: This finds the first one.
	const senLabStr = ( await senRowLoc.getAttribute( 'aria-label' ) )!;                                                // What: Send Label String. Why: The row's "Edit" is named after the same item. How: This reads the button's name. // What: Non-Null Note. Why: The locator only matches buttons that carry it. How: The ! tells TypeScript it is set.
	const iteNamStr = senLabStr.slice( 'Send '.length, -' to Today'.length );                                           // What: Item Name String. Why: The "Edit" button is found by the name. How: This cuts the item's name out.


	await senRowLoc.press( 'Enter' ); // What: Row Send Press Call. Why: This is the send under test. How: This presses Enter on it.

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Added to Today.' );                              // What: Added Announcement Assertion. Why: A screen-reader user must hear the send worked. How: This checks the shared region holds the note.
	await expect( curPagObj.getByRole( 'button', { exact : true, name : `Edit ${ iteNamStr }` } ) ).toBeFocused(); // What: Edit Focus Assertion. Why: The sent button left. How: This checks the row's "Edit" holds focus.


} );



test( 'a saved Today item is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Today Item Saved Test. Why: "Save" closes the card's item editor with the focused button, so the result has to be announced. How: This opens the first editable card's item editor and presses its "Save", then checks the shared region.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The day's cards live on the Today tab, which opens first. How: This loads the backup and opens the app.



	await curPagObj.locator( ENT_CAR_STR ).filter( { has : curPagObj.locator( '[aria-label="Edit"]' ) } ).first().locator( '[aria-label="Edit"]' ).click(); // What: Editor Open Call. Why: The editor holds the "Save". How: This opens the first editable card's item editor.
	await curPagObj.locator( '[data-element-name-hook~="iteSavBut"]' ).first().click();                                                                     // What: Save Click Call. Why: This is the commit under test. How: This presses "Save".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Item saved.' );                                                  // What: Saved Announcement Assertion. Why: A screen-reader user must hear the save worked. How: This checks the shared region holds the note.
	await expect( curPagObj.locator( ENT_CAR_STR ).first().getByRole( 'button', { exact : true, name : 'Edit' } ) ).toBeFocused(); // What: Edit Focus Assertion. Why: The saved editor left the page, so focus returns to the card's "Edit" button that opened it. How: This checks the first item card's "Edit" button holds it.


} );



test( "a reminder editor's visibility region is in the page and empty, and holds the advisory once a schedule hides the reminder today", async ( { page : curPagObj } ) => { // What: Visibility Region Test. Why: A live region added at the moment it speaks is often missed, and the note explaining why a reminder won't show today has to reach screen reader users. How: This opens a reminder's editor, checks its visibility regions are in the page and empty, sets a weekly schedule that skips today, and checks one region holds the advisory, politely.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Reminders list lives on the Today tab, which opens first. How: This loads the backup and opens the app.

	await addRemFun( curPagObj, 'Region Reminder' ); // What: Reminder Add Call. Why: The editor opens from the new reminder's card. How: This adds the reminder through the quick-add form.


	const remCarLoc = curPagObj.locator( '[data-element-name-hook~="remCarArt"]' ).filter( { hasText : 'Region Reminder' } ); // What: Reminder Card Locator. Why: The editor opens from this one card's own buttons. How: This finds the card by the new reminder's name.
	const visRegLoc = curPagObj.locator( VIS_LOC_STR );                                                                       // What: Visibility Region Locator. Why: Every check reads the editor's visibility regions. How: This finds them.
	const adoLocLoc = visRegLoc.filter( { hasText : 'will not show up in your todo list today' } );                           // What: Advisory Locator. Why: The note that holds the advisory is the one under test. How: This keeps the regions holding its sentence.


	await remCarLoc.getByRole( 'button', { name : 'Edit reminder' } ).click(); // What: Editor Open Call. Why: The schedule editor lives in the card's editor. How: This opens it.

	await expect( visRegLoc.first() ).toBeAttached();                        // What: Regions Present Assertion. Why: The regions must be in the page before anything is said. How: This checks at least one is attached.
	await expect( visRegLoc.filter( { hasText : /\S/ } ) ).toHaveCount( 0 ); // What: Regions Empty Assertion. Why: A reminder showing today needs no note. How: This checks no region holds any text.

	await curPagObj.getByRole( 'button', { exact : true, name : 'Weekly' } ).click();  // What: Weekly Choice Call. Why: A weekly schedule can skip today. How: This switches the repeat to weekly.
	await curPagObj.getByRole( 'button', { exact : true, name : 'Tuesday' } ).click(); // What: Tuesday On Call. Why: The reminder must show on another day. How: This adds Tuesday to its days.
	await curPagObj.getByRole( 'button', { exact : true, name : 'Monday' } ).click();  // What: Monday Off Call. Why: The fixture day is a Monday, so dropping it hides the reminder today. How: This removes Monday from its days.

	await expect( adoLocLoc ).toHaveCount( 1 );                         // What: Advisory Present Assertion. Why: The region must hold the message once the schedule hides the reminder. How: This checks exactly one region holds the sentence.
	await expect( adoLocLoc ).toHaveAttribute( 'aria-live', 'polite' ); // What: Advisory Politeness Assertion. Why: A deferred reminder is not urgent enough to interrupt. How: This checks the region is polite.


	await adoLocLoc.locator( 'p' ).evaluate( ( parCurEle ) => parCurEle.setAttribute( 'data-old-note-probe', '' ) ); // What: Old Note Mark Call. Why: A replaced note is told apart from the one it replaces. How: This marks the paragraph now showing.

	await curPagObj.getByRole( 'button', { exact : true, name : 'Wednesday' } ).click(); // What: Wednesday On Call. Why: The reminder needs another day before Tuesday goes. How: This adds Wednesday to its days.
	await curPagObj.getByRole( 'button', { exact : true, name : 'Tuesday' } ).click();   // What: Tuesday Off Call. Why: The next appearance date changes. How: This removes Tuesday from its days.

	await expect( adoLocLoc.locator( 'p' ) ).toHaveCount( 1 );                               // What: One Note Assertion. Why: The new message takes the old one's place. How: This checks one paragraph shows.
	await expect( adoLocLoc.locator( 'p' ) ).not.toHaveAttribute( 'data-old-note-probe' ); // What: Fresh Note Assertion. Why: A changed message arrives as a new paragraph, so its fade plays. How: This checks the mark is gone.


} );



test( 'a skipped Today reminder is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Reminder Skipped Test. Why: A confirmed skip removes the card with the focused "Skip", so the result has to be announced. How: This adds a reminder, confirms its skip from the keyboard, and checks the shared region holds the note.


	await opeFixFun( curPagObj ); // What: Fixture Open Call. Why: The Reminders list lives on the Today tab, which opens first. How: This loads the backup and opens the app.

	await addRemFun( curPagObj, 'Skipped Reminder' ); // What: Reminder Add Call. Why: The card appears once the reminder is added. How: This adds the reminder through the quick-add form.


	const remCarLoc = curPagObj.locator( REM_CAR_STR ).filter( { has : curPagObj.getByRole( 'button', { name : /Skipped Reminder/ } ) } ); // What: Reminder Card Locator. Why: The skip works on the new reminder's own card. How: This finds the real reminder card whose check button names it.


	await remCarLoc.getByRole( 'button', { name : 'Skip reminder' } ).click(); // What: Skip Open Call. Why: "Skip reminder" opens the confirm. How: This presses it.


	const conButLoc = curPagObj.getByRole( 'button', { exact : true, name : 'Confirm' } ); // What: Confirm Button Locator. Why: The confirm sits below the card, outside it, and its "Confirm" is the skip itself. How: This finds the only such button.


	await conButLoc.focus();                   // What: Confirm Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Confirm Press Call. Why: This is the confirmed skip. How: This presses Enter on it.

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Reminder skipped.' ); // What: Skipped Announcement Assertion. Why: A screen-reader user must hear the skip worked. How: This checks the shared region holds the note.


} );



for ( const perAnsStr of [ 'granted', 'denied' ] ) { // What: Notification Answer Loop. Why: A grant and a block have their own announcements. How: This declares one test per answer.


	test( `a ${ perAnsStr } notification prompt is announced through the shared live region`, async ( { page : curPagObj } ) => { // What: Notification Answer Test. Why: Pressing "Enable" swaps the button for a chip, which a screen reader user doesn't hear. How: This fakes an undecided permission that the prompt answers, presses "Enable", and checks the shared region announces the answer and focus lands on the row's label.


		await curPagObj.addInitScript( ( fakAnsStr ) => { // What: Permission Fake Call. Why: The test needs a permission that starts undecided and answers the prompt on cue. How: This replaces the permission with one that starts undecided and takes the prompt's answer.


			let fakPerStr = 'default'; // What: Fake Permission String. Why: The app reads the permission after the prompt settles. How: This starts undecided.


			Object.defineProperty( window.Notification, 'permission', { // What: Permission Define Call. Why: The app reads the permission through this property. How: This returns the fake.


				configurable : true,           // What: Configurable Boolean. Why: The fake has to replace the browser's own permission property. How: This lets the definition overwrite it.
				get          : () => fakPerStr // What: Get Function. Why: The app reads the permission through this getter. How: This returns the fake permission string.


			} );


			Object.defineProperty( window.Notification, 'requestPermission', { // What: Request Define Call. Why: The prompt can't be answered by hand in a test. How: This settles the fake with the answer.


				configurable : true, // What: Configurable Boolean. Why: The fake has to replace the browser's own requestPermission property. How: This lets the definition overwrite it.

				value : () => { // What: Value Function. Why: The prompt can't be answered by hand in a test. How: This records the chosen answer and resolves with it.


					fakPerStr = fakAnsStr; // What: Fake Permission Set. Why: The app reads the permission after the prompt settles. How: This stores the answer the test chose.



					return Promise.resolve( fakAnsStr ); // What: Answer Return. Why: The real prompt resolves with the user's answer. How: This resolves with the chosen answer.


				}


			} );


		}, perAnsStr );



		await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The notify-me row lives there. How: This loads the backup, opens the app, and switches to the Settings tab.



		await curPagObj.getByRole( 'button', { exact : true, name : 'Enable' } ).click(); // What: Enable Click Call. Why: The press raises the prompt. How: This presses "Enable".

		await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( perAnsStr === 'granted' ? 'Notifications on.' : 'Notifications are blocked for this site.' ); // What: Permission Announcement Assertion. Why: The shared region announces the answer. How: This checks it holds the note for this answer.
		await expect( curPagObj.getByText( 'Notify me when it runs', { exact : true } ), 'focus lands on the row label' ).toBeFocused();                           // What: Label Focus Assertion. Why: The "Enable" button is gone once the permission is answered, and focus must not fall to the page. How: This checks the notify-me row's label holds focus.


	} );


}



test( 'a granted "Protect Data" request is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Protect Granted Test. Why: The result line is only a message span, so a screen reader user hears it only through the shared live region. How: This fakes the browser's answer, presses "Protect Data", and checks the shared region.


	await fakPerFun( curPagObj, true ); // What: Persistence Fake Call. Why: The test needs persistence that starts undecided and is granted when asked. How: This registers the fake before the app loads.

	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The storage row lives there. How: This loads the backup, opens the app, and switches to the Settings tab.



	await curPagObj.locator( '[data-element-name-hook~="proDatBut"]' ).click(); // What: Protect Click Call. Why: The press asks for persistence. How: This presses "Protect Data".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Granted. This browser will not evict your data.' ); // What: Result Announcement Assertion. Why: A screen-reader user must hear the browser's answer. How: This checks the shared region holds the result.


} );



test( 'a declined "Protect Data" request is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Protect Declined Test. Why: The result line is only a message span, so a screen reader user hears it only through the shared live region. How: This fakes the browser's answer, presses "Protect Data", and checks the shared region.


	await fakPerFun( curPagObj, false ); // What: Persistence Fake Call. Why: The test needs persistence that starts undecided and is declined when asked. How: This registers the fake before the app loads.

	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The storage row lives there. How: This loads the backup, opens the app, and switches to the Settings tab.



	await curPagObj.locator( '[data-element-name-hook~="proDatBut"]' ).click(); // What: Protect Click Call. Why: The press asks for persistence. How: This presses "Protect Data".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'The browser declined for now. Installing the app is the surest way to get it.' ); // What: Result Announcement Assertion. Why: A screen-reader user must hear the browser's answer. How: This checks the shared region holds the result.


} );



test( 'an accepted "Install app" prompt is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Install Accepted Test. Why: The result line is only a message span, so a screen reader user hears it only through the shared live region. How: This fires a faked install offer that resolves accepted, presses "Install app", and checks the shared region.


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The storage row lives there. How: This loads the backup, opens the app, and switches to the Settings tab.

	await fakInsFun( curPagObj, 'accepted' ); // What: Install Prompt Fire Call. Why: The browser offers an install only on its own cue. How: This dispatches a faked prompt event whose choice resolves accepted.



	await curPagObj.locator( '[data-element-name-hook~="insAppBut"]' ).click(); // What: Install Click Call. Why: The press runs the install prompt. How: This presses "Install app".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Installed. Your data is now protected from browser cleanup.' ); // What: Result Announcement Assertion. Why: A screen-reader user must hear the prompt's outcome. How: This checks the shared region holds the result.


} );



test( 'a dismissed "Install app" prompt is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Install Dismissed Test. Why: The result line is only a message span, so a screen reader user hears it only through the shared live region. How: This fires a faked install offer that resolves dismissed, presses "Install app", and checks the shared region.


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The storage row lives there. How: This loads the backup, opens the app, and switches to the Settings tab.

	await fakInsFun( curPagObj, 'dismissed' ); // What: Install Prompt Fire Call. Why: The browser offers an install only on its own cue. How: This dispatches a faked prompt event whose choice resolves dismissed.



	const insButLoc = curPagObj.locator( '[data-element-name-hook~="insAppBut"]' ); // What: Install Button Locator. Why: The press and its aftermath read this one button. How: This finds it.


	await insButLoc.focus();                   // What: Install Focus Call. Why: A keyboard user reaches the button by Tab. How: This focuses it.
	await curPagObj.keyboard.press( 'Enter' ); // What: Install Press Call. Why: The press runs the install prompt. How: This presses Enter on it.

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Install dismissed.' );        // What: Result Announcement Assertion. Why: A screen-reader user must hear the prompt's outcome. How: This checks the shared region holds the result.
	await expect( insButLoc ).toHaveCount( 0 );                                                 // What: Button Gone Assertion. Why: The used-up offer removes the button. How: This checks it left the page.
	await expect( curPagObj.locator( '[data-element-name-hook~="proDatBut"]' ) ).toBeFocused(); // What: Protect Focus Assertion. Why: Focus must not fall to the page. How: This checks the row's other button holds it.


} );



test( 'an exported backup is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Backup Exported Test. Why: The export's file download gives a screen reader user nothing to hear, so the result has to be announced. How: This presses "Export", then checks the shared region.


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The export row lives there. How: This loads the backup, opens the app, and switches to the Settings tab.



	await curPagObj.locator( '[data-element-name-hook~="expRowDiv"]' ).getByRole( 'button', { name : 'Export' } ).click(); // What: Export Click Call. Why: This is the export under test. How: This presses the row's "Export".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( /^Backup exported, including [\d,]+ history (entry|entries)\.$/ ); // What: Export Announcement Assertion. Why: A screen-reader user must hear the backup was made. How: This checks the shared region holds the note with its history count.


} );



test( 'a confirmed import is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Backup Imported Test. Why: The confirmed import removes the confirm pair with the focused button, so the result has to be announced. How: This opens the import confirm and presses its "Import", then checks the shared region.


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The import row lives there. How: This loads the backup, opens the app, and switches to the Settings tab.

	await opeImpFun( curPagObj ); // What: Import Confirm Open Call. Why: The confirm pair holds the button under test. How: This chooses the app's own backup and waits for the pair.



	await curPagObj.locator( '[data-element-name-hook~="impRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Import' } ).click(); // What: Import Confirm Click Call. Why: This is the confirmed import under test. How: This presses the pair's "Import".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Backup imported.' ); // What: Import Announcement Assertion. Why: A screen-reader user must hear the import happened. How: This checks the shared region holds the note.


} );



test( 'a cancelled import is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Import Cancelled Test. Why: Cancelling removes the confirm pair with the focused button, so the result has to be announced. How: This opens the import confirm and presses its "Cancel", then checks the shared region.


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The import row lives there. How: This loads the backup, opens the app, and switches to the Settings tab.

	await opeImpFun( curPagObj ); // What: Import Confirm Open Call. Why: The confirm pair holds the button under test. How: This chooses the app's own backup and waits for the pair.



	await curPagObj.locator( '[data-element-name-hook~="impRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ).click(); // What: Import Cancel Click Call. Why: This is the cancel under test. How: This presses the pair's "Cancel".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Import cancelled.' ); // What: Cancel Announcement Assertion. Why: A screen-reader user must hear nothing was imported. How: This checks the shared region holds the note.


} );



test( 'an unreadable backup file is announced through the shared live region', async ( { page : curPagObj } ) => { // What: Backup Unreadable Test. Why: A file that is not a backup fails with no pair to read, so the failure has to be announced. How: This chooses a text file on the import row, then checks the shared region.


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The import row lives there. How: This loads the backup, opens the app, and switches to the Settings tab.



	await curPagObj.locator( '[data-element-name-hook~="impRowDiv"] input[type="file"]' ).setInputFiles({ // What: Bad File Choice Call. Why: This is the unreadable file under test. How: This sets a file of plain words on the import row's input.


		buffer   : Buffer.from( 'this is not a backup' ), // What: Buffer Object. Why: The file's content is plain words, not a backup. How: This holds the bytes of a sentence that isn't JSON.
		mimeType : 'application/json',                    // What: Media Type String. Why: The picker accepts JSON, so the file claims to be JSON. How: This names the JSON media type.
		name     : 'not-a-backup.json'                    // What: Name String. Why: The input needs a file name to present. How: This names the file not-a-backup.json.


	});

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'That file couldn’t be read as a backup.' ); // What: Failure Announcement Assertion. Why: A screen-reader user must hear the file failed. How: This checks the shared region holds the note.
	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveAttribute( 'aria-live', 'assertive' );             // What: Assertive Assertion. Why: A failure has to interrupt rather than wait its turn. How: This checks the region's politeness.


} );



test( 'a confirmed reset is announced through the shared live region after the reload', async ( { page : curPagObj } ) => { // What: Reset Announced Test. Why: The reset reloads the page, which would lose an announcement made before it. How: This opens the reset confirm and presses its "Reset", waits for the reload, then checks the shared region and that the note is gone.


	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: The reset row lives there. How: This loads the backup, opens the app, and switches to the Settings tab.

	await opeResFun( curPagObj ); // What: Reset Confirm Open Call. Why: The confirm pair holds the button under test. How: This presses the row's "Reset" and waits for the pair.



	const relLoaPro = curPagObj.waitForEvent( 'load' ); // What: Reload Load Promise. Why: The reset replaces the page, and the check reads the new one. How: This starts waiting for the next load before the press.


	await curPagObj.locator( '[data-element-name-hook~="resRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Reset' } ).click(); // What: Reset Confirm Click Call. Why: This is the confirmed reset under test. How: This presses the pair's "Reset".

	await relLoaPro; // What: Reload Wait. Why: The announcement comes from the new page. How: This waits for the load the reset causes.

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'All data reset.' ); // What: Reset Announcement Assertion. Why: A screen-reader user must hear the reset happened. How: This checks the shared region holds the note.

	expect( await curPagObj.evaluate( () => sessionStorage.getItem( 'easemylife.resetnote' ) ) ).toBeNull(); // What: Note Removed Assertion. Why: A later reload must not announce the reset again. How: This checks the one-time note was removed once read.


} );

// #endregion Module Init


