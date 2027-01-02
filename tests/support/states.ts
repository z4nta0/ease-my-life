


// #region Imports

import { addRemFun   } from './app.ts';           // What: Add Reminder Function. Why: The reminder confirm and editor states need a reminder on Today. How: This adds one through the quick-add form.
import { aniEndFun   } from './accessibility.ts'; // What: Animation End Function. Why: The legal page is read once its animations settle. How: This waits for them to finish.
import { COA_CAR_STR } from './app.ts';           // What: Coach Card String. Why: A tour state is read once its card shows. How: This selects the visible card.
import { colRenFun   } from './app.ts';           // What: Collide Rename Function. Why: The merge prompt state needs two groups with one name. How: This renames the first group to the second's name.
import { EDI_OPE_STR } from './app.ts';           // What: Edit Opener String. Why: Edit Mode opens from the rail or the footer. How: This selects both openers.
import { ENT_CAR_STR } from './today.ts';         // What: Entry Card String. Why: The item confirm state opens a real entry card's editor. How: This selects one.
import { fakInsFun   } from './app.ts';           // What: Fake Install Function. Why: The install result state needs the browser's install offer. How: This fires a faked offer.
import { FIX_DAY_STR } from './app.ts';           // What: Fixture Day String. Why: A fresh install still opens on the suites' fixed day. How: This is that Chicago date.
import { insClcFun   } from './clock.ts';         // What: Install Clock Function. Why: A fresh install still opens on the suites' fixed day. How: This installs the fake clock.
import { INT_MOD_STR } from './app.ts';           // What: Intro Modal String. Why: The tour state begins from its intro modal. How: This selects it.
import { opeCarFun   } from './app.ts';           // What: Open Card Function. Why: A closed Data card hides what a state opens. How: This opens the card's header when it reads closed.
import { opeConFun   } from './app.ts';           // What: Open Conditional Function. Why: The Conditionals card must be open before a row is added. How: This finds the card and opens it when it reads closed.
import { opeDisFun   } from './app.ts';           // What: Open Disclosure Function. Why: A closed Data section hides what a state opens. How: This presses the button when it reads closed.
import { opeFixFun   } from './app.ts';           // What: Open Fixture Function. Why: Most states run on real data. How: This loads the backup on its fixed day.
import { opePicFun   } from './app.ts';           // What: Open Picker Function. Why: The picker confirm state works in the first picker's card. How: This opens it and its "Controls".
import { picOneFun   } from './today.ts';         // What: Pick One Function. Why: The pick state needs a pick the reel has settled on. How: This presses "Pick One" and waits for "Send to Today" to enable.
import { remCarFun   } from './app.ts';           // What: Reminder Card Function. Why: The reminder state works inside the Reminders card. How: This opens the card and its section and hands the card back.
import { selTabFun   } from './app.ts';           // What: Select Tab Function. Why: Each state opens one tab. How: This switches to it through the navigation.
import { senFilFun   } from './app.ts';           // What: Send Filled Function. Why: The support form's result states need a send with the server's answer faked. How: This fills the open form, fakes the answer, and presses "Send".
import { tabTopFun   } from './scripted.ts';      // What: Tab Top Function. Why: Switching tabs moves the Tab starting point into the tab bar. How: This puts it back at the top of the page.


import type { Locator } from '@playwright/test'; // What: Locator. Why: The delete confirm opens inside a footer. How: This types opeDelFun's locator parameter.
import type { Page    } from '@playwright/test'; // What: Page. Why: Opening a state drives a Playwright page. How: This types opeStaFun's page parameter.

// #endregion Imports



/**
 * states.ts = States
 *
 * @summary
 * The app states the accessibility and feedback suites visit, and the helper
 * that opens one. A state is a tab at a width, usually on the real-data
 * backup (an empty install for the welcome and checklist states), sometimes
 * with something opened on it, and the states are kept in lists, such as the
 * shared list of every tab at phone and desktop widths. Opening a state waits
 * for the fonts before its action and for running animations to settle after
 * it, so nothing is measured mid-fade.
 *
 * Sections:
 *  - Types
 *  - Constants
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type StaRcdTyp = { // What: State Record Type. Why: Every check reads the same description of a state. How: This names a state, its tab, its viewport, whether it runs on real data, an optional action, and an optional open pop-up.


	actFun? : ( curPagObj : Page ) => Promise< void >, // What: Action Function. Why: Some states need something opened after the tab shows. How: This runs against the loaded page, e.g. turning help mode on.
	fixBoo  : boolean,                                 // What: Fixture Boolean. Why: Most states need real data, but the welcome modal only shows on an empty install. How: This is true when the backup is loaded.
	heiNum  : number,                                  // What: Height Number. Why: The viewport's height decides what's on screen. How: This is the viewport height in CSS pixels.
	ideStr  : string,                                  // What: Identifier String. Why: Each test names the state it checks. How: This becomes part of the test title.
	popStr? : string,                                  // What: Pop-Up String. Why: A pop-up that doesn't hold focus has to close once focus moves past it, or it could cover the next stop. How: This holds the selector matching the state's open pop-up, which the keyboard walk expects gone after its first stop.
	tabStr  : string,                                  // What: Tab String. Why: Each state shows one tab. How: This is the tab's navigation ID: `today`, `picker`, `stats`, `data`, or `settings`.
	widNum  : number                                   // What: Width Number. Why: Layouts change with width. How: This is the viewport width in CSS pixels.


};

// #endregion Types



// #region Constants

const LEG_PAT_ARR = [ '/privacy', '/terms' ]; // What: Legal Path Array. Why: The privacy policy and terms are static pages of their own, outside the app's states, and get the same checks. How: This lists their addresses.



// #region REG_STA_ARR

/**
 * REG_STA_ARR = Regeneration State Array
 *
 * @summary
 * The state only the feedback suite visits: Today partway through a
 * regeneration, with the page's longer timers held so the loader cards that
 * wait their turn stay on the page. A regeneration is a passing moment rather
 * than a look a visitor can stay on, so the accessibility suites leave it
 * out. The row shares the {@link StaRcdTyp} shape the shared states use.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const REG_STA_ARR : StaRcdTyp[] = [ // What: Regeneration State Array. Why: The loader cards' pending look exists only while a list regenerates. How: This holds the regenerating state, which stops partway through.


	{ // What: Regenerating Desktop State. Why: A regenerating list shows loader cards that wait pending, a look no other state holds. How: This opens Today at 1,280px and regenerates the list with its longer timers held, so a pending card stays.


		fixBoo : true,
		heiNum : 800,
		ideStr : 'regenerating-desktop',
		tabStr : 'today',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Regenerating Desktop Action Function. Why: The state shows the cascade stopped with cards still pending. How: This holds the page's longer timers, confirms "Regenerate", and waits for a pending loader card.


			await curPagObj.locator( '[data-element-name-hook~="genLisBut"]' ).click(); // What: Regenerate Open Call. Why: "Regenerate" asks to confirm first. How: This opens the confirm.


			await curPagObj.evaluate( () => { // What: Cascade Hold Call. Why: The cascade steps through its slots on timers, and a held cascade keeps the later slots pending while the checks read. The cascade is also skipped under reduced motion, so the script's own check of that setting has to answer no, while the stylesheet's reduced-motion rules still apply. How: This replaces setTimeout with one that never fires a wait longer than 50ms, apart from the 450ms scroll wait before the cascade, replaces setInterval with one that never fires a repeat longer than 50ms, and makes the script's reduced-motion query read false.


				const oriIntFun = window.setInterval;               // What: Original Interval Function. Why: Short repeats must still run. How: This keeps the real setInterval.
				const oriTimFun = window.setTimeout;                // What: Original Timer Function. Why: Short waits, such as an animation's own, must still run. How: This keeps the real setTimeout.
				const oriMedFun = window.matchMedia.bind( window ); // What: Original Media Function. Why: Every other media query must keep answering for real. How: This keeps the real matchMedia.


				window.setTimeout  = ( ( curTimFun : TimerHandler, delValNum? : number, ...argLisArr : unknown[] ) => ( delValNum ?? 0 ) > 50 && delValNum !== 450 ? 0 : oriTimFun( curTimFun, delValNum, ...argLisArr ) ) as typeof window.setTimeout;                                       // What: Timer Hold Assignment. Why: A cascade step waits longer than 50ms, so it never moves on. How: This returns a dead timer ID for a longer wait, except the 450ms scroll wait, and the real timer otherwise. // What: Type Assertion Note. Why: The replacement keeps setTimeout's call shape but not its overload types. How: The as lets it stand in for the original.
				window.setInterval = ( ( curTimFun : TimerHandler, delValNum? : number, ...argLisArr : unknown[] ) => ( delValNum ?? 0 ) > 50 ? 0 : oriIntFun( curTimFun, delValNum, ...argLisArr ) ) as typeof window.setInterval;                                                           // What: Interval Hold Assignment. Why: A loader card's reel swaps its name every 90ms, which would keep the page animating and never settle. How: This returns a dead timer ID for a repeat longer than 50ms and the real one otherwise. // What: Type Assertion Note. Why: The replacement keeps setInterval's call shape but not its overload types. How: The as lets it stand in for the original.
				window.matchMedia  = ( ( curQueStr : string ) => curQueStr === '(prefers-reduced-motion: reduce)' ? { addEventListener : () => undefined, matches : false, media : curQueStr, removeEventListener : () => undefined } : oriMedFun( curQueStr ) ) as typeof window.matchMedia; // What: Reduced Motion Query Assignment. Why: The cascade only runs when the script finds motion allowed. How: This answers that one query with no match and passes every other query through. // What: Type Assertion Note. Why: The stand-in has only the parts the app reads. How: The as lets it stand in for the real MediaQueryList function.


			} );


			await curPagObj.locator( '[data-element-name-hook~="genConBut"]' ).click(); // What: Regenerate Confirm Call. Why: The cascade starts once confirmed. How: This clicks "Continue".

			await curPagObj.locator( '[data-slot-pending-active]' ).first().waitFor(); // What: Pending Card Wait. Why: The state holds a card that has not had its turn. How: This waits for one.


		}


	}


];

// #endregion REG_STA_ARR



// #region STA_RCD_ARR

/**
 * STA_RCD_ARR = State Record Array
 *
 * @summary
 * The shared states the checks visit: each tab on the real-data backup at a
 * phone width (375px) and a desktop width (1,280px), help mode turned on over
 * Today, the Privacy Policy panel open over Settings, a settled pick on
 * Pickers, and the welcome modal a fresh install opens with at each width.
 * Every row shares the {@link StaRcdTyp} shape, so its fields carry no
 * comments of their own, apart from each action function's own note:
 *
 * - `actFun` (Function): Action Function, run after the tab shows to open
 *   something on it. Only the help mode, privacy, and pick result rows have
 *   one.
 *
 * - `fixBoo` (Boolean): Fixture Boolean, true when the real-data backup is
 *   loaded, false for an empty install.
 *
 * - `heiNum` (Number): Height Number, the viewport height in CSS pixels.
 *
 * - `ideStr` (String): Identifier String, the state's name in test titles.
 *
 * - `popStr` (String): Pop-Up String, the selector matching an open pop-up
 *   the keyboard walk expects to close. None of these rows has one.
 *
 * - `tabStr` (String): Tab String, the tab's navigation ID.
 *
 * - `widNum` (Number): Width Number, the viewport width in CSS pixels.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const STA_RCD_ARR : StaRcdTyp[] = [ // What: State Record Array. Why: The checks share this list of the plain tabs and a few opened looks. How: Each row names a state, its tab, its viewport, and whether it loads the backup, and the opened states add an action.


	{ fixBoo : true,  heiNum : 800, ideStr : 'today-desktop',    tabStr : 'today',    widNum : 1280 }, // What: Today Desktop State. Why: The day's list is the app's main screen. How: This opens Today at 1,280px.
	{ fixBoo : true,  heiNum : 812, ideStr : 'today-phone',      tabStr : 'today',    widNum : 375  }, // What: Today Phone State. Why: The day's list and the tab bar lay out differently on a phone. How: This opens Today at 375px.
	{ fixBoo : true,  heiNum : 800, ideStr : 'pickers-desktop',  tabStr : 'picker',   widNum : 1280 }, // What: Pickers Desktop State. Why: Pickers are spun and managed here. How: This opens Pickers at 1,280px.
	{ fixBoo : true,  heiNum : 812, ideStr : 'pickers-phone',    tabStr : 'picker',   widNum : 375  }, // What: Pickers Phone State. Why: The picker rails scroll sideways on a phone. How: This opens Pickers at 375px.
	{ fixBoo : true,  heiNum : 800, ideStr : 'stats-desktop',    tabStr : 'stats',    widNum : 1280 }, // What: Stats Desktop State. Why: The charts and tables carry the most text and color. How: This opens Stats at 1,280px.
	{ fixBoo : true,  heiNum : 812, ideStr : 'stats-phone',      tabStr : 'stats',    widNum : 375  }, // What: Stats Phone State. Why: The tables reflow on a phone. How: This opens Stats at 375px.
	{ fixBoo : true,  heiNum : 800, ideStr : 'data-desktop',     tabStr : 'data',     widNum : 1280 }, // What: Data Desktop State. Why: The pickers, items, and reminders are edited here. How: This opens Data at 1,280px.
	{ fixBoo : true,  heiNum : 812, ideStr : 'data-phone',       tabStr : 'data',     widNum : 375  }, // What: Data Phone State. Why: The section cards stack on a phone. How: This opens Data at 375px.
	{ fixBoo : true,  heiNum : 800, ideStr : 'settings-desktop', tabStr : 'settings', widNum : 1280 }, // What: Settings Desktop State. Why: The settings and the support form live here. How: This opens Settings at 1,280px.
	{ fixBoo : true,  heiNum : 812, ideStr : 'settings-phone',   tabStr : 'settings', widNum : 375  }, // What: Settings Phone State. Why: The section rail scrolls sideways on a phone. How: This opens Settings at 375px.
	{ fixBoo : false, heiNum : 800, ideStr : 'welcome-desktop',  tabStr : 'today',    widNum : 1280 }, // What: Welcome Desktop State. Why: The welcome modal is laid out differently on a wide screen. How: This opens an empty install at 1,280px.
	{ fixBoo : false, heiNum : 812, ideStr : 'welcome-phone',    tabStr : 'today',    widNum : 375  }, // What: Welcome Phone State. Why: A first visit opens with the welcome modal. How: This opens an empty install at 375px.

	{ // What: Help Mode Phone State. Why: Help mode dims the tab and adds a badge to every explained control. How: This opens Today at 375px and turns help mode on.


		fixBoo : true,
		heiNum : 812,
		ideStr : 'help-phone',
		tabStr : 'today',
		widNum : 375,

		actFun : async ( curPagObj ) => { await curPagObj.locator( '[data-element-name-hook~="helTogBut"]' ).first().click(); } // What: Help Mode Action Function. Why: The state shows help mode turned on. How: This presses the help toggle.


	},

	{ // What: Privacy Panel Desktop State. Why: The legal panels are long modal documents. How: This opens Settings at 1,280px and opens the Privacy Policy.


		fixBoo : true,
		heiNum : 800,
		ideStr : 'privacy-desktop',
		tabStr : 'settings',
		widNum : 1280,

		actFun : async ( curPagObj ) => { await curPagObj.locator( '[data-element-name-hook~="priRowDiv"] button' ).first().click(); } // What: Privacy Action Function. Why: The state shows the Privacy Policy panel open. How: This presses the first button in the Privacy row.


	},

	{ // What: Pick Result Desktop State. Why: Once a picker has run, its settled pick shows a result with its own action buttons ("Send to Today", "Re-Roll", and "Done"), a look the plain Pickers tab doesn't show. How: This opens Pickers at 1,280px and presses "Pick One" on its first picker.


		fixBoo : true,
		heiNum : 800,
		ideStr : 'pick-result-desktop',
		tabStr : 'picker',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Pick Result Action Function. Why: The state shows the settled pick and its actions, walked from the top of the page. How: This runs the shared pick helper, then puts the Tab starting point back at the top.


			await picOneFun( curPagObj ); // What: Pick Call. Why: The state needs a settled pick. How: This waits for "Send to Today" to enable.

			await tabTopFun( curPagObj ); // What: Tab Start Reset Call. Why: The pick leaves "Send to Today" focused after a mouse click, and WebKit then keeps the clicked button's place as the Tab starting point, so Shift+Tab from it doesn't move. How: This puts focus and the starting point back at the top of the page.


		}


	}


];

// #endregion STA_RCD_ARR

// #endregion Constants



// #region Helpers

// #region addConFun

/**
 * addConFun = Add Conditional Function
 *
 * @summary
 * Opens the Data tab's Conditionals card if it's closed, presses "Add a
 * conditional", and waits for the new row's name field, so a check reads the
 * row settled. It expects the Data tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open it on.
 *
 * @returns A promise that settles once the new row's name field shows, with no
 *          value.
 *
 * @example
 * ```ts
 * addConFun(page) // => Promise<void>
 * ```
 *
*/

async function addConFun ( curPagObj : Page ) : Promise< void > {


	const catSecLoc = await opeConFun( curPagObj ); // What: Category Section Locator. Why: Every step works inside this one section's card. How: This opens the Conditionals card and finds it.


	await catSecLoc.getByRole( 'button', { name : 'Add a conditional' } ).first().click(); // What: Add Click. Why: The new row opens from the Conditionals section's add button. How: This presses the first "Add a conditional" button.

	await curPagObj.locator( '[data-element-name-hook~="rowNamInp"]' ).first().waitFor(); // What: Name Field Wait. Why: The checks read the page once the row shows. How: This waits for the new row's name field.


}

// #endregion addConFun



// #region insAppFun

/**
 * insAppFun = Install App Function
 *
 * @summary
 * Takes the install offer on the Settings tab: it fakes the browser's offer,
 * whose prompt choice resolves to the given outcome, and presses "Install
 * app". It expects the Settings tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to drive.
 * @param outStr    - Outcome String: What the prompt's choice resolves to,
 *                    'accepted' or 'dismissed'.
 *
 * @returns A promise that settles once "Install app" is pressed, with no
 *          value.
 *
 * @example
 * ```ts
 * await insAppFun(curPagObj, 'accepted') // => Promise<void>
 * ```
 *
*/

async function insAppFun ( curPagObj : Page, outStr : string ) : Promise< void > {


	await fakInsFun( curPagObj, outStr ); // What: Install Offer Call. Why: The browser offers an install only on its own cue. How: This fires a faked offer that resolves with outStr.

	await curPagObj.locator( '[data-element-name-hook~="insAppBut"]' ).click(); // What: Install Click. Why: The press runs the offer. How: This presses "Install app".


}

// #endregion insAppFun



// #region opeAddFun

/**
 * opeAddFun = Open Add Function
 *
 * @summary
 * Opens the Today tab's quick-add form from the Reminders header's add button
 * and waits for its name field, so a check reads the form settled. It expects
 * the Today tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open it on.
 *
 * @returns A promise that settles once the name field shows, with no value.
 *
 * @example
 * ```ts
 * opeAddFun(page) // => Promise<void>
 * ```
 *
*/

async function opeAddFun ( curPagObj : Page ) : Promise< void > {


	await curPagObj.locator( '[data-element-name-hook~="remAddBut"]' ).first().click(); // What: Add Open Click. Why: The form opens from the Reminders header's add button. How: This presses the first one.

	await curPagObj.locator( '[data-element-name-hook~="addNamInp"]' ).waitFor(); // What: Name Field Wait. Why: The checks read the page once the form shows. How: This waits for its name field.


}

// #endregion opeAddFun



// #region opeDatFun

/**
 * opeDatFun = Open Data Card Function
 *
 * @summary
 * Opens the first picker's card on the Data tab, both its sections, and its
 * first item row, opening only what reads closed. It expects the Data tab
 * open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 *
 * @returns A promise that settles once the row is clicked, with no value.
 *
 * @example
 * ```ts
 * await opeDatFun(curPagObj) // => Promise<void>
 * ```
 *
*/

async function opeDatFun ( curPagObj : Page ) : Promise< void > {


	const carSecLoc = curPagObj.locator( '[data-element-name-hook~="datCatSec"]' ).first(); // What: Card Section Locator. Why: The first picker's card is opened. How: This finds it.


	await opeCarFun( carSecLoc ); // What: Card Open Call. Why: A closed card hides its sections. How: This opens it when closed.


	for ( const togIndNum of [ 0, 1 ] ) { // What: Section Open Loop. Why: The controls and the items each open on their own. How: This opens each section that's still closed.


		const togButLoc = carSecLoc.locator( '[data-element-name-hook~="catTogBut"]' ).nth( togIndNum ); // What: Toggle Button Locator. Why: Each section has its own toggle. How: This finds it by place.


		await opeDisFun( togButLoc ); // What: Section Open Call. Why: Only a closed section needs opening. How: This opens its toggle when it reads closed.


	}



	await carSecLoc.locator( '[data-element-name-hook~="lisRowBut"]' ).first().click(); // What: Row Open Call. Why: An item's editor opens from its row. How: This clicks the first row.


}

// #endregion opeDatFun



// #region opeCarGroFun

/**
 * opeCarGroFun = Open Card Group Function
 *
 * @summary
 * Opens the Data tab's first picker card the way the Data card state does,
 * presses the last group pill in its controls, "New Group", and waits for the
 * inline name field, so a check reads the field settled. It expects the Data
 * tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open it on.
 *
 * @returns A promise that settles once the field shows, with no value.
 *
 * @example
 * ```ts
 * opeCarGroFun(page) // => Promise<void>
 * ```
 *
*/

async function opeCarGroFun ( curPagObj : Page ) : Promise< void > {


	await opeDatFun( curPagObj ); // What: Data Card Open Call. Why: The card, its sections, and its row open the same way as in the Data card state. How: This runs the shared Data card action.


	const basGroLoc = curPagObj.locator( '[data-element-name-hook~="basGroDiv"]' ); // What: Base Group Locator. Why: The group pills and the field they open live in the card's controls. How: This finds that row.


	await basGroLoc.locator( '[data-element-name-hook~="groPilBut"]' ).last().click(); // What: New Group Click. Why: The field opens from the last pill, "New Group". How: This presses it.

	await basGroLoc.locator( 'input[aria-label="Group name"]' ).waitFor(); // What: Field Wait. Why: The checks read the page once the field shows. How: This waits for the new group's name field.


}

// #endregion opeCarGroFun



// #region opeDelFun

/**
 * opeDelFun = Open Delete Function
 *
 * @summary
 * Opens a delete confirm in an editor's or card's footer: it presses the
 * footer's "Delete" and waits for the confirm's "Cancel".
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param footLocObj - Foot Locator Object: The footer holding the "Delete"
 *                     button.
 *
 * @returns A promise that settles once "Cancel" shows, with no value.
 *
 * @example
 * ```ts
 * await opeDelFun(footLocObj) // => Promise<void>
 * ```
 *
*/

async function opeDelFun ( footLocObj : Locator ) : Promise< void > {


	await footLocObj.getByRole( 'button', { exact : true, name : 'Delete' } ).click(); // What: Delete Click. Why: The press opens the confirm. How: This presses the footer's "Delete".

	await footLocObj.getByRole( 'button', { exact : true, name : 'Cancel' } ).waitFor(); // What: Confirm Wait. Why: The checks read the page once the confirm shows. How: This waits for its "Cancel".


}

// #endregion opeDelFun



// #region opeEdiFun

/**
 * opeEdiFun = Open Edit Function
 *
 * @summary
 * Turns Today's Edit Mode on by pressing whichever "Edit Mode" button is
 * shown, the rail's above 760px wide and the footer's at 760px and below. It
 * expects the Today tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open it on.
 *
 * @returns A promise that settles once the button is pressed, with no value.
 *
 * @example
 * ```ts
 * opeEdiFun(page) // => Promise<void>
 * ```
 *
*/

async function opeEdiFun ( curPagObj : Page ) : Promise< void > {


	await curPagObj.locator( EDI_OPE_STR ).filter( { visible : true } ).first().click(); // What: Edit Mode Click. Why: The rename buttons show only in Edit Mode, and the rail's button shows above 760px wide while the footer's shows at 760px and below. How: This presses whichever "Edit Mode" button is shown.


}

// #endregion opeEdiFun



// #region opeForFun

/**
 * opeForFun = Open Form Function
 *
 * @summary
 * Opens the new picker form by pressing the first "Add New Picker" tab. It
 * expects the Pickers tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open it on.
 *
 * @returns A promise that settles once the tab is pressed, with no value.
 *
 * @example
 * ```ts
 * opeForFun(page) // => Promise<void>
 * ```
 *
*/

async function opeForFun ( curPagObj : Page ) : Promise< void > {


	await curPagObj.locator( '[data-element-name-hook~="picAddBut"]' ).first().click(); // What: Form Open Click. Why: The picker form opens from the add tab. How: This presses the first "Add New Picker" tab.


}

// #endregion opeForFun



// #region EXT_STA_ARR

/**
 * EXT_STA_ARR = Extra State Array
 *
 * @summary
 * The opened states the accessibility and feedback specs add to the shared
 * ones, each a tab with something opened that brings controls the plain tab
 * doesn't show: an item editor on Today, the Day Log, Today's Edit Mode, the
 * new picker form, and a Data card with its sections and an item row open.
 * Every row shares the {@link StaRcdTyp} shape the shared states use.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const EXT_STA_ARR : StaRcdTyp[] = [ // What: Extra State Array. Why: An editor or a form holds controls the plain tabs don't. How: Each row opens one on a tab at one width.


	{ // What: Editor Phone State. Why: An item's editor holds the app's sliders, steppers, and switches. How: This opens Today at 375px and opens the editor of the first card whose editor shows an enabled boost reset, or the first card's editor when none does.


		fixBoo : true,
		heiNum : 812,
		ideStr : 'editor-phone',
		tabStr : 'today',
		widNum : 375,

		actFun : async ( curPagObj ) => { // What: Editor Action Function. Why: The state shows an item's editor open, and the feedback probe flips its boost reset, which a boost of 0 leaves disabled and so unreachable, while the list is drawn at random and any card's item may hold no boost. How: This presses each item card's "Edit" button in turn, closing it again, until an editor shows an enabled boost reset, and leaves the first card's editor open when none does.


			const ediButLoc = curPagObj.locator( '[data-element-name-hook~="todCarArt"] [aria-label="Edit"]' ); // What: Edit Button Locator. Why: Each card's "Edit" button is tried in page order. How: This matches the "Edit" button of each item card on Today, which leaves out the reminder cards, whose button is named "Edit reminder".
			const ediCouNum = await ediButLoc.count();                                                          // What: Edit Count Number. Why: The loop below tries each button once. How: This counts the matches.


			for ( let butIndNum = 0; butIndNum < ediCouNum; butIndNum++ ) { // What: Button Index Loop. Why: The first card whose editor shows an enabled boost reset is the one to open. How: This opens each card's editor in turn, keeping the first that qualifies.


				await ediButLoc.nth( butIndNum ).click(); // What: Editor Open Call. Why: The card's editor shows its boost reset only once open. How: This presses the card's "Edit" button.

				await curPagObj.evaluate( () => new Promise< void >( ( resCurFun ) => requestAnimationFrame( () => requestAnimationFrame( () => resCurFun() ) ) ) ); // What: Editor Render Wait. Why: The editor has to be drawn before its boost reset is looked for. How: This waits two animation frames.



				if ( await curPagObj.locator( '[class*="booResBut"]:not( :disabled )' ).count() > 0 ) return; // What: Boost Reset Guard. Why: An editor with an enabled boost reset is the one the state needs. How: This leaves it open and ends the action.



				await ediButLoc.nth( butIndNum ).click(); // What: Editor Close Call. Why: The next card's editor has to open alone. How: This presses the same "Edit" button again to close it.


			}



			await ediButLoc.first().click(); // What: Fallback Open Call. Why: With no enabled boost reset anywhere the state still shows an editor. How: This opens the first card's editor.


		}


	},

	{ // What: Day Log Desktop State. Why: The Day Log holds its own chips and rows. How: This opens Today at 1,280px and sends the first two log chips a click each, which leaves the second group's log open, since only one Day Log opens at a time.


		fixBoo : true,
		heiNum : 800,
		ideStr : 'day-log-desktop',
		tabStr : 'today',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Day Log Action Function. Why: The first group's log holds reminder rows while the second's, the one left open, holds item rows. How: This clicks the first two log chips, which leaves the second group's log open, since the second click replaces the first.


			await curPagObj.locator( '[data-element-name-hook~="logChiBut"]' ).first().click();  // What: First Chip Click Call. Why: The first group's log holds the reminder rows. How: This clicks its chip.
			await curPagObj.locator( '[data-element-name-hook~="logChiBut"]' ).nth( 1 ).click(); // What: Second Chip Click Call. Why: The second group's log holds item rows. How: This clicks its chip.

		}


	},

	{ // What: Edit Mode Desktop State. Why: Edit Mode swaps the cards' actions for grips and rename buttons. How: This opens Today at 1,280px and turns Edit Mode on.


		actFun : opeEdiFun,
		fixBoo : true,
		heiNum : 800,
		ideStr : 'edit-mode-desktop',
		tabStr : 'today',
		widNum : 1280


	},

	{ // What: Picker Form Desktop State. Why: The new picker form holds its steps, mode cards, and group chips. How: This opens Pickers at 1,280px and opens the form.


		actFun : opeForFun,
		fixBoo : true,
		heiNum : 800,
		ideStr : 'picker-form-desktop',
		tabStr : 'picker',
		widNum : 1280


	},

	{ // What: Data Card Desktop State. Why: An open Data card holds a picker's controls, its item rows, and an item's editor. How: This opens Data at 1,280px, opens the first card and both its sections, and opens its first item row.


		actFun : opeDatFun,
		fixBoo : true,
		heiNum : 800,
		ideStr : 'data-card-desktop',
		tabStr : 'data',
		widNum : 1280


	},

	{ // What: Data Card Phone State. Why: At phone width an open Data card's group pills scroll sideways in a row instead of wrapping. How: This runs the shared Data card action at 375px.


		actFun : opeDatFun,
		fixBoo : true,
		heiNum : 812,
		ideStr : 'data-card-phone',
		tabStr : 'data',
		widNum : 375


	}


];

// #endregion EXT_STA_ARR



// #region opeAttFun

/**
 * opeAttFun = Open Attach Function
 *
 * @summary
 * Opens the Pickers tab's new picker form, turns its first conditional switch
 * on, and waits for the conditional rail's section to finish opening, so a
 * press lands on a pill at rest.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to work on.
 *
 * @returns A promise that settles once the section is open, with no value.
 *
 * @example
 * ```ts
 * await opeAttFun(curPagObj) // => Promise<void>
 * ```
 *
*/

async function opeAttFun ( curPagObj : Page ) : Promise< void > {


	await opeForFun( curPagObj ); // What: Form Open Call. Why: The picker form opens from the add tab. How: This opens the form.

	await curPagObj.getByRole( 'switch', { name : /conditional/i } ).first().click(); // What: Attach Switch Click. Why: The rail opens from the attach switch. How: This turns the first conditional switch on.

	await curPagObj.waitForFunction( () => document.querySelector( '[data-element-name-hook~="conRaiDiv"]' )?.closest( '[data-collapse-open-active]' )?.getAnimations( { subtree : true } ).every( ( aniCurObj ) => aniCurObj.playState !== 'running' || aniCurObj.effect?.getTiming().iterations === Infinity ) ); // What: Rail Opened Wait. Why: A press made while the section still slides open can start on a pill and end on the section behind it in WebKit, so the pill never gets its click. How: This waits until the section holding the rail is open and none of its finite animations are running.


}

// #endregion opeAttFun



// #region opeGroFun

/**
 * opeGroFun = Open Group Function
 *
 * @summary
 * Opens the new picker form, presses its "New Group" chip, and waits for the
 * new group's name input, so a check reads the input settled. It expects the
 * Pickers tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open it on.
 *
 * @returns A promise that settles once the input shows, with no value.
 *
 * @example
 * ```ts
 * opeGroFun(page) // => Promise<void>
 * ```
 *
*/

async function opeGroFun ( curPagObj : Page ) : Promise< void > {


	await opeForFun( curPagObj ); // What: Form Open Call. Why: The picker form opens from the add tab. How: This opens the form.

	await curPagObj.locator( '[data-element-name-hook~="forGroDiv"] button' ).filter( { hasText : 'New Group' } ).click(); // What: New Group Click. Why: The input opens from the dashed chip. How: This presses the "New Group" chip.

	await curPagObj.getByLabel( 'New group name' ).waitFor(); // What: Input Wait. Why: The checks read the page once the input shows. How: This waits for the new group's name field.


}

// #endregion opeGroFun



// #region opeImpFun

/**
 * opeImpFun = Open Import Function
 *
 * @summary
 * Exports the page's own backup, sets the downloaded file on the import row's
 * file input, and waits for the replace warning and for focus to land on the
 * confirm button, so a check reads the confirm row settled. It expects the
 * signed-out Settings tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open it on.
 *
 * @returns A promise that settles once the confirm row is settled, with no
 *          value.
 *
 * @example
 * ```ts
 * opeImpFun(page) // => Promise<void>
 * ```
 *
*/

async function opeImpFun ( curPagObj : Page ) : Promise< void > {


	const [ dowFilObj ] = await Promise.all( [ curPagObj.waitForEvent( 'download' ), curPagObj.locator( '[data-element-name-hook~="expRowDiv"]' ).getByRole( 'button', { name : 'Export' } ).click() ] ); // What: Download File Object. Why: "Export" gives a real backup file to choose. How: This starts the export click and waits for the download together.


	await curPagObj.locator( '[data-element-name-hook~="impRowDiv"] input[type="file"]' ).setInputFiles( await dowFilObj.path() ); // What: File Choice Call. Why: Import starts from a chosen file. How: This sets the downloaded backup on the input.

	await curPagObj.locator( '#impConSpa' ).waitFor(); // What: Replace Warning Wait. Why: The checks read the page once the confirm row shows. How: This waits for the row's replace warning, the span that describes the confirm "Import" button.

	await curPagObj.waitForFunction( () => document.activeElement?.getAttribute( 'aria-describedby' ) === 'impConSpa' ); // What: Confirm Focus Wait. Why: The page moves focus onto the confirm "Import" button a moment after the pair shows, and a keyboard walk begun before that would have its first Tab pulled back. How: This waits for focus to land on the button the warning describes.


}

// #endregion opeImpFun



// #region opeIteFun

/**
 * opeIteFun = Open Items Function
 *
 * @summary
 * Opens the new picker form, types a name, presses "Add Items", and waits for
 * the Items step to show, so a check reads the step settled. It expects the
 * Pickers tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open it on.
 *
 * @returns A promise that settles once the Items step shows, with no value.
 *
 * @example
 * ```ts
 * opeIteFun(page) // => Promise<void>
 * ```
 *
*/

async function opeIteFun ( curPagObj : Page ) : Promise< void > {


	await opeForFun( curPagObj ); // What: Form Open Call. Why: The picker form opens from the add tab. How: This opens the form.

	await curPagObj.getByPlaceholder( 'Daily Chore' ).fill( 'Audit Chore' ); // What: Name Fill Call. Why: The Items step opens only once the details are complete. How: This types a name.

	await curPagObj.getByRole( 'button', { exact : true, name : 'Add Items' } ).click(); // What: Add Items Click. Why: The step opens from the Details footer. How: This presses "Add Items".

	await curPagObj.locator( '[data-element-name-hook~="iteAddDiv"]' ).waitFor(); // What: Items Wait. Why: The checks read the page once the step shows. How: This waits for the step's add row.


}

// #endregion opeIteFun



// #region opeLegFun

/**
 * opeLegFun = Open Legal Function
 *
 * @summary
 * Sizes the viewport, opens a legal page, and waits until its fonts have
 * loaded and every animation and transition has finished, so no check reads
 * the page mid-load. Under the dev server the stylesheets arrive by script,
 * which sets their links' rings and colors easing in from unstyled, so the
 * wait matters there.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open it in.
 * @param legPatStr - Legal Path String: The legal page's address.
 * @param vieWidNum - Viewport Width Number: The viewport width in CSS pixels.
 *
 * @returns A promise that settles once the page is open and still, with no
 *          value.
 *
 * @example
 * ```ts
 * opeLegFun(page, '/privacy', 375) // => Promise<void>
 * ```
 *
*/

async function opeLegFun ( curPagObj : Page, legPatStr : string, vieWidNum : number ) : Promise< void > {


	await curPagObj.setViewportSize( { height : 800, width : vieWidNum } ); // What: Viewport Size Call. Why: Layouts change with width. How: This sizes the viewport before the page loads.

	await curPagObj.goto( legPatStr ); // What: Page Open Call. Why: The checks read the page itself. How: This opens its address.

	await curPagObj.evaluate( async () => { await document.fonts.ready; } ); // What: Fonts Ready Wait. Why: Text measured before its font loads takes a different size. How: This waits for the fonts the page has asked for.

	await aniEndFun( curPagObj ); // What: Animations Finished Wait. Why: A ring or color still easing in would be read halfway. How: This waits for every running animation and transition to finish.


}

// #endregion opeLegFun



// #region opeNamFun

/**
 * opeNamFun = Open Name Function
 *
 * @summary
 * Turns Today's Edit Mode on, presses the first group's rename button, and
 * waits for its name field, so a check reads the field settled. It expects the
 * Today tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open it on.
 *
 * @returns A promise that settles once the name field shows, with no value.
 *
 * @example
 * ```ts
 * opeNamFun(page) // => Promise<void>
 * ```
 *
*/

async function opeNamFun ( curPagObj : Page ) : Promise< void > {


	await opeEdiFun( curPagObj ); // What: Edit Mode Call. Why: The rename buttons show only in Edit Mode. How: This turns it on.

	await curPagObj.locator( '[data-element-name-hook~="groNamBut"]' ).first().click(); // What: Rename Click. Why: The name field opens from the group's rename button. How: This presses the first one.

	await curPagObj.locator( '[data-element-name-hook~="groNamInp"]' ).first().waitFor(); // What: Name Field Wait. Why: The checks read the page once the field shows. How: This waits for the group name field.


}

// #endregion opeNamFun



// #region opeRemFun

/**
 * opeRemFun = Open Reminder Function
 *
 * @summary
 * Opens the Data tab's Reminders card and its Items section if they're closed,
 * presses "New reminder", and waits for the new row's name field, so a check
 * reads the row settled. It expects the Data tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open it on.
 *
 * @returns A promise that settles once the new row's name field shows, with no
 *          value.
 *
 * @example
 * ```ts
 * opeRemFun(page) // => Promise<void>
 * ```
 *
*/

async function opeRemFun ( curPagObj : Page ) : Promise< void > {


	const catSecLoc = await remCarFun( curPagObj, 'Items' ); // What: Category Section Locator. Why: Every step works inside this one section's card. How: This opens the card and its Items section, then hands the card back.


	await catSecLoc.getByRole( 'button', { name : 'New reminder' } ).first().click(); // What: Add Click. Why: The new row opens from the Reminders section's add button. How: This presses the first "New reminder" button.

	await curPagObj.locator( '[data-element-name-hook~="rowNamInp"]' ).first().waitFor(); // What: Name Field Wait. Why: The checks read the page once the row shows. How: This waits for the new row's name field.


}

// #endregion opeRemFun



// #region opeResFun

/**
 * opeResFun = Open Reset Function
 *
 * @summary
 * Presses "Reset" in the reset row and waits for the confirm pair's "Cancel"
 * button, so a check reads the pair settled. It expects the signed-out
 * Settings tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open it on.
 *
 * @returns A promise that settles once the confirm pair shows, with no value.
 *
 * @example
 * ```ts
 * opeResFun(page) // => Promise<void>
 * ```
 *
*/

async function opeResFun ( curPagObj : Page ) : Promise< void > {


	await curPagObj.locator( '[data-element-name-hook~="resRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Reset' } ).click(); // What: Reset Click Call. Why: Pressing "Reset" opens the confirm pair. How: This presses the row's "Reset" button.

	await curPagObj.locator( '[data-element-name-hook~="resRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Cancel' } ).waitFor(); // What: Cancel Wait. Why: The checks read the page once the pair shows. How: This waits for the pair's "Cancel" button.


}

// #endregion opeResFun



// #region opeStaFun

/**
 * opeStaFun = Open State Function
 *
 * @summary
 * Opens one state on a page and waits until it's settled: sizes the viewport,
 * loads the real-data backup on the suites' fixed day, switches to the state's
 * tab, and moves the Tab starting point back to the top of the page (or loads
 * an empty install on that day and waits for its welcome dialog), waits for
 * the web fonts and for the boot splash to leave, runs the state's action if
 * it has one, then waits until no finite animation is still running, so a
 * check never measures a card halfway through its entrance. An endless
 * animation (a looping boot or badge effect) can't settle, so it's left out of
 * the wait, and the wait fails the check after 5 seconds rather than hanging.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open the state on.
 * @param staRcdObj - State Record Object: {@link StaRcdTyp}
 *
 * @returns A promise that settles once the state is open and settled, with no
 *          value.
 *
 * @example
 * ```ts
 * opeStaFun(page, staRcdObj) // => Promise<void>
 * ```
 *
*/

async function opeStaFun ( curPagObj : Page, staRcdObj : StaRcdTyp ) : Promise< void > {


	// #region State Load

	await curPagObj.setViewportSize( { height : staRcdObj.heiNum, width : staRcdObj.widNum } ); // What: Viewport Size Call. Why: The state's layout depends on its width. How: This sizes the page before it loads, so breakpoints apply from the first paint.


	if ( staRcdObj.fixBoo ) { // What: Fixture Check. Why: Most states need real data, which opens on Today once the day's list is saved. How: This loads the backup and switches tabs.


		await opeFixFun( curPagObj ); // What: Backup Open Call. Why: Real names and lists show real layouts. How: This loads the backup on the fixed day and waits for its list.

		await selTabFun( curPagObj, staRcdObj.tabStr ); // What: Tab Switch Call. Why: The state shows one tab. How: This switches to it through the navigation.

		await tabTopFun( curPagObj ); // What: Tab Start Reset Call. Why: Switching tabs clicks a button in the tab bar, which moves the browser's Tab starting point there, past the skip link and the bar's earlier buttons. How: This puts the starting point back at the top of the page.


	}

	else { // What: Fresh Install Branch. Why: The welcome modal only shows on an empty install. How: This installs the clock and loads the app with nothing saved.


		await insClcFun( curPagObj, FIX_DAY_STR, 10 ); // What: Clock Install Call. Why: A fresh install should still open on the suites' fixed day. How: This installs the fake clock there.

		await curPagObj.goto( '/' ); // What: App Load Call. Why: The empty install boots the app. How: This opens the app's root.

		await curPagObj.getByRole( 'dialog' ).first().waitFor(); // What: Welcome Modal Wait. Why: The state is the modal. How: This waits for it to show.


	}

	// #endregion State Load



	// #region Settling Waits

	await curPagObj.evaluate( () => document.fonts.ready.then( () => undefined ) ); // What: Fonts Ready Wait. Why: Text measured before its web font loads would have the wrong size and wrapping. How: This waits until the page's fonts have finished loading.

	await curPagObj.locator( '[data-element-name-hook~="booSplDiv"]' ).waitFor( { state : 'detached' } ); // What: Boot Splash Wait. Why: The splash fades out after the app mounts, and until it leaves it covers whatever is under it. How: This waits until it's gone from the page.


	if ( staRcdObj.actFun ) await staRcdObj.actFun( curPagObj ); // What: State Action Call. Why: Some states need something opened first. How: This runs the state's action, if it has one.



	await curPagObj.waitForFunction( () => document.getAnimations().every( ( aniCurObj ) => aniCurObj.playState !== 'running' || aniCurObj.effect?.getTiming().iterations === Infinity ), undefined, { timeout : 5000 } ); // What: Animations Settled Wait. Why: A check should see the state at rest, not mid-fade. How: This waits until every finite animation and transition has finished, failing after 5 seconds.

	// #endregion Settling Waits


}

// #endregion opeStaFun



// #region opeSupFun

/**
 * opeSupFun = Open Support Function
 *
 * @summary
 * Presses "Contact Support" in Settings, which opens the support form from
 * its row. It expects the Settings tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open the form on.
 *
 * @returns A promise that settles once the button is pressed, with no value.
 *
 * @example
 * ```ts
 * opeSupFun(page) // => Promise<void>
 * ```
 *
*/

async function opeSupFun ( curPagObj : Page ) : Promise< void > {


	await curPagObj.getByRole( 'button', { exact : true, name : 'Contact Support' } ).click(); // What: Support Open Click Call. Why: The support form opens from its row. How: This presses the button.


}

// #endregion opeSupFun



// #region opeTouFun

/**
 * opeTouFun = Open Tour Function
 *
 * @summary
 * Presses "Replay Tour" in Settings, begins the tour from its intro modal, and
 * waits for the coach card, so a check reads a tour step with its card
 * settled. It expects the Settings tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to open it on.
 *
 * @returns A promise that settles once the coach card shows, with no value.
 *
 * @example
 * ```ts
 * opeTouFun(page) // => Promise<void>
 * ```
 *
*/

async function opeTouFun ( curPagObj : Page ) : Promise< void > {


	await curPagObj.locator( '[data-element-name-hook~="repTouDiv"]' ).getByRole( 'button', { name : 'Replay Tour' } ).click(); // What: Replay Click Call. Why: Replay restarts the Welcome tour. How: This presses "Replay Tour" in Settings.
	await curPagObj.locator( INT_MOD_STR ).getByRole( 'button' ).first().click();                                               // What: Begin Click Call. Why: The tour starts from its intro modal. How: This presses the dialog's first button, its primary one.

	await curPagObj.locator( COA_CAR_STR ).waitFor(); // What: Coach Card Wait. Why: The checks read the page once the card shows. How: This waits for the visible coach card.


}

// #endregion opeTouFun



// #region preRemFun

/**
 * preRemFun = Press Reminder Function
 *
 * @summary
 * Adds a reminder named "Check Reminder" through the quick-add form and
 * presses one of its card's buttons. It expects the Today tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to drive.
 * @param butNamStr - Button Name String: The accessible name of the card's
 *                     button to press.
 *
 * @returns A promise that settles once the button is pressed, with no value.
 *
 * @example
 * ```ts
 * await preRemFun(curPagObj, 'Skip reminder') // => Promise<void>
 * ```
 *
*/

async function preRemFun ( curPagObj : Page, butNamStr : string ) : Promise< void > {


	await addRemFun( curPagObj, 'Check Reminder' ); // What: Reminder Add Call. Why: The button belongs to a reminder card. How: This adds one.

	await curPagObj.locator( '[data-element-name-hook~="remCarArt"]' ).filter( { hasText : 'Check Reminder' } ).getByRole( 'button', { name : butNamStr } ).click(); // What: Card Button Click. Why: The press is what each state shows. How: This presses the card's named button.


}

// #endregion preRemFun



// #region sidPlaFun

/**
 * sidPlaFun = Side Placement Function
 *
 * @summary
 * Picks the side tab bar placement on the Settings tab and waits for the app
 * root's placement to read it, so the handle shows.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to work on.
 *
 * @returns A promise that settles once the side layout applies, with no value.
 *
 * @example
 * ```ts
 * await sidPlaFun(curPagObj) // => Promise<void>
 * ```
 *
*/

async function sidPlaFun ( curPagObj : Page ) : Promise< void > {


	await curPagObj.locator( '[data-element-name-hook~="segConDiv"][aria-label="Tab bar placement"]' ).getByRole( 'button', { exact : true, name : 'Side' } ).click(); // What: Side Placement Click. Why: The drawer only exists with the side placement. How: This picks "Side".

	await curPagObj.locator( '[data-placement="side"]' ).waitFor(); // What: Placement Wait. Why: The handle only shows once the side layout has applied. How: This waits for the app root's placement attribute.


}

// #endregion sidPlaFun



// #region REA_STA_ARR

/**
 * REA_STA_ARR = Reachable State Array
 *
 * @summary
 * The states the specs add beyond the shared ones, each a look a visitor
 * reaches through a control and can stay on, such as an info tip's bubble
 * left open. The pop-up rows name their open pop-up, which the keyboard walk
 * expects to close once focus moves past it. Every row shares the
 * {@link StaRcdTyp} shape the shared states use.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const REA_STA_ARR : StaRcdTyp[] = [ // What: Reachable State Array. Why: A pop-up or form left open is a look of its own, over or beside the tab's other controls. How: Each row opens one on a tab at one width.


	{ // What: Info Tip Desktop State. Why: An info tip's bubble opens over the controls around it and stays until it's dismissed. How: This opens Today at 1,280px and opens the first info tip with Enter, the keyboard's way.


		fixBoo : true,
		heiNum : 800,
		ideStr : 'info-tip-desktop',
		popStr : '[data-element-name-hook~="infTipSpa"]',
		tabStr : 'today',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Info Tip Action Function. Why: The state shows the tip's bubble open. How: This presses Enter on the first info tip and waits for its bubble.


			await curPagObj.locator( '[class*="infTrgSpa"]' ).first().press( 'Enter' ); // What: Tip Open Call. Why: A keyboard user opens a tip with Enter. How: This focuses the first info tip's trigger and presses Enter on it.

			await curPagObj.locator( '[data-element-name-hook~="infTipSpa"]' ).waitFor(); // What: Bubble Wait. Why: The checks read the page only once the bubble shows. How: This waits for it.


		}


	},

	{ // What: Help Tip Phone State. Why: A help badge's tip opens over the tab and stays until it's dismissed. How: This opens Today at 375px, turns help mode on, and opens the first badge's tip.


		fixBoo : true,
		heiNum : 812,
		ideStr : 'help-tip-phone',
		popStr : '[data-element-name-hook~="helTipDiv"]',
		tabStr : 'today',
		widNum : 375,

		actFun : async ( curPagObj ) => { // What: Help Tip Action Function. Why: The state shows a help tip open. How: This turns help mode on, presses the first badge, and waits for its tip.


			await curPagObj.locator( '[data-element-name-hook~="helTogBut"]' ).first().click(); // What: Help Toggle Click. Why: The badges show only in help mode. How: This turns it on.
			await curPagObj.locator( '[data-element-name-hook~="helBadBut"]' ).first().click(); // What: Badge Click. Why: A badge's press opens its tip. How: This presses the first badge.

			await curPagObj.locator( '[data-element-name-hook~="helTipDiv"]' ).waitFor(); // What: Tip Wait. Why: The checks read the page only once the tip shows. How: This waits for it.


		}


	},

	{ // What: Support Form Desktop State. Why: The support form holds its message fields and its send controls, which only show once it opens. How: This opens Settings at 1,280px and opens the form.


		actFun : opeSupFun,
		fixBoo : true,
		heiNum : 800,
		ideStr : 'support-form-desktop',
		tabStr : 'settings',
		widNum : 1280


	},

	{ // What: Support Failed Desktop State. Why: A failed send leaves the fallback note, the address, and the copy button beside the form's fields. How: This opens Settings at 1,280px, opens the form, and sends it with the connection dropped.


		fixBoo : true,
		heiNum : 800,
		ideStr : 'support-failed-desktop',
		tabStr : 'settings',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Support Failed Action Function. Why: The state shows the form after a send that didn't go through. How: This opens the form, sends it with the connection dropped, and waits for the fallback note.


			await opeSupFun( curPagObj ); // What: Support Form Open Call. Why: The form opens from its row. How: This presses the button.

			await senFilFun( curPagObj, 0 ); // What: Failed Send Call. Why: The fallback note shows only after a failed send. How: This sends with the connection dropped.

			await curPagObj.getByRole( 'button', { exact : true, name : 'Copy address' } ).waitFor(); // What: Fallback Wait. Why: The checks read the page once the note shows. How: This waits for the copy button beside it.


		}


	},

	{ // What: Support Sent Desktop State. Why: A sent message closes the form and leaves a thank-you note in the Contact Support row. How: This opens Settings at 1,280px, opens the form, and sends it with the server answering 200.


		fixBoo : true,
		heiNum : 800,
		ideStr : 'support-sent-desktop',
		tabStr : 'settings',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Support Sent Action Function. Why: The state shows the thank-you note after a sent message. How: This opens the form, sends it with a 200 answer, and waits for the note.


			await opeSupFun( curPagObj ); // What: Support Form Open Call. Why: The form opens from its row. How: This presses the button.

			await senFilFun( curPagObj, 200 ); // What: Sent Send Call. Why: The thank-you note shows only after a sent message. How: This sends with the server answering 200.

			await curPagObj.getByText( 'Message sent, thanks!' ).waitFor(); // What: Thank-You Wait. Why: The checks read the page once the note shows. How: This waits for its text.


		}


	},

	{ // What: Support Invalid Desktop State. Why: An empty send leaves the validation note beside the form's fields. How: This opens Settings at 1,280px, opens the form, and presses "Send" with both fields empty.


		fixBoo : true,
		heiNum : 800,
		ideStr : 'support-invalid-desktop',
		tabStr : 'settings',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Support Invalid Action Function. Why: The state shows the form after a send it refused. How: This opens the form, presses "Send" empty, and waits for the validation note.


			await opeSupFun( curPagObj ); // What: Support Form Open Call. Why: The form opens from its row. How: This presses the button.

			await curPagObj.getByRole( 'button', { exact : true, name : 'Send' } ).click(); // What: Empty Send Click. Why: An empty send is refused. How: This presses "Send" with nothing typed.

			await curPagObj.getByText( 'Please fill out both form fields.' ).waitFor(); // What: Validation Wait. Why: The checks read the page once the note shows. How: This waits for its text.


		}


	},

	{ // What: Tour Desktop State. Why: A guided tour's coach card and dim sit over the tab and hold controls of their own. How: This opens Settings at 1,280px, starts the replayed Welcome tour, and waits for its first coach card.


		actFun : opeTouFun,
		fixBoo : true,
		heiNum : 800,
		ideStr : 'tour-desktop',
		tabStr : 'settings',
		widNum : 1280


	},

	{ // What: Tour Phone State. Why: A guided tour's coach card and dim sit over the tab and hold controls of their own. How: This opens Settings at 375px, starts the replayed Welcome tour, and waits for its first coach card.


		actFun : opeTouFun,
		fixBoo : true,
		heiNum : 812,
		ideStr : 'tour-phone',
		tabStr : 'settings',
		widNum : 375


	},

	{ // What: Rail Closed Phone State. Why: With the side placement at 720px and below, the closed drawer is off screen and only its handle may take focus. How: This opens Settings at 375px, moves the tab bar to the side, and leaves the drawer closed.


		fixBoo : true,
		heiNum : 812,
		ideStr : 'rail-closed-phone',
		tabStr : 'settings',
		widNum : 375,

		actFun : async ( curPagObj ) => { // What: Rail Closed Action Function. Why: The state shows the side placement with the drawer closed. How: This picks the side placement and waits for the drawer's tabs to hide.


			await sidPlaFun( curPagObj ); // What: Side Placement Call. Why: The state uses the side placement. How: This picks it and waits for it to apply.

			await curPagObj.locator( '[data-element-name-hook~="navTabBut"]' ).first().waitFor( { state : 'hidden' } ); // What: Drawer Hidden Wait. Why: The checks read the page once the closed drawer's slide has ended. How: This waits for the first tab button to hide.


		}


	},

	{ // What: Rail Drawer Phone State. Why: With the side placement at 720px and below, the open rail is a drawer that dims the page and holds the visitor in it. How: This opens Settings at 375px, moves the tab bar to the side, and opens the drawer with its handle.


		fixBoo : true,
		heiNum : 812,
		ideStr : 'rail-drawer-phone',
		tabStr : 'settings',
		widNum : 375,

		actFun : async ( curPagObj ) => { // What: Rail Drawer Action Function. Why: The state shows the drawer open over a tab. How: This picks the side placement, waits for it to apply, and presses the handle.


			await sidPlaFun( curPagObj ); // What: Side Placement Call. Why: The state uses the side placement. How: This picks it and waits for it to apply.

			await curPagObj.locator( '[data-element-name-hook~="raiHanBut"]' ).first().click(); // What: Handle Click. Why: The handle opens the drawer. How: This presses the first handle, the real bar's.

			await curPagObj.locator( '[data-element-name-hook~="appConMai"][inert]' ).waitFor(); // What: Drawer Open Wait. Why: The checks read the page once the drawer holds the layer. How: This waits for the main area to turn inert.


		}


	},

	{ // What: Reminder Add Desktop State. Why: The quick-add form drops its name field and the schedule editor in under the Reminders header. How: This opens Today at 1,280px and opens the quick-add form.


		actFun : opeAddFun,
		fixBoo : true,
		heiNum : 800,
		ideStr : 'reminder-add-desktop',
		tabStr : 'today',
		widNum : 1280


	},

	{ // What: Reminder Add Phone State. Why: The quick-add form drops its name field and the schedule editor in under the Reminders header. How: This opens Today at 375px and opens the quick-add form.


		actFun : opeAddFun,
		fixBoo : true,
		heiNum : 812,
		ideStr : 'reminder-add-phone',
		tabStr : 'today',
		widNum : 375


	},

	{ // What: Picker Form Group Desktop State. Why: The picker form's New Group input opens beside the group chips. How: This opens Pickers at 1,280px, opens the form, and presses "New Group".


		actFun : opeGroFun,
		fixBoo : true,
		heiNum : 800,
		ideStr : 'picker-form-group-desktop',
		tabStr : 'picker',
		widNum : 1280


	},

	{ // What: Picker Form Group Phone State. Why: The picker form's New Group input opens beside the group chips. How: This opens Pickers at 375px, opens the form, and presses "New Group".


		actFun : opeGroFun,
		fixBoo : true,
		heiNum : 812,
		ideStr : 'picker-form-group-phone',
		tabStr : 'picker',
		widNum : 375


	},

	{ // What: Picker Form Items Desktop State. Why: The picker form's second step holds its item fields in place of the details. How: This opens Pickers at 1,280px, opens the form, names the picker, and presses "Add Items".


		actFun : opeIteFun,
		fixBoo : true,
		heiNum : 800,
		ideStr : 'picker-form-items-desktop',
		tabStr : 'picker',
		widNum : 1280


	},

	{ // What: Picker Form Items Phone State. Why: The picker form's second step holds its item fields in place of the details. How: This opens Pickers at 375px, opens the form, names the picker, and presses "Add Items".


		actFun : opeIteFun,
		fixBoo : true,
		heiNum : 812,
		ideStr : 'picker-form-items-phone',
		tabStr : 'picker',
		widNum : 375


	},

	{ // What: Picker Form Conditional Desktop State. Why: The picker form's conditional rail opens once a conditional is to be attached. How: This opens Pickers at 1,280px, opens the form, and turns "Attach a conditional" on.


		fixBoo : true,
		heiNum : 800,
		ideStr : 'picker-form-conditional-desktop',
		tabStr : 'picker',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Picker Form Conditional Desktop Action Function. Why: The state shows the form opened as its name says. How: This opens the form, turns the switch on, and waits for the rail.


			await opeAttFun( curPagObj ); // What: Attach Form Open Call. Why: The state works in the form's conditional rail. How: This opens the form and turns its first conditional switch on.

			await curPagObj.locator( '[data-element-name-hook~="conRaiDiv"]' ).waitFor(); // What: Rail Wait. Why: The checks read the page once the rail shows. How: This waits for the conditional rail.


		}


	},

	{ // What: Data Card Conditional Desktop State. Why: A Data card's conditional rail opens once a conditional is to be attached. How: This opens the Data card state and turns "Attach a conditional" on.


		fixBoo : true,
		heiNum : 800,
		ideStr : 'data-card-conditional-desktop',
		tabStr : 'data',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Data Card Conditional Action Function. Why: The state shows the card's conditional rail open. How: This opens the Data card, turns the switch on, and waits for the rail.


			await opeDatFun( curPagObj ); // What: Data Card Open Call. Why: The switch sits in an open card's controls. How: This runs the shared Data card action.

			await curPagObj.getByRole( 'switch', { name : 'Attach a conditional' } ).first().click(); // What: Attach Switch Click. Why: The rail opens from the attach switch. How: This turns the first one on.

			await curPagObj.locator( '[data-element-name-hook~="conRaiDiv"]' ).first().waitFor(); // What: Rail Wait. Why: The checks read the page once the rail shows. How: This waits for the conditional rail.


		}


	},

	{ // What: Data Card Group Desktop State. Why: The Data card's New Group field opens beside the group pills in the card's controls. How: This opens the Data card state at 1,280px and presses the last group pill, "New Group".


		actFun : opeCarGroFun,
		fixBoo : true,
		heiNum : 800,
		ideStr : 'data-card-group-desktop',
		tabStr : 'data',
		widNum : 1280


	},

	{ // What: Data Card Group Phone State. Why: The Data card's New Group field opens beside the group pills in the card's controls. How: This opens the Data card state at 375px and presses the last group pill, "New Group".


		actFun : opeCarGroFun,
		fixBoo : true,
		heiNum : 812,
		ideStr : 'data-card-group-phone',
		tabStr : 'data',
		widNum : 375


	},

	{ // What: Group Name Editor Desktop State. Why: Today's group name field opens in place of the rename button once Edit Mode is on. How: This opens Today at 1,280px and turns Edit Mode on and presses the first group's rename button.


		actFun : opeNamFun,
		fixBoo : true,
		heiNum : 800,
		ideStr : 'group-name-editor-desktop',
		tabStr : 'today',
		widNum : 1280


	},

	{ // What: Group Name Editor Phone State. Why: Today's group name field opens in place of the rename button once Edit Mode is on. How: This opens Today at 375px and turns Edit Mode on and presses the first group's rename button.


		actFun : opeNamFun,
		fixBoo : true,
		heiNum : 812,
		ideStr : 'group-name-editor-phone',
		tabStr : 'today',
		widNum : 375


	},

	{ // What: Conditional Name Row Desktop State. Why: The Data tab's new conditional opens a row with its name field. How: This opens Data at 1,280px and presses "Add a conditional".


		actFun : addConFun,
		fixBoo : true,
		heiNum : 800,
		ideStr : 'conditional-name-row-desktop',
		tabStr : 'data',
		widNum : 1280


	},

	{ // What: Conditional Name Row Phone State. Why: The Data tab's new conditional opens a row with its name field. How: This opens Data at 375px and presses "Add a conditional".


		actFun : addConFun,
		fixBoo : true,
		heiNum : 812,
		ideStr : 'conditional-name-row-phone',
		tabStr : 'data',
		widNum : 375


	},

	{ // What: Reminder Name Row Desktop State. Why: The Data tab's new reminder opens a row with its name field. How: This opens Data at 1,280px and presses "New reminder".


		actFun : opeRemFun,
		fixBoo : true,
		heiNum : 800,
		ideStr : 'reminder-name-row-desktop',
		tabStr : 'data',
		widNum : 1280


	},

	{ // What: Reminder Name Row Phone State. Why: The Data tab's new reminder opens a row with its name field. How: This opens Data at 375px and presses "New reminder".


		actFun : opeRemFun,
		fixBoo : true,
		heiNum : 812,
		ideStr : 'reminder-name-row-phone',
		tabStr : 'data',
		widNum : 375


	},

	{ // What: Duplicate Conditional Name Desktop State. Why: A new conditional with a taken name shows an error beside its fields. How: This opens Data at 1,280px, adds a conditional, and names it after one in the backup.


		fixBoo : true,
		heiNum : 800,
		ideStr : 'duplicate-conditional-name-desktop',
		tabStr : 'data',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Duplicate Name Action Function. Why: The state shows the editor's name error. How: This opens a new row, types a taken name, and waits for the error.


			await addConFun( curPagObj ); // What: New Conditional Call. Why: The new row holds the name field. How: This adds a conditional.

			await curPagObj.getByRole( 'textbox', { name : 'Conditional name' } ).last().fill( 'Day Off' ); // What: Name Fill Call. Why: The backup already has this conditional. How: This types its name.

			await curPagObj.getByRole( 'alert' ).filter( { hasText : 'already exists' } ).waitFor(); // What: Error Wait. Why: The checks read the page once the error shows. How: This waits for it.


		}


	},

	{ // What: Duplicate Form Conditional Name Phone State. Why: A picker form's new conditional with a taken name shows an error under its field. How: This opens Pickers at 375px, attaches a new conditional in the create form, and names it after one in the backup.


		fixBoo : true,
		heiNum : 812,
		ideStr : 'duplicate-form-conditional-phone',
		tabStr : 'picker',
		widNum : 375,

		actFun : async ( curPagObj ) => { // What: Duplicate Form Name Action Function. Why: The state shows the form's name error. How: This opens the form, attaches a new conditional, types a taken name, and waits for the error.


			await opeAttFun( curPagObj ); // What: Attach Form Open Call. Why: The state works in the form's conditional rail. How: This opens the form and turns its first conditional switch on.

			await curPagObj.locator( '[data-element-name-hook~="conRaiDiv"]' ).getByRole( 'button', { name : /New Conditional/ } ).click(); // What: New Conditional Click. Why: The name field belongs to a new conditional. How: This presses the rail's last pill.

			await curPagObj.getByPlaceholder( 'Skip on rainy days' ).fill( 'Day Off' ); // What: Name Fill Call. Why: The backup already has this conditional. How: This types its name.

			await curPagObj.getByRole( 'alert' ).filter( { hasText : 'already exists' } ).waitFor(); // What: Error Wait. Why: The checks read the page once the error shows. How: This waits for it.


		}


	},

	{ // What: Group Merge Prompt Phone State. Why: Renaming a group to another's name shows a merge prompt under its header. How: This opens Today at 375px, turns Edit Mode on, and renames the first group after the second.


		fixBoo : true,
		heiNum : 812,
		ideStr : 'group-merge-prompt-phone',
		tabStr : 'today',
		widNum : 375,

		actFun : async ( curPagObj ) => { // What: Merge Prompt Action Function. Why: The state shows the pending merge. How: This opens Edit Mode, types the second group's name over the first, and waits for the prompt.


			await opeEdiFun( curPagObj ); // What: Edit Mode Call. Why: A group's name only becomes a rename button in Edit Mode. How: This opens Edit Mode.


			await colRenFun( curPagObj ); // What: Colliding Rename Call. Why: The state shows the merge prompt, which a matching name stages. How: This renames the first group to the second group's name.

			await curPagObj.locator( '[data-element-name-hook~="merConDiv"]' ).waitFor(); // What: Prompt Wait. Why: The checks read the page once the prompt shows. How: This waits for it.


		}


	},

	{ // What: Reminder Advisory Phone State. Why: A schedule that skips today shows an advisory in the reminder form. How: This opens Today at 375px, opens the quick-add form, and picks a weekly schedule without today.


		fixBoo : true,
		heiNum : 812,
		ideStr : 'reminder-advisory-phone',
		tabStr : 'today',
		widNum : 375,

		actFun : async ( curPagObj ) => { // What: Reminder Advisory Action Function. Why: The state shows the advisory. How: This opens the form, sets a weekly schedule on Tuesday alone, and waits for the note.


			await opeAddFun( curPagObj ); // What: Form Open Call. Why: The advisory belongs to the schedule editor. How: This opens the quick-add form.

			await curPagObj.getByRole( 'button', { exact : true, name : 'Weekly' } ).click();  // What: Weekly Choice Call. Why: A weekly schedule can skip today. How: This switches the repeat to weekly.
			await curPagObj.getByRole( 'button', { exact : true, name : 'Tuesday' } ).click(); // What: Tuesday On Call. Why: The reminder must show on another day. How: This adds Tuesday to its days.
			await curPagObj.getByRole( 'button', { exact : true, name : 'Monday' } ).click();  // What: Monday Off Call. Why: The fixture day is a Monday. How: This removes Monday from its days.

			await curPagObj.getByText( 'will not show up in your todo list today' ).first().waitFor(); // What: Advisory Wait. Why: The checks read the page once the note shows. How: This waits for it.


		}


	},

	{ // What: Install Result Desktop State. Why: An install's outcome is shown as a note in the storage row. How: This opens Settings at 1,280px, fakes the browser's install offer, and accepts it from "Install app".


		fixBoo : true,
		heiNum : 800,
		ideStr : 'install-result-desktop',
		tabStr : 'settings',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Install Result Action Function. Why: The state shows the result note. How: This fires the faked offer, presses "Install app", and waits for the note.


			await insAppFun( curPagObj, 'accepted' ); // What: Install Call. Why: The browser offers an install only on its own cue. How: This fires a faked offer that resolves accepted and presses "Install app".

			await curPagObj.getByText( 'Installed. Your data is now protected from browser cleanup.' ).first().waitFor(); // What: Note Wait. Why: The checks read the page once the note shows. How: This waits for it.


		}


	},

	{ // What: Install Dismissed Desktop State. Why: A dismissed install offer leaves its own note in the storage row. How: This opens Settings at 1,280px, fakes the browser's install offer, and dismisses it from "Install app".


		fixBoo : true,
		heiNum : 800,
		ideStr : 'install-dismissed-desktop',
		tabStr : 'settings',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Install Dismissed Desktop Action Function. Why: The state shows the dismissed note. How: This fires the faked offer, presses "Install app", and waits for the note.


			await insAppFun( curPagObj, 'dismissed' ); // What: Install Call. Why: The browser offers an install only on its own cue. How: This fires a faked offer that resolves dismissed and presses "Install app".

			await curPagObj.getByText( 'Install dismissed.' ).first().waitFor(); // What: Note Wait. Why: The checks read the page once the note shows. How: This waits for it.

			await tabTopFun( curPagObj ); // What: Tab Start Reset Call. Why: The click leaves the browser's Tab starting point mid page. How: This puts it back at the top, so a keyboard walk covers every stop.

		}


	},

	{ // What: Protect Declined Desktop State. Why: A declined "Protect Data" request leaves its own note in the storage row. How: This opens Settings at 1,280px, fakes the browser declining persistence, and presses "Protect Data".


		fixBoo : true,
		heiNum : 800,
		ideStr : 'protect-declined-desktop',
		tabStr : 'settings',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Protect Declined Desktop Action Function. Why: The state shows the declined note. How: This fakes the answer, presses "Protect Data", and waits for the note.


			await curPagObj.evaluate( () => { Object.defineProperty( Object.getPrototypeOf( navigator.storage ), 'persist', { configurable : true, value : () => Promise.resolve( false ) } ); } ); // What: Persist Fake Call. Why: The browser's answer can't be chosen by hand. How: This makes the persistence request resolve declined.

			await curPagObj.locator( '[data-element-name-hook~="proDatBut"]' ).click(); // What: Protect Click. Why: The press asks for persistence. How: This presses "Protect Data".

			await curPagObj.getByText( 'The browser declined for now.' ).first().waitFor(); // What: Note Wait. Why: The checks read the page once the note shows. How: This waits for it.

			await tabTopFun( curPagObj ); // What: Tab Start Reset Call. Why: The click leaves the browser's Tab starting point mid page. How: This puts it back at the top, so a keyboard walk covers every stop.

		}


	},

	{ // What: Import Error Desktop State. Why: A file that isn't a backup leaves a failure note in the import row. How: This opens Settings at 1,280px and chooses a file of plain words on the import row's input.


		fixBoo : true,
		heiNum : 800,
		ideStr : 'import-error-desktop',
		tabStr : 'settings',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Import Error Desktop Action Function. Why: The state shows the failure note. How: This sets the file and waits for the note.


			await curPagObj.locator( '[data-element-name-hook~="impRowDiv"] input[type="file"]' ).setInputFiles( { buffer : Buffer.from( 'plain words' ), mimeType : 'application/json', name : 'notes.json' } ); // What: Bad File Choice Call. Why: The failure starts from an unreadable file. How: This sets a file of plain words on the input.

			await curPagObj.locator( '[data-element-name-hook~="impRowDiv"]' ).getByText( 'That file couldn’t be read as a backup.' ).waitFor(); // What: Note Wait. Why: The checks read the page once the note shows. How: This waits for it.

			await tabTopFun( curPagObj ); // What: Tab Start Reset Call. Why: The keyboard walk has to start at the top of the page. How: This puts the Tab starting point back there, so the walk covers every stop.

		}


	},

	{ // What: Import Result Desktop State. Why: A finished import leaves a success note in the import row. How: This opens Settings at 1,280px, chooses the page's own backup, and confirms the import.


		fixBoo : true,
		heiNum : 800,
		ideStr : 'import-result-desktop',
		tabStr : 'settings',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Import Result Desktop Action Function. Why: The state shows the success note. How: This stages the backup, presses "Import", and waits for the note.


			await opeImpFun( curPagObj ); // What: Confirm Open Call. Why: The import is confirmed from the pair. How: This stages the page's own backup.

			await curPagObj.locator( '[data-element-name-hook~="impRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Import' } ).click(); // What: Import Confirm Click. Why: The press runs the import. How: This presses the pair's "Import".

			await curPagObj.locator( '[data-element-name-hook~="impRowDiv"]' ).getByText( 'Backup imported.' ).waitFor(); // What: Note Wait. Why: The checks read the page once the note shows. How: This waits for it.

			await tabTopFun( curPagObj ); // What: Tab Start Reset Call. Why: The click leaves the browser's Tab starting point mid page. How: This puts it back at the top, so a keyboard walk covers every stop.

		}


	},

	{ // What: Checklist Desktop State. Why: Skipping the Welcome Tour on an empty install leaves the tutorial checklist and its Generate card on Today, which the backup's list never shows. How: This opens an empty install at 1,280px, presses the welcome modal's "I'll explore myself" button, and waits for the Generate card.


		fixBoo : false,
		heiNum : 800,
		ideStr : 'checklist-desktop',
		tabStr : 'today',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Checklist Desktop Action Function. Why: The state shows the checklist phase the skipped tour leaves. How: This presses the welcome dialog's skip button and waits for the Generate card.


			await curPagObj.getByRole( 'dialog' ).first().getByRole( 'button', { name : 'I’ll explore myself' } ).click(); // What: Skip Click Call. Why: The skip button ends the Welcome Tour on the checklist. How: This presses "I'll explore myself" in the welcome dialog.

			await curPagObj.locator( '[class*="onbCarDiv--generate"]' ).waitFor(); // What: Generate Card Wait. Why: The checks read the page once the card shows. How: This waits for the Generate card.


		}


	},

	{ // What: Reminders Log Desktop State. Why: Only one group's Day Log opens at a time, so the Reminders group's log, with its reminder rows, is a look of its own beside the item log. How: This opens Today at 1,280px and opens the first group's log.


		fixBoo : true,
		heiNum : 800,
		ideStr : 'reminders-log-desktop',
		tabStr : 'today',
		widNum : 1280,

		actFun : async ( curPagObj ) => { // What: Reminders Log Desktop Action Function. Why: The state shows the Reminders group's log open. How: This sends the first group's log chip a click event and waits for the first reminder row.


			await curPagObj.locator( '[data-element-name-hook~="logChiBut"]' ).first().dispatchEvent( 'click' ); // What: Log Chip Click Call. Why: The first group's log holds the reminder rows. How: This sends its chip a click event.

			await curPagObj.locator( '[class*="remRowDiv"]' ).first().waitFor(); // What: Reminder Row Wait. Why: The checks read the page once the rows show. How: This waits for the first reminder row.


		}


	},

	{ // What: Reset Confirm Desktop State. Why: Pressing "Reset" in the "Reset all data" row swaps the row's button for a "Reset" and "Cancel" confirm pair, a look of its own in the signed-out Settings tab. How: This opens Settings at 1,280px and presses the row's "Reset".


		actFun : opeResFun,
		fixBoo : true,
		heiNum : 800,
		ideStr : 'reset-confirm-desktop',
		tabStr : 'settings',
		widNum : 1280


	},

	{ // What: Reset Confirm Phone State. Why: Pressing "Reset" in the "Reset all data" row swaps the row's button for a "Reset" and "Cancel" confirm pair, a look of its own in the signed-out Settings tab. How: This opens Settings at 375px and presses the row's "Reset".


		actFun : opeResFun,
		fixBoo : true,
		heiNum : 812,
		ideStr : 'reset-confirm-phone',
		tabStr : 'settings',
		widNum : 375


	},

	{ // What: Import Confirm Desktop State. Why: Choosing a backup file swaps the import row's button for a confirm pair and a "replaces all data" warning, a look of its own in the signed-out Settings tab. How: This opens Settings at 1,280px, exports the page's own backup, and chooses it on the import row's file input.


		actFun : opeImpFun,
		fixBoo : true,
		heiNum : 800,
		ideStr : 'import-confirm-desktop',
		tabStr : 'settings',
		widNum : 1280


	},

	{ // What: Import Confirm Phone State. Why: Choosing a backup file swaps the import row's button for a confirm pair and a "replaces all data" warning, a look of its own in the signed-out Settings tab. How: This opens Settings at 375px, exports the page's own backup, and chooses it on the import row's file input.


		actFun : opeImpFun,
		fixBoo : true,
		heiNum : 812,
		ideStr : 'import-confirm-phone',
		tabStr : 'settings',
		widNum : 375


	},

	{ // What: Stats Picker Phone State. Why: A single picker's scope adds the Pick breakdown card, whose metric pills scroll sideways in a row, and the metric's note with its unit links. How: This opens Stats at 375px and presses the first picker's scope tab.


		fixBoo : true,
		heiNum : 812,
		ideStr : 'stats-picker-phone',
		tabStr : 'stats',
		widNum : 375,

		actFun : async ( curPagObj ) => { // What: Stats Picker Action Function. Why: The Pick breakdown card only shows while one picker is the scope. How: This presses the first picker's scope tab and waits for the card.


			await curPagObj.locator( '[data-element-name-hook~="scoTabBut"][data-picker-row-identifier]' ).first().click(); // What: Picker Scope Click. Why: Only a picker's own tab carries its identifier, and pressing it narrows the scope to that picker. How: This presses the first one.

			await curPagObj.locator( '[data-element-name-hook~="breCarDiv"]' ).waitFor(); // What: Breakdown Card Wait. Why: The checks read the page once the card shows. How: This waits for the Pick breakdown card.


		}


	},

	{ // What: Stats Reminders Phone State. Why: The "Reminders" scope holds a paged breakdown, whose pager arrows no other state draws. How: This opens Stats at 375px and presses the "Reminders" scope tab.


		fixBoo : true,
		heiNum : 812,
		ideStr : 'stats-reminders-phone',
		tabStr : 'stats',
		widNum : 375,

		actFun : async ( curPagObj ) => { // What: Stats Reminders Action Function. Why: The pager only shows under the "Reminders" scope. How: This presses that scope tab and waits for the pager.


			await curPagObj.locator( '[data-element-name-hook~="scoTabBut"]' ).filter( { hasText : 'Reminders' } ).click(); // What: Reminders Scope Click. Why: Pressing the tab narrows the page to reminders. How: This presses the one carrying that word.

			await curPagObj.getByRole( 'button', { name : 'Next page' } ).first().waitFor(); // What: Pager Wait. Why: The checks read the page once the breakdown pages. How: This waits for the "Next page" arrow.


		}


	},

	{ // What: Item Delete Confirm Phone State. Why: A Today item editor's delete confirm swaps its footer's buttons. How: This opens Today at 375px, opens the first item's editor, and presses its "Delete".


		fixBoo : true,
		heiNum : 812,
		ideStr : 'item-delete-confirm-phone',
		tabStr : 'today',
		widNum : 375,

		actFun : async ( curPagObj ) => { // What: Item Confirm Action Function. Why: The state shows the confirm open. How: This presses "Edit", then the editor's "Delete", and waits for its "Cancel".


			await curPagObj.locator( ENT_CAR_STR ).first().getByRole( 'button', { exact : true, name : 'Edit' } ).click(); // What: Editor Open Click. Why: The confirm lives in the editor's footer. How: This presses the first card's "Edit".

			await opeDelFun( curPagObj.locator( '[data-element-name-hook~="ediFooDiv"]' ) ); // What: Delete Confirm Call. Why: The state shows the confirm open. How: This presses the footer's "Delete" and waits for "Cancel".


		}


	},

	{ // What: Picker Delete Confirm Phone State. Why: A Data picker's delete confirm swaps its footer's buttons. How: This opens Data at 375px, opens the first picker's "Controls", and presses its "Delete".


		fixBoo : true,
		heiNum : 812,
		ideStr : 'picker-delete-confirm-phone',
		tabStr : 'data',
		widNum : 375,

		actFun : async ( curPagObj ) => { // What: Picker Confirm Action Function. Why: The state shows the confirm open. How: This opens the card's "Controls", presses the footer's "Delete", and waits for its "Cancel".


			const picCarLoc = await opePicFun( curPagObj ); // What: Picker Card Locator. Why: The footer sits in the first card's "Controls". How: This opens both.


			await opeDelFun( picCarLoc.locator( '[data-element-name-hook~="picFooDiv"]' ) ); // What: Delete Confirm Call. Why: The state shows the confirm open. How: This presses the footer's "Delete" and waits for "Cancel".


		}


	},

	{ // What: Pool Delete Confirm Phone State. Why: A pool row's delete confirm takes over the row's buttons. How: This opens Pickers at 375px and presses the first pool row's delete button.


		fixBoo : true,
		heiNum : 812,
		ideStr : 'pool-delete-confirm-phone',
		tabStr : 'picker',
		widNum : 375,

		actFun : async ( curPagObj ) => { // What: Pool Confirm Action Function. Why: The state shows the confirm open. How: This presses the first row's delete button and waits for the confirm.


			await curPagObj.locator( '[data-element-name-hook~="pooIteDiv"] [aria-label^="Delete "]' ).first().click(); // What: Delete Click. Why: The press opens the confirm. How: This presses the first row's delete button.

			await curPagObj.locator( '[class*="delActDiv"]' ).first().getByRole( 'button', { exact : true, name : 'Cancel' } ).waitFor(); // What: Confirm Wait. Why: The checks read the page once the confirm shows. How: This waits for its "Cancel".


		}


	},

	{ // What: Skip Confirm Phone State. Why: A reminder card's skip confirm swaps its buttons. How: This opens Today at 375px, adds a reminder, and presses its "Skip reminder".


		fixBoo : true,
		heiNum : 812,
		ideStr : 'skip-confirm-phone',
		tabStr : 'today',
		widNum : 375,

		actFun : async ( curPagObj ) => { // What: Skip Confirm Action Function. Why: The state shows the confirm open. How: This adds a reminder, presses its "Skip reminder", and waits for "Confirm".


			await preRemFun( curPagObj, 'Skip reminder' ); // What: Reminder Button Call. Why: The confirm belongs to a reminder card. How: This adds one and presses its "Skip reminder".

			await curPagObj.getByRole( 'button', { exact : true, name : 'Confirm' } ).waitFor(); // What: Confirm Wait. Why: The checks read the page once the confirm shows. How: This waits for "Confirm".


		}


	},

	{ // What: Reminder Editor Phone State. Why: A Today reminder's open editor holds fields and buttons no other state draws. How: This opens Today at 375px, adds a reminder, and presses its "Edit reminder".


		fixBoo : true,
		heiNum : 812,
		ideStr : 'reminder-editor-phone',
		tabStr : 'today',
		widNum : 375,

		actFun : async ( curPagObj ) => { // What: Reminder Editor Action Function. Why: The state shows the editor open. How: This adds a reminder, presses its "Edit reminder", and waits for the footer.


			await preRemFun( curPagObj, 'Edit reminder' ); // What: Reminder Button Call. Why: The editor belongs to a reminder card. How: This adds one and presses its "Edit reminder".

			await curPagObj.locator( '[data-element-name-hook~="ediFooDiv"]' ).waitFor(); // What: Editor Wait. Why: The checks read the page once the editor shows. How: This waits for its footer.


		}


	}


];

// #endregion REA_STA_ARR



const ALL_STA_ARR = [ ...STA_RCD_ARR, ...EXT_STA_ARR, ...REA_STA_ARR ]; // What: All State Array. Why: Every shared state is checked, and so is each opened or reachable one, since each holds a look the plain tabs don't. How: This lists the shared states first, then the opened ones, then the reachable ones.

// #endregion Helpers



// #region Exports

export { ALL_STA_ARR, EXT_STA_ARR, LEG_PAT_ARR, opeImpFun, opeLegFun, opeResFun, opeStaFun, opeSupFun, REA_STA_ARR, REG_STA_ARR, sidPlaFun, STA_RCD_ARR }; // What: Named Exports. Why: These are the state lists, the legal pages' addresses, and the openers the specs share. How: This exports the state lists, the legal paths, and the openers by name.

// #endregion Exports


