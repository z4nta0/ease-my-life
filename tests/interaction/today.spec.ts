


// #region Imports

import { addRemFun   } from '../support/app.ts';              // What: Add Reminder Function. Why: The reminder flow adds a reminder through the real form. How: This opens the quick-add form, types the name, and saves it.
import { DEF_THR_NUM } from '../support/check-generation.ts'; // What: Default Threshold Number. Why: The refill flow reads an unset threshold as the checks do. How: This is the value read in its place.
import { donCouFun   } from '../support/today.ts';            // What: Done Count Function. Why: Check-offs are recognized by the done count. How: This counts done entries.
import { EDI_OPE_STR } from '../support/app.ts';              // What: Edit Opener String. Why: Edit Mode opens from the rail or the footer. How: This selects both openers.
import { ediNamFun   } from '../support/today.ts';            // What: Edit Name Function. Why: A card is renamed through its editor. How: This opens the editor and types the name.
import { ENT_CAR_STR } from '../support/today.ts';            // What: Entry Card String. Why: Most flows act on a real entry card. How: This selects them, leaving out reminders and tutorials.
import { expect      } from '@playwright/test';               // What: Expect. Why: Every flow asserts what it changed. How: This makes the assertions.
import { FIX_DAY_STR } from '../support/app.ts';              // What: Fixture Day String. Why: The refill flow reopens the day it started on. How: This is that Chicago date.
import { opeDayFun   } from '../support/app.ts';              // What: Open Day Function. Why: The refill flow reopens the day on a staged state. How: This loads the app on the fixed day.
import { opeFixFun   } from '../support/app.ts';              // What: Open Fixture Function. Why: Each flow starts from real data. How: This opens the backup on a fixed day.
import { picOneFun   } from '../support/today.ts';            // What: Pick One Function. Why: Each send starts from a pick the reel has settled on. How: This picks and waits for the send button.
import { rcdAniFun   } from '../support/watch.ts';            // What: Record Animations Function. Why: Flows confirm their animations played. How: This starts recording.
import { reaStaFun   } from '../support/storage.ts';          // What: Read State Function. Why: Flows compare saved state before and after. How: This reads it.
import { regErrFun   } from '../support/watch.ts';            // What: Register Errors Function. Why: A flow fails on any page error. How: This registers the after-each check and returns the function that starts each test's watcher.
import { REM_CAR_STR } from '../support/today.ts';            // What: Reminder Card String. Why: The reminder flows act on a real reminder card. How: This selects them, leaving out tutorials.
import { renEntFun   } from '../support/today.ts';            // What: Rename Entry Function. Why: A Today card is renamed and saved. How: This types the name and clicks the editor's save button.
import { renGroFun   } from '../support/app.ts';              // What: Rename Group Function. Why: A group is renamed through its name field. How: This opens the field, types the name, and commits it.
import { seeAniFun   } from '../support/watch.ts';            // What: Seen Animation Function. Why: Flows confirm their animations played. How: This checks the record.
import { selTabFun   } from '../support/app.ts';              // What: Select Tab Function. Why: The streak test pushes an item from the Pickers tab. How: This switches tabs.
import { test        } from '@playwright/test';               // What: Test. Why: Each flow is its own test. How: This declares them.
import { uniCarFun   } from '../support/today.ts';            // What: Unique Card Function. Why: Re-roll and skip need a card tied to a known entry. How: This finds an unchecked, uniquely named pick card.
import { waiStaFun   } from '../support/storage.ts';          // What: Wait State Function. Why: Saves land a moment after each action. How: This waits for them.
import { wriStaFun   } from '../support/storage.ts';          // What: Write State Function. Why: The refill flow stages an item about to run out. How: This saves the staged state.


import type { ElementHandle } from '@playwright/test';             // What: Element Handle. Why: The handle helper hands back one button. How: This types its result.
import type { Locator       } from '@playwright/test';             // What: Locator. Why: The handle helper can search within one group. How: This types its root parameter.
import type { Page          } from '@playwright/test';             // What: Page. Why: Helpers drive the page. How: This types the page parameters.
import type { PicUpdTyp     } from '../../src/core/pickers.ts';    // What: Pick Update Type. Why: A pick stages its updates as rows. How: This types the decay row check's parameter.
import type { StaAppTyp     } from '../../src/core/data-model.ts'; // What: State App Type. Why: Flows read saved state. How: This types it.

// #endregion Imports



/**
 * today.spec.ts = Today Spec
 *
 * @summary
 * Drives the Today tab's controls on real data and checks what each one does,
 * such as the saved state in IndexedDB changing and the animation tied to it
 * playing, as when checking a card off pulses the progress ring and checking
 * it again undoes it. Every flow also fails on any page or console error.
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

const PIC_GRO_STR = '[data-element-name-hook~="todGroSec"]:not([data-element-name-hook~="appFeaSec"]):not([data-element-name-hook~="pagTouSec"]):not([data-element-name-hook~="remGroSec"])'; // What: Picker Group String. Why: Picker group sections exclude the Reminders, Page Tours, and App Features groups. How: This selects real picker group sections.
const UNC_BUT_STR = '[data-element-name-hook~="carCheBut"][aria-pressed="false"]'; // What: Unchecked Button String. Why: Check-offs click unchecked buttons. How: This selects them.

// #endregion Constants



// #region Helpers

// #region cheAllFun

/**
 * cheAllFun = Check All Function
 *
 * @summary
 * Checks off every entry card and every reminder card on Today (tutorial
 * launcher cards are left alone), by pressing the first unchecked card's
 * check button until none is left, giving up after 60 presses so a card that
 * won't check can't hang the flow. Each press waits a moment for the list to
 * re-render.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page whose cards to check off.
 *
 * @returns A promise that settles once no unchecked card is left, with no
 *          value.
 *
 * @example
 * ```ts
 * await cheAllFun(curPagObj) // => Promise<void>
 * ```
 *
*/

const cheAllFun = async ( curPagObj : Page ) : Promise< void > => { // What: Check All Function. Why: Finishing the day means checking every card off. How: This presses the first unchecked check button until none is left.


	const uncCarLoc = curPagObj.locator( `${ ENT_CAR_STR } ${ UNC_BUT_STR }, ${ REM_CAR_STR } ${ UNC_BUT_STR }` ); // What: Unchecked Card Locator. Why: The loop's test and its click read the same unchecked check buttons. How: This finds every unchecked check button on an entry or reminder card, re-querying each time it is read.


	for ( let cliCouNum = 0; cliCouNum < 60 && await uncCarLoc.count(); cliCouNum++ ) { // What: Check-Off Loop. Why: Every entry and reminder card must be done. How: This clicks the next unchecked one, up to 60 times.


		await uncCarLoc.first().click(); // What: Next Click Call. Why: Each card is checked off in turn. How: This clicks the first unchecked one.

		await curPagObj.waitForTimeout( 150 ); // What: Click Gap Wait. Why: Each click re-renders the list. How: This waits a moment.


	}


};

// #endregion cheAllFun



const decRowFun = ( curUpdObj : PicUpdTyp, iteIdeStr : string | null ) : boolean => curUpdObj.id === iteIdeStr && ( curUpdObj.chargeStep ?? 0 ) > 0; // What: Decay Row Function. Why: A pick that decays its own item stages a row for it carrying a step. How: This checks a staged row names the item and has a chargeStep above 0.



// #region uncHanFun

/**
 * uncHanFun = Unchecked Handle Function
 *
 * @summary
 * Holds the first unchecked entry card's check button under a root, such as
 * one group. The handle stays on that button after it's checked, where a
 * locator for an unchecked button would move on to another card.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param rooLocObj - Root Locator Object: The page or element to search
 *                    within, which has to hold an unchecked entry card.
 *
 * @returns A promise that resolves with the button's element handle.
 *
 * @example
 * ```ts
 * await uncHanFun(curPagObj) // => butHanObj
 * ```
 *
*/

const uncHanFun = async ( rooLocObj : Locator | Page ) : Promise< ElementHandle< HTMLElement | SVGElement > > => ( await rooLocObj.locator( `${ ENT_CAR_STR } ${ UNC_BUT_STR }` ).first().elementHandle() )!; // What: Unchecked Handle Function. Why: A check-off and its undo have to press the same button. How: This hands back the first match's handle. // What: Non-Null Note. Why: The fixed day has an unchecked card. How: The ! tells TypeScript the handle exists.

// #endregion uncHanFun

// #endregion Helpers



// #region Module Init

const staErrFun = regErrFun(); // What: Start Errors Function. Why: Each test's page errors are checked when it ends, so every flow starts the watch the same way. How: This registers the after-each check and hands back the function that starts each test's watcher.


test.beforeEach( async ( { page : curPagObj } ) => { // What: Setup Hook. Why: Every flow starts on real data with errors watched. How: This starts the watcher and opens the backup.


	staErrFun( curPagObj ); // What: Error Watch Call. Why: Errors are collected from the start. How: This attaches the watcher.

	await opeFixFun( curPagObj ); // What: App Open Call. Why: Flows start on the fixed day. How: This opens the backup.


} );



test( 'checking a card saves, animates, and undoes', async ( { page : curPagObj } ) => { // What: Check-Off Test. Why: Checking off is the app's core action. How: This checks a card, watches its animations, and unchecks it.


	// #region Check-Off Setup

	const preStaObj = ( await reaStaFun( curPagObj ) )!; // What: Previous State Object. Why: The check-off and undo are compared with it. How: This reads the state. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.
	const butHanObj = await uncHanFun( curPagObj );      // What: Button Handle Object. Why: The undo clicks the same card. How: This holds the first unchecked entry button on the page.


	await rcdAniFun( curPagObj ); // What: Recording Start Call. Why: The check-off's animations are confirmed. How: This starts recording.

	// #endregion Check-Off Setup



	// #region Check-Off

	await butHanObj.click(); // What: Check Click Call. Why: Check-offs go through the real button. How: This clicks it.

	await waiStaFun( curPagObj, ( staAppObj ) => donCouFun( staAppObj ) === donCouFun( preStaObj ) + 1, 'check-off saved' ); // What: Check Save Wait. Why: The check-off must reach storage. How: This waits for the done count to rise.

	expect( await seeAniFun( curPagObj, 'proRinDiv--pulsing' ), 'progress ring pulse' ).toBe( true ); // What: Ring Pulse Assertion. Why: The ring pulses when the done count rises. How: This checks its class appeared.

	// #endregion Check-Off



	// #region Undo

	await butHanObj.click(); // What: Undo Click Call. Why: Checking again undoes it. How: This clicks the same button.


	const undStaObj = await waiStaFun( curPagObj, ( staAppObj ) => donCouFun( staAppObj ) === donCouFun( preStaObj ), 'undo saved' ); // What: Undo State Object. Why: The undo must reach storage. How: This waits for the done count to fall back.


	expect( JSON.stringify( undStaObj.items ), 'items restored' ).toBe( JSON.stringify( preStaObj.items ) ); // What: Items Restored Assertion. Why: Undoing restores every item. How: This compares the items.

	// #endregion Undo


} );



test( 'finishing every card celebrates', async ( { page : curPagObj } ) => { // What: Celebration Test. Why: Finishing the day must celebrate. How: This checks everything off and watches for the celebration.


	// #region Celebration Setup

	const preStaObj = ( await reaStaFun( curPagObj ) )!; // What: Previous State Object. Why: The streak bumps only when this run claims the day. How: This reads whether the day was already claimed. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.


	await rcdAniFun( curPagObj ); // What: Recording Start Call. Why: The celebration is confirmed by its classes. How: This starts recording.

	// #endregion Celebration Setup



	await cheAllFun( curPagObj ); // What: Check-Off Call. Why: Every card must be done. How: This checks off every entry and reminder card.



	// #region Celebration Checks

	expect( await seeAniFun( curPagObj, 'proRinDiv--celebrating' ), 'ring celebration' ).toBe( true ); // What: Ring Celebration Assertion. Why: The ring celebrates a finished day. How: This checks its class appeared.

	await expect( curPagObj.locator( '[class*="conPieIta"]' ).first(), 'confetti' ).toBeAttached(); // What: Confetti Assertion. Why: The backup's celebration style is confetti. How: This checks a confetti piece rendered.



	const finStaObj = await waiStaFun( curPagObj, ( staAppObj ) => !!staAppObj.today.streakClaimed, 'streak claimed' ); // What: Finished State Object. Why: A fully done day claims the streak. How: This waits for the claim to reach storage.


	if ( !preStaObj.today.streakClaimed && finStaObj.today.streakClaimed ) expect( await seeAniFun( curPagObj, 'todStkDiv--bumped' ), 'streak bump' ).toBe( true ); // What: Streak Bump Assertion. Why: The streak badge bumps only when the day's claim goes from false to true, which happens once every card is done. How: This checks its class appeared when this run made the claim.

	// #endregion Celebration Checks


} );



test( 'pushing an item onto a finished day gives the streak back', async ( { page : curPagObj } ) => { // What: Streak Reopen Test. Why: A day that gains an unchecked card is no longer finished, so its streak point must be given back. How: This finishes the day, sends an item from the Pickers tab, and checks the streak drops back.


	// #region Finish The Day

	await cheAllFun( curPagObj ); // What: Check-Off Call. Why: The day must be finished first. How: This checks off every entry and reminder card.


	const finStaObj = await waiStaFun( curPagObj, ( staAppObj ) => !!staAppObj.today.streakClaimed, 'streak claimed' ); // What: Finished State Object. Why: The streak point is given back from the finished day's count. How: This waits for the claim to reach storage.


	await expect( curPagObj.locator( '[data-element-name-hook~="todStkDiv"]' ), 'badge tinted' ).toHaveAttribute( 'data-streak-claim-active' ); // What: Tinted Badge Assertion. Why: A claimed day keeps the streak badge tinted. How: This checks the badge carries the claim attribute.

	// #endregion Finish The Day



	// #region Push An Item

	await selTabFun( curPagObj, 'picker' ); // What: Pickers Tab Call. Why: Items are pushed to Today from the Pickers tab. How: This switches to it.

	await picOneFun( curPagObj ); // What: Pick One Call. Why: The item to push is chosen first. How: This presses "Pick One" and waits for "Send to Today" to enable.

	await curPagObj.locator( '[data-element-name-hook~="picSenBut"]' ).click(); // What: Send Click Call. Why: Sending pushes an unchecked item onto Today. How: This clicks it.

	// #endregion Push An Item



	// #region Reopened Day Check

	const reoStaObj = await waiStaFun( curPagObj, ( staAppObj ) => !staAppObj.today.streakClaimed, 'streak given back' ); // What: Reopened State Object. Why: The pushed item reopens the day. How: This waits for the claim to clear in storage.


	expect( reoStaObj.streak, 'streak count' ).toBe( Math.max( 0, finStaObj.streak - 1 ) ); // What: Streak Count Assertion. Why: Reopening the day gives back exactly the point it claimed. How: This expects one less than the finished day's streak.

	await selTabFun( curPagObj, 'today' ); // What: Today Tab Call. Why: The streak badge lives on Today. How: This switches back to it.

	await expect( curPagObj.locator( '[data-element-name-hook~="todStkDiv"]' ), 'badge untinted' ).not.toHaveAttribute( 'data-streak-claim-active' ); // What: Untinted Badge Assertion. Why: A reopened day drops the badge's tint. How: This checks the claim attribute is gone.

	// #endregion Reopened Day Check


} );



test( 'a Today card lifts on hover and presses in, but not in Edit Mode', async ( { page : curPagObj } ) => { // What: Card Lift Test. Why: A card a click acts on should answer the pointer, and one that drags instead should not. How: This reads the first card's transform hovered and pressed, then hovered again in Edit Mode, and checks the lift, the press, and the stillness.


	await curPagObj.emulateMedia( { reducedMotion : 'reduce' } ); // What: Reduced Motion Emulation. Why: The transform is read as soon as the pointer lands. How: This turns the easing off, while the lift and press still apply.


	const carArtLoc = curPagObj.locator( ENT_CAR_STR ).first(); // What: Card Article Locator. Why: One ordinary card stands for the list. How: This finds the first.
	const carPosObj = { x : 40, y : 8 };                        // What: Card Position Object. Why: Both hovers are read at one spot. How: This is a point near the card's top, clear of its controls.



	const traReaFun = () => carArtLoc.evaluate( ( carCurEle ) => new DOMMatrix( getComputedStyle( carCurEle ).transform ) ); // What: Transform Read Function. Why: The lift and press are both transforms. How: This reads the card's computed one.



	// #region Hover And Press Look

	await carArtLoc.scrollIntoViewIfNeeded(); // What: Card Scroll Call. Why: The pointer needs the card on screen. How: This scrolls to it.

	await carArtLoc.hover( { position : carPosObj } ); // What: Card Hover Call. Why: The lift shows under the pointer. How: This hovers the card near its top, clear of its controls.

	expect( ( await traReaFun() ).m42 ).toBeLessThan( 0 ); // What: Lift Assertion. Why: A hovered card rises. How: This checks its vertical shift is upward.


	await curPagObj.mouse.down(); // What: Press Start Call. Why: The press-in shows while the button is held. How: This holds it down.

	expect( ( await traReaFun() ).a ).toBeCloseTo( 0.97, 3 ); // What: Press Assertion. Why: A pressed card shrinks. How: This checks its scale.


	await curPagObj.mouse.move( 0, 0 ); // What: Pointer Park Call. Why: Releasing off the card checks nothing off. How: This moves the pointer away.

	await curPagObj.mouse.up(); // What: Press End Call. Why: The button is let go. How: This releases it.

	// #endregion Hover And Press Look



	// #region Edit Mode Stillness

	await curPagObj.locator( EDI_OPE_STR ).first().click(); // What: Edit Open Call. Why: In Edit Mode a card drags rather than toggles. How: This opens Edit Mode.

	await carArtLoc.hover( { position : carPosObj } ); // What: Edit Hover Call. Why: The same spot is read again. How: This hovers the card.

	expect( ( await traReaFun() ).m42 ).toBe( 0 ); // What: No Lift Assertion. Why: A draggable card stays put. How: This checks it has no vertical shift.

	// #endregion Edit Mode Stillness


} );



test( 're-rolling and skipping animate and save', async ( { page : curPagObj } ) => { // What: Re-Roll And Skip Test. Why: Both card actions must work and animate. How: This re-rolls one card, then skips a card, waiting for each save and checking each animation.


	// #region Re-Roll

	const rolStaObj = ( await reaStaFun( curPagObj ) )!; // What: Roll State Object. Why: The card finder reads the saved entries and pickers. How: This reads the state. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.
	const rolCarObj = ( await uniCarFun( curPagObj, rolStaObj, ( curEntObj ) => [ 'dynamic', 'random', 'weighted' ].includes( rolStaObj.pickers.find( ( curPicObj ) => curPicObj.id === curEntObj.pickerId )?.mode || '' ) ) )!; // What: Roll Card Object. Why: A draw-mode card can re-roll. How: This finds one whose picker draws by one of those modes. // What: Non-Null Note. Why: The backup's fixed day has a draw-mode pick. How: The ! tells TypeScript one was found.


	await rcdAniFun( curPagObj ); // What: Recording Start Call. Why: The re-roll spin is confirmed. How: This starts recording.

	await rolCarObj.uniCarLoc.locator( '[aria-label="Re-Roll"]' ).click(); // What: Re-Roll Click Call. Why: Re-rolls go through the real button. How: This clicks it.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.pickLog.some( ( logRowObj ) => logRowObj.eid === rolCarObj.curEntObj.eid && logRowObj.outcome === 'rejected' ), 're-roll saved' ); // What: Re-Roll Save Wait. Why: The old pick must be rejected in the log. How: This waits for the rejected row.

	expect( await seeAniFun( curPagObj, 'todCarArt--rolling' ), 'card roll' ).toBe( true ); // What: Roll Animation Assertion. Why: The card spins while re-rolling. How: This checks its class appeared.

	// #endregion Re-Roll



	// #region Skip

	const skiStaObj = ( await reaStaFun( curPagObj ) )!; // What: Skip State Object. Why: The card finder reads the saved entries and pickers. How: This reads the state. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.
	const skiCarObj = ( await uniCarFun( curPagObj, skiStaObj, ( curEntObj ) => [ 'dynamic', 'ease-down', 'ease-up', 'random', 'weighted' ].includes( skiStaObj.pickers.find( ( curPicObj ) => curPicObj.id === curEntObj.pickerId )?.mode || '' ) ) )!; // What: Skip Card Object. Why: Any pick can be skipped. How: This finds one whose picker uses any mode. // What: Non-Null Note. Why: The fixed day has several picks. How: The ! tells TypeScript one was found.


	await rcdAniFun( curPagObj ); // What: Recording Restart Call. Why: The skip's slide-out is confirmed separately. How: This restarts recording.

	await skiCarObj.uniCarLoc.locator( '[aria-label="Skip"]' ).click(); // What: Skip Click Call. Why: Skips go through the real button. How: This clicks it.

	await waiStaFun( curPagObj, ( staAppObj ) => !staAppObj.today.entries.some( ( curEntObj ) => curEntObj.eid === skiCarObj.curEntObj.eid ), 'skip saved' ); // What: Skip Save Wait. Why: The entry must leave the list. How: This waits for it to go.

	expect( await seeAniFun( curPagObj, 'todCarArt--removing' ), 'card removal' ).toBe( true ); // What: Removal Animation Assertion. Why: A skipped card slides out. How: This checks its class appeared.

	// #endregion Skip


} );



test( 'the item editor saves only on "Save"', async ( { page : curPagObj } ) => { // What: Item Editor Test. Why: Edits are drafts until saved. How: This cancels one rename and saves another, checking the cancelled name never saves and no item is added or lost.


	// #region Editor Setup

	const ediCarLoc = curPagObj.locator( ENT_CAR_STR ).filter( { has : curPagObj.locator( '[aria-label="Edit"]' ) } ).first(); // What: Edit Card Locator. Why: The first editable card is used. How: This finds it.
	const preStaObj = ( await reaStaFun( curPagObj ) )!;                                                                       // What: Previous State Object. Why: "Cancel" must change nothing. How: This reads the state. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.

	// #endregion Editor Setup



	// #region Cancelled Rename

	await ediNamFun( ediCarLoc, 'Cancelled Name' ); // What: Draft Rename Call. Why: The draft changes the name on screen only. How: This opens the editor and types a name.

	await curPagObj.locator( '[data-element-name-hook~="iteCanBut"]' ).first().click(); // What: Cancel Click Call. Why: "Cancel" must drop the draft. How: This clicks "Cancel".

	await curPagObj.waitForTimeout( 800 ); // What: Cancel Settle Wait. Why: A wrong write would land within the save delay. How: This waits past it.

	expect( ( await reaStaFun( curPagObj ) )!.items.some( ( curIteObj ) => curIteObj.name === 'Cancelled Name' ), 'cancel wrote nothing' ).toBe( false ); // What: Cancel Assertion. Why: A cancelled draft must not be saved. How: This checks no item took the name. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.

	// #endregion Cancelled Rename



	// #region Saved Rename

	await renEntFun( ediCarLoc, 'Saved Name' ); // What: Saved Rename Call. Why: This rename should land. How: This reopens the editor, types a name, and saves it.


	const savStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.items.some( ( curIteObj ) => curIteObj.name === 'Saved Name' ), 'rename saved' ); // What: Saved State Object. Why: The rename must reach storage. How: This waits for an item with the name.


	expect( savStaObj.items.length, 'no item added or lost' ).toBe( preStaObj.items.length ); // What: Item Count Assertion. Why: Renaming changes no item count. How: This compares counts.

	// #endregion Saved Rename


} );



test( 'reminders can be added, renamed, and skipped', async ( { page : curPagObj } ) => { // What: Reminder Test. Why: Reminders must be added, renamed, and skipped through their own controls. How: This adds, renames, and skips a reminder, checking IndexedDB after each step.


	// #region Reminder Add

	await addRemFun( curPagObj, 'Test Reminder' ); // What: Reminder Add Call. Why: The reminder is created on save. How: This adds the reminder through the quick-add form.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.tasks.some( ( curTasObj ) => curTasObj.name === 'Test Reminder' ), 'reminder added' ); // What: Add Save Wait. Why: The reminder must reach storage. How: This waits for it.

	// #endregion Reminder Add



	// #region Reminder Rename

	const remCarLoc = curPagObj.locator( REM_CAR_STR ).filter( { has : curPagObj.locator( '[aria-label="Mark Test Reminder complete"]' ) } ); // What: Reminder Card Locator. Why: The new reminder's card is edited next. How: This finds it.


	await remCarLoc.locator( '[aria-label="Edit reminder"]' ).click(); // What: Editor Open Call. Why: Renaming happens in the editor. How: This opens it.

	await remCarLoc.locator( '[data-element-name-hook~="remNamInp"]' ).fill( 'Renamed Reminder' ); // What: Rename Fill Call. Why: The draft takes the new name. How: This types it.

	await curPagObj.locator( '[data-element-name-hook~="inlEdiDiv"]' ).getByRole( 'button', { exact : true, name : 'Save' } ).click(); // What: Rename Save Call. Why: "Save" commits the draft, and the open editor sits below the card rather than inside it. How: This clicks the open inline editor's "Save".

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.tasks.some( ( curTasObj ) => curTasObj.name === 'Renamed Reminder' ), 'reminder renamed' ); // What: Rename Save Wait. Why: The rename must reach storage. How: This waits for it.

	// #endregion Reminder Rename



	// #region Reminder Skip

	await curPagObj.locator( REM_CAR_STR ).filter( { has : curPagObj.locator( '[aria-label="Mark Renamed Reminder complete"]' ) } ).locator( '[aria-label="Skip reminder"]' ).click(); // What: Skip Open Call. Why: Skipping starts from the card's skip button. How: This opens the confirm.
	await curPagObj.getByRole( 'button', { name : /^(Confirm|Close)$/ } ).first().click();                                                                                             // What: Skip Confirm Call. Why: A one-time reminder due today may have no later day to skip to. How: This confirms, or closes when there's nothing to skip to.

	await curPagObj.waitForTimeout( 1000 ); // What: Skip Settle Wait. Why: The skip lands after the card's exit animation. How: This waits for it.


	const skiStaObj = ( await reaStaFun( curPagObj ) )!;                                              // What: Skip State Object. Why: The skip's result is read once settled. How: This reads the state. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.
	const skiTasObj = skiStaObj.tasks.find( ( curTasObj ) => curTasObj.name === 'Renamed Reminder' ); // What: Skip Task Object. Why: The reminder records its skip. How: This looks it up.


	expect( !!skiTasObj && ( !!skiTasObj.skipUntil || skiStaObj.reminderSkipLog.every( ( logRowObj ) => logRowObj.taskId !== skiTasObj.id ) ), 'skip saved or nothing to skip to' ).toBe( true ); // What: Skip Assertion. Why: A confirmed skip sets skipUntil, and a closed one logs nothing. How: This accepts either consistent outcome.

	// #endregion Reminder Skip


} );



test( 'Edit Mode opens and cancels without reordering', async ( { page : curPagObj } ) => { // What: Edit Mode Test. Why: Cancelling Edit Mode must leave the order alone. How: This opens and cancels it, checking the banner comes and goes, the grips show, and the order is unchanged.


	// #region Edit Mode Open

	const preStaObj = ( await reaStaFun( curPagObj ) )!; // What: Previous State Object. Why: The order must match afterwards. How: This reads it. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.


	await curPagObj.locator( EDI_OPE_STR ).first().click(); // What: Edit Open Call. Why: Edit Mode opens from the rail or the footer. How: This clicks whichever shows first.

	await expect( curPagObj.locator( '[data-element-name-hook~="ediBanDiv"]' ), 'edit banner' ).toBeVisible();        // What: Banner Assertion. Why: Edit Mode shows its banner. How: This checks it's visible.
	await expect( curPagObj.locator( '[data-element-name-hook~="carGriSpa"]' ).first(), 'drag grips' ).toBeVisible(); // What: Grip Assertion. Why: Edit Mode swaps checkboxes for drag grips. How: This checks a grip shows.

	// #endregion Edit Mode Open



	// #region Edit Mode Cancel

	await rcdAniFun( curPagObj ); // What: Recording Start Call. Why: The banner's close animation is confirmed. How: This starts recording.

	await curPagObj.locator( '[data-element-name-hook~="ediCanBut"]' ).first().click(); // What: Cancel Click Call. Why: "Cancel" leaves Edit Mode. How: This clicks it.

	expect( await seeAniFun( curPagObj, 'ediBanDiv--closing' ), 'banner close' ).toBe( true ); // What: Close Animation Assertion. Why: The banner slides away. How: This checks its class appeared.

	await expect( curPagObj.locator( '[data-element-name-hook~="ediBanDiv"]' ), 'banner gone' ).toHaveCount( 0 ); // What: Banner Gone Assertion. Why: Edit Mode has ended. How: This checks the banner left.

	// #endregion Edit Mode Cancel



	// #region Order Check

	const aftStaObj = ( await reaStaFun( curPagObj ) )!; // What: After State Object. Why: The order is compared afterwards. How: This reads it. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.


	expect( JSON.stringify( [ aftStaObj.groupOrder, aftStaObj.pickerOrder ] ), 'order unchanged' ).toBe( JSON.stringify( [ preStaObj.groupOrder, preStaObj.pickerOrder ] ) ); // What: Order Assertion. Why: "Cancel" reorders nothing. How: This compares both orders.

	// #endregion Order Check


} );



test( 'regenerate rebuilds the list', async ( { page : curPagObj } ) => { // What: Regenerate Test. Why: "Regenerate" must replace the list. How: This confirms a regenerate and checks the new list.


	// #region Regenerate Request

	const preStaObj = ( await reaStaFun( curPagObj ) )!; // What: Previous State Object. Why: The new list is compared with the old. How: This reads it. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.


	await curPagObj.locator( '[data-element-name-hook~="genLisBut"]' ).click(); // What: Regenerate Open Call. Why: "Regenerate" asks to confirm first. How: This opens the confirm.
	await curPagObj.locator( '[data-element-name-hook~="genConBut"]' ).click(); // What: Regenerate Confirm Call. Why: The list rebuilds once confirmed. How: This clicks "Continue".

	// #endregion Regenerate Request



	// #region Regenerate Checks

	await expect( curPagObj.locator( '[data-slot-pending-active]' ).first(), 'loader slots' ).toBeAttached(); // What: Loader Assertion. Why: Regenerating shows loader cards, which mount already pending, so no attribute change marks them. How: This checks a pending slot is on the page during the cascade.


	const genStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.today.generatedAt !== preStaObj.today.generatedAt, 'regenerated' ); // What: Generated State Object. Why: The rebuild stamps a new time. How: This waits for it.


	expect( genStaObj.today.entries.length, 'list rebuilt' ).toBeGreaterThan( 0 ); // What: Rebuilt Assertion. Why: The new list holds entries. How: This checks it isn't empty.

	// #endregion Regenerate Checks


} );



test( 'a group can be renamed', async ( { page : curPagObj } ) => { // What: Group Rename Test. Why: Renaming a group moves its pickers to the new name. How: This renames the first group and checks the pickers.


	// #region Rename Target

	await curPagObj.locator( EDI_OPE_STR ).first().click(); // What: Edit Open Call. Why: A group's name only becomes a rename button in Edit Mode. How: This clicks whichever "Edit Mode" button shows first.


	const namButLoc = curPagObj.locator( `${ PIC_GRO_STR } [data-element-name-hook~="groNamBut"]` ).first();      // What: Name Button Locator. Why: The first picker group's name opens its rename field. How: This finds it, skipping the Reminders and tour groups.
	const oldNamStr = ( ( await namButLoc.getAttribute( 'aria-label' ) ) || '' ).replace( /^Rename group /, '' ); // What: Old Name String. Why: The pickers in this group are checked afterwards. How: This reads the group's name from the label.

	// #endregion Rename Target



	// #region Rename Entry

	await renGroFun( curPagObj, namButLoc, 'Renamed Group' ); // What: Rename Call. Why: The group takes a new name. How: This renames it through the field.

	// #endregion Rename Entry



	// #region Rename Checks

	const renStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.pickers.some( ( curPicObj ) => curPicObj.group === 'Renamed Group' ), 'group renamed' ); // What: Renamed State Object. Why: The rename must reach storage. How: This waits for it.


	await expect( curPagObj.locator( '[data-element-name-hook~="groNamBut"][aria-label="Rename group Renamed Group"]' ), 'rename button after Enter' ).toBeFocused(); // What: Rename Focus Assertion. Why: The keyboard rename remounts the section, and focus must not fall to the page. How: This checks the new rename button holds it.


	expect( renStaObj.pickers.some( ( curPicObj ) => curPicObj.group === oldNamStr && !curPicObj.hidden ), 'no picker left in the old group' ).toBe( false ); // What: Old Group Assertion. Why: Every visible picker moved with the rename. How: This checks no visible picker keeps the old name.

	// #endregion Rename Checks


} );



test( 'the day log opens and closes', async ( { page : curPagObj } ) => { // What: Day Log Test. Why: The day log must open from its chip. How: This toggles it, checking the chip's pressed state and the log's blocks.


	// #region Log Open

	const chiButLoc = curPagObj.locator( `${ PIC_GRO_STR } [data-element-name-hook~="logChiBut"]` ).first(); // What: Chip Button Locator. Why: The first picker group's log chip is used, since the Reminders log shows reminder rows instead of picker blocks. How: This finds it.


	await chiButLoc.click(); // What: Log Open Call. Why: The chip opens the log. How: This clicks it.

	await expect( chiButLoc, 'log open' ).toHaveAttribute( 'aria-pressed', 'true' );                                  // What: Open Assertion. Why: The chip reports the open log. How: This checks aria-pressed.
	await expect( curPagObj.locator( '[data-element-name-hook~="logBloDiv"]' ).first(), 'log blocks' ).toBeVisible(); // What: Log Block Assertion. Why: The open log shows its picker blocks. How: This checks one is visible.

	// #endregion Log Open



	// #region Log Close

	await chiButLoc.click(); // What: Log Close Call. Why: The chip closes the log again. How: This clicks it.

	await expect( chiButLoc, 'log closed' ).toHaveAttribute( 'aria-pressed', 'false' ); // What: Closed Assertion. Why: The chip reports the closed log. How: This checks aria-pressed.

	// #endregion Log Close


} );



test( 'the day log’s done chips fade out on an uncheck', async ( { page : curPagObj } ) => { // What: Done Chip Leave Test. Why: A status taken back while the log is open should ease out rather than vanish. How: This checks a card with its group's log open, unchecks it, and checks both done chips fade out and leave.


	// #region Chip Arrival

	const groSecLoc = curPagObj.locator( PIC_GRO_STR ).first(); // What: Group Section Locator. Why: The card and the log share one group. How: This finds the first picker group.
	const butHanObj = await uncHanFun( groSecLoc );             // What: Button Handle Object. Why: The uncheck clicks the same card. How: This holds the first unchecked entry button in the group.


	await groSecLoc.locator( '[data-element-name-hook~="logChiBut"]' ).first().click(); // What: Log Open Call. Why: The chips show in the open log. How: This clicks the group's log chip.

	await butHanObj.click(); // What: Check Click Call. Why: Checking off earns the chips. How: This clicks the card's button.


	const chiSpaLoc = groSecLoc.locator( '[data-element-name-hook~="logStaSpa"] [title="Completed"]' ); // What: Chip Span Locator. Why: The row's done chip is one of the two that leave. How: This finds it by its title.
	const donCouLoc = groSecLoc.getByText( /^\d+ done$/ );                                             // What: Done Count Locator. Why: The header's done count is the other. How: This finds it by its words.


	await expect( chiSpaLoc, 'row done chip' ).toHaveCount( 1 );    // What: Row Chip Assertion. Why: The check-off earns the chip. How: This checks it drew.
	await expect( donCouLoc, 'header done chip' ).toHaveCount( 1 ); // What: Header Chip Assertion. Why: The header counts the done item. How: This checks it drew.

	// #endregion Chip Arrival



	// #region Chip Leave

	await rcdAniFun( curPagObj ); // What: Recording Start Call. Why: The leave is confirmed. How: This starts recording.

	await butHanObj.click(); // What: Uncheck Click Call. Why: Unchecking takes the status back. How: This clicks the same button.


	expect( await seeAniFun( curPagObj, '[data-chip-leave-active]' ), 'chip leave' ).toBe( true ); // What: Leave Mark Assertion. Why: The chips fade out rather than vanish. How: This checks the leave mark was set.

	await expect( chiSpaLoc, 'row done chip gone' ).toHaveCount( 0 );    // What: Row Chip Gone Assertion. Why: The fade ends by unmounting the chip. How: This checks none is left.
	await expect( donCouLoc, 'header done chip gone' ).toHaveCount( 0 ); // What: Header Chip Gone Assertion. Why: The header chip unmounts too. How: This checks none is left.

	// #endregion Chip Leave


} );



test( 'refilling an Ease Down item keeps its streak going', async ( { page : curPagObj } ) => { // What: Refill Streak Test. Why: An item refilled just before running out used to end its streak once checked off, so the next day picked a new item. How: This stages an Ease Down entry about to run out, refills its item in the editor, checks it off, and checks the item stays active.


	// #region Ease Entry Search

	const fixStaObj = ( await reaStaFun( curPagObj ) )!; // What: Fixture State Object. Why: The staged entry comes from the day's real list. How: This reads the saved state. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript the state is set.


	const easEntObj = fixStaObj.today.entries.find( ( curEntObj ) => { // What: Ease Entry Object. Why: The flow needs an unchecked Ease Down pick that decays its own item. How: This finds the first entry whose pending holds a decay row for its item.


		const decRowBoo = !!curEntObj.pending?.updates.some( ( curUpdObj ) => decRowFun( curUpdObj, curEntObj.itemId ) );       // What: Decay Row Boolean. Why: Only a pick that decays its own item can run it out. How: This looks for the item's row carrying a chargeStep.
		const easModBoo = fixStaObj.pickers.find( ( curPicObj ) => curPicObj.id === curEntObj.pickerId )?.mode === 'ease-down'; // What: Ease Mode Boolean. Why: Only Ease Down plans a decay ahead. How: This checks the entry's picker mode.



		return !curEntObj.done && decRowBoo && easModBoo; // What: Qualify Return. Why: The entry must still be unchecked. How: This combines the checks.


	} );

	// #endregion Ease Entry Search



	test.skip( !easEntObj, 'the backup has no Ease Down pick on the fixed day' ); // What: No Ease Pick Skip. Why: The flow can't run without an Ease Down pick. How: This skips the test when none was found.



	// #region Staged State Build

	const decUpdObj = easEntObj!.pending!.updates.find( ( curUpdObj ) => decRowFun( curUpdObj, easEntObj!.itemId ) )!; // What: Decay Update Object. Why: Its step sets how low the item is staged. How: This finds the entry's decay row. // What: Non-Null Note. Why: easEntObj was found only with a pending holding this row. How: The ! tells TypeScript the entry, its pending, and the row are set.
	const easIteObj = fixStaObj.items.find( ( curIteObj ) => curIteObj.id === easEntObj!.itemId )!;                    // What: Ease Item Object. Why: Its card and saved value are checked. How: This finds the entry's item. // What: Non-Null Note. Why: easEntObj's item is in the saved items. How: The ! tells TypeScript the item is found.
	const easPicObj = fixStaObj.pickers.find( ( curPicObj ) => curPicObj.id === easEntObj!.pickerId )!;                // What: Ease Picker Object. Why: Its threshold and active item are checked. How: This finds the entry's picker. // What: Non-Null Note. Why: easEntObj was found only with its picker in the saved pickers. How: The ! tells TypeScript the picker is found.
	const steValNum = decUpdObj.chargeStep!;                                                                           // What: Step Value Number. Why: The staged item holds exactly one step, so this pick runs it out. How: This reads the row's step. // What: Non-Null Note. Why: decUpdObj was found only with a chargeStep. How: The ! tells TypeScript the step is set.
	const thrValNum = easPicObj.threshold ?? DEF_THR_NUM;                                                              // What: Threshold Value Number. Why: A refill fills the item to its picker's threshold. How: This reads it, falling back to DEF_THR_NUM.

	const staStaObj : StaAppTyp = { // What: Staged State Object. Why: The item has to be one step from running out, with its pick planned to end the streak, as it was when the bug showed. How: This lowers the item and stages a depleting pending on its entry.


		...fixStaObj, // What: Fixture State Spread. Why: Everything else stays as the backup left it. How: This spreads the fixture state before the overrides below.

		items : fixStaObj.items.map( ( curIteObj ) => curIteObj.id === easIteObj.id ? { ...curIteObj, value : steValNum } : curIteObj ), // What: Items. Why: The item has to hold exactly one step. How: This sets its value to steValNum.

		today : { // What: Today. Why: The entry's pending has to plan the streak's end. How: This rebuilds today with the entry restaged.


			...fixStaObj.today, // What: Fixture Today Spread. Why: Every other today field stays. How: This spreads today before the entries override.

			entries : fixStaObj.today.entries.map( ( curEntObj ) => curEntObj.eid !== easEntObj!.eid ? curEntObj : { // What: Entries. Why: Only the chosen entry is restaged. How: This replaces its pending with one that ends the streak. // What: Non-Null Note. Why: The skip above ends the test when no entry was found. How: The ! tells TypeScript the entry is set.


				...curEntObj, // What: Entry Spread. Why: Every field but pending stays. How: This spreads the entry before the pending override.

				pending : { // What: Pending. Why: A pick of an item one step from empty plans the streak's end. How: This marks it depleting, releases the picker, and recharges the item.


					...curEntObj.pending!, // What: Pending Spread. Why: Every other staged field stays. How: This spreads the entry's pending before the overrides below. // What: Non-Null Note. Why: The entry was found only with a pending. How: The ! tells TypeScript the pending is set.

					depletedEnd : true,                                                       // What: Depleted End. Why: The planned step empties the item. How: This marks the streak's end.
					pickerPatch : { ...curEntObj.pending!.pickerPatch, activeItemId : null }, // What: Picker Patch. Why: An emptied item releases the picker. How: This clears its active item. // What: Non-Null Note. Why: The entry was found only with a pending. How: The ! tells TypeScript the pending is set.

					updates : curEntObj.pending!.updates.map( ( curUpdObj ) => curUpdObj === decUpdObj ? { ...curUpdObj, value : thrValNum } : curUpdObj ) // What: Updates. Why: An emptied item recharges to full. How: This sets the decay row's value to the threshold. // What: Non-Null Note. Why: The entry was found only with a pending. How: The ! tells TypeScript the pending is set.


				}


			} )


		}


	};

	// #endregion Staged State Build



	// #region Staged State Load

	await wriStaFun( curPagObj, staStaObj ); // What: Staged State Write. Why: The flow starts from the item about to run out. How: This saves the staged state.

	await opeDayFun( curPagObj, FIX_DAY_STR ); // What: Day Reopen Call. Why: The app has to load the staged state. How: This reopens the fixed day.

	// #endregion Staged State Load



	// #region Item Refill

	const easCarLoc = curPagObj.locator( ENT_CAR_STR ).filter( { has : curPagObj.locator( `[aria-label="Mark ${ easIteObj.name } complete"]` ) } ); // What: Ease Card Locator. Why: The refill and check-off happen on this item's card. How: This finds the card by its check button's name.


	await easCarLoc.locator( '[aria-label="Edit"]' ).click();                           // What: Editor Open Call. Why: The "Refill" button lives in the item editor. How: This opens it.
	await curPagObj.getByRole( 'button', { name : 'Refill' } ).click();                 // What: Refill Click Call. Why: The refill fills the item before it runs out. How: This clicks the editor's "Refill" button by its name.
	await curPagObj.locator( '[data-element-name-hook~="iteSavBut"]' ).first().click(); // What: Save Click Call. Why: The refill is a draft until saved. How: This clicks "Save".

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.items.find( ( curIteObj ) => curIteObj.id === easIteObj.id )?.value === thrValNum, 'item refilled' ); // What: Refill Wait. Why: The check-off has to follow the saved refill. How: This waits for the item to reach the threshold.

	// #endregion Item Refill



	// #region Check-Off Result

	await easCarLoc.locator( `[aria-label="Mark ${ easIteObj.name } complete"]` ).click(); // What: Check-Off Click Call. Why: Completing the entry applies its planned step. How: This checks the card off.


	const donStaObj = await waiStaFun( curPagObj, ( staAppObj ) => !!staAppObj.today.entries.find( ( curEntObj ) => curEntObj.eid === easEntObj!.eid )?.done, 'entry checked off' ); // What: Done State Object. Why: The step's result is read once the check-off is saved. How: This waits for the entry to be done. // What: Non-Null Note. Why: The skip above ends the test when no entry was found. How: The ! tells TypeScript the entry is set.


	expect( donStaObj.pickers.find( ( curPicObj ) => curPicObj.id === easPicObj.id )?.activeItemId, 'the item stays active' ).toBe( easIteObj.id );                    // What: Active Item Assertion. Why: A refilled item's streak goes on. How: This checks the picker still points at it.
	expect( donStaObj.items.find( ( curIteObj ) => curIteObj.id === easIteObj.id )?.value, 'one step comes off the refill' ).toBeCloseTo( thrValNum - steValNum );     // What: Value Assertion. Why: The day's step decays the refilled item. How: This checks one step came off the threshold.
	expect( donStaObj.pickLog.some( ( curRowObj ) => curRowObj.eid === easEntObj!.eid && curRowObj.depletedEnd ), 'the streak is not logged as ended' ).toBe( false ); // What: Depletion Log Assertion. Why: The day didn't empty the item. How: This checks the entry's log row isn't marked depleted. // What: Non-Null Note. Why: The skip above ends the test when no entry was found. How: The ! tells TypeScript the entry is set.

	// #endregion Check-Off Result


} );



test( 'an unknown address opens the app at its root', async ( { page : curPagObj } ) => { // What: Unknown Address Test. Why: The host serves the app at every address, which used to leave a mistyped one in the address bar. How: This opens a made-up path and checks the address becomes the root with its query and hash kept.


	await curPagObj.goto( '/no-such-page?kepVal=1#here' ); // What: Unknown Address Navigation. Why: A mistyped address has to land on the app. How: This opens a made-up path with a query and a hash.

	await curPagObj.locator( '[data-element-name-hook~="todTabDiv"]' ).waitFor(); // What: Today Mount Wait. Why: The app has to load before its address is checked. How: This waits for the Today tab's root.

	await expect( curPagObj ).toHaveURL( /^https?:\/\/[^/]+\/\?kepVal=1#here$/ ); // What: Root Address Assertion. Why: The address bar has to show the root, keeping what a sign-in link or checkout return needs. How: This checks the path became the root with the query and hash intact.

	await curPagObj.goBack(); // What: Back Navigation Call. Why: A replaced address leaves no entry for back to return to. How: This steps back one history entry.

	expect( curPagObj.url(), 'back never returns to the mistyped address' ).not.toContain( 'no-such-page' ); // What: Replaced Address Assertion. Why: A pushed address would still be one step back. How: This checks the address after going back isn't the unknown path.


} );

// #endregion Module Init


