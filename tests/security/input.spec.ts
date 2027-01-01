


// #region Imports

import { addRemFun   } from '../support/app.ts';     // What: Add Reminder Function. Why: The reminder name is typed through the real form. How: This opens the quick-add form, types the name, and saves it.
import { addRowFun   } from '../support/app.ts';     // What: Add Row Function. Why: New conditionals and reminders start as a named row. How: This presses the add button and types the name.
import { crePicFun   } from '../support/app.ts';     // What: Create Picker Function. Why: The new group's name is typed through the picker form. How: This fills the form and creates the picker.
import { EDI_OPE_STR } from '../support/app.ts';     // What: Edit Opener String. Why: Edit Mode opens from the rail or the footer. How: This selects both openers.
import { ediNamFun   } from '../support/today.ts';   // What: Edit Name Function. Why: A card is renamed through its editor. How: This opens the editor and types the name.
import { ENT_CAR_STR } from '../support/today.ts';   // What: Entry Card String. Why: An item's name is also renamed from its Today card. How: This selects the day's entry cards.
import { expect      } from '@playwright/test';      // What: Expect. Why: Each check passes only when the typed markup stayed text. How: This asserts on what each check reads from the page.
import { FIX_DAY_STR } from '../support/app.ts';     // What: Fixture Day String. Why: The saved day-off card is shown by reloading the app on the fixed day. How: This is that Chicago date.
import { opeConFun   } from '../support/app.ts';     // What: Open Conditional Function. Why: A conditional is added inside the opened Conditionals card. How: This finds the card and opens it when it reads closed.
import { opeDayFun   } from '../support/app.ts';     // What: Open Day Function. Why: The saved day-off card is shown by reloading the fixed day. How: This opens the day and waits for its list.
import { opeFixFun   } from '../support/app.ts';     // What: Open Fixture Function. Why: Each field is typed into on real data. How: This loads the backup on its fixed day.
import { opePicFun   } from '../support/app.ts';     // What: Open Picker Function. Why: The first picker's card and controls hold its name and group fields. How: This opens them.
import { polSetFun   } from '../support/policy.ts';  // What: Policy Setup Function. Why: The fields are used under the headers Netlify really sends. How: This adds the headers and the violation listener.
import { polVioFun   } from '../support/policy.ts';  // What: Policy Violation Function. Why: Markup rendered as HTML would try to run its handler, which the policy refuses and reports. How: This reads the recorded violations.
import { POO_EDI_STR } from '../support/app.ts';     // What: Pool Edit String. Why: A pool item is renamed through its "Edit" button. How: This matches the buttons.
import { regErrFun   } from '../support/watch.ts';   // What: Register Errors Function. Why: A flow fails on any page error. How: This registers the after-each check and returns the function that starts each test's watcher.
import { renGroFun   } from '../support/app.ts';     // What: Rename Group Function. Why: A group is renamed through its name field. How: This opens the field, types the name, and commits it.
import { selTabFun   } from '../support/app.ts';     // What: Select Tab Function. Why: Each field lives on its own tab. How: This switches to it through the navigation.
import { subHolFun   } from '../support/app.ts';     // What: Submit Holiday Function. Why: A custom holiday is added through the Settings form. How: This names, dates, and adds it.
import { test        } from '@playwright/test';      // What: Test. Why: Each field is its own test. How: This declares them.
import { waiStaFun   } from '../support/storage.ts'; // What: Wait State Function. Why: The typed name is checked once it's saved and shown again. How: This waits for it in IndexedDB.
import { wriStaFun   } from '../support/storage.ts'; // What: Write State Function. Why: A saved day-off card is put on Today by writing the state. How: This writes it into IndexedDB.


import type { Locator   } from '@playwright/test';             // What: Locator. Why: The text check can take the element that should show the name. How: This types its optional locator parameter.
import type { Page      } from '@playwright/test';             // What: Page. Why: The text check reads a Playwright page. How: This types its page parameter.
import type { StaAppTyp } from '../../src/core/data-model.ts'; // What: State App Type. Why: The saved name helper reads names out of the saved state. How: This types its list function's parameter.

// #endregion Imports



/**
 * input.spec.ts = Input Spec
 *
 * @summary
 * Checks that what a person types is shown as text, never run or rendered as
 * HTML, in whichever engine the project runs. Most tests type an image tag
 * whose error handler would set a flag on the window into a field the app
 * shows again, such as a reminder's name, save it, and check that it reads
 * back as text with no image added to the page, no flag set, and no policy
 * violation reported. The custom theme name test has no handler in its
 * payload, since its field takes only 18 characters, so it relies on the
 * no-image and no-violation checks. Each page loads from the production build
 * under the headers the built dist/_headers sends.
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

const CUS_PAY_STR = '<img src=x onerr>';                 // What: Custom Payload String. Why: Markup rendered as HTML would add an image, and the custom theme name field stops at 18 characters, too short for the full payload. How: This is an image tag with a bare attribute, 17 characters long, so the field keeps all of it.
const INJ_PAY_STR = '<img src=x onerror=__xssRanNum=1>'; // What: Injection Payload String. Why: Markup rendered as HTML would add an image whose failed load runs its handler. How: This is an image tag with an inline error handler, short enough for the picker name field's 40-character limit.

// #endregion Constants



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


	const conSecLoc = await opeConFun( curPagObj ); // What: Conditional Section Locator. Why: Conditionals have their own card. How: This opens the Conditionals card and finds it.


	await addRowFun( conSecLoc, conNamStr ); // What: Add Row Call. Why: A conditional needs a name to be saved. How: This opens a new row and types conNamStr.


	if ( carTexStr !== undefined ) await conSecLoc.locator( 'input[id^="carTexInp--"]' ).last().fill( carTexStr ); // What: Card Text Fill Call. Why: A test can type its own text where the day-off card's text goes. How: This fills the replacement card text field when a text is given.



	await conSecLoc.locator( '[data-element-name-hook~="conFooDiv"]' ).last().getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: The conditional is created on save. How: This clicks it.


}

// #endregion addConFun



// #region opeDapFun

/**
 * opeDapFun = Open Data-Picker Function
 *
 * @summary
 * Switches to the Data tab and opens the first picker's card and controls,
 * handing back the section so a check can type into it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page the app runs in.
 *
 * @returns A promise that resolves with the picker card's controls section.
 *
 * @example
 * ```ts
 * await opeDapFun(curPagObj) // => the controls section's locator
 * ```
 *
*/

async function opeDapFun ( curPagObj : Page ) : Promise< Locator > {


	await selTabFun( curPagObj, 'data' ); // What: Tab Switch Call. Why: Pickers live on the Data tab. How: This switches to it.



	return opePicFun( curPagObj ); // What: Card Section Return. Why: The caller works inside the picker's controls. How: This opens the first picker's card and controls and returns the section.


}

// #endregion opeDapFun



// #region savNamFun

/**
 * savNamFun = Saved Name Function
 *
 * @summary
 * Waits until the app has saved a name carrying the injection payload in one
 * of a list of names (such as a picker's name), then returns it as the app
 * tidied and saved it, since that is the text the page must show back as
 * plain text.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page whose saved state is read.
 * @param namLisFun - Name List Function: Reads the names to search from a
 *                    saved state.
 * @param waiMesStr - Wait Message String: What the wait says it is waiting
 *                    for when it times out.
 *
 * @returns A promise that resolves with the saved name.
 *
 * @example
 * ```ts
 * await savNamFun(curPagObj, namLisFun, 'picker name saved')
 * // => the saved name that carries onerror
 * ```
 *
*/

async function savNamFun ( curPagObj : Page, namLisFun : ( staAppObj : StaAppTyp ) => string[], waiMesStr : string ) : Promise< string > {


	const savStaObj = await waiStaFun( curPagObj, ( staAppObj ) => namLisFun( staAppObj ).some( ( namCurStr ) => /onerror/i.test( namCurStr ) ), waiMesStr ); // What: Saved State Object. Why: The name is checked once saved. How: This waits for a saved name carrying the payload.



	return namLisFun( savStaObj ).find( ( namCurStr ) => /onerror/i.test( namCurStr ) )!; // What: Saved Name Return. Why: The tidied name is what the page must show. How: This returns the first name carrying the payload. // What: Non-Null Note. Why: The wait above only ends once one exists. How: The ! tells TypeScript the name is there.


}

// #endregion savNamFun



// #region texCheFun

/**
 * texCheFun = Text Check Function
 *
 * @summary
 * Checks that the name a field saved shows on the page as text and did
 * nothing else: an element showing the name is on screen (one reading exactly
 * the name unless a locator is given), the page holds no image with the
 * payload's source, the handler's flag was never set on the window, and the
 * policy reported no violation. It expects the page readied by polSetFun and
 * the name already saved and shown.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to check.
 * @param savNamStr - Saved Name String: The name as the app saved it, the
 *                    payload itself unless the field tidies what it's given.
 * @param shoEleLoc - Shown Element Locator: The element that should show the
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

async function texCheFun ( curPagObj : Page, savNamStr : string, shoEleLoc? : Locator ) : Promise< void > {


	await expect( shoEleLoc || curPagObj.getByText( savNamStr, { exact : true } ).first() ).toBeVisible(); // What: Shown As Text Assertion. Why: The name should read back exactly as saved. How: This checks that the given element, or an element whose text is exactly the saved name, is on screen.

	expect( await curPagObj.locator( 'img[src="x"]' ).count() ).toBe( 0 );             // What: No Image Assertion. Why: Markup rendered as HTML would add the payload's image. How: This checks the page holds none.
	expect( await curPagObj.evaluate( () => '__xssRanNum' in window ) ).toBe( false ); // What: No Flag Assertion. Why: A handler that ran would set its flag. How: This checks the window has none.
	expect( await polVioFun( curPagObj ) ).toEqual( [] );                              // What: No Violation Assertion. Why: An inline handler the policy refused would still be reported. How: This checks nothing was refused.


}

// #endregion texCheFun

// #endregion Helpers



// #region Module Init

const staErrFun = regErrFun(); // What: Start Errors Function. Why: Each test's page errors are checked when it ends, so every flow starts the watch the same way. How: This registers the after-each check and hands back the function that starts each test's watcher.


test.beforeEach( async ( { page : curPagObj } ) => { // What: Setup Hook. Why: Every field is typed into on real data under the policy, with errors watched. How: This starts the watcher, adds the headers and the violation listener, then opens the backup.


	staErrFun( curPagObj ); // What: Error Watch Call. Why: Errors are collected from the start. How: This attaches the watcher.

	await polSetFun( curPagObj ); // What: Policy Setup Call. Why: The page has to load under the policy. How: This adds the headers and the violation listener.

	await opeFixFun( curPagObj ); // What: App Open Call. Why: Each flow starts on the fixed day. How: This opens the backup.


} );



test( 'a picker name typed as markup is tidied and shows as text', async ( { page : curPagObj } ) => { // What: Picker Name Test. Why: A picker's name shows again on its Data tab card, and the app tidies a picker's name into plain words as it saves. How: This renames a picker in the Data tab's controls, saves, checks the saved name kept no markup, and checks it shows as text and ran nothing.


	// #region Picker Card Open

	const carSecLoc = await opeDapFun( curPagObj ); // What: Card Section Locator. Why: The first picker is renamed, and its name lives in the controls. How: This opens the Data tab, then the first picker's card and controls, and hands back the section.

	// #endregion Picker Card Open



	// #region Payload Save

	await carSecLoc.locator( '[data-element-name-hook~="basNamInp"]' ).fill( INJ_PAY_STR ); // What: Name Fill Call. Why: The payload is typed where a name goes. How: This fills the name field.

	await carSecLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: "Save" commits the draft. How: This clicks it.


	const savNamStr = await savNamFun( curPagObj, ( staAppObj ) => staAppObj.pickers.map( ( curPicObj ) => curPicObj.name ), 'picker name saved' ); // What: Saved Name String. Why: The tidied name is what the card shows. How: This reads it from the saved state.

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



test( 'a custom theme name typed as markup shows as text', async ( { page : curPagObj } ) => { // What: Custom Theme Name Test. Why: A custom theme's name shows again in its Settings row. How: This types the payload into the Light card's custom name field, waits for it to save, and checks the field shows it as text.


	await selTabFun( curPagObj, 'settings' ); // What: Tab Switch Call. Why: Themes are chosen on the Settings tab. How: This switches to it.



	const namInpLoc = curPagObj.getByRole( 'textbox', { name : 'Name for your custom light theme' } ); // What: Name Input Locator. Why: The Light card's custom row holds its own name field. How: This finds it by its accessible name.


	await namInpLoc.fill( CUS_PAY_STR ); // What: Name Fill Call. Why: The payload is typed where a custom theme's name goes. How: This fills the name field.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.appearance.customLight?.name === CUS_PAY_STR, 'custom theme named' ); // What: Name Save Wait. Why: The name is checked once saved. How: This waits for it in IndexedDB.

	await expect( namInpLoc ).toHaveValue( CUS_PAY_STR ); // What: Shown Value Assertion. Why: The field should read back exactly what was saved. How: This checks its value is the payload.

	await texCheFun( curPagObj, CUS_PAY_STR, namInpLoc ); // What: Text Check Call. Why: The saved name shows again in the custom row's field. How: This checks the field is on screen as text and the payload ran nothing.


} );



test( 'a conditional name typed as markup shows as text', async ( { page : curPagObj } ) => { // What: Conditional Name Test. Why: A conditional's name shows again in its Data tab row. How: This adds a conditional on Data, saves it, and checks the name shows as text.


	await addConFun( curPagObj, INJ_PAY_STR ); // What: Conditional Add Call. Why: The payload is typed where a name goes, and the conditional is created on save. How: This adds the conditional through the Data tab's add row.


	const savNamStr = await savNamFun( curPagObj, ( staAppObj ) => staAppObj.conditionals.map( ( curConObj ) => curConObj.name ), 'conditional added' ); // What: Saved Name String. Why: The tidied name is what the row shows. How: This reads it from the saved state.


	await texCheFun( curPagObj, savNamStr ); // What: Text Check Call. Why: The saved name shows again in the conditional's row. How: This checks it shows as text and ran nothing.


} );



test( 'a conditional card text typed as markup shows as text on its Today day-off card', async ( { page : curPagObj } ) => { // What: Conditional Card Text Test. Why: A conditional's replacement card text shows again on its Today day-off card. How: This adds a conditional with the payload as its card text, saves it, puts a day-off card for it on Today, and checks the text shows as text.


	// #region Conditional Add

	await addConFun( curPagObj, 'Markup Card Conditional', INJ_PAY_STR ); // What: Conditional Add Call. Why: The payload is typed where the day-off card's text goes, and the conditional is created on save. How: This adds the conditional with a plain name and the payload as its card text.


	const savStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.conditionals.some( ( curConObj ) => curConObj.cardText === INJ_PAY_STR ), 'conditional card text saved' ); // What: Saved State Object. Why: The card text is checked once saved. How: This waits for a conditional holding the payload in IndexedDB.
	const savConObj = savStaObj.conditionals.find( ( curConObj ) => curConObj.cardText === INJ_PAY_STR )!;                                                                              // What: Saved Conditional Object. Why: The day-off card is built from it. How: This reads it from the saved state. // What: Non-Null Note. Why: The wait above only resolves once a conditional matches. How: The ! tells TypeScript the find succeeded.

	// #endregion Conditional Add



	// #region Day-Off Card Open

	savStaObj.today.entries.push({ // What: Day-Off Entry Push. Why: A day-off card only appears once the generator triggers the conditional, which depends on its mode and can't be forced from the page. How: This adds the card the generator would build for the saved conditional.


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


	});

	await wriStaFun( curPagObj, savStaObj ); // What: State Write Call. Why: The app loads the day with the card in its list. How: This writes the state with the day-off entry.

	await opeDayFun( curPagObj, FIX_DAY_STR ); // What: Day Open Call. Why: Today shows the saved list. How: This reloads the app on the fixed day.

	// #endregion Day-Off Card Open



	await texCheFun( curPagObj, INJ_PAY_STR ); // What: Text Check Call. Why: The card text shows again on the day-off card. How: This checks it shows as text and ran nothing.


} );



test( 'a group name typed as markup in the Today header shows as text', async ( { page : curPagObj } ) => { // What: Group Header Name Test. Why: A group's name shows again in its Today header. How: This renames the first group in Edit Mode and checks the name shows as text.


	await curPagObj.locator( EDI_OPE_STR ).first().click(); // What: Edit Open Call. Why: A group's name only becomes a rename button in Edit Mode. How: This opens Edit Mode.
	await renGroFun( curPagObj, curPagObj.locator( '[data-element-name-hook~="groNamBut"]' ).first(), INJ_PAY_STR ); // What: Payload Rename Call. Why: The payload is typed where a name goes. How: This renames the first group through its name field.


	const savNamStr = await savNamFun( curPagObj, ( staAppObj ) => staAppObj.pickers.map( ( curPicObj ) => curPicObj.group ), 'group renamed' ); // What: Saved Name String. Why: The tidied name is what the header shows. How: This reads it from the saved state.


	await texCheFun( curPagObj, savNamStr ); // What: Text Check Call. Why: The saved name shows again in the group's header. How: This checks it shows as text and ran nothing.


} );



test( 'a group name typed as markup in the picker controls shows as text', async ( { page : curPagObj } ) => { // What: Controls Group Name Test. Why: A picker's group shows again on its Data tab card. How: This creates a group in the first card's controls, saves, and checks the name shows as text.


	const carSecLoc = await opeDapFun( curPagObj ); // What: Card Section Locator. Why: The first picker is regrouped, and its group lives in the controls. How: This opens the Data tab, then the first picker's card and controls, and hands back the section.


	await carSecLoc.locator( '[data-element-name-hook~="basGroDiv"]' ).getByRole( 'button', { name : 'New Group' } ).click(); // What: New Group Click. Why: A new group starts from its own pill. How: This opens the inline field.

	await carSecLoc.locator( '[data-element-name-hook~="basGroDiv"] input[aria-label="Group name"]' ).fill( INJ_PAY_STR ); // What: Group Fill Call. Why: The payload is typed where a group's name goes. How: This fills the field.

	await carSecLoc.locator( '[data-element-name-hook~="basGroDiv"]' ).getByRole( 'button', { name : 'Create group' } ).click();       // What: Group Create Click. Why: The new group is chosen for the picker. How: This confirms it.
	await carSecLoc.locator( '[data-element-name-hook~="picFooDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Save Click Call. Why: "Save" commits the draft. How: This clicks it.


	const savNamStr = await savNamFun( curPagObj, ( staAppObj ) => staAppObj.pickers.map( ( curPicObj ) => curPicObj.group ), 'group saved' ); // What: Saved Name String. Why: The tidied name is what the card shows. How: This reads it from the saved state.


	await texCheFun( curPagObj, savNamStr ); // What: Text Check Call. Why: The saved name shows again on the card and its group rail. How: This checks it shows as text and ran nothing.


} );



test( 'a picker name, a new group name, and an item name typed as markup in the picker form show as text', async ( { page : curPagObj } ) => { // What: Form Name Test. Why: A new item's name shows again in the form's own pool row, and the picker's name and group show again on the Pickers tab, the name in the picker's heading and the group in the group rail. How: This creates a picker through the form with the payload as its name, a new group's name, and an item's name, and checks each shows as text.


	await selTabFun( curPagObj, 'picker' ); // What: Tab Switch Call. Why: The form lives on the Pickers tab. How: This switches to it.



	await crePicFun( curPagObj, INJ_PAY_STR, [ INJ_PAY_STR, 'Markup Item B' ], INJ_PAY_STR, async () => { // What: Picker Create Call. Why: The payload is typed where a picker's name, a new group's name, and an item's name go, and the item's pool row is gone once the picker is created. How: This fills the form, checks the pool row just before creating, and creates the picker.


		await texCheFun( curPagObj, INJ_PAY_STR, curPagObj.locator( '[class*="pooNamDiv"]', { hasText : INJ_PAY_STR } ) ); // What: Pool Text Check Call. Why: The item's name shows again in the form's pool row. How: This checks a pool row reads the name as text and it ran nothing.


	} );


	const savGroStr = await savNamFun( curPagObj, ( staAppObj ) => staAppObj.pickers.map( ( curPicObj ) => curPicObj.group ), 'picker created' );   // What: Saved Group String. Why: The tidied group name is what the group rail shows. How: This reads it from the saved state.
	const savNamStr = await savNamFun( curPagObj, ( staAppObj ) => staAppObj.pickers.map( ( curPicObj ) => curPicObj.name ), 'picker name saved' ); // What: Saved Name String. Why: The tidied picker name is what its heading shows. How: This reads it from the saved state.


	await texCheFun( curPagObj, savGroStr, curPagObj.getByRole( 'tab', { name : `${ savGroStr } 1` } ) );  // What: Group Text Check Call. Why: The saved group shows again in the Pickers tab's group rail, beside its picker count. How: This checks the group's tab reads the name and its count of one, and the name ran nothing.
	await texCheFun( curPagObj, savNamStr, curPagObj.locator( '[data-element-name-hook~="picTitHea"]' ) ); // What: Name Text Check Call. Why: The saved picker name shows again in the heading of the picker just created. How: This checks the heading is on screen as text and the name ran nothing.


} );



test( 'an item name typed as markup on the Pickers item card shows as text', async ( { page : curPagObj } ) => { // What: Pickers Item Name Test. Why: An item's name shows again in its picker's pool on the Pickers tab. How: This renames the first pool item and checks the name shows as text.


	await selTabFun( curPagObj, 'picker' ); // What: Tab Switch Call. Why: Pool items are on the Pickers tab. How: This switches to it.



	await curPagObj.locator( POO_EDI_STR ).first().click(); // What: Editor Open Call. Why: Renaming happens in the editor. How: This opens it.

	await curPagObj.locator( '[data-element-name-hook~="lisIteDiv"] [data-element-name-hook~="rowNamInp"]' ).first().fill( INJ_PAY_STR ); // What: Name Fill Call. Why: The payload is typed where a name goes. How: This fills the name field.

	await curPagObj.locator( '[data-element-name-hook~="iteSavBut"]' ).first().click(); // What: Save Click Call. Why: "Save" commits the draft. How: This clicks it.


	const savNamStr = await savNamFun( curPagObj, ( staAppObj ) => staAppObj.items.map( ( curIteObj ) => curIteObj.name ), 'item renamed' ); // What: Saved Name String. Why: The tidied name is what the pool shows. How: This reads it from the saved state.


	await texCheFun( curPagObj, savNamStr ); // What: Text Check Call. Why: The saved name shows again in the pool. How: This checks it shows as text and ran nothing.


} );



test( 'an item name typed as markup on the Today entry card shows as text', async ( { page : curPagObj } ) => { // What: Entry Item Name Test. Why: An item's name shows again on its Today card. How: This renames the first editable card's item in its editor and checks the name shows as text.


	const ediCarLoc = curPagObj.locator( ENT_CAR_STR ).filter( { has : curPagObj.locator( '[aria-label="Edit"]' ) } ).first(); // What: Edit Card Locator. Why: The first editable card is used. How: This finds a picker entry card with an "Edit" button.


	await ediNamFun( ediCarLoc, INJ_PAY_STR ); // What: Name Fill Call. Why: The payload is typed where a name goes. How: This opens the editor and fills the name field.

	await curPagObj.locator( '[data-element-name-hook~="iteSavBut"]' ).first().click(); // What: Save Click Call. Why: "Save" commits the draft. How: This clicks it.


	const savNamStr = await savNamFun( curPagObj, ( staAppObj ) => staAppObj.items.map( ( curIteObj ) => curIteObj.name ), 'item renamed' ); // What: Saved Name String. Why: The tidied name is what the card shows. How: This reads it from the saved state.


	await texCheFun( curPagObj, savNamStr ); // What: Text Check Call. Why: The saved name shows again on the card. How: This checks it shows as text and ran nothing.


} );

// #endregion Module Init


