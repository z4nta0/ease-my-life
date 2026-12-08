


// #region Imports

import { addRemFun } from '../support/app.ts';     // What: Add Reminder Function. Why: The reminder name is typed through the real form. How: This opens the quick-add form, types the name, and saves it.
import { expect    } from '@playwright/test';      // What: Expect. Why: Each check passes only when the typed markup stayed text. How: This asserts on what each check reads from the page.
import { opeCarFun } from '../support/app.ts';     // What: Open Card Function. Why: A closed Data card hides the fields typed into. How: This opens the card's header when it reads closed.
import { opeDayFun } from '../support/app.ts';     // What: Open Day Function. Why: The saved day-off card is shown by reloading the fixed day. How: This opens the day and waits for its list.
import { opeDisFun } from '../support/app.ts';     // What: Open Disclosure Function. Why: A closed Data section hides the fields typed into. How: This presses the button when it reads closed.
import { opeFixFun } from '../support/app.ts';     // What: Open Fixture Function. Why: Each field is typed into on real data. How: This loads the backup on its fixed day.
import { polSetFun } from '../support/policy.ts';  // What: Policy Setup Function. Why: The fields are used under the headers Netlify really sends. How: This adds the headers and the violation listener.
import { polVioFun } from '../support/policy.ts';  // What: Policy Violation Function. Why: Markup rendered as HTML would try to run its handler, which the policy refuses and reports. How: This reads the recorded violations.
import { selTabFun } from '../support/app.ts';     // What: Select Tab Function. Why: Each field lives on its own tab. How: This switches to it through the navigation.
import { subHolFun } from '../support/app.ts';     // What: Submit Holiday Function. Why: A custom holiday is added through the Settings form. How: This names, dates, and adds it.
import { test      } from '@playwright/test';      // What: Test. Why: Each field is its own test. How: This declares them.
import { waiStaFun } from '../support/storage.ts'; // What: Wait State Function. Why: The typed name is checked once it's saved and shown again. How: This waits for it in IndexedDB.
import { watErrFun } from '../support/watch.ts';   // What: Watch Errors Function. Why: A page error during a check is a failure even when the check itself passes. How: This collects page and console errors.
import { wriStaFun } from '../support/storage.ts'; // What: Write State Function. Why: A saved day-off card is put on Today by writing the state. How: This writes it into IndexedDB.


import type { Locator } from '@playwright/test'; // What: Locator. Why: The text check can take the element that should show the name. How: This types its optional locator parameter.
import type { Page    } from '@playwright/test'; // What: Page. Why: The text check reads a Playwright page. How: This types its page parameter.

// #endregion Imports



/**
 * input.spec.ts = Input Spec
 *
 * @summary
 * Checks that what a person types is shown as text, never run or rendered as
 * HTML, in whichever engine the project runs. Each test sets a name the app
 * shows again, such as a reminder's, to an image tag whose error handler would
 * set a flag on the window, saves it, and checks that it reads back as text
 * with no image added to the page, no flag set, and no policy violation
 * reported. Each page loads from the production build under the headers the
 * built dist/_headers sends.
 *
 * Sections:
 *  - Constants
 *  - Module State
 *  - Helpers
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const INJ_PAY_STR = '<img src=x onerror=__xssRanNum=1>'; // What: Injection Payload String. Why: Markup rendered as HTML would add an image whose failed load runs its handler. How: This is an image tag with an inline error handler, short enough for the picker name field's 40-character limit.

// #endregion Constants



// #region Module State

let errMesArr : string[] = []; // What: Error Message Array. Why: Each test's page errors are checked when it ends. How: This holds the current test's list.

// #endregion Module State



// #region Helpers

// #region addConFun

/**
 * addConFun = Add Conditional Function
 *
 * @summary
 * Adds a conditional through the Data tab's add row the way a person does:
 * it opens the Data tab and the Conditionals card, presses the add button,
 * types the name, types the day-off card's text when one is given, and
 * presses "Save". It returns once the click lands, without waiting for the
 * conditional to be saved.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param conNamStr - Conditional Name String: The name to type.
 * @param carTexStr - Card Text String: The replacement card text to type,
 *                    left alone when not given.
 *
 * @returns A promise that settles once "Save" is clicked, with no value.
 *
 * @example
 * ```ts
 * await addConFun(curPagObj, 'Plain Name') // => Promise<void>
 * ```
 *
*/

async function addConFun ( curPagObj : Page, conNamStr : string, carTexStr? : string ) : Promise< void > {


	await selTabFun( curPagObj, 'data' ); // What: Tab Switch Call. Why: Conditionals are added on the Data tab. How: This switches to it.


	const conSecLoc = curPagObj.locator( '[data-element-name-hook~="conCatSec"]' ); // What: Conditional Section Locator. Why: Conditionals have their own card. How: This finds it.


	await opeCarFun( conSecLoc ); // What: Section Open Call. Why: The add button lives in the open card. How: This opens it.

	await conSecLoc.locator( '[data-element-name-hook~="rowAddBut"]' ).click(); // What: Add Click Call. Why: New conditionals start from the add button. How: This opens a new row.

	await conSecLoc.locator( '[data-element-name-hook~="rowNamInp"]' ).last().fill( conNamStr ); // What: Name Fill Call. Why: A conditional needs a name to be saved. How: This types conNamStr.

	if ( carTexStr !== undefined ) await conSecLoc.locator( 'input[id^="carTexInp--"]' ).last().fill( carTexStr ); // What: Card Text Fill Call. Why: A test can type its own text where the day-off card's text goes. How: This fills the replacement card text field when a text is given.

	await conSecLoc.locator( '[data-element-name-hook~="conFooDiv"]' ).last().getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: The conditional is created on save. How: This clicks it.


}

// #endregion addConFun



// #region texCheFun

/**
 * texCheFun = Text Check Function
 *
 * @summary
 * Checks that the name a field saved shows on the page as text and did
 * nothing else: an element reads exactly the name, the page holds no image
 * with the payload's source, the handler's flag was never set on the window,
 * and the policy reported no violation. It expects the page readied by
 * polSetFun and the name already saved and shown.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to check.
 * @param savNamStr - Saved Name String: The name as the app saved it, the
 *                    payload itself unless the field tidies what it's given.
 * @param shoLocObj - Shown Locator Object: The element that should show the
 *                    name, for one that adds more text beside it, such as a
 *                    count; defaults to an element reading exactly the name.
 *
 * @returns A promise that settles once every check has passed, with no
 *          value.
 *
 * @example
 * ```ts
 * await texCheFun(page, INJ_PAY_STR) // => Promise<void>
 * ```
 *
*/

async function texCheFun ( curPagObj : Page, savNamStr : string, shoLocObj? : Locator ) : Promise< void > {


	await expect( shoLocObj || curPagObj.getByText( savNamStr, { exact : true } ).first() ).toBeVisible(); // What: Shown As Text Assertion. Why: The name should read back exactly as saved. How: This checks an element whose text is the saved name is on screen.

	expect( await curPagObj.locator( 'img[src="x"]' ).count() ).toBe( 0 );             // What: No Image Assertion. Why: Markup rendered as HTML would add the payload's image. How: This checks the page holds none.
	expect( await curPagObj.evaluate( () => '__xssRanNum' in window ) ).toBe( false ); // What: No Flag Assertion. Why: A handler that ran would set its flag. How: This checks the window has none.
	expect( await polVioFun( curPagObj ) ).toEqual( [] );                              // What: No Violation Assertion. Why: An inline handler the policy refused would still be reported. How: This checks nothing was refused.


}

// #endregion texCheFun

// #endregion Helpers



// #region Module Init

test.beforeEach( async ( { page : curPagObj } ) => { // What: Setup Hook. Why: Every field is typed into on real data under the policy, with errors watched. How: This starts the watcher, adds the headers and the violation listener, then opens the backup.


	errMesArr = watErrFun( curPagObj ); // What: Error Watch Call. Why: Errors are collected from the start. How: This attaches the watcher.


	await polSetFun( curPagObj ); // What: Policy Setup Call. Why: The page has to load under the policy. How: This adds the headers and the violation listener.

	await opeFixFun( curPagObj ); // What: App Open Call. Why: Each flow starts on the fixed day. How: This opens the backup.


} );


test.afterEach( () => { expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); } ); // What: Error Check Hook. Why: A flow that logged an error failed even if it finished. How: This expects no errors.


test( 'a picker name typed as markup is tidied and shows as text', async ( { page : curPagObj } ) => { // What: Picker Name Test. Why: A picker's name shows again on its Data tab card, and the app tidies a picker's name into plain words as it saves. How: This renames a picker in the Data tab's controls, saves, checks the saved name kept no markup, and checks it shows as text and ran nothing.


	// #region Picker Card Open

	await selTabFun( curPagObj, 'data' ); // What: Tab Switch Call. Why: Pickers are renamed on the Data tab. How: This switches to it.


	const carSecLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"][data-picker-row-identifier]' ).first(); // What: Card Section Locator. Why: The first picker is renamed. How: This finds its card.


	await opeCarFun( carSecLoc ); // What: Card Open Call. Why: A closed card hides its controls. How: This opens it.

	await opeDisFun( carSecLoc.locator( '[data-element-name-hook~="catTogBut"]' ).first() ); // What: Controls Open Call. Why: The name lives in the controls. How: This opens them.

	// #endregion Picker Card Open



	// #region Payload Save

	await carSecLoc.locator( '[data-element-name-hook~="basNamInp"]' ).fill( INJ_PAY_STR ); // What: Name Fill Call. Why: The payload is typed where a name goes. How: This fills the name field.

	await carSecLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: "Save" commits the draft. How: This clicks it.


	const savStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.pickers.some( ( curPicObj ) => /onerror/i.test( curPicObj.name ) ), 'picker name saved' ); // What: Saved State Object. Why: The name is checked once saved, in whatever form the app tidied it to. How: This waits for a picker whose name holds the payload's words.
	const savNamStr = savStaObj.pickers.find( ( curPicObj ) => /onerror/i.test( curPicObj.name ) )!.name;                                                               // What: Saved Name String. Why: The tidied name is what the card shows. How: This reads it from the saved state. // What: Non-Null Note. Why: The wait above returns only once such a picker exists. How: The ! tells TypeScript the find succeeds.

	// #endregion Payload Save



	// #region Text Display Checks

	expect( savNamStr ).not.toMatch( /[<>=]/ ); // What: Tidied Name Assertion. Why: A picker's name is tidied to plain words, so no markup is saved. How: This checks the saved name holds none of the tag's symbols.

	await texCheFun( curPagObj, savNamStr ); // What: Text Check Call. Why: The saved name shows again on the card. How: This checks it shows as text and ran nothing.

	// #endregion Text Display Checks


} );



test( 'a reminder name typed as markup shows as text', async ( { page : curPagObj } ) => { // What: Reminder Name Test. Why: A reminder's name shows again on its Today card. How: This adds a reminder from Today, saves, and checks the name shows as text and ran nothing.


	await addRemFun( curPagObj, INJ_PAY_STR ); // What: Reminder Add Call. Why: The reminder is created on save. How: This adds the reminder through the quick-add form.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.tasks.some( ( curTasObj ) => curTasObj.name === INJ_PAY_STR ), 'reminder added' ); // What: Name Save Wait. Why: The name is checked once saved. How: This waits for it in IndexedDB.

	await texCheFun( curPagObj, INJ_PAY_STR ); // What: Text Check Call. Why: The saved name shows on the reminder's card. How: This checks it shows as text and ran nothing.


} );



test( 'a holiday name typed as markup shows as text', async ( { page : curPagObj } ) => { // What: Holiday Name Test. Why: A custom holiday's name shows again in the Settings list. How: This adds a holiday in Settings and checks the name shows as text and ran nothing.


	await selTabFun( curPagObj, 'settings' ); // What: Tab Switch Call. Why: Holidays are added on the Settings tab. How: This switches to it.

	await subHolFun( curPagObj, INJ_PAY_STR, '2026-11-03' ); // What: Holiday Submit Call. Why: The payload is typed where a holiday's name goes. How: This names, dates, and adds the holiday.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.holidays.custom.some( ( holCusObj ) => holCusObj.name === INJ_PAY_STR ), 'holiday added' ); // What: Name Save Wait. Why: The name is checked once saved. How: This waits for it in IndexedDB.

	await texCheFun( curPagObj, INJ_PAY_STR ); // What: Text Check Call. Why: The saved name shows in the holiday list. How: This checks it shows as text and ran nothing.


} );

test( 'a conditional name typed as markup shows as text', async ( { page : curPagObj } ) => { // What: Conditional Name Test. Why: A conditional's name shows again in its Data tab row. How: This adds a conditional on Data, saves it, and checks the name shows as text.


	// #region Conditional Add

	await addConFun( curPagObj, INJ_PAY_STR ); // What: Conditional Add Call. Why: The payload is typed where a name goes, and the conditional is created on save. How: This adds the conditional through the Data tab's add row.


	const savStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.conditionals.some( ( curConObj ) => /onerror/i.test( curConObj.name ) ), 'conditional added' ); // What: Saved State Object. Why: The name is checked once saved, in whatever form the field tidies it to. How: This waits for it in IndexedDB.
	const savNamStr = savStaObj.conditionals.find( ( curConObj ) => /onerror/i.test( curConObj.name ) )!.name;                                                               // What: Saved Name String. Why: The tidied name is what the row shows. How: This reads it from the saved state. // What: Non-Null Note. Why: The wait above only resolves once a conditional matches. How: The ! tells TypeScript the find succeeded.

	// #endregion Conditional Add



	await texCheFun( curPagObj, savNamStr ); // What: Text Check Call. Why: The saved name shows again in the conditional's row. How: This checks it shows as text and ran nothing.


} );



test( 'a conditional card text typed as markup shows as text on its Today day-off card', async ( { page : curPagObj } ) => { // What: Conditional Card Text Test. Why: A conditional's replacement card text shows again on its Today day-off card. How: This adds a conditional with the payload as its card text, saves it, puts a day-off card for it on Today, and checks the text shows as text.


	// #region Conditional Add

	await addConFun( curPagObj, 'Markup Card Conditional', INJ_PAY_STR ); // What: Conditional Add Call. Why: The payload is typed where the day-off card's text goes, and the conditional is created on save. How: This adds the conditional with a plain name and the payload as its card text.


	const savStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.conditionals.some( ( curConObj ) => curConObj.cardText === INJ_PAY_STR ), 'conditional card text saved' ); // What: Saved State Object. Why: The card text is checked once saved. How: This waits for a conditional holding the payload in IndexedDB.
	const savConObj = savStaObj.conditionals.find( ( curConObj ) => curConObj.cardText === INJ_PAY_STR )!;                                                                             // What: Saved Conditional Object. Why: The day-off card is built from it. How: This reads it from the saved state. // What: Non-Null Note. Why: The wait above only resolves once a conditional matches. How: The ! tells TypeScript the find succeeded.

	// #endregion Conditional Add



	// #region Day-Off Card Open

	savStaObj.today.entries.push( { // What: Day-Off Entry Push. Why: A day-off card only appears once the generator triggers the conditional, which a coin flip decides. How: This adds the card the generator would build for the saved conditional.


		cardText      : savConObj.cardText,   // What: Card Text. Why: The card shows the conditional's own text. How: This copies the saved payload.
		conditionalId : savConObj.id,         // What: Conditional ID. Why: The card belongs to the conditional. How: This copies its ID.
		condName      : savConObj.name,       // What: Condition Name. Why: The card's title names the conditional. How: This copies its name.
		done          : false,                // What: Done. Why: The card starts unchecked. How: This is false.
		eid           : 'markupDayOffEntry',  // What: Entry Identifier. Why: Every entry has its own ID. How: This is a fixed one.
		group         : 'Other',              // What: Group. Why: The card sits in a group. How: This is the fallback group.
		itemId        : null,                 // What: Item ID. Why: A day-off card has no item. How: This is null.
		kind          : 'dayoff',             // What: Kind. Why: The entry must render as a day-off card. How: This is the day-off kind.
		pending       : null,                 // What: Pending. Why: A day-off card stages nothing. How: This is null.
		pickerId      : null,                 // What: Picker ID. Why: A day-off card has no picker of its own. How: This is null.
		pickerName    : 'Markup Card Picker', // What: Picker Name. Why: The card's title names its picker. How: This is a plain name.
		revert        : null,                 // What: Revert. Why: Nothing has been checked off to undo. How: This is null.
		skipped       : false                 // What: Skipped. Why: The card starts unskipped. How: This is false.


	} );


	await wriStaFun( curPagObj, savStaObj ); // What: State Write Call. Why: The app loads the day with the card in its list. How: This writes the state with the day-off entry.

	await opeDayFun( curPagObj, '2026-10-05' ); // What: Day Open Call. Why: Today shows the saved list. How: This reloads the app on the fixed day.

	// #endregion Day-Off Card Open



	await texCheFun( curPagObj, INJ_PAY_STR ); // What: Text Check Call. Why: The card text shows again on the day-off card. How: This checks it shows as text and ran nothing.


} );



test( 'a group name typed as markup in the Today header shows as text', async ( { page : curPagObj } ) => { // What: Group Header Name Test. Why: A group's name shows again in its Today header. How: This renames the first group in Edit Mode and checks the name shows as text.


	await curPagObj.locator( '[data-element-name-hook~="ediRaiBut"], [data-element-name-hook~="fooEdiBut"]' ).first().click(); // What: Edit Open Call. Why: A group's name only becomes a rename button in Edit Mode. How: This opens Edit Mode.

	await curPagObj.locator( '[data-element-name-hook~="groNamBut"]' ).first().click(); // What: Rename Open Call. Why: Renaming happens in the field. How: This opens it.

	await curPagObj.locator( '[data-element-name-hook~="groNamInp"]' ).fill( INJ_PAY_STR ); // What: Name Fill Call. Why: The payload is typed where a name goes. How: This fills the name field.

	await curPagObj.locator( '[data-element-name-hook~="groNamInp"]' ).press( 'Enter' ); // What: Rename Commit Call. Why: Enter commits the rename. How: This presses it.


	const savStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.pickers.some( ( curPicObj ) => /onerror/i.test( curPicObj.group ) ), 'group renamed' ); // What: Saved State Object. Why: The name is checked once saved, in whatever form the app tidies it to. How: This waits for it in IndexedDB.
	const savNamStr = savStaObj.pickers.find( ( curPicObj ) => /onerror/i.test( curPicObj.group ) )!.group;                                                          // What: Saved Name String. Why: The tidied name is what the header shows. How: This reads it from the saved state. // What: Non-Null Note. Why: The wait above only resolves once a picker matches. How: The ! tells TypeScript the find succeeded.


	await texCheFun( curPagObj, savNamStr ); // What: Text Check Call. Why: The saved name shows again in the group's header. How: This checks it shows as text and ran nothing.


} );



test( 'a group name typed as markup in the picker controls shows as text', async ( { page : curPagObj } ) => { // What: Controls Group Name Test. Why: A picker's group shows again on its Data tab card. How: This creates a group in the first card's controls, saves, and checks the name shows as text.


	await selTabFun( curPagObj, 'data' ); // What: Tab Switch Call. Why: Groups are made in a picker's controls on the Data tab. How: This switches to it.


	const carSecLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"][data-picker-row-identifier]' ).first(); // What: Card Section Locator. Why: The first picker is regrouped. How: This finds its card.


	await opeCarFun( carSecLoc ); // What: Card Open Call. Why: A closed card hides its controls. How: This opens it.

	await opeDisFun( carSecLoc.locator( '[data-element-name-hook~="catTogBut"]' ).first() ); // What: Controls Open Call. Why: The group lives in the controls. How: This opens them.

	await carSecLoc.locator( '[data-element-name-hook~="basGroDiv"]' ).getByRole( 'button', { name : 'New Group' } ).click(); // What: New Group Click. Why: A new group starts from its own pill. How: This opens the inline field.

	await carSecLoc.locator( '[data-element-name-hook~="basGroDiv"] input[aria-label="Group name"]' ).fill( INJ_PAY_STR ); // What: Group Fill Call. Why: The payload is typed where a group's name goes. How: This fills the field.

	await carSecLoc.locator( '[data-element-name-hook~="basGroDiv"]' ).getByRole( 'button', { name : 'Create group' } ).click(); // What: Group Create Click. Why: The new group is chosen for the picker. How: This confirms it.

	await carSecLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: "Save" commits the draft. How: This clicks it.


	const savStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.pickers.some( ( curPicObj ) => /onerror/i.test( curPicObj.group ) ), 'group saved' ); // What: Saved State Object. Why: The name is checked once saved, in whatever form the app tidies it to. How: This waits for it in IndexedDB.
	const savNamStr = savStaObj.pickers.find( ( curPicObj ) => /onerror/i.test( curPicObj.group ) )!.group;                                                        // What: Saved Name String. Why: The tidied name is what the card shows. How: This reads it from the saved state. // What: Non-Null Note. Why: The wait above only resolves once a picker matches. How: The ! tells TypeScript the find succeeded.


	await texCheFun( curPagObj, savNamStr ); // What: Text Check Call. Why: The saved name shows again on the card and its group rail. How: This checks it shows as text and ran nothing.


} );



test( 'a new group name typed as markup in the picker form shows as text', async ( { page : curPagObj } ) => { // What: Form Group Name Test. Why: A new picker's group shows again in the Pickers tab's group rail. How: This creates a picker in a new group through the form and checks the name shows as text.


	await selTabFun( curPagObj, 'picker' ); // What: Tab Switch Call. Why: The form lives on the Pickers tab. How: This switches to it.


	await curPagObj.locator( '[data-element-name-hook~="picAddBut"]' ).click(); // What: Form Open Call. Why: New pickers start from "Add New Picker". How: This opens the form.

	await curPagObj.locator( '#picNamInp' ).fill( 'Markup Group Picker' ); // What: Name Fill Call. Why: A picker needs a name. How: This types one.

	await curPagObj.locator( '[data-element-name-hook~="forGroDiv"]' ).getByRole( 'button', { name : 'New Group' } ).click(); // What: New Group Click. Why: A new group starts from its own chip. How: This opens the inline field.

	await curPagObj.locator( 'input[aria-label="New group name"]' ).fill( INJ_PAY_STR ); // What: Group Fill Call. Why: The payload is typed where a new group's name goes. How: This fills the field.

	await curPagObj.locator( '[data-element-name-hook~="modOptLab"][data-mode-option-key="random"]' ).click(); // What: Mode Choice Call. Why: A picker needs a mode. How: This picks "Truly Random".
	await curPagObj.locator( '[data-element-name-hook~="forNexBut"]' ).click();                                // What: Next Click Call. Why: Items come on the second step. How: This moves on.


	for ( const iteNamStr of [ 'Markup Item A', 'Markup Item B' ] ) { // What: Item Add Loop. Why: A picker needs two items to be created. How: This adds each in turn.


		await curPagObj.locator( '[data-element-name-hook~="iteAddBut"]' ).click(); // What: Item Add Call. Why: Each item starts from the add button. How: This opens a new row.

		await curPagObj.locator( '[data-element-name-hook~="rowNamInp"]' ).last().fill( iteNamStr ); // What: Item Name Call. Why: Each item needs a name. How: This types it.

		await curPagObj.locator( '[data-element-name-hook~="iteSavBut"]' ).last().click(); // What: Item Save Call. Why: The item joins the form's pool. How: This saves it.

		await curPagObj.waitForTimeout( 600 ); // What: Row Settle Wait. Why: A saved row commits after its close animation. How: This waits for it.


	}


	await curPagObj.locator( '[data-element-name-hook~="forCreBut"]' ).click(); // What: Create Click Call. Why: "Create Picker" saves the picker in its new group. How: This clicks it.


	const savStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.pickers.some( ( curPicObj ) => /onerror/i.test( curPicObj.group ) ), 'picker created' ); // What: Saved State Object. Why: The name is checked once saved, in whatever form the app tidies it to. How: This waits for it in IndexedDB.
	const savNamStr = savStaObj.pickers.find( ( curPicObj ) => /onerror/i.test( curPicObj.group ) )!.group;                                                           // What: Saved Name String. Why: The tidied name is what the group rail shows. How: This reads it from the saved state. // What: Non-Null Note. Why: The wait above only resolves once a picker matches. How: The ! tells TypeScript the find succeeded.


	await texCheFun( curPagObj, savNamStr, curPagObj.getByRole( 'tab', { name : `${ savNamStr } 1` } ) ); // What: Text Check Call. Why: The saved name shows again in the Pickers tab's group rail, beside its picker count. How: This checks the group's tab reads the name and its count of one, and the name ran nothing.


} );



test( 'an item name typed as markup on the Pickers item card shows as text', async ( { page : curPagObj } ) => { // What: Pickers Item Name Test. Why: An item's name shows again in its picker's pool on the Pickers tab. How: This renames the first pool item and checks the name shows as text.


	await selTabFun( curPagObj, 'picker' ); // What: Tab Switch Call. Why: Pool items are on the Pickers tab. How: This switches to it.


	await curPagObj.locator( '[data-element-name-hook~="pooIteDiv"] [aria-label^="Edit "]' ).first().click(); // What: Editor Open Call. Why: Renaming happens in the editor. How: This opens it.

	await curPagObj.locator( '[data-element-name-hook~="lisIteDiv"] [data-element-name-hook~="rowNamInp"]' ).first().fill( INJ_PAY_STR ); // What: Name Fill Call. Why: The payload is typed where a name goes. How: This fills the name field.

	await curPagObj.locator( '[data-element-name-hook~="iteSavBut"]' ).first().click(); // What: Save Click Call. Why: "Save" commits the draft. How: This clicks it.


	const savStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.items.some( ( curIteObj ) => /onerror/i.test( curIteObj.name ) ), 'item renamed' ); // What: Saved State Object. Why: The name is checked once saved, in whatever form the app tidies it to. How: This waits for it in IndexedDB.
	const savNamStr = savStaObj.items.find( ( curIteObj ) => /onerror/i.test( curIteObj.name ) )!.name;                                                          // What: Saved Name String. Why: The tidied name is what the pool shows. How: This reads it from the saved state. // What: Non-Null Note. Why: The wait above only resolves once an item matches. How: The ! tells TypeScript the find succeeded.


	await texCheFun( curPagObj, savNamStr ); // What: Text Check Call. Why: The saved name shows again in the pool. How: This checks it shows as text and ran nothing.


} );



test( 'an item name typed as markup on the Today entry card shows as text', async ( { page : curPagObj } ) => { // What: Entry Item Name Test. Why: An item's name shows again on its Today card. How: This renames the first editable card's item in its editor and checks the name shows as text.


	const ediCarLoc = curPagObj.locator( '[data-element-name-hook~="todCarArt"]:not([data-element-name-hook~="remCarArt"]):not([data-element-name-hook~="tutCarArt"])' ).filter( { has : curPagObj.locator( '[aria-label="Edit"]' ) } ).first(); // What: Edit Card Locator. Why: The first editable card is used. How: This finds a picker entry card with an "Edit" button.


	await ediCarLoc.locator( '[aria-label="Edit"]' ).click(); // What: Editor Open Call. Why: Renaming happens in the editor. How: This opens it.

	await ediCarLoc.locator( '[data-element-name-hook~="entNamInp"]' ).fill( INJ_PAY_STR ); // What: Name Fill Call. Why: The payload is typed where a name goes. How: This fills the name field.

	await curPagObj.locator( '[data-element-name-hook~="iteSavBut"]' ).first().click(); // What: Save Click Call. Why: "Save" commits the draft. How: This clicks it.


	const savStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.items.some( ( curIteObj ) => /onerror/i.test( curIteObj.name ) ), 'item renamed' ); // What: Saved State Object. Why: The name is checked once saved, in whatever form the app tidies it to. How: This waits for it in IndexedDB.
	const savNamStr = savStaObj.items.find( ( curIteObj ) => /onerror/i.test( curIteObj.name ) )!.name;                                                          // What: Saved Name String. Why: The tidied name is what the card shows. How: This reads it from the saved state. // What: Non-Null Note. Why: The wait above only resolves once an item matches. How: The ! tells TypeScript the find succeeded.


	await texCheFun( curPagObj, savNamStr ); // What: Text Check Call. Why: The saved name shows again on the card. How: This checks it shows as text and ran nothing.


} );

// #endregion Module Init


