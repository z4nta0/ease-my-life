


// #region Imports

import { expect      } from '@playwright/test';      // What: Expect. Why: Flows assert on what they changed. How: This makes the assertions.
import { FIX_DAY_STR } from '../support/app.ts';     // What: Fixture Day String. Why: The export date check runs on the day the backup opens on. How: The clock stays on it and the filename must carry it.
import { opeImpFun   } from '../support/states.ts';  // What: Open Import Function. Why: The import prompt check needs the confirm row open. How: This exports the backup and chooses it.
import { opeResFun   } from '../support/states.ts';  // What: Open Reset Function. Why: The reset check needs the confirm pair open. How: This presses "Reset" and waits for the pair's "Cancel".
import { opeTabFun   } from '../support/app.ts';     // What: Open Tab Function. Why: Each flow starts on one tab with real data. How: This loads the backup, opens the app, and switches to the tab.
import { rcdAniFun   } from '../support/watch.ts';   // What: Record Animations Function. Why: Flows confirm their animations played. How: This starts recording.
import { reaStaFun   } from '../support/storage.ts'; // What: Read State Function. Why: Flows compare saved state before and after. How: This reads it.
import { regErrFun   } from '../support/watch.ts';   // What: Register Errors Function. Why: A flow fails on any page error. How: This registers the check and hands back the function that starts each test's watcher.
import { seeAniFun   } from '../support/watch.ts';   // What: Seen Animation Function. Why: Flows confirm their animations played. How: This checks the record.
import { setClcFun   } from '../support/clock.ts';   // What: Set Clock Function. Why: The export date check needs an evening time. How: This moves the fake clock to it.
import { sidPlaFun   } from '../support/states.ts';  // What: Side Placement Function. Why: Picking the side placement is shared with the scan states. How: This chooses "Side" and waits for it to apply.
import { subHolFun   } from '../support/app.ts';     // What: Submit Holiday Function. Why: A custom holiday is added through the Settings form. How: This names, dates, and adds it.
import { test        } from '@playwright/test';      // What: Test. Why: Each flow is its own test. How: This declares them.
import { TIP_URL_STR } from '../support/app.ts';     // What: Tip URL String. Why: The tip button must open the test server's placeholder tip page. How: The new tab's address is checked against it.
import { waiStaFun   } from '../support/storage.ts'; // What: Wait State Function. Why: Saves land a moment after each action. How: This waits for them.


import type { Page } from '@playwright/test'; // What: Page. Why: The side placement helper drives a Playwright page. How: This types its page parameter.

// #endregion Imports



/**
 * settings.spec.ts = Settings Spec
 *
 * @summary
 * Drives the Settings tab's controls on real data, such as choosing a theme,
 * which saves it and fades the page between palettes. A flow whose subject
 * is a saved setting or its data checks the saved state in IndexedDB, and
 * every flow fails on any page or console error.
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

const SCR_TAP_OBJ = { x : 340, y : 400 }; // What: Scrim Tap Object. Why: Each scrim tap lands on the dimmed area beside the drawer. How: This is a point near the scrim's right edge, clear of the drawer that covers its left side.

// #endregion Constants



// #region Helpers

// #region phoSidFun

/**
 * phoSidFun = Phone Side Function
 *
 * @summary
 * Sizes the page to a phone and chooses the "Side" tab bar placement in
 * Settings, which turns the rail into the drawer that exists at 720px wide
 * and below. It expects the Settings tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to size and set.
 *
 * @returns A promise that settles once the side layout applies, with no value.
 *
 * @example
 * ```ts
 * await phoSidFun(curPagObj) // => Promise<void>
 * ```
 *
*/

async function phoSidFun ( curPagObj : Page ) : Promise< void > {


	await curPagObj.setViewportSize( { height : 812, width : 375 } ); // What: Phone Viewport Call. Why: The drawer only exists at 720px wide and below. How: This resizes the page to a phone.

	await sidPlaFun( curPagObj ); // What: Side Placement Call. Why: The drawer is the side placement at a phone width. How: This chooses "Side" and waits for it to apply.


}

// #endregion phoSidFun



// #region helDraFun

/**
 * helDraFun = Help Drawer Function
 *
 * @summary
 * Turns help mode on with the rail drawer open: it moves the tab bar to the
 * side at a phone width, presses the help toggle, and opens the drawer from
 * its handle. It expects the Settings tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to size and drive.
 *
 * @returns A promise that settles once the handle is pressed, with no value.
 *
 * @example
 * ```ts
 * await helDraFun(curPagObj) // => Promise<void>
 * ```
 *
*/

async function helDraFun ( curPagObj : Page ) : Promise< void > {


	await phoSidFun( curPagObj ); // What: Phone Side Call. Why: The drawer is the side placement at a phone width. How: This sizes the page to a phone and chooses "Side".

	await curPagObj.locator( '[data-element-name-hook~="helTogBut"]' ).first().click(); // What: Help Toggle Click Call. Why: The checks read the page with help mode on. How: This turns help mode on.
	await curPagObj.locator( '[data-element-name-hook~="raiHanBut"]' ).first().click(); // What: Drawer Open Call. Why: The drawer is the layer under test. How: This presses the real bar's handle.


}

// #endregion helDraFun

// #endregion Helpers



// #region Module Init

const staErrFun = regErrFun(); // What: Start Errors Function. Why: Each test's page errors are checked when it ends, so every flow starts the watch the same way. How: This registers the after-each check and hands back the function that starts each test's watcher.


test.beforeEach( async ( { page : curPagObj } ) => { // What: Setup Hook. Why: Every flow starts on the Settings tab with errors watched. How: This starts the watcher, opens the backup, and switches tabs.


	staErrFun( curPagObj ); // What: Error Watch Call. Why: Errors are collected from the start. How: This attaches the watcher.

	await opeTabFun( curPagObj, 'settings' ); // What: Settings Tab Open Call. Why: Every flow runs on the Settings tab. How: This loads the backup, opens the app, and switches to the Settings tab.


} );



test( 'a theme choice saves and fades the page', async ( { page : curPagObj } ) => { // What: Theme Test. Why: Themes must save and cross-fade. How: This picks an unchosen light theme, waits for it to save, and checks the page fade.


	const preTheStr = ( await reaStaFun( curPagObj ) )!.appearance.theme; // What: Previous Theme String. Why: The new theme must differ. How: This reads the current one. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.


	await rcdAniFun( curPagObj ); // What: Recording Start Call. Why: The page fade is confirmed. How: This starts recording.

	await curPagObj.locator( '[data-element-name-hook~="theLigDiv"] [role="radio"][aria-checked="false"]' ).first().click(); // What: Theme Click Call. Why: An unchosen theme is picked. How: This clicks the first one.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.appearance.theme !== preTheStr, 'theme saved' ); // What: Theme Save Wait. Why: The theme must reach storage. How: This waits for it to change.

	expect( await seeAniFun( curPagObj, '[data-theme-fade-active]' ), 'theme fade' ).toBe( true ); // What: Fade Assertion. Why: The page fades between palettes. How: This checks its attribute appeared.


} );



test( 'celebration and pick animation choices save', async ( { page : curPagObj } ) => { // What: Animation Choice Test. Why: Both animation choices must save. How: This picks a different option in each and waits for IndexedDB to hold both.


	await curPagObj.locator( '[data-element-name-hook~="celStyDiv"]' ).getByText( 'Ripple', { exact : true } ).click();    // What: Celebration Choice Call. Why: "Ripple" replaces the backup's confetti, and its radio is hidden inside the row's label. How: This clicks the row's name, which checks the radio.
	await curPagObj.locator( '[data-element-name-hook~="picAniDiv"]' ).getByText( 'Spotlight', { exact : true } ).click(); // What: Pick Animation Choice Call. Why: "Spotlight" replaces the backup's reel, and its radio is hidden inside the row's label. How: This clicks the row's name, which checks the radio.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.appearance.completionStyle === 'ripple' && staAppObj.appearance.pickAnim === 'spotlight', 'animation choices saved' ); // What: Choice Save Wait. Why: Both choices must reach storage. How: This waits for them.


} );



test( 'the tab bar moves to the side', async ( { page : curPagObj } ) => { // What: Placement Test. Why: The tab bar's placement must save and apply. How: This picks "Side" and checks the app root's placement and the saved setting.


	await sidPlaFun( curPagObj ); // What: Side Placement Call. Why: "Side" is a different placement. How: This chooses it and waits for it to apply.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.appearance.tabPlacement === 'side', 'placement saved' ); // What: Placement Save Wait. Why: The placement must reach storage. How: This waits for it.

	await expect( curPagObj.locator( '[data-placement]:has( > [data-element-name-hook~="appTabNav"] )' ), 'app root placement' ).toHaveAttribute( 'data-placement', 'side' ); // What: Placement Applied Assertion. Why: The layout follows the app root's placement. How: This finds the app root as the tab bar's parent and checks its attribute.


} );



test( 'the narrow rail drawer holds the page, closes on Escape or a tap on its scrim, and returns focus to its handle', async ( { page : curPagObj } ) => { // What: Rail Drawer Test. Why: At 720px and below the side rail is a modal layer that dims the page. How: This opens the drawer at a phone width and checks the inert main area, Escape, the scrim, and where focus lands.


	const raiHanLoc = curPagObj.locator( '[data-element-name-hook~="raiHanBut"]' ).first(); // What: Rail Handle Locator. Why: The drawer opens and closes from its handle, and focus returns there. How: This finds the real bar's handle.
	const appMaiLoc = curPagObj.locator( '[data-element-name-hook~="appConMai"]' );         // What: App Main Locator. Why: The main area is what the open drawer makes inert. How: This finds it.


	await phoSidFun( curPagObj ); // What: Phone Side Call. Why: The drawer is the side placement at a phone width. How: This sizes the page to a phone and chooses "Side".



	// #region Escape Close

	await raiHanLoc.click(); // What: Drawer Open Call. Why: This is the layer under test. How: This presses the handle.

	await expect( appMaiLoc, 'main area while the drawer is open' ).toHaveAttribute( 'inert', '' ); // What: Main Inert Assertion. Why: An open drawer holds the visitor in itself. How: This expects the main area inert.

	await curPagObj.keyboard.press( 'Escape' ); // What: Escape Press Call. Why: Escape closes the rail drawer. How: This presses it.

	await expect( appMaiLoc, 'main area after Escape' ).not.toHaveAttribute( 'inert', '' );                                                                       // What: Main Live Assertion. Why: Closing the drawer gives the page back. How: This expects the main area no longer inert.
	await expect( raiHanLoc, 'handle after Escape' ).toBeFocused();                                                                                               // What: Handle Focus Assertion. Why: Focus must come back to the control that opened the drawer. How: This expects the handle focused.
	await expect( curPagObj.locator( '[data-element-name-hook~="appTabNav"]' ).first(), 'rail after Escape' ).not.toHaveAttribute( 'data-rail-open-active', '' ); // What: Rail Closed Assertion. Why: Escape closes the drawer itself. How: This expects the rail no longer open.

	// #endregion Escape Close



	// #region Scrim Tap Close

	await raiHanLoc.click();                                                                                      // What: Drawer Reopen Call. Why: The scrim is checked on its own opening. How: This presses the handle again.
	await curPagObj.locator( 'div[aria-hidden="true"][class*="raiScrDiv"]' ).click( { position : SCR_TAP_OBJ } ); // What: Scrim Tap Call. Why: A tap on the dimmed area closes the drawer. How: This clicks the scrim's right edge, clear of the drawer that covers its left side.

	await expect( raiHanLoc, 'handle after the scrim tap' ).toBeFocused(); // What: Scrim Focus Assertion. Why: Focus returns to the handle on this close too. How: This expects the handle focused.

	// #endregion Scrim Tap Close


} );



test( 'an open rail drawer makes the help overlay inert', async ( { page : curPagObj } ) => { // What: Drawer Help Overlay Test. Why: Help mode's overlay sits on the body, outside the inert main area, so the drawer layer has to cover it too. How: This turns help mode on at a phone width, opens the drawer, checks the overlay turns inert, and checks Escape gives it back.


	const oveLoc = curPagObj.locator( '[data-element-name-hook~="modOveDiv"]' ); // What: Overlay Locator. Why: The help overlay is the layer under test. How: This finds it.


	await helDraFun( curPagObj ); // What: Help Drawer Call. Why: The overlay is read with help mode on and the drawer open. How: This sizes the page, turns help mode on, and opens the drawer.

	await expect( oveLoc, 'help overlay under the open drawer' ).toHaveAttribute( 'inert', '' ); // What: Overlay Inert Assertion. Why: Nothing outside the drawer may take focus or be read. How: This expects the overlay inert.

	await curPagObj.keyboard.press( 'Escape' ); // What: Escape Press Call. Why: Closing the drawer gives the overlay back. How: This presses Escape.

	await expect( oveLoc, 'help overlay after the drawer closes' ).not.toHaveAttribute( 'inert', '' ); // What: Overlay Live Assertion. Why: Help mode is still on. How: This expects the overlay no longer inert.


} );



test( 'a tap on the rail drawer scrim still closes the drawer while help mode is on', async ( { page : curPagObj } ) => { // What: Help Mode Scrim Test. Why: Help mode's capture click guard must not swallow the tap that dismisses a modal layer. How: This turns help mode on at a phone width, opens the drawer, taps its scrim, and checks the drawer closed and focus returned to the handle.


	const raiHanLoc = curPagObj.locator( '[data-element-name-hook~="raiHanBut"]' ).first(); // What: Rail Handle Locator. Why: The drawer opens from its handle, and focus returns there. How: This finds the real bar's handle.


	await helDraFun( curPagObj ); // What: Help Drawer Call. Why: The guard under test only runs with help mode on, and the drawer is the layer under test. How: This sizes the page, turns help mode on, and opens the drawer.

	await curPagObj.locator( '[data-element-name-hook~="raiScrDiv"]' ).click( { position : SCR_TAP_OBJ } ); // What: Scrim Tap Call. Why: A tap on the dimmed area closes the drawer. How: This clicks the scrim's right edge, clear of the drawer that covers its left side.

	await expect( curPagObj.locator( '[data-element-name-hook~="appTabNav"]' ).first(), 'rail after the scrim tap' ).not.toHaveAttribute( 'data-rail-open-active', '' ); // What: Rail Closed Assertion. Why: The scrim tap closes the drawer even with help mode on. How: This expects the rail no longer open.
	await expect( raiHanLoc, 'handle after the scrim tap' ).toBeFocused();                                                                                               // What: Handle Focus Assertion. Why: Focus returns to the handle on this close too. How: This expects the handle focused.


} );



test( 'the Daily Generator switch and run time save', async ( { page : curPagObj } ) => { // What: Daily Generator Test. Why: Both generator settings must save. How: This changes the time, then the switch, waiting for IndexedDB to hold each.


	await curPagObj.locator( '[aria-label="Daily Generator run time"]' ).fill( '07:30' ); // What: Time Fill Call. Why: A new run time is set. How: This types it.

	await curPagObj.locator( '[aria-label="Daily Generator run time"]' ).blur(); // What: Time Commit Call. Why: Leaving the field ends the edit the way a person would. How: This moves focus out of it.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.daily.runTime === '07:30', 'run time saved' ); // What: Time Save Wait. Why: The time must reach storage. How: This waits for it.

	await curPagObj.locator( '[aria-label="Run the Daily Generator automatically"]' ).click(); // What: Switch Click Call. Why: The generator is switched to manual. How: This clicks the switch.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.daily.mode !== 'auto', 'generator mode saved' ); // What: Mode Save Wait. Why: The mode must reach storage. How: This waits for it to leave auto.


} );



test( 'holidays can be turned off, added, and removed', async ( { page : curPagObj } ) => { // What: Holiday Test. Why: Disabling, adding, and removing a holiday must each save. How: This disables one, adds one, and removes it, waiting for IndexedDB to hold each change and checking the removed row's exit animation.


	// #region Holiday Disable

	await curPagObj.locator( '[data-element-name-hook~="holLisUno"] [aria-label^="Disable "]' ).first().click(); // What: Disable Click Call. Why: A built-in holiday can be turned off. How: This clicks the first enabled one's switch.


	const disStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.holidays.disabled.length > 0, 'holiday disabled' ); // What: Disabled State Object. Why: The holiday must be off in storage. How: This waits for the disabled list to fill.
	const preCusNum = disStaObj.holidays.custom.length;                                                                          // What: Previous Custom Number. Why: Adding raises the count. How: This reads it.

	// #endregion Holiday Disable



	// #region Holiday Add

	await subHolFun( curPagObj, 'Test Holiday', '2026-11-03' ); // What: Holiday Submit Call. Why: A custom holiday is added through the form. How: This names, dates, and adds one.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.holidays.custom.length === preCusNum + 1, 'holiday added' ); // What: Add Save Wait. Why: The holiday must reach storage. How: This waits for it.

	// #endregion Holiday Add



	// #region Holiday Remove

	await rcdAniFun( curPagObj ); // What: Recording Start Call. Why: The row's exit is confirmed. How: This starts recording.

	await curPagObj.locator( '[aria-label="Remove Test Holiday"]' ).click(); // What: Remove Click Call. Why: A custom holiday can be removed. How: This clicks its remove button.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.holidays.custom.length === preCusNum, 'holiday removed' ); // What: Remove Save Wait. Why: The removal must reach storage. How: This waits for it.

	expect( await seeAniFun( curPagObj, 'holRowIte--exiting' ), 'holiday row exit' ).toBe( true ); // What: Exit Assertion. Why: The row animates out. How: This checks its class appeared.

	// #endregion Holiday Remove


} );



test( 'an exported backup imports back', async ( { page : curPagObj }, tesInfObj ) => { // What: Backup Round Trip Test. Why: Export and import must round trip. How: This exports, imports the file, and compares.


	// #region Backup Export

	const preStaObj = ( await reaStaFun( curPagObj ) )!; // What: Previous State Object. Why: The import is compared with the export. How: This reads the state. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.


	const [ dowFilObj ] = await Promise.all( [ curPagObj.waitForEvent( 'download' ), curPagObj.locator( '[data-element-name-hook~="expRowDiv"]' ).getByRole( 'button', { name : 'Export' } ).click() ] ); // What: Download File Object. Why: "Export" downloads a file. How: This clicks "Export" and catches the download.

	const filPatStr = tesInfObj.outputPath( 'backup.json' ); // What: File Path String. Why: The file is imported next. How: This picks a path in the test's output.


	await dowFilObj.saveAs( filPatStr ); // What: Download Save Call. Why: The import reads the file from disk. How: This saves it.

	await subHolFun( curPagObj, 'Import Probe', '2026-11-03' ); // What: Holiday Submit Call. Why: A change made after the export gives the import something to undo. How: This adds a custom holiday the exported file lacks.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.holidays.custom.length === preStaObj.holidays.custom.length + 1, 'probe holiday saved' ); // What: Probe Save Wait. Why: The import must start from a state that differs from the file. How: This waits for the holiday to reach storage.

	// #endregion Backup Export



	// #region Backup Import

	await curPagObj.locator( '[data-element-name-hook~="impRowDiv"] input[type="file"]' ).setInputFiles( filPatStr ); // What: File Choice Call. Why: "Import" starts from a chosen file. How: This sets it on the input.

	await curPagObj.locator( '[data-element-name-hook~="impRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Import' } ).last().click(); // What: Import Confirm Call. Why: The import replaces the data once confirmed. How: This clicks "Import".

	await expect( curPagObj.locator( '[data-element-name-hook~="impRowDiv"] [data-message-ok-active]' ), 'import message' ).toBeVisible(); // What: Import Message Assertion. Why: A good import says so. How: This checks the success message.


	const impStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.holidays.custom.length === preStaObj.holidays.custom.length, 'import saved' ); // What: Import State Object. Why: The import removes the probe holiday the file lacks, so the state matches the export only once the import is saved. How: This waits for the custom holiday count to return to the export's.


	expect( [ impStaObj.items.length, impStaObj.tasks.length, impStaObj.pickLog.length ], 'round trip' ).toEqual( [ preStaObj.items.length, preStaObj.tasks.length, preStaObj.pickLog.length ] ); // What: Round Trip Assertion. Why: The record counts survive the round trip. How: This compares the record counts.

	// #endregion Backup Import


} );



test( 'an evening export is named for the local day', async ( { page : curPagObj } ) => { // What: Export Date Test. Why: An evening in Chicago is already tomorrow in UTC, and the filename has to carry the local day. How: This exports at 9:00 PM and checks the downloaded file's name.


	await setClcFun( curPagObj, FIX_DAY_STR, 21 ); // What: Evening Clock Call. Why: The UTC date differs from the Chicago date only late in the day. How: This moves the clock to 9:00 PM on the same day.



	const [ dowFilObj ] = await Promise.all( [ curPagObj.waitForEvent( 'download' ), curPagObj.locator( '[data-element-name-hook~="expRowDiv"]' ).getByRole( 'button', { name : 'Export' } ).click() ] ); // What: Download File Object. Why: The filename is read from the download itself. How: This clicks "Export" while waiting for the download.



	expect( dowFilObj.suggestedFilename() ).toBe( `ease-my-life-${ FIX_DAY_STR }.json` ); // What: Filename Assertion. Why: The name must carry the local day. How: This compares it with the fixture day.


} );



test( 'the "Buy Me a Coffee" button opens the tip page in a new tab', async ( { page : curPagObj } ) => { // What: Tip Page Test. Why: The tip button must reach the tip page without leaving the app. How: This clicks it and checks the new tab and the app's own page.


	// #region Tip Button Check

	const tipButLoc = curPagObj.locator( '[data-element-name-hook~="tipCofBut"]' ); // What: Tip Button Locator. Why: The test clicks the About section's tip button. How: This finds it by its hook.


	await expect( tipButLoc, 'tip button enabled' ).toBeEnabled(); // What: Enabled Assertion. Why: A build with a tip page address enables the button. How: This checks it isn't disabled.

	// #endregion Tip Button Check



	// #region Tip Page Open

	const [ tipPagObj ] = await Promise.all( [ curPagObj.context().waitForEvent( 'page' ), tipButLoc.click() ] ); // What: Tip Page Object. Why: The tip page opens in a new tab. How: This clicks the button and catches the tab it opens.


	await tipPagObj.waitForLoadState(); // What: Tab Load Wait. Why: The new tab's address settles once it loads. How: This waits for its load event.

	expect( tipPagObj.url(), 'tip page address' ).toContain( TIP_URL_STR ); // What: Tip Page Address Assertion. Why: The tab must open the configured tip page. How: This checks its address.

	await expect( curPagObj, 'app stays put' ).toHaveURL( /^[^?]*\/(#settings)?$/ ); // What: App Address Assertion. Why: The app's own tab must not navigate away. How: This checks it's still on the app's root.

	// #endregion Tip Page Open


} );



test( 'the legal panels open and close', async ( { page : curPagObj } ) => { // What: Legal Panel Test. Why: The legal panels must open and close. How: This opens the privacy panel and closes it, checking it shows, animates out, and leaves the page.


	// #region Panel Open

	const panDiaLoc = curPagObj.locator( '[data-element-name-hook~="legBacDiv"]' ).getByRole( 'dialog', { name : 'Privacy Policy' } ); // What: Panel Dialog Locator. Why: The panel sits in the modal's backdrop, which carries the modal's hook. How: This finds the privacy dialog inside it.


	await curPagObj.locator( '[data-element-name-hook~="priRowDiv"] button' ).first().click(); // What: Panel Open Call. Why: The privacy row opens its panel. How: This clicks its button.

	await expect( panDiaLoc, 'panel open' ).toBeVisible(); // What: Panel Open Assertion. Why: The panel shows. How: This checks it's visible.

	// #endregion Panel Open



	// #region Panel Close

	await rcdAniFun( curPagObj ); // What: Recording Start Call. Why: The closing animation is confirmed. How: This starts recording.

	await panDiaLoc.locator( '[aria-label="Close"]' ).click(); // What: Panel Close Call. Why: "Close" dismisses the panel. How: This clicks it.

	expect( await seeAniFun( curPagObj, 'legPanDiv--closing' ), 'panel close' ).toBe( true ); // What: Close Animation Assertion. Why: The panel animates out. How: This checks its class appeared.

	await expect( curPagObj.locator( '[data-element-name-hook~="legBacDiv"]' ), 'panel gone' ).toHaveCount( 0 ); // What: Panel Gone Assertion. Why: The modal leaves once closed. How: This checks its backdrop is gone.

	// #endregion Panel Close


} );



test( 'a cancelled import prompt leaves with its buttons', async ( { page : curPagObj } ) => { // What: Import Prompt Leave Test. Why: The prompt must fade out with the confirm pair rather than vanish. How: This opens the import confirm, cancels it, and checks the prompt was marked leaving before it went.


	await opeImpFun( curPagObj ); // What: Import Open Call. Why: The prompt shows once a backup is chosen. How: This opens the confirm and waits for its pair.



	await rcdAniFun( curPagObj ); // What: Recording Start Call. Why: The leave is over too quickly to catch by looking. How: This starts recording.

	await curPagObj.locator( '[data-element-name-hook~="impRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ).click(); // What: Cancel Click Call. Why: "Cancel" drops the staged file. How: This clicks it.

	expect( await seeAniFun( curPagObj, '[data-message-leave-active]' ), 'prompt leave' ).toBe( true ); // What: Leave Assertion. Why: The prompt leaves with the buttons. How: This checks its attribute appeared.

	await expect( curPagObj.locator( '[data-message-warn-active]' ), 'prompt gone' ).toHaveCount( 0 ); // What: Prompt Gone Assertion. Why: The prompt goes once it has left. How: This checks none remains.


} );



test( 'cancelling a reset keeps the data', async ( { page : curPagObj } ) => { // What: Reset Cancel Test. Why: A cancelled reset must not wipe anything. How: This opens the reset confirm and cancels.


	const preStaObj = ( await reaStaFun( curPagObj ) )!; // What: Previous State Object. Why: The data must survive. How: This reads it first. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.


	await opeResFun( curPagObj ); // What: Reset Open Call. Why: "Reset" asks to confirm. How: This opens the confirm and waits for its pair.



	await curPagObj.locator( '[data-element-name-hook~="resRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ).click(); // What: Cancel Click Call. Why: "Cancel" keeps the data. How: This clicks it.

	await curPagObj.waitForTimeout( 800 ); // What: Settle Wait. Why: A wrong wipe would land quickly. How: This waits past the save delay.

	expect( ( await reaStaFun( curPagObj ) )!.pickers.length, 'data kept' ).toBe( preStaObj.pickers.length ); // What: Data Kept Assertion. Why: The pickers are still there. How: This compares the count. // What: Non-Null Note. Why: A kept state still exists. How: The ! tells TypeScript it does.


} );



test( 'a closed rail drawer holds no Tab stops, and choosing a tab in it moves focus to its handle', async ( { page : curPagObj } ) => { // What: Closed Drawer Test. Why: A closed drawer is off screen, so its brand and tabs must leave the Tab order, and choosing a tab hides the focused button. How: This checks the closed drawer's tabs are hidden, opens it, presses a tab from the keyboard, and checks focus lands on the handle.


	const raiHanLoc = curPagObj.locator( '[data-element-name-hook~="raiHanBut"]' ).first();                                                                           // What: Rail Handle Locator. Why: The drawer opens from its handle, and focus returns there. How: This finds the real bar's handle.
	const staButLoc = curPagObj.locator( '[data-element-name-hook~="appTabNav"]' ).first().locator( '[data-element-name-hook~="navTabBut"]' ).getByText( 'Stats' ); // What: Stats Button Locator. Why: A tab other than the open one is chosen. How: This finds the real bar's "Stats" label.


	await phoSidFun( curPagObj ); // What: Phone Side Call. Why: The drawer is the side placement at a phone width. How: This sizes the page to a phone and chooses "Side".



	await expect( staButLoc, 'tab in the closed drawer' ).toBeHidden();         // What: Hidden Tab Assertion. Why: A tab off screen must not take focus or be read. How: This expects it hidden.
	await expect( raiHanLoc, 'handle beside the closed drawer' ).toBeVisible(); // What: Visible Handle Assertion. Why: The handle is how the drawer opens. How: This expects it shown.

	await raiHanLoc.click(); // What: Drawer Open Call. Why: A tab is chosen from the open drawer. How: This presses the handle.

	await curPagObj.locator( '[data-element-name-hook~="appTabNav"]' ).first().getByRole( 'button', { exact : true, name : 'Stats' } ).press( 'Enter' ); // What: Tab Press Call. Why: A keyboard user chooses a tab, which closes the drawer. How: This presses Enter on "Stats".

	await expect( raiHanLoc, 'handle after choosing a tab' ).toBeFocused(); // What: Handle Focus Assertion. Why: The pressed tab is hidden with the drawer. How: This expects the handle focused.
	await expect( staButLoc, 'tab after the drawer closes' ).toBeHidden();  // What: Closed Again Assertion. Why: The drawer closed with the choice. How: This expects the tab hidden.


} );



test( 'focus moving into an open help tip keeps it open', async ( { page : curPagObj } ) => { // What: Help Tip Focus Test. Why: A scrolling tip can take focus, which must not count as moving past it. How: This opens a tip, focuses the tip itself, and checks it stays.


	const tipLoc = curPagObj.locator( '[data-element-name-hook~="helTipDiv"]' ); // What: Tip Locator. Why: The open tip is the control under test. How: This finds it.


	await curPagObj.locator( '[data-element-name-hook~="helTogBut"]' ).first().click(); // What: Help Toggle Click Call. Why: Tips only open in help mode. How: This turns help mode on.
	await curPagObj.locator( '[data-element-name-hook~="helBadBut"]' ).first().click(); // What: Badge Click Call. Why: A badge opens its tip. How: This presses the first one.

	await expect( tipLoc, 'open tip' ).toBeVisible(); // What: Tip Open Assertion. Why: The focus move needs a tip to land in. How: This checks the tip shows.

	await tipLoc.evaluate( ( tipCurEle : HTMLElement ) => { tipCurEle.tabIndex = 0; tipCurEle.focus(); } ); // What: Tip Focus Call. Why: A tip that scrolls is focusable in some browsers, so the test makes this one focusable the same way. How: This gives the tip a Tab stop and focuses it.

	await expect( tipLoc, 'tip after it takes focus' ).toBeFocused();                                            // What: Tip Focused Assertion. Why: The focus move must have happened. How: This checks the tip holds focus.
	await expect( curPagObj.locator( '[data-badge-open-active]' ), 'badge still marked open' ).toHaveCount( 1 ); // What: Tip Kept Assertion. Why: Focus inside the tip is not focus past it. How: This checks the badge still reads open.


} );



test( 'content arriving above keeps the page where it was scrolled', async ( { page : curPagObj } ) => { // What: Scroll Anchor Test. Why: A note that appears a few seconds after launch must not move what's being read or pressed below it. How: This scrolls down, adds a block at the top of the page, and checks "Contact Support" stays put.


	const conButLoc = curPagObj.getByRole( 'button', { exact : true, name : 'Contact Support' } ); // What: Contact Button Locator. Why: A control far down the page shows any jump. How: This finds the support form's button.


	const reaTopFun = () : Promise< number > => conButLoc.evaluate( ( conCurEle : HTMLElement ) => conCurEle.getBoundingClientRect().top ); // What: Read Top Function. Why: The button's place is read before and after the change. How: This reads its top edge.


	await conButLoc.evaluate( ( conCurEle : HTMLElement ) => conCurEle.scrollIntoView( { block : 'center' } ) ); // What: Scroll Down Call. Why: The position is only held once the page is scrolled. How: This centers the button.

	await curPagObj.waitForTimeout( 300 ); // What: Scroll Settle Wait. Why: The browser picks what to hold the position by as it draws. How: This leaves it time to draw the scrolled page.


	const preTopNum = await reaTopFun(); // What: Previous Top Number. Why: The button's place before the change is the one to keep. How: This reads it.


	await curPagObj.locator( '[data-element-name-hook~="appConMai"] section' ).first().evaluate( ( secCurEle : HTMLElement ) => { // What: Block Insert Call. Why: The real note's timing depends on the browser, so the test makes its own change. How: This adds a 170px block at the top of the first section.


		const newBloDiv = document.createElement( 'div' ); // What: New Block Div. Why: Content has to arrive above the button. How: This makes an empty block.


		newBloDiv.style.height = '170px'; // What: Block Height Assignment. Why: The block has to push the page by a visible amount. How: This gives it about the note's own height.

		secCurEle.prepend( newBloDiv ); // What: Block Prepend Call. Why: The block goes above everything on the page. How: This puts it first in the section.


	} );


	await expect.poll( async () => Math.abs( await reaTopFun() - preTopNum ), { message : 'pixels the button moved' } ).toBeLessThanOrEqual( 1 ); // What: Held Position Assertion. Why: What's on screen must not stay moved, and the browser corrects it on its next drawing. How: This waits for the button to sit where it was, allowing a pixel for rounding.


} );

// #endregion Module Init


