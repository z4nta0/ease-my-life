


// #region Imports

import { aniFinFun   } from '../support/feedback.ts'; // What: Animation Finish Function. Why: Each look is read once its motion has settled, not after a fixed pause. How: This waits two frames, then for every finite animation around the element to end.
import { cliBloFun   } from '../support/feedback.ts'; // What: Click Block Function. Why: Pressing a control shouldn't check off a card or switch tabs mid-check. How: This cancels every click in the page.
import { COL_PRO_ARR } from '../support/feedback.ts'; // What: Collapse Property Array. Why: A disclosure's toggle is read over its grid row too. How: This is the focus list plus the grid rows.
import { CON_PRO_ARR } from '../support/feedback.ts'; // What: Control Property Array. Why: A control's looks, such as its hover, are compared over the same properties. How: This lists them.
import { EDG_PRO_ARR } from '../support/feedback.ts'; // What: Edge Property Array. Why: A rail's edge fade toggles are read over the fade offsets as well. How: This is the focus list plus the left and right fade offsets.
import { expect      } from '@playwright/test';       // What: Expect. Why: Each state passes only when every probed control and toggle responds. How: This asserts on what each check reads, such as that its problem list is empty.
import { EXT_STA_ARR } from '../support/states.ts';   // What: Extra State Array. Why: An editor or a form holds controls the plain tabs don't. How: This lists the opened states, such as an item editor, that the shared states module keeps.
import { FOC_PRO_ARR } from '../support/feedback.ts'; // What: Focus Property Array. Why: A focus look is compared over more than the control properties. How: This adds the corner rounding and the ring's outline to them.
import { LEG_PAT_ARR } from '../support/states.ts';   // What: Legal Path Array. Why: The privacy policy and terms are static pages of their own, outside the app's states, and get the same probe. How: This lists their addresses.
import { MIN_DUR_NUM } from '../support/feedback.ts'; // What: Minimum Duration Number. Why: A .01ms reduced-motion duration switches at once. How: This is the longest duration that still counts as none.
import { movProFun   } from '../support/feedback.ts'; // What: Moving Problems Function. Why: Under reduced motion a change has to switch rather than ease. How: This turns two snapshots into a problem for each eased change.
import { opeLegFun   } from '../support/states.ts';   // What: Open Legal Function. Why: Each legal page is probed once opened and settled. How: This sizes the viewport, opens the page, and waits for it to be still.
import { opeStaFun   } from '../support/states.ts';   // What: Open State Function. Why: A check opens and settles its state first. How: This loads it and waits for it.
import { PLA_PRO_ARR } from '../support/feedback.ts'; // What: Placeholder Property Array. Why: The dark theme toggle is read over the placeholder color too. How: This adds it to the probed properties.
import { REA_STA_ARR } from '../support/states.ts';   // What: Reachable State Array. Why: Controls that show only in states a visitor opens by hand, such as the picker form's step buttons, need those states listed. How: This lists those states, of which the feedback probe takes the ones its toggle rows name.
import { REG_STA_ARR } from '../support/states.ts';   // What: Regeneration State Array. Why: The loader cards' pending look shows only while a list regenerates. How: This lists the regenerating state, which stops partway through.
import { snaEleFun   } from '../support/feedback.ts'; // What: Snapshot Element Function. Why: Each look is recorded with whether each part of it would ease. How: This runs inside the page to read it.
import { snaProFun   } from '../support/feedback.ts'; // What: Snap Problems Function. Why: A change has to ease rather than snap. How: This turns two snapshots into a problem for each snapped change.
import { STA_RCD_ARR } from '../support/states.ts';   // What: State Record Array. Why: The shared app states are each checked. How: This lists them.
import { test        } from '@playwright/test';       // What: Test. Why: Each check of each state is its own test. How: This declares them.
import { valSigFun   } from '../support/feedback.ts'; // What: Value Signature Function. Why: Two looks are told apart by their values alone. How: This joins a snapshot's values into one string.


import type { ElementHandle } from '@playwright/test'; // What: Element Handle. Why: Each control and toggle is probed through a handle to its element. How: This types the element handles the helpers collect and read.
import type { Page          } from '@playwright/test'; // What: Page. Why: The helpers that drive the page from the test take a Playwright page, while those that run inside it take none. How: This types the driving helpers' page parameters.

// #endregion Imports



/**
 * feedback.spec.ts = Feedback Spec
 *
 * @summary
 * Checks the interaction feedback rule on every shared app state and a few
 * opened ones, such as an open item editor, in whichever engine the project
 * runs. The app repeats the same control many times over (a real list holds
 * dozens of identical cards), so the probe samples by kind: on each state it
 * groups every reachable link, button, form field, label-wrapped radio, and
 * focusable role by its tag, class list, type, role, checked state, and state
 * attributes, and probes the first one of each kind it can reach with the
 * pointer, so each kind of control the checked states show is read without
 * probing every row. A
 * kind it couldn't reach is printed as a note. Each probed control has to look
 * different hovered than at rest, pressed than hovered, and focused the
 * keyboard way than unfocused, and a text field focused than unfocused, and
 * every probed property each of those changes, on it, its pseudo-elements, or
 * anything inside it, has to be eased by a transition or an animation, its
 * focus ring included. Cards and rows that respond to hover without being
 * controls, such as a Today card, are read hovered too. Each kind of element
 * with a state that switches on and off, such as the current tab, is flipped
 * off, on, and off again by its attribute, and has to look different and ease
 * each change both ways. A control that waits above the screen until it's
 * focused, the skip link, is focused before it's hovered, and on the plain tab
 * states and the legal pages the probe fails when it isn't found. A control
 * whose click changes nothing, such as the current tab, may stay still on
 * hover, per the user's decision of 2026-11-18. The legal pages, /privacy and
 * /terms, are probed the same way, at a desktop width. Under reduced motion
 * every change stays but switches at once. Real clicks are blocked during the
 * checks, so a press doesn't run a control's click action. The snapshot and
 * comparison helpers live in tests/support/feedback.ts. Adapted from
 * TechGeek.support's own.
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

const CON_SEL_STR = 'a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [role="radio"], [role="switch"], [role="tab"], [tabindex="0"]'; // What: Control Selector String. Why: The elements a person can press or focus are interactions, the theme rows' radios and the info tips' trigger spans included. How: This matches the links, buttons, form fields, and focusable roles.
const FEE_REA_ARR = [ 'checklist-desktop', 'conditional-name-row-desktop', 'data-card-conditional-desktop', 'data-card-group-desktop', 'data-card-group-phone', 'duplicate-form-conditional-phone', 'group-name-editor-desktop', 'picker-form-conditional-desktop', 'picker-form-group-desktop', 'picker-form-group-phone', 'picker-form-items-desktop', 'rail-drawer-phone', 'reminder-name-row-desktop', 'reminders-log-desktop', 'stats-picker-phone', 'tour-desktop' ]; // What: Feedback Reachable Array. Why: The toggled states of controls that show only once a visitor opens something, such as the picker form's step buttons, exist only in the states that open them. How: This names the reachable states the feedback probe adds.
const FEE_STA_ARR = [ ...STA_RCD_ARR, ...EXT_STA_ARR, ...REA_STA_ARR.filter( ( staRcdObj ) => FEE_REA_ARR.includes( staRcdObj.ideStr ) ), ...REG_STA_ARR ];                                                                                                                                                                                                                                                                             // What: Feedback State Array. Why: Every shared state is checked, and so is each opened one, since each holds controls the plain tabs don't. How: This lists the shared states first, then the opened ones, then the reachable ones the toggle rows name, then the regeneration state.
const FEE_TOG_ARR = [ 'group-name-editor-desktop' ];                                                                                                                                                                                                                                                                                                                                                                                    // What: Feedback Toggle Array. Why: Probing another control blurs an open group name field, which closes it and replaces what was found. How: This names the states probed for their toggles alone.
const FIE_SEL_STR = 'input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="color"]), select, textarea';                                                                                                                                                                                                                                                                                                                            // What: Field Selector String. Why: A text field has no hover or press look of its own, since pressing one only focuses it. How: This matches the fields, which the probe reads for focus alone.
const HOV_TAR_STR = '[class*="todCarArt"], [class*="preCarDiv"], [class*="lisRowDiv"], [data-header-toggle-active]';                                                                                                                                                                                                                                                                                                                                        // What: Hover Target String. Why: Cards and rows, such as a Today card, respond to hover without being controls, so the control probe doesn't reach them. How: This matches each card and row by its CSS module class, whose name Vite keeps inside the hashed class, and a Data section header whose click toggles it by its attribute.
const IDE_LIS_ARR = FEE_STA_ARR.map( ( staRcdObj ) => staRcdObj.ideStr );                                                                                                                                                                                                                                                                                                                                                               // What: Identifier List Array. Why: Each toggle row names the states it has to be found in, and most rows name every state of a tab. How: This lists every checked state's name, for the tab lists below.
const DAT_IDE_ARR = IDE_LIS_ARR.filter( ( ideCurStr ) => ideCurStr.startsWith( 'data-' ) );                                                                                                                                                                                                                                                                                                                                             // What: Data Identifier Array. Why: The Data tab's chevrons show on its states. How: This lists the Data states' names.
const PIC_IDE_ARR = IDE_LIS_ARR.filter( ( ideCurStr ) => ideCurStr.startsWith( 'picker' ) );                                                                                                                                                                                                                                                                                                                                            // What: Pickers Identifier Array. Why: The Pickers tab's add button shows on its states. How: This lists the Pickers states' names.
const PIL_IDE_ARR = IDE_LIS_ARR.filter( ( ideCurStr ) => /^(data|picker|stats)-?/.test( ideCurStr ) );                                                                                                                                                                                                                                                                                                                                  // What: Pill Identifier Array. Why: The filter rails' pills show on the Data, Pickers, and Stats states. How: This lists those states' names.
const PRE_TAR_STR = '[data-header-toggle-active], [class*="todCarArt"]:not( [data-card-edit-active], [data-card-reorder-active], [data-item-drag-active], [data-card-blocked-active] )'; // What: Press Target String. Why: These hover cards and rows answer a press on their own space. How: This matches a toggling header and a Today card a click acts on.
const SET_IDE_ARR = IDE_LIS_ARR.filter( ( ideCurStr ) => ideCurStr.startsWith( 'settings-' ) );                                                                                                                                                                                                                                                                                                                                         // What: Settings Identifier Array. Why: The Settings tab's theme rows show on its states. How: This lists the Settings states' names.
const SKI_STA_ARR = [ 'today-desktop', 'today-phone', 'pickers-desktop', 'pickers-phone', 'stats-desktop', 'stats-phone', 'data-desktop', 'data-phone', 'settings-desktop', 'settings-phone', ...LEG_PAT_ARR ];                                                                                                                                                                                                                         // What: Skip State Array. Why: The skip link waits above the screen on every plain tab and every legal page, while an open modal or help mode makes it unreachable. How: This names the states where the probe has to find it, the legal pages by their paths.
const STA_IDE_ARR = IDE_LIS_ARR.filter( ( ideCurStr ) => ideCurStr.startsWith( 'stats-' ) );                                                                                                                                                                                                                                                                                                                                            // What: Stats Identifier Array. Why: The Stats tab's scope tabs show on its states. How: This lists the Stats states' names.
const TAB_IDE_ARR = FEE_STA_ARR.filter( ( staRcdObj ) => staRcdObj.fixBoo && !staRcdObj.ideStr.startsWith( 'privacy' ) && staRcdObj.ideStr !== 'rail-drawer-phone' ).map( ( staRcdObj ) => staRcdObj.ideStr );                                                                                                                                                                                                                          // What: Tab Identifier Array. Why: The tab bar and its help button show on every state with the backup loaded, except under the Privacy panel and the open drawer's scrim, which cover them. How: This lists those states' names.
const TOD_IDE_ARR = FEE_STA_ARR.filter( ( staRcdObj ) => staRcdObj.fixBoo && staRcdObj.tabStr === 'today' ).map( ( staRcdObj ) => staRcdObj.ideStr );                                                                                                                                                                                                                                                                                   // What: Today Identifier Array. Why: The Today tab's cards show on its states. How: This lists those states' names.



type TogTarTyp = { // What: Toggle Target Type. Why: Each kind of element with a state that switches on and off is flipped the same way. How: This holds what to find, which attribute marks the state, its two values, and the states it has to be found in.


	actStr : string,        // What: Active String. Why: The state is switched on by setting its attribute. How: This holds the value that marks it on, '' for an attribute that only has to be present.
	attStr : string,        // What: Attribute String. Why: The state lives in one attribute the stylesheet reacts to. How: This holds its name.
	inaStr : string | null, // What: Inactive String. Why: The state is switched off by its attribute too. How: This holds the value that marks it off, or null for an attribute that's removed.
	selStr : string,        // What: Selector String. Why: Each kind is found by its own class. How: This holds the selector that matches it.
	staArr : string[]       // What: State Array. Why: A kind the probe silently stopped finding would pass without checking anything. How: This names each state the kind has to be found in.


};

// #region TOG_TAR_ARR

/**
 * TOG_TAR_ARR = Toggle Target Array
 *
 * @summary
 * The kinds of element with a state that switches on and off, each flipped on
 * and off again in turn, in the order listed. A kind whose state is a value
 * attribute, such as aria-pressed, is found by that attribute too, since a
 * switch keys its look off whichever one it carries. Every row shares one
 * shape, so its fields carry no comments of their own:
 *
 * - `actStr` (String): Active String, the value that marks the state on.
 *
 * - `attStr` (String): Attribute String, the attribute that marks the state.
 *
 * - `inaStr` (String or null): Inactive String, the value that marks it off,
 *   or null to remove the attribute. A row for a control's `disabled`
 *   attribute finds a control that is enabled, then flips it on and off.
 *
 * - `selStr` (String): Selector String, the selector that finds the element,
 *   by the class name Vite keeps inside each hashed module class.
 *
 * - `staArr` (Array): State Array, the states, by their names, where at
 *   least one element of the kind has to be found and flipped. The kind is
 *   probed in no other state, since an element can sit in a state where its
 *   look doesn't change (the Settings rail's fades, which only show while
 *   the rail is a scrolling row).
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const TOG_TAR_ARR : TogTarTyp[] = [ // What: Toggle Target Array. Why: A switched state is feedback as much as a hover, and has to ease in and out. How: This lists each kind of element to flip.


	{ // What: Current Tab Row. Why: The tab bar's current tab reads in the accent color. How: This flips the first reachable tab button's aria-current.


		actStr : 'page',
		attStr : 'aria-current',
		inaStr : null,
		selStr : '[class*="navTabBut"]',
		staArr : TAB_IDE_ARR


	},

	{ // What: Selected Group Rail Row. Why: Today's rail marks the group in view. How: This flips the first reachable rail button's data-rail-select-active.


		actStr : '',
		attStr : 'data-rail-select-active',
		inaStr : null,
		selStr : '[class*="raiGroBut"]',
		staArr : TOD_IDE_ARR


	},

	{ // What: Selected Section Rail Row. Why: Settings' rail marks the section in view. How: This flips the first reachable rail button's data-rail-select-active.


		actStr : '',
		attStr : 'data-rail-select-active',
		inaStr : null,
		selStr : '[class*="raiSecBut"]',
		staArr : SET_IDE_ARR


	},

	{ // What: Selected Picker Tab Row. Why: Pickers' rail marks the picker shown. How: This flips the first reachable picker tab's data-tab-select-active.


		actStr : '',
		attStr : 'data-tab-select-active',
		inaStr : null,
		selStr : '[class*="picTabBut"]',
		staArr : PIC_IDE_ARR


	},

	{ // What: Selected Scope Tab Row. Why: Data's and Stats' scope tabs mark the scope shown. How: This flips the first reachable scope tab's data-tab-select-active.


		actStr : '',
		attStr : 'data-tab-select-active',
		inaStr : null,
		selStr : '[class*="scoTabBut"]',
		staArr : [ ...DAT_IDE_ARR, ...STA_IDE_ARR ]


	},

	{ // What: Selected Range Pill Row. Why: Stats' range pills mark the range shown. How: This flips the first reachable range pill's data-pill-select-active.


		actStr : '',
		attStr : 'data-pill-select-active',
		inaStr : null,
		selStr : '[class*="ranPilBut"]',
		staArr : STA_IDE_ARR


	},

	{ // What: Selected Heat Cell Row. Why: Stats' heat map marks the day chosen. How: This flips the first reachable cell's data-cell-select-active.


		actStr : '',
		attStr : 'data-cell-select-active',
		inaStr : null,
		selStr : '[class*="hetCelBut"]',
		staArr : STA_IDE_ARR


	},

	{ // What: Selected Note Link Row. Why: Stats' metric notes mark the unit shown, in the accent color and a bolder weight. How: This flips the first reachable note link's data-link-select-active.


		actStr : '',
		attStr : 'data-link-select-active',
		inaStr : null,
		selStr : '[class*="notLinBut"]',
		staArr : [ 'stats-picker-phone' ]


	},

	{ // What: Chosen Group Chip Row. Why: The picker form's group chips mark the group chosen. How: This flips the first reachable chip's data-chip-select-active.


		actStr : '',
		attStr : 'data-chip-select-active',
		inaStr : null,
		selStr : '[class*="groChiBut"]',
		staArr : [ 'picker-form-desktop' ]


	},

	{ // What: Chosen Mode Option Row. Why: A mode or style card marks the one chosen. How: This flips the first reachable option's data-option-select-active.


		actStr : '',
		attStr : 'data-option-select-active',
		inaStr : null,
		selStr : '[class*="modOptLab"]',
		staArr : [ 'data-card-desktop', 'picker-form-desktop', ...SET_IDE_ARR ]


	},

	{ // What: Selected Add Picker Row. Why: Pickers' add button reads as the shown tab while its form is open. How: This flips its data-tab-select-active.


		actStr : '',
		attStr : 'data-tab-select-active',
		inaStr : null,
		selStr : '[class*="picAddBut"]',
		staArr : PIC_IDE_ARR


	},

	{ // What: Open Chevron Row. Why: A Data section's chevron turns while it's open. How: This flips the first reachable chevron's data-chevron-open-active.


		actStr : '',
		attStr : 'data-chevron-open-active',
		inaStr : null,
		selStr : ':is([class*="chvDisSpa"], [class*="chvDisBut"])',
		staArr : DAT_IDE_ARR


	},

	{ // What: Done Card Row. Why: A Today card dims and fills its check once it's done. How: This flips the first reachable card's data-card-done-active.


		actStr : '',
		attStr : 'data-card-done-active',
		inaStr : null,
		selStr : '[class*="todCarArt"]',
		staArr : TOD_IDE_ARR


	},

	{ // What: Open Help Badge Row. Why: A help badge fills while its tip is open. How: This flips the first reachable badge's data-badge-open-active.


		actStr : '',
		attStr : 'data-badge-open-active',
		inaStr : null,
		selStr : '[class*="helBadBut"]',
		staArr : [ 'help-phone' ]


	},

	{ // What: Selected Filter Pill Row. Why: A filter rail's pill marks the filter chosen. How: This flips the first reachable pill's aria-selected.


		actStr : 'true',
		attStr : 'aria-selected',
		inaStr : 'false',
		selStr : '[class*="filPilBut"][aria-selected]',
		staArr : PIL_IDE_ARR


	},

	{ // What: Pressed Segment Row. Why: A segmented control marks its chosen segment. How: This flips the first reachable segment's aria-pressed.


		actStr : 'true',
		attStr : 'aria-pressed',
		inaStr : 'false',
		selStr : '[class*="segConBut"][aria-pressed]',
		staArr : [ 'picker-form-desktop', ...SET_IDE_ARR ]


	},

	{ // What: Pressed Switch Row. Why: A switch slides its knob and fills while it's on. How: This flips the first reachable switch's aria-pressed.


		actStr : 'true',
		attStr : 'aria-pressed',
		inaStr : 'false',
		selStr : '[class*="togSwiBut"][aria-pressed]',
		staArr : [ 'data-card-desktop', 'editor-phone', ...SET_IDE_ARR ]


	},

	{ // What: Checked Switch Row. Why: A switch slides its knob and fills while it's on. How: This flips the first reachable switch's aria-checked.


		actStr : 'true',
		attStr : 'aria-checked',
		inaStr : 'false',
		selStr : '[class*="togSwiBut"][aria-checked]',
		staArr : [ 'data-card-desktop', 'picker-form-desktop' ]


	},

	{ // What: Checked Theme Row. Why: The theme picker frames the theme chosen. How: This flips the first reachable row's aria-checked.


		actStr : 'true',
		attStr : 'aria-checked',
		inaStr : 'false',
		selStr : '[class*="theRowDiv"][aria-checked]',
		staArr : SET_IDE_ARR


	},

	{ // What: Checked Group Pill Row. Why: A group pill marks the group chosen. How: This flips the first reachable pill's aria-checked.


		actStr : 'true',
		attStr : 'aria-checked',
		inaStr : 'false',
		selStr : '[class*="groPilBut"][aria-checked]',
		staArr : [ 'data-card-desktop' ]


	},

	{ // What: Pressed Help Toggle Row. Why: The help button fills while help mode is on. How: This flips its aria-pressed.


		actStr : 'true',
		attStr : 'aria-pressed',
		inaStr : 'false',
		selStr : '[class*="helTogBut"][aria-pressed]',
		staArr : TAB_IDE_ARR


	},

	{ // What: Pressed Log Chip Row. Why: A group's log chip fills while its log is open. How: This flips the first reachable chip's aria-pressed.


		actStr : 'true',
		attStr : 'aria-pressed',
		inaStr : 'false',
		selStr : '[class*="logChiBut"][aria-pressed]',
		staArr : [ 'day-log-desktop', 'editor-phone', 'help-phone', 'today-desktop', 'today-phone' ]


	},

	{ // What: Pressed Weekday Chip Row. Why: A weekday chip fills while its day is chosen. How: This flips the first reachable chip's aria-pressed.


		actStr : 'true',
		attStr : 'aria-pressed',
		inaStr : 'false',
		selStr : '[class*="dowChiBut"][aria-pressed]',
		staArr : [ 'data-card-desktop', 'picker-form-desktop' ]


	},

	{ // What: Pressed Vacation Row. Why: A picker's vacation button fills while all its items are on vacation. How: This flips its aria-pressed.


		actStr : 'true',
		attStr : 'aria-pressed',
		inaStr : 'false',
		selStr : '[class*="vacTogBut"][aria-pressed]',
		staArr : DAT_IDE_ARR


	},

	{ // What: Vacationing Card Row. Why: A Data card fades back while every item of its picker is on vacation. How: This flips the first reachable card's data-card-vacation-active.


		actStr : '',
		attStr : 'data-card-vacation-active',
		inaStr : null,
		selStr : '[class*="datCatSec"]',
		staArr : DAT_IDE_ARR


	},

	{ // What: Vacationing List Row. Why: A Data item row mutes its name while the item is on vacation. How: This flips the first reachable row's data-row-vacation-active.


		actStr : '',
		attStr : 'data-row-vacation-active',
		inaStr : null,
		selStr : '[class*="lisIteDiv"]:not( [data-row-edit-active] )',
		staArr : [ 'data-card-desktop' ]


	},

	{ // What: Vacationing Pool Row. Why: A pool row fades back while its item is on vacation. How: This flips the first reachable row's data-row-vacation-active.


		actStr : '',
		attStr : 'data-row-vacation-active',
		inaStr : null,
		selStr : '[class*="pooRowDiv"]',
		staArr : [ 'pickers-desktop', 'pickers-phone' ]


	},

	{ // What: Vacationing Day Log Row. Why: A Day Log item row mutes its name while the item is on vacation, and the name stands as a tip trigger. How: This flips the first reachable row's data-row-vacation-active.


		actStr : '',
		attStr : 'data-row-vacation-active',
		inaStr : null,
		selStr : '[class*="tabRowDiv"]',
		staArr : [ 'day-log-desktop' ]


	},

	{ // What: Scrolled Start Rail Row. Why: The Settings pill rail's left edge fade eases out once the row is scrolled to its start. How: This flips the rail's data-scroll-start-active.


		actStr : '',
		attStr : 'data-scroll-start-active',
		inaStr : null,
		selStr : '[class*="setRaiAsi"]',
		staArr : [ 'settings-phone' ]


	},

	{ // What: Scrolled End Rail Row. Why: The Settings pill rail's right edge fade eases out once the row is scrolled to its end. How: This flips the rail's data-scroll-end-active.


		actStr : '',
		attStr : 'data-scroll-end-active',
		inaStr : null,
		selStr : '[class*="setRaiAsi"]',
		staArr : [ 'settings-phone' ]


	},

	{ // What: Scrolled Start Filter Row. Why: The Filter rail's left edge fade eases out once the row is scrolled to its start. How: This flips the rail's data-scroll-start-active.


		actStr : '',
		attStr : 'data-scroll-start-active',
		inaStr : null,
		selStr : '[class*="filRaiDiv"]',
		staArr : [ 'data-phone', 'pickers-phone', 'stats-phone' ]


	},

	{ // What: Scrolled End Filter Row. Why: The Filter rail's right edge fade eases out once the row is scrolled to its end. How: This flips the rail's data-scroll-end-active.


		actStr : '',
		attStr : 'data-scroll-end-active',
		inaStr : null,
		selStr : '[class*="filRaiDiv"]',
		staArr : [ 'data-phone', 'pickers-phone', 'stats-phone' ]


	},

	{ // What: Scrolled Start Picker Tab Row. Why: The Picker Tab rail's left edge fade eases out once the row is scrolled to its start. How: This flips the rail's data-scroll-start-active.


		actStr : '',
		attStr : 'data-scroll-start-active',
		inaStr : null,
		selStr : '[class*="picTabDiv"]',
		staArr : [ 'pickers-phone' ]


	},

	{ // What: Scrolled End Picker Tab Row. Why: The Picker Tab rail's right edge fade eases out once the row is scrolled to its end. How: This flips the rail's data-scroll-end-active.


		actStr : '',
		attStr : 'data-scroll-end-active',
		inaStr : null,
		selStr : '[class*="picTabDiv"]',
		staArr : [ 'pickers-phone' ]


	},

	{ // What: Scrolled Start Group Pills Row. Why: The Group Pills rail's left edge fade eases out once the row is scrolled to its start. How: This flips the rail's data-scroll-start-active.


		actStr : '',
		attStr : 'data-scroll-start-active',
		inaStr : null,
		selStr : '[class*="groPilDiv"]',
		staArr : [ 'data-card-phone' ]


	},

	{ // What: Scrolled End Group Pills Row. Why: The Group Pills rail's right edge fade eases out once the row is scrolled to its end. How: This flips the rail's data-scroll-end-active.


		actStr : '',
		attStr : 'data-scroll-end-active',
		inaStr : null,
		selStr : '[class*="groPilDiv"]',
		staArr : [ 'data-card-phone' ]


	},

	{ // What: Scrolled Start Conditional Rail Row. Why: The Conditional rail's left edge fade eases out once the row is scrolled to its start. How: This flips the rail's data-scroll-start-active.


		actStr : '',
		attStr : 'data-scroll-start-active',
		inaStr : null,
		selStr : '[class*="conRaiDiv"]',
		staArr : [ 'data-card-conditional-desktop', 'picker-form-conditional-desktop' ]


	},

	{ // What: Scrolled End Conditional Rail Row. Why: The Conditional rail's right edge fade eases out once the row is scrolled to its end. How: This flips the rail's data-scroll-end-active.


		actStr : '',
		attStr : 'data-scroll-end-active',
		inaStr : null,
		selStr : '[class*="conRaiDiv"]',
		staArr : [ 'data-card-conditional-desktop', 'picker-form-conditional-desktop' ]


	},

	{ // What: Scrolled Start Scope Tab Row. Why: The Scope Tab rail's left edge fade eases out once the row is scrolled to its start. How: This flips the rail's data-scroll-start-active.


		actStr : '',
		attStr : 'data-scroll-start-active',
		inaStr : null,
		selStr : '[class*="scoTabDiv"]',
		staArr : [ 'data-desktop', 'data-phone', 'stats-desktop', 'stats-phone' ]


	},

	{ // What: Scrolled End Scope Tab Row. Why: The Scope Tab rail's right edge fade eases out once the row is scrolled to its end. How: This flips the rail's data-scroll-end-active.


		actStr : '',
		attStr : 'data-scroll-end-active',
		inaStr : null,
		selStr : '[class*="scoTabDiv"]',
		staArr : [ 'data-desktop', 'data-phone', 'stats-desktop', 'stats-phone' ]


	},

	{ // What: Scrolled Start Range Pills Row. Why: The Range Pills rail's left edge fade eases out once the row is scrolled to its start. How: This flips the rail's data-scroll-start-active.


		actStr : '',
		attStr : 'data-scroll-start-active',
		inaStr : null,
		selStr : '[class*="ranPilDiv"]',
		staArr : [ 'stats-desktop', 'stats-phone' ]


	},

	{ // What: Scrolled End Range Pills Row. Why: The Range Pills rail's right edge fade eases out once the row is scrolled to its end. How: This flips the rail's data-scroll-end-active.


		actStr : '',
		attStr : 'data-scroll-end-active',
		inaStr : null,
		selStr : '[class*="ranPilDiv"]',
		staArr : [ 'stats-desktop', 'stats-phone' ]


	},

	{ // What: Scrolled Start Breakdown Metrics Row. Why: The Breakdown Metrics rail's left edge fade eases out once the row is scrolled to its start. How: This flips the rail's data-scroll-start-active.


		actStr : '',
		attStr : 'data-scroll-start-active',
		inaStr : null,
		selStr : '[class*="breMetDiv"]',
		staArr : [ 'stats-picker-phone' ]


	},

	{ // What: Scrolled End Breakdown Metrics Row. Why: The Breakdown Metrics rail's right edge fade eases out once the row is scrolled to its end. How: This flips the rail's data-scroll-end-active.


		actStr : '',
		attStr : 'data-scroll-end-active',
		inaStr : null,
		selStr : '[class*="breMetDiv"]',
		staArr : [ 'stats-picker-phone' ]


	},

	{ // What: Scrolled Start Group Rail Row. Why: The Group rail's left edge fade eases out once the row is scrolled to its start. How: This flips the rail's data-scroll-start-active.


		actStr : '',
		attStr : 'data-scroll-start-active',
		inaStr : null,
		selStr : '[class*="groRaiAsi"]',
		staArr : [ 'today-phone' ]


	},

	{ // What: Scrolled End Group Rail Row. Why: The Group rail's right edge fade eases out once the row is scrolled to its end. How: This flips the rail's data-scroll-end-active.


		actStr : '',
		attStr : 'data-scroll-end-active',
		inaStr : null,
		selStr : '[class*="groRaiAsi"]',
		staArr : [ 'today-phone' ]


	},

	{ // What: Ineligible Pool Row. Why: A pool row fades back while its item can't be picked. How: This flips the first reachable row's data-row-ineligible-active.


		actStr : '',
		attStr : 'data-row-ineligible-active',
		inaStr : null,
		selStr : '[class*="pooRowDiv"]',
		staArr : [ 'pickers-desktop', 'pickers-phone' ]


	},

	{ // What: Current Details Step Row. Why: The picker form's Details step button reads as current while that step is being filled in. How: This flips its data-step-current-active.


		actStr : '',
		attStr : 'data-step-current-active',
		inaStr : null,
		selStr : '[class*="detSteBut"]',
		staArr : [ 'picker-form-desktop' ]


	},

	{ // What: Finished Details Step Row. Why: The picker form's Details step button reads as finished once the form is past it. How: This flips its data-step-done-active.


		actStr : '',
		attStr : 'data-step-done-active',
		inaStr : null,
		selStr : '[class*="detSteBut"]',
		staArr : [ 'picker-form-desktop' ]


	},

	{ // What: Current Items Step Row. Why: The picker form's Items step button reads as current while that step is being filled in. How: This flips its data-step-current-active.


		actStr : '',
		attStr : 'data-step-current-active',
		inaStr : null,
		selStr : '[class*="iteSteBut"]',
		staArr : [ 'picker-form-items-desktop' ]


	},

	{ // What: Chosen New Group Chip Row. Why: The picker form's dashed new-group chip fills while its name field is open, and its border only changes color. How: This flips its data-chip-select-active.


		actStr : '',
		attStr : 'data-chip-select-active',
		inaStr : null,
		selStr : '[class*="groChiBut--new"]',
		staArr : [ 'picker-form-desktop' ]


	},

	{ // What: Chosen Conditional Pill Row. Why: A conditional pill marks the conditional attached to the picker, in the picker form and in the Data tab's picker controls. How: This flips the first reachable pill's data-pill-select-active.


		actStr : '',
		attStr : 'data-pill-select-active',
		inaStr : null,
		selStr : '[class*="conPilBut"]:not( [class*="conPilBut--new"] )',
		staArr : [ 'data-card-conditional-desktop', 'picker-form-conditional-desktop' ]


	},

	{ // What: Chosen New Conditional Pill Row. Why: The picker form's dashed new-conditional pill fills while its editor is open, and its border only changes color. How: This flips its data-pill-select-active.


		actStr : '',
		attStr : 'data-pill-select-active',
		inaStr : null,
		selStr : '[class*="conPilBut--new"]',
		staArr : [ 'picker-form-conditional-desktop' ]


	},

	{ // What: Open Data Item Row. Why: A Data item row's header stops reacting like a button while its editor is open. How: This flips the first reachable row's data-row-edit-active.


		actStr : '',
		attStr : 'data-row-edit-active',
		inaStr : null,
		selStr : '[class*="lisIteDiv"]',
		staArr : [ 'data-card-desktop' ]


	},

	{ // What: Disabled Run Time Row. Why: Settings' run time row dims while the generator runs manually. How: This flips its data-row-disabled-active.


		actStr : '',
		attStr : 'data-row-disabled-active',
		inaStr : null,
		selStr : '[class*="runTimDiv--sub"]',
		staArr : SET_IDE_ARR


	},

	{ // What: Needed Generate Card Row. Why: The Generate card takes a warm fill and border while its tutorials are still needed. How: This flips its data-card-needed-active.


		actStr : '',
		attStr : 'data-card-needed-active',
		inaStr : null,
		selStr : '[class*="onbCarDiv--generate"]',
		staArr : [ 'checklist-desktop' ]


	},

	{ // What: Done Day Log Row. Why: A Day Log item row reads green once the item is done. How: This flips the first reachable row's data-row-done-active.


		actStr : '',
		attStr : 'data-row-done-active',
		inaStr : null,
		selStr : '[class*="tabRowDiv"]',
		staArr : [ 'day-log-desktop' ]


	},

	{ // What: Done Reminders Row. Why: A Day Log reminder row reads green once the reminder is done. How: This flips the first reachable row's data-row-done-active.


		actStr : '',
		attStr : 'data-row-done-active',
		inaStr : null,
		selStr : '[class*="remRowDiv"]:not( [data-row-due-active] )',
		staArr : [ 'reminders-log-desktop' ]


	},

	{ // What: Due Reminders Row. Why: A Day Log reminder row reads in the accent while the reminder is due. How: This flips the first reachable row's data-row-due-active.


		actStr : '',
		attStr : 'data-row-due-active',
		inaStr : null,
		selStr : '[class*="remRowDiv"]',
		staArr : [ 'reminders-log-desktop' ]


	},

	{ // What: Good Settings Chip Row. Why: A Settings fact chip reads green when the fact is good news. How: This flips the first chip's data-chip-ok-active.


		actStr : '',
		attStr : 'data-chip-ok-active',
		inaStr : null,
		selStr : '[class*="setChiSpa"]:not( [data-chip-warn-active] )',
		staArr : SET_IDE_ARR


	},

	{ // What: Warning Settings Chip Row. Why: A Settings fact chip reads warm when the fact is worth acting on. How: This flips the first chip's data-chip-warn-active.


		actStr : '',
		attStr : 'data-chip-warn-active',
		inaStr : null,
		selStr : '[class*="setChiSpa"]:not( [data-chip-ok-active] )',
		staArr : SET_IDE_ARR


	},

	{ // What: Chosen Custom Theme Row. Why: The custom theme's row frames itself once chosen, and its dashed border only changes color. How: This flips its data-option-select-active.


		actStr : '',
		attStr : 'data-option-select-active',
		inaStr : null,
		selStr : '[class*="theRowDiv--custom"]',
		staArr : SET_IDE_ARR


	},

	{ // What: Dark Custom Theme Row. Why: A dark custom theme's row recolors its name field and placeholder. How: This flips the custom row's data-theme-dark-active.


		actStr : '',
		attStr : 'data-theme-dark-active',
		inaStr : null,
		selStr : '[class*="theRowDiv--custom"]',
		staArr : SET_IDE_ARR


	},

	{ // What: Off Holiday Row. Why: A turned-off holiday mutes its name and strikes its date. How: This flips the first row's data-holiday-off-active.


		actStr : '',
		attStr : 'data-holiday-off-active',
		inaStr : null,
		selStr : '[class*="holRowIte"]',
		staArr : SET_IDE_ARR


	},

	{ // What: Upcoming Reminders Row. Why: A Day Log reminder's name reads quieter while the reminder isn't due yet. How: This flips the first reachable row's data-row-upcoming-active.


		actStr : '',
		attStr : 'data-row-upcoming-active',
		inaStr : null,
		selStr : '[class*="remRowDiv"]',
		staArr : [ 'reminders-log-desktop' ]


	},

	{ // What: Edit Mode Rail Button Row. Why: The "Edit Mode" button fills and recolors its dashed border while Edit Mode is on. How: This flips its data-edit-mode-active.


		actStr : '',
		attStr : 'data-edit-mode-active',
		inaStr : null,
		selStr : '[class*="ediRaiBut"]',
		staArr : [ 'today-desktop' ]


	},

	{ // What: Pending Loader Card Row. Why: A regenerating list's loader card shades its text while its slot waits, and only a loader card carries the attribute, where a real card of the same class name would not change. How: This flips the first waiting card's data-slot-pending-active.


		actStr : '',
		attStr : 'data-slot-pending-active',
		inaStr : null,
		selStr : '[data-slot-pending-active]',
		staArr : [ 'regenerating-desktop' ]


	},

	{ // What: Disabled Base Button Row. Why: A base button dims while it is disabled. How: This flips the first enabled one's disabled attribute.


		actStr : '',
		attStr : 'disabled',
		inaStr : null,
		selStr : '[class*="butBasBut"]',
		staArr : SET_IDE_ARR


	},

	{ // What: Disabled Create Picker Button Row. Why: The Data tab's "Create Picker" button dims while the Explore Data tour holds it. How: This flips its disabled attribute.


		actStr : '',
		attStr : 'disabled',
		inaStr : null,
		selStr : '[class*="datCreBut"]',
		staArr : [ 'data-desktop', 'data-phone' ]


	},

	{ // What: Disabled Boost Reset Button Row. Why: The boost reset dims while there is no boost to reset. How: This flips its disabled attribute.


		actStr : '',
		attStr : 'disabled',
		inaStr : null,
		selStr : '[class*="booResBut"]',
		staArr : [ 'editor-phone' ]


	},

	{ // What: Disabled Number Step Button Row. Why: A number stepper's button dims at its limit. How: This flips the first enabled one's disabled attribute.


		actStr : '',
		attStr : 'disabled',
		inaStr : null,
		selStr : '[class*="numSteBut"]',
		staArr : [ 'data-card-conditional-desktop', 'data-card-desktop' ]


	},

	{ // What: Disabled Weight Step Button Row. Why: A weight stepper's button dims at its limit. How: This flips the first enabled one's disabled attribute.


		actStr : '',
		attStr : 'disabled',
		inaStr : null,
		selStr : '[class*="weiSteBut"]',
		staArr : [ 'editor-phone' ]


	},

	{ // What: Disabled Tour Next Button Row. Why: The tour's "Next" button dims while a step waits on a real click. How: This flips its disabled attribute.


		actStr : '',
		attStr : 'disabled',
		inaStr : null,
		selStr : '[class*="touNexBut"]',
		staArr : [ 'tour-desktop' ]


	},

	{ // What: Tour-Disabled Re-Roll Button Row. Why: The Pickers tour dims "Re-Roll" while it asks for "Send to Today". How: This flips its data-tour-disabled-active.


		actStr : '',
		attStr : 'data-tour-disabled-active',
		inaStr : null,
		selStr : '[class*="picRerBut"]',
		staArr : [ 'pick-result-desktop' ]


	},

	{ // What: Open Day Log Block Row. Why: A Day Log block's chevron turns as the block opens and closes. How: This flips the first reachable block header's aria-expanded.


		actStr : 'true',
		attStr : 'aria-expanded',
		inaStr : 'false',
		selStr : '[class*="bloHeaBut"]',
		staArr : [ 'day-log-desktop' ]


	},

	{ // What: Open Rail Drawer Row. Why: The phone's side drawer slides in and casts its shadow while open. How: This flips its data-rail-open-active.


		actStr : '',
		attStr : 'data-rail-open-active',
		inaStr : null,
		selStr : '[class*="appTabNav--side"]',
		staArr : [ 'rail-drawer-phone' ]


	},

	{ // What: Reorderable Today Card Row. Why: A Today card dashes its border while Edit Mode makes it draggable. How: This flips the first reachable item card's data-card-reorder-active, found by its whole hook, since a reminder card carries a second one.


		actStr : '',
		attStr : 'data-card-reorder-active',
		inaStr : null,
		selStr : '[data-element-name-hook="todCarArt"]',
		staArr : [ 'edit-mode-desktop' ]


	},

	{ // What: Done Progress Dash Row. Why: A group's progress dash fills once its row is done. How: This flips the first reachable dash's data-dash-done-active.


		actStr : '',
		attStr : 'data-dash-done-active',
		inaStr : null,
		selStr : '[class*="proDasIta"]',
		staArr : [ 'today-desktop', 'today-phone' ]


	},

	{ // What: Invalid Conditional Form Field Row. Why: The new conditional form's name field turns red while its name is refused. How: This flips its aria-invalid.


		actStr : 'true',
		attStr : 'aria-invalid',
		inaStr : 'false',
		selStr : '[class*="forTexInp"][aria-invalid]',
		staArr : [ 'duplicate-form-conditional-phone' ]


	},

	{ // What: Invalid Conditional Name Row Row. Why: A conditional row's name field reddens its underline while its name is refused. How: This flips its aria-invalid.


		actStr : 'true',
		attStr : 'aria-invalid',
		inaStr : 'false',
		selStr : '[class*="rowNamInp"]',
		staArr : [ 'conditional-name-row-desktop' ]


	},

	{ // What: Invalid Group Name Row. Why: A group's name field takes a warm frame once its name is refused. How: This flips its data-name-invalid-active.


		actStr : '',
		attStr : 'data-name-invalid-active',
		inaStr : null,
		selStr : '[class*="groNamInp"]',
		staArr : [ 'group-name-editor-desktop' ]


	},

	{ // What: One-Time Reminder Icon Row. Why: A reminder row's icon tile reads warm for a one-time reminder. How: This flips the first reachable tile's data-reminder-once-active.


		actStr : '',
		attStr : 'data-reminder-once-active',
		inaStr : null,
		selStr : '[class*="rowIcoSpa"]',
		staArr : [ 'reminder-name-row-desktop' ]


	},

	{ // What: Expanded Rail Handle Row. Why: The drawer's handle turns its chevron while the drawer is open. How: This flips its aria-expanded.


		actStr : 'true',
		attStr : 'aria-expanded',
		inaStr : 'false',
		selStr : '[class*="raiHanBut"]',
		staArr : [ 'rail-drawer-phone' ]


	},

	{ // What: Claimed Streak Badge Row. Why: The streak badge takes a warm tint once the day claims its point. How: This flips its data-streak-claim-active.


		actStr : '',
		attStr : 'data-streak-claim-active',
		inaStr : null,
		selStr : '[class*="todStkDiv"]',
		staArr : [ 'today-desktop', 'today-phone' ]


	},

	{ // What: Dragged Today Group Row. Why: A group being dragged in Edit Mode lifts onto a card. How: This flips the first reachable group's data-item-drag-active.


		actStr : '',
		attStr : 'data-item-drag-active',
		inaStr : null,
		selStr : '[class*="groDraDiv"] > [class*="todGroSec"]',
		staArr : [ 'edit-mode-desktop' ]


	},

	{ // What: Open Disclosure Row. Why: A disclosure opens and closes by its grid row, with its content fading and sliding in. How: This flips the first reachable open disclosure's data-collapse-open-active.


		actStr : '',
		attStr : 'data-collapse-open-active',
		inaStr : null,
		selStr : '[class*="colDisDiv"][data-collapse-open-active]',
		staArr : [ 'data-card-desktop' ]


	}


];

// #endregion TOG_TAR_ARR

// #endregion Constants



// #region Helpers

// #region attSetFun

/**
 * attSetFun = Attribute Set Function
 *
 * @summary
 * Sets an attribute on an element the test holds a handle to, or removes it
 * when given null, the way the app itself marks a state on or off, so the
 * stylesheet's look for that state applies without a click.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param hanCurObj - Handle Current Object: {@link togCurObj}
 * @param attNamStr - Attribute Name String: The attribute to set.
 * @param attValStr - Attribute Value String: Its value, or null to remove it.
 *
 * @returns A promise that settles once the attribute is set, with no value.
 *
 * @example
 * ```ts
 * attSetFun(togCurObj, 'aria-pressed', 'true') // => Promise<void>
 * ```
 *
*/

async function attSetFun ( hanCurObj : ElementHandle< Element >, attNamStr : string, attValStr : string | null ) : Promise< void > {


	await hanCurObj.evaluate( ( hanCurEle, attArgArr ) => { // What: Attribute Set Call. Why: The page function takes one argument. How: This passes the name and value as a pair.


		if ( attArgArr[ 1 ] === null ) hanCurEle.removeAttribute( attArgArr[ 0 ] ); // What: Attribute Remove Branch. Why: A null value means the state is off. How: This removes the attribute.

		else hanCurEle.setAttribute( attArgArr[ 0 ], attArgArr[ 1 ] ); // What: Attribute Set Branch. Why: A string value, whether it marks the state on or off, is written as the attribute's value. How: This sets the attribute to it.


	}, [ attNamStr, attValStr ] as const ); // What: Attribute Pair Argument. Why: The page function reads the name and value from one argument. How: This hands them over as a pair. // What: Type Assertion Note. Why: Without it the array widens to a mixed array, so the page function's argument loses its pairing. How: as const keeps it a tuple, its first slot a string and its second a string or null.


}

// #endregion attSetFun



// #region choProFun

/**
 * choProFun = Choose Problems Function
 *
 * @summary
 * Compares two snapshots against the expectation for the page's motion
 * setting: under reduced motion no change may ease, and otherwise every
 * change has to ease rather than snap.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param redMotBoo - Reduced Motion Boolean: Whether the page is emulating
 *                    reduced motion.
 * @param froSnaArr - From Snapshot Array: The look before the change.
 * @param tarSnaArr - Target Snapshot Array: The look after the change.
 * @param proNamArr - Property Name Array: The properties to compare.
 * @param desLabStr - Description Label String: The control's description,
 *                    which opens each problem.
 * @param staNamStr - State Name String: The change's name, such as "when
 *                    hovered".
 *
 * @returns The problems found, one string each.
 *
 * @example
 * ```ts
 * choProFun(true, resSnaArr, hovSnaArr, CON_PRO_ARR, desStr, 'when hovered')
 * // => [ ... ]
 * ```
 *
*/

function choProFun ( redMotBoo : boolean, froSnaArr : ReturnType< typeof snaEleFun >, tarSnaArr : ReturnType< typeof snaEleFun >, proNamArr : string[], desLabStr : string, staNamStr : string ) : string[] {


	if ( redMotBoo ) return movProFun( froSnaArr, tarSnaArr, proNamArr, desLabStr, staNamStr ); // What: Reduced Motion Return. Why: Under reduced motion a change should switch at once. How: This returns each property that still eases.



	return snaProFun( froSnaArr, tarSnaArr, proNamArr, desLabStr, staNamStr ); // What: Snap Return. Why: A change should ease rather than snap. How: This returns each property that snaps.


}

// #endregion choProFun



// #region drwEleFun

/**
 * drwEleFun = Drawn Element Function
 *
 * @summary
 * Finds the element a person sees and points at for a control: a radio or
 * checkbox inside a label is drawn by its label, and any other control by
 * itself. It runs inside the page.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param conCurEle - Control Current Element: The control to look up.
 *
 * @returns The label holding a radio or checkbox, or the control itself.
 *
 * @example
 * ```ts
 * drwEleFun(conCurEle) // => conCurEle
 * ```
 *
*/

function drwEleFun ( conCurEle : Element ) : Element {


	return ( conCurEle.matches( 'input[type="radio"], input[type="checkbox"]' ) && conCurEle.closest( 'label' ) ) || conCurEle; // What: Drawn Element Return. Why: A hidden zero-size input is drawn, scrolled to, and pointed at through its label. How: This hands back the label holding a radio or checkbox, else the control.


}

// #endregion drwEleFun



// #region eleDesFun

/**
 * eleDesFun = Element Description Function
 *
 * @summary
 * Describes an element for a problem or a note, as its tag followed by its
 * aria-label, else its text, cut to 30 characters, in quotes. It runs inside
 * the page.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param eleCurEle - Element Current Element: The element to describe.
 *
 * @returns The element's tag and quoted name.
 *
 * @example
 * ```ts
 * eleDesFun(eleCurEle) // => 'button "Save"'
 * ```
 *
*/

function eleDesFun ( eleCurEle : Element ) : string {


	return `${ eleCurEle.tagName.toLowerCase() } "${ ( eleCurEle.getAttribute( 'aria-label' ) || eleCurEle.textContent || '' ).trim().slice( 0, 30 ) }"`; // What: Description Return. Why: A report should name the element a person would recognize. How: This joins its tag with its label or the start of its text.


}

// #endregion eleDesFun



// #region focSetFun

/**
 * focSetFun = Focus Set Function
 *
 * @summary
 * Focuses a control the way a keyboard focuses it, so its focus ring draws,
 * or blurs it. It does nothing to an element that isn't an HTML element.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param hanCurObj - Handle Current Object: The control to focus or blur.
 * @param isaFocBoo - Is-A Focus Boolean: Whether to focus the control, rather
 *                    than blur it.
 *
 * @returns A promise that settles once the control is focused or blurred,
 *          with no value.
 *
 * @example
 * ```ts
 * await focSetFun(conCurObj, true) // => Promise<void>
 * ```
 *
*/

async function focSetFun ( hanCurObj : ElementHandle< Element >, isaFocBoo : boolean ) : Promise< void > {


	await hanCurObj.evaluate( ( conCurEle, focCurBoo ) => { // What: Focus Set Call. Why: The focus look is read with the control focused the way a keyboard focuses it, and the unfocused look with it blurred. How: This runs in the page, where the control's own focus and blur methods are.


		if ( !( conCurEle instanceof HTMLElement ) ) return; // What: Element Guard. Why: The focus and blur calls below are typed for HTML elements, and the probed controls are HTML elements. How: This returns for any other element.



		if ( focCurBoo ) conCurEle.focus( { focusVisible : true } ); // What: Keyboard Focus Call. Why: The focus ring shows only for keyboard focus, and a script's focus draws it only with this option. How: This focuses the control the way a keyboard does.

		else conCurEle.blur(); // What: Blur Call. Why: The unfocused look is read with the control blurred. How: This blurs the control.


	}, isaFocBoo );


}

// #endregion focSetFun



// #region kinLisFun

/**
 * kinLisFun = Kind List Function
 *
 * @summary
 * Collects a sample of the elements a person can reach on the page as it
 * stands: each element the selector matches that's drawn with a size and
 * visible (not hidden by display, visibility, or a zero opacity), not taken
 * out of the tab order with tabindex -1, not disabled, and not inside inert
 * or aria-hidden content, grouped into kinds by its tag, class list, type,
 * role, and state attributes, and returns up to a few of each kind in page
 * order, so a later step can take the first of a kind the pointer reaches.
 * Handles are taken once, so the list stays fixed while the checks scroll. It
 * marks the chosen elements with a numbered attribute of its own inside the
 * page to hand them back, clearing the marks of the call before.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to collect from.
 * @param conSelStr - Control Selector String: The elements to collect, such as
 *                    every link and button.
 * @param perKinNum - Per Kind Number: How many of each kind to return.
 *
 * @returns A promise that resolves with each kind's sampled elements, in page
 *          order.
 *
 * @example
 * ```ts
 * kinLisFun(page, 'a, button', 3) // => [ [ ElementHandle, ... ], ... ]
 * ```
 *
*/

async function kinLisFun ( curPagObj : Page, conSelStr : string, perKinNum : number ) : Promise< ElementHandle< Element >[][] > {


	const kinIndArr = await curPagObj.evaluate( ( kinArgArr ) => { // What: Kind Index Array. Why: Judging each element in its own call would be slow, so the page sorts them in one pass. How: This marks the sampled elements and returns each kind's mark numbers.


		for ( const marCurEle of document.querySelectorAll( '[data-feedback-probe-mark]' ) ) marCurEle.removeAttribute( 'data-feedback-probe-mark' ); // What: Old Mark Loop. Why: A previous call's marks would mix into this one's. How: This clears every mark.



		const kinNumMap = new Map< string, number[] >(); // What: Kind Number Map. Why: Elements of one kind are sampled together. How: This maps each kind's signature to its elements' mark numbers.

		let marNumNum = 0; // What: Mark Number Number. Why: Each sampled element needs its own mark to be found again. How: This counts up with each one.


		for ( const conCurEle of document.querySelectorAll( kinArgArr[ 0 ] ) ) { // What: Element Sort Loop. Why: Every element the selector matches is judged on its own. How: This keeps each one a person can reach, by kind.


			const drwLabEle = conCurEle.matches( 'input[type="radio"], input[type="checkbox"]' ) ? conCurEle.closest( 'label' ) : null; // What: Drawing Label Element. Why: A radio or checkbox inside a label can be a hidden zero-size input whose label draws it. How: This finds that label, or null for any other control.
			const drwBoxEle = drwLabEle || conCurEle;                                                                                   // What: Drawn Box Element. Why: Size and visibility are judged on what a person sees. How: This is the label when one draws the control, else the control.
			const conRecObj = drwBoxEle.getBoundingClientRect();                                                                        // What: Control Rect Object. Why: An element with no size isn't drawn. How: This reads its box.

			const notDisBoo = !conCurEle.matches( ':disabled' );                                                  // What: Not Disabled Boolean. Why: A disabled control takes no input. How: This is true when the element isn't disabled.
			const notHidBoo = !conCurEle.closest( '[aria-hidden="true"]' );                                       // What: Not Hidden Boolean. Why: A hidden copy, such as the ghost tab bar a placement change plays, isn't a control a person uses. How: This is true when no ancestor hides it.
			const notIneBoo = !conCurEle.closest( '[inert]' );                                                    // What: Not Inert Boolean. Why: Inert content, such as the page behind a modal, can't be reached. How: This is true when no ancestor is inert.
			const sizNonBoo = conRecObj.width > 0 && conRecObj.height > 0;                                        // What: Size Nonzero Boolean. Why: A zero-sized element isn't drawn. How: This is true when its box has both a width and a height.
			const tabOrdBoo = conCurEle.getAttribute( 'tabindex' ) !== '-1';                                      // What: Tab Order Boolean. Why: A control taken out of the tab order isn't one a person reaches. How: This is true unless its tabindex is -1.
			const visCheBoo = drwBoxEle.checkVisibility( { opacityProperty : true, visibilityProperty : true } ); // What: Visible Check Boolean. Why: An element hidden by display, visibility, or a zero opacity can't be seen. How: This asks the browser.

			const reaConBoo = notDisBoo && notHidBoo && notIneBoo && sizNonBoo && tabOrdBoo && visCheBoo; // What: Reachable Control Boolean. Why: An element counts only when all of these hold. How: This combines them.


			if ( !reaConBoo ) continue; // What: Unreachable Guard. Why: Only reachable elements are sampled. How: This skips the rest.



			const kinSigStr = [ conCurEle.tagName, conCurEle.getAttribute( 'class' ) || '', conCurEle.getAttribute( 'type' ) || '', conCurEle.getAttribute( 'role' ) || '', conCurEle.matches( ':checked' ) ? 'checked' : '', ...[ ...conCurEle.attributes ].filter( ( attCurObj ) => /^(aria-(checked|current|disabled|pressed|selected)|data-[a-z-]+-active)$/.test( attCurObj.name ) ).map( ( attCurObj ) => `${ attCurObj.name }=${ attCurObj.value }` ) ].join( '|' ); // What: Kind Signature String. Why: Elements of one tag, class list, type, role, checked state, and state attributes share their styling, so one stands for the rest, while a current tab looks different from the others. How: This joins them with each state attribute the element carries, such as aria-current.
			const kinNumArr = kinNumMap.get( kinSigStr ) || []; // What: Kind Number Array. Why: The kind's sample grows up to its limit. How: This reads the kind's marks so far, or starts them.


			if ( kinNumArr.length >= kinArgArr[ 1 ] ) continue; // What: Full Kind Guard. Why: A kind already holds enough samples. How: This skips the element.



			conCurEle.setAttribute( 'data-feedback-probe-mark', String( marNumNum ) ); // What: Mark Set Call. Why: The test finds the sampled element again by its mark. How: This numbers it.

			kinNumArr.push( marNumNum++ ); // What: Mark Record Call. Why: The kind lists its own marks. How: This records the mark and counts on.

			kinNumMap.set( kinSigStr, kinNumArr ); // What: Kind Record Call. Why: The kind's sample is read back by signature. How: This stores it.


		}



		return [ ...kinNumMap.values() ]; // What: Kind Marks Return. Why: The test fetches each kind's elements by their marks. How: This hands back each kind's mark numbers, in page order.


	}, [ conSelStr, perKinNum ] as const ); // What: Kind Argument Pair. Why: The page function reads the selector and the limit from one argument. How: This hands them over as a pair. // What: Type Assertion Note. Why: Without it the array widens to a mixed array, so the page function's argument loses its pairing. How: as const keeps it a tuple of a string and a number.


	const marHanArr = await curPagObj.$$( '[data-feedback-probe-mark]' ); // What: Mark Handle Array. Why: Each sampled element is driven through a handle. How: This takes one for every marked element, in page order, which is mark order.



	return kinIndArr.map( ( kinNumArr ) => kinNumArr.map( ( marNumNum ) => marHanArr[ marNumNum ] ) ); // What: Kind Handles Return. Why: Each kind's sample is probed together. How: This maps each kind's marks to their handles.


}

// #endregion kinLisFun



// #region parMovFun

/**
 * parMovFun = Park Move Function
 *
 * @summary
 * Moves the pointer to a resting spot where it hovers no control, so a look
 * read there is read with nothing hovered. It tries the corners and the
 * middle of each edge of the viewport in turn, and takes the first whose
 * topmost element sits inside no link, button, field, or focusable role,
 * falling back to the top left corner when none does.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to move the pointer on.
 *
 * @returns A promise that settles once the pointer has moved, with no value.
 *
 * @example
 * ```ts
 * parMovFun(page) // => Promise<void>
 * ```
 *
*/

async function parMovFun ( curPagObj : Page ) : Promise< void > {


	const parPoiArr = await curPagObj.evaluate( ( conSelStr ) => { // What: Park Point Array. Why: Only the page knows what sits under each spot. How: This tries each candidate there and returns the first clear one.


		const heiValNum = innerHeight; // What: Height Value Number. Why: The candidates sit along the viewport's edges. How: This reads its height.
		const widValNum = innerWidth;  // What: Width Value Number. Why: The candidates sit along the viewport's edges. How: This reads its width.
		const canPoiArr = [ [ 2, 2 ], [ widValNum - 3, 2 ], [ 2, heiValNum - 3 ], [ widValNum - 3, heiValNum - 3 ], [ widValNum / 2, 2 ], [ widValNum / 2, heiValNum - 3 ], [ 2, heiValNum / 2 ], [ widValNum - 3, heiValNum / 2 ] ]; // What: Candidate Point Array. Why: An edge or a corner is least likely to sit on a control. How: This lists the four corners and the middle of each edge, just inside the viewport.



		return canPoiArr.find( ( canCurArr ) => !document.elementFromPoint( canCurArr[ 0 ], canCurArr[ 1 ] )?.closest( conSelStr ) ) || [ 0, 0 ]; // What: Clear Point Return. Why: The pointer rests where it hovers nothing a person presses. How: This returns the first candidate whose topmost element has no control around it, or the top left corner.


	}, CON_SEL_STR ); // What: Control Selector Argument. Why: The page function can't read this file's constants. How: This hands it the selector that matches controls.


	await curPagObj.mouse.move( parPoiArr[ 0 ], parPoiArr[ 1 ] ); // What: Pointer Park Call. Why: The resting look is read with nothing hovered. How: This moves the pointer to the clear spot.


}

// #endregion parMovFun



// #region preProFun

/**
 * preProFun = Prepare Probe Function
 *
 * @summary
 * Readies a probing test before its page opens: it gives the test ten minutes,
 * since probing each look waits out its motion, and on the reduced-motion pass
 * makes the page match prefers-reduced-motion: reduce.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to be probed.
 * @param redMotBoo - Reduced Motion Boolean: Whether this is the
 *                    reduced-motion pass.
 *
 * @returns A promise that settles once the page is ready to open, with no
 *          value.
 *
 * @example
 * ```ts
 * await preProFun(curPagObj, false) // => Promise<void>
 * ```
 *
*/

async function preProFun ( curPagObj : Page, redMotBoo : boolean ) : Promise< void > {


	test.setTimeout( 600000 ); // What: Test Timeout Call. Why: Probing each kind's looks waits out each one's motion, which adds up across a slow engine. How: This gives the test ten minutes.


	if ( redMotBoo ) await curPagObj.emulateMedia( { reducedMotion : 'reduce' } ); // What: Reduced Motion Emulation. Why: The preference has to be set before the page loads. How: On the reduced-motion pass, this makes the page match prefers-reduced-motion: reduce.


}

// #endregion preProFun



// #region reaHitFun

/**
 * reaHitFun = Reach Hit Function
 *
 * @summary
 * Scrolls an element into view and reports whether the pointer can reach it
 * there: true when the topmost element at the center of its box is the
 * element itself or something inside it, and false when something else covers
 * it, such as a bar over the scrolled content. A radio or checkbox inside a
 * label is judged by its label's box instead. A control that still waits
 * above the screen, the skip link, counts as reachable, since it's focused
 * before it's hovered.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param hanCurObj - Handle Current Object: The element to reach.
 *
 * @returns A promise that resolves with whether the pointer can reach it.
 *
 * @example
 * ```ts
 * reaHitFun(conCurObj) // => true
 * ```
 *
*/

async function reaHitFun ( hanCurObj : ElementHandle< Element > ) : Promise< boolean > {


	const boxHanObj = ( await hanCurObj.evaluateHandle( drwEleFun ) ).asElement()!; // What: Box Handle Object. Why: A radio or checkbox inside a label is drawn, scrolled to, and pointed at through its label. How: This takes the drawn element. // What: Non-Null Note. Why: The page function always returns an element. How: The element or its label is an element, so asElement can't be null.


	await boxHanObj.evaluate( ( boxCurEle ) => boxCurEle.scrollIntoView( { block : 'center', inline : 'center' } ) ); // What: Element Scroll Call. Why: An element has to be on screen to hover or press. How: This scrolls it to the middle of its scrollers, clear of a bar at either edge.



	return boxHanObj.evaluate( ( hanCurEle ) => { // What: Hit Check Return. Why: Only the page knows what sits topmost at a point. How: This compares the element at the box's center with the element.


		const hanRecObj = hanCurEle.getBoundingClientRect();                                                                       // What: Handle Rect Object. Why: The hit is tested at the box's center. How: This reads the box.
		const hitCurEle = document.elementFromPoint( hanRecObj.left + hanRecObj.width / 2, hanRecObj.top + hanRecObj.height / 2 ); // What: Hit Current Element. Why: The pointer lands on whatever is topmost. How: This reads the element at the center.


		if ( hanRecObj.bottom <= 0 ) return true; // What: Above Screen Guard. Why: The skip link waits above the screen until it's focused. How: This counts it as reachable.



		return !!hitCurEle && hanCurEle.contains( hitCurEle ); // What: Hit Verdict Return. Why: A covered element can't be hovered. How: This is true when the topmost element is the box's element or inside it.


	} );


}

// #endregion reaHitFun



// #region firReaFun

/**
 * firReaFun = First Reachable Function
 *
 * @summary
 * Finds the first of one kind's samples that the pointer can reach, checking
 * each in order through reaHitFun and stopping at the first that passes. A
 * sample covered by a bar can't be hovered, while another of its kind may be
 * clear.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param samHanArr - Sample Handle Array: The samples of one kind, in the
 *                    order to try them.
 *
 * @returns A promise that resolves with the first reachable sample, or null
 *          when none is reached.
 *
 * @example
 * ```ts
 * await firReaFun(kinCurArr) // => the first handle the pointer reaches
 * ```
 *
*/

async function firReaFun ( samHanArr : ElementHandle< Element >[] ) : Promise< ElementHandle< Element > | null > {


	for ( const samCurObj of samHanArr ) if ( await reaHitFun( samCurObj ) ) return samCurObj; // What: Reachable Sample Loop. Why: A sample covered by a bar can't be hovered, while another of its kind may be clear. How: This returns the first sample the pointer reaches.



	return null; // What: None Reached Return. Why: A kind none of whose samples the pointer reaches can't be hovered. How: This reports that none was reached.


}

// #endregion firReaFun



// #region resSnaFun

/**
 * resSnaFun = Rest Snapshot Function
 *
 * @summary
 * Reads an element's resting look: it parks the pointer clear of the page,
 * waits for any earlier hover to finish fading, then records the element and
 * everything inside it for the properties the hover checks compare.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page whose pointer to park.
 * @param hanCurObj - Handle Current Object: The element whose resting look is
 *                    read.
 *
 * @returns A promise that resolves with the element's snapshot.
 *
 * @example
 * ```ts
 * await resSnaFun(curPagObj, conCurObj) // => [ { durArr, valArr }, ... ]
 * ```
 *
*/

async function resSnaFun ( curPagObj : Page, hanCurObj : ElementHandle< Element > ) {


	await parMovFun( curPagObj ); // What: Pointer Park Call. Why: The resting look is read with nothing hovered. How: This moves the pointer to a clear spot.

	await hanCurObj.evaluate( aniFinFun ); // What: Rest Settle Call. Why: Any earlier hover has to finish fading before the resting look is read. How: This waits two frames, then for every finite animation on the element, inside it, and above it to end.



	return hanCurObj.evaluate( snaEleFun, CON_PRO_ARR ); // What: Rest Snapshot Return. Why: The resting look is what hover is compared with. How: This records the element and everything inside it.


}

// #endregion resSnaFun



// #region stiConFun

/**
 * stiConFun = Still Control Function
 *
 * @summary
 * Runs inside the page and says whether a control may stay still when hovered,
 * and when pressed, because a click on it does nothing, per the user's
 * decision of 2026-11-18: a current or selected control a person can still
 * click to change something gets a hover look, while one where a click changes
 * nothing stays still. It judges by the element's own state, never by its
 * class, so a new control of the same kind is judged the same way. A control
 * marked current (aria-current, or a data-*-current-active attribute), one
 * marked selected (a data-*-select-active attribute), and a radio already
 * checked, whose click chooses what's already chosen, may skip the hover
 * look, as may the chosen segment of a segmented control and the chosen pill
 * of a filter rail marked still (data-rail-still-active) unless the pill
 * carries data-pill-live-active, whose click still changes something, and
 * so may a card whose tutorial is blocked (a data-*-blocked-active attribute),
 * whose click returns at once, and so may an add button marked idle (a
 * data-*-idle-active attribute), whose press does nothing while its new row is
 * in progress. A control that is disabled through
 * aria-disabled or a data-*-disabled-active attribute, such as an info tip
 * trigger standing in for a disabled button, may skip both looks; one that
 * only holds a disabled control doesn't. A hover card that isn't a control and
 * whose cursor isn't the pointer, such as an open row's header, may skip the
 * hover look too. Passed to Playwright's evaluate, so it can't read anything
 * from this file.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param conCurEle - Control Current Element: The element probed.
 * @param conSelStr - Control Selector String: {@link CON_SEL_STR}, so a card
 *                    that isn't a control is told apart from a control.
 *
 * @returns Whether the element may skip its hover look, and its press look.
 *
 * @example
 * ```ts
 * handle.evaluate(stiConFun, CON_SEL_STR)
 * // => { dowBoo : false, hovBoo : false }
 * ```
 *
*/

function stiConFun ( conCurEle : Element, conSelStr : string ) : { dowBoo : boolean, hovBoo : boolean } {


	const bloMarBoo = [ ...conCurEle.attributes ].some( ( attCurObj ) => /^data-[a-z-]+-blocked-active$/.test( attCurObj.name ) );                                                   // What: Blocked Marked Boolean. Why: A tutorial card whose tutorial is blocked ignores a click, so it stays still on hover, while a needed but runnable one keeps its hover look. How: This is true for an element carrying a data-*-blocked-active attribute.
	const cheRadBoo = conCurEle.matches( '[role="radio"][aria-checked="true"], input[type="radio"]:checked' );                                                                       // What: Checked Radio Boolean. Why: The user decided on 2026-11-18 that a chosen theme row or mode card stays still, since clicking it re-chooses the same one. How: This is true for a radio role marked checked or a native radio that is.
	const disWraBoo = conCurEle.matches( '[aria-disabled="true"]' ) || [ ...conCurEle.attributes ].some( ( attCurObj ) => /^data-[a-z-]+-disabled-active$/.test( attCurObj.name ) ); // What: Disabled Wrap Boolean. Why: The user decided on 2026-11-18 that an info tip trigger around a disabled control stays still on hover and on press, since its action can't run. How: This is true for an element marked aria-disabled or by a data-*-disabled-active attribute, such as the tip on the already-included "Send to Today" button, and never for a control that merely holds a disabled one.
	const idlMarBoo = [ ...conCurEle.attributes ].some( ( attCurObj ) => /^data-[a-z-]+-idle-active$/.test( attCurObj.name ) );                                                      // What: Idle Marked Boolean. Why: An add button does nothing while its new row is already in progress, so it stays still on hover while keeping its press look. How: This is true for an element carrying a data-*-idle-active attribute.
	const poiOffBoo = !conCurEle.matches( conSelStr ) && getComputedStyle( conCurEle ).cursor !== 'pointer';                                                                         // What: Pointer Off Boolean. Why: A card that isn't a control and shows no pointer cursor, such as an open row's header, does nothing on a click, so it stays still per the user's decision of 2026-11-18. How: This is true for a non-control whose computed cursor isn't the pointer.
	const segChoBoo = conCurEle.matches( '[data-element-name-hook~="segConBut"][aria-pressed="true"]' );                                                                             // What: Segment Chosen Boolean. Why: The user decided on 2026-12-07 that the chosen segment of a segmented control stays still on hover, since a click on it does nothing, while other pressed controls, a help or filter toggle, still toggle off. How: This is true for a segmented control button marked pressed, matched by its hook so no other aria-pressed control is freed.
	const selMarBoo = [ ...conCurEle.attributes ].some( ( attCurObj ) => /^data-[a-z-]+-select-active$/.test( attCurObj.name ) );                                                    // What: Selected Marked Boolean. Why: The user decided on 2026-11-19 that a selected tab, range pill, or chip whose click re-selects what is already selected stays still. How: This is true for an element carrying a data-*-select-active attribute, such as the Stats tab's selected range pill.

	const ariCurBoo = conCurEle.hasAttribute( 'aria-current' );                                                                    // What: ARIA Current Boolean. Why: The attribute marks a current link or control. How: This checks for aria-current.
	const ariTruBoo = conCurEle.getAttribute( 'aria-current' ) !== 'false';                                                        // What: ARIA True Boolean. Why: A value of false marks nothing. How: This reads the value of aria-current.
	const datCurBoo = [ ...conCurEle.attributes ].some( ( attCurObj ) => /^data-[a-z-]+-current-active$/.test( attCurObj.name ) ); // What: Data Current Boolean. Why: Some controls mark their current state with a data attribute. How: This looks for a current-active attribute.

	const curMarBoo = ( ariCurBoo && ariTruBoo ) || datCurBoo; // What: Current Marked Boolean. Why: The user decided on 2026-11-18 that a control marked current, such as the current tab, stays still, since clicking it opens what's already open. How: This is true for an element carrying aria-current, or a data-*-current-active attribute such as the picker form's current step.


	const ariSelBoo = conCurEle.matches( '[aria-selected="true"]' );      // What: ARIA Selected Boolean. Why: Only a selected pill can be the chosen one. How: This checks aria-selected.
	const livOffBoo = !conCurEle.hasAttribute( 'data-pill-live-active' ); // What: Live Off Boolean. Why: A live pill still changes on a click. How: This is true without the live mark.
	const raiStiBoo = !!conCurEle.closest( '[data-rail-still-active]' );  // What: Rail Still Boolean. Why: Only pills in a still rail ignore a second click. How: This looks for a still rail around it.

	const stiPilBoo = ariSelBoo && raiStiBoo && livOffBoo; // What: Still Pill Boolean. Why: The user decided on 2026-12-07 that the chosen pill of a filter rail marked still stays still on hover, while a Pickers rail's chosen pill keeps its hover, since a click there can still close the create form, and so do the Type rail's "Conditionals" and "Reminders" pills, whose click also jumps the Show row. How: This is true for a selected element inside a rail carrying data-rail-still-active, unless it carries data-pill-live-active.



	return { // What: Still Verdict Return. Why: The probe skips only the look the decision exempts. How: This frees the hover look for every still case and the press look for a disabled wrapper alone.


		dowBoo : disWraBoo,                                                                                           // What: Down Boolean. Why: Only a control whose action can't run may skip the press look too. How: This is true for a disabled wrapper.
		hovBoo : bloMarBoo || cheRadBoo || curMarBoo || disWraBoo || idlMarBoo || poiOffBoo || segChoBoo || selMarBoo || stiPilBoo // What: Hover Boolean. Why: Every still case may skip the hover look. How: This is true when any of the nine holds.


	};


}

// #endregion stiConFun



// #region feeProFun

/**
 * feeProFun = Feedback Problems Function
 *
 * @summary
 * Probes the first reachable element of each kind of control and returns a
 * problem for each one that gives no feedback, a single problem when it finds
 * no control at all, and one when it finds no skip link waiting above the
 * screen on a state {@link SKI_STA_ARR} names. A radio or checkbox inside a
 * label is read and pointed at through its label, which draws its look, and
 * focused itself. One that still waits above the screen until it's focused,
 * the skip link, is focused so it slides in before it's hovered. Each is read
 * at rest with the pointer parked, again while hovered, and again while the
 * mouse button is held on it, a text field skipping the press, since pressing
 * one only focuses it, then blurred with the pointer parked and read once more
 * while focused the way a keyboard focuses it, every look read once its motion
 * has settled. A control that looks the same unfocused and focused is a
 * problem, and so is a link or button that looks the same at rest and hovered
 * or hovered and pressed, while a text field isn't held to those two. Normally
 * every probed property that changes on hover, press, or focus, on the control
 * or anything inside it, has to be eased ({@link snaProFun}), the focus ring's
 * outline included; under reduced motion none of them may ease ({@link
 * movProFun}), and the control's own transition durations, read while it is
 * pressed, or hovered for a field, must all be no longer than {@link
 * MIN_DUR_NUM}. A control {@link stiConFun} finds still, since a click on it
 * changes nothing, may skip its hover look, or its press look, and in WebKit a
 * radio or checkbox pointed at through its label skips its press look, since
 * WebKit doesn't mark a pressed label :active. It expects real clicks already
 * blocked, so releasing the mouse does nothing, and it returns the kinds it
 * couldn't reach as notes.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to probe.
 * @param staIdeStr - State Identifier String: The state's name, which says
 *                    whether the skip link has to be found.
 * @param redMotBoo - Reduced Motion Boolean: Whether the page is emulating
 *                    reduced motion.
 *
 * @returns A promise that resolves with every feedback problem found, and the
 *          kinds no sample of which could be reached.
 *
 * @example
 * ```ts
 * feeProFun(page, 'today-phone', false) // => { notArr : [], proArr : [] }
 * ```
 *
*/

async function feeProFun ( curPagObj : Page, staIdeStr : string, redMotBoo : boolean ) : Promise< { notArr : string[], proArr : string[] } > {


	const kinHanArr = await kinLisFun( curPagObj, CON_SEL_STR, 3 ); // What: Kind Handle Array. Why: One reachable control of each kind is probed. How: This collects up to three of each kind to choose from.

	const notLisArr : string[] = []; // What: Note List Array. Why: A kind the pointer couldn't reach is worth printing without failing. How: This collects them.
	const proLisArr : string[] = []; // What: Problem List Array. Why: Every problem should be reported, not just the first. How: This collects them.


	if ( !kinHanArr.length ) proLisArr.push( 'no control to probe' ); // What: Empty Probe Check. Why: A probe that finds nothing would pass without checking anything, and every state has at least one reachable control. How: This records a problem when no control is found.



	let skiFouBoo = false; // What: Skip Found Boolean. Why: The skip link has to be reached by the probe's focus-first branch. How: This turns true once a control resting above the screen reads "Skip to main content".


	for ( const kinCurArr of kinHanArr ) { // What: Kind Probe Loop. Why: Every kind of control has to respond. How: This reads the first reachable control of each kind at rest, hovered, pressed, unfocused, and focused, a text field skipping the press.


		const conCurObj = await firReaFun( kinCurArr ); // What: Control Current Object. Why: The kind is probed through the first sample the pointer reaches. How: This holds it, or null when none is reached.


		if ( !conCurObj ) { notLisArr.push( `${ await kinCurArr[ 0 ].evaluate( eleDesFun ) } couldn't be reached by the pointer` ); continue; } // What: Unreached Kind Guard. Why: A kind none of whose samples the pointer reaches can't be hovered, which is worth noting rather than failing. How: This records a note naming its first sample and moves on.



		const conDesStr = await conCurObj.evaluate( ( conCurEle ) => `${ conCurEle.tagName.toLowerCase() } "${ ( conCurEle.getAttribute( 'aria-label' ) || ( conCurEle.matches( 'input, select, textarea' ) ? conCurEle.getAttribute( 'name' ) || conCurEle.getAttribute( 'type' ) : conCurEle.textContent ) || '' ).trim().slice( 0, 30 ) }" (${ ( conCurEle.getAttribute( 'class' ) || '' ).trim().slice( 0, 40 ) })` ); // What: Control Description String. Why: A problem should name the control a person would recognize, and the class a reader of the stylesheet would. How: This joins its tag, its label, its text, or for a field its name or type, and the start of its class list.
		const conFieBoo = await conCurObj.evaluate( ( conCurEle, fieSelStr ) => conCurEle.matches( fieSelStr ), FIE_SEL_STR );                                                                    // What: Control Field Boolean. Why: A text field has no hover or press look to require. How: This is true when the control is a text field.
		const conStiObj = await conCurObj.evaluate( stiConFun, CON_SEL_STR ); // What: Control Still Object. Why: A control whose click does nothing may stay still, per the user's decision of 2026-11-18. How: This reads which looks the control may skip.
		const labHanObj = await conCurObj.evaluateHandle( drwEleFun ); // What: Label Handle Object. Why: A radio or checkbox inside a label is drawn by its label, which takes the hover and press. How: This points at the drawn element.
		const looHanObj = labHanObj.asElement()!; // What: Look Handle Object. Why: The look is read and pointed at through one element. How: This reads the handle as an element. // What: Non-Null Note. Why: The page function always returns an element. How: The control or its label is an element, so asElement can't be null.
		const offScrBoo = await conCurObj.evaluate( ( conCurEle ) => conCurEle.getBoundingClientRect().bottom <= 0 );                                                                             // What: Off Screen Boolean. Why: A control that waits above the screen until it's focused, the skip link, can't be hovered where it rests. How: This is true when its box sits wholly above the viewport after the scroll.
		const labWebBoo = curPagObj.context().browser()?.browserType().name() === 'webkit' && await labHanObj.evaluate( ( labCurEle ) => labCurEle.matches( 'label' ) );                          // What: Label WebKit Boolean. Why: WebKit doesn't mark a pressed label :active, so a radio drawn by its label, such as the picker form's mode card, can't show a press there, measured 2026-11-18. How: This is true in WebKit when the control is pointed at through its label, which frees it from the press look alone.


		if ( offScrBoo && await conCurObj.evaluate( ( conCurEle ) => conCurEle.textContent?.trim() === 'Skip to main content' ) ) skiFouBoo = true; // What: Skip Found Assignment. Why: The skip link's focus-first branch has to run on the plain tabs. How: This marks it found when the control resting above the screen is the skip link.



		if ( offScrBoo ) await focSetFun( conCurObj, true ); // What: Off Screen Focus Call. Why: The skip link only slides into view once it's focused, and is hovered and pressed there. How: This focuses it, so the rest settle call lets it arrive before its resting look is read.



		const resSnaArr = await resSnaFun( curPagObj, looHanObj ); // What: Rest Snapshot Array. Why: The resting look is what hover is compared with. How: This records the control and everything inside it.


		await looHanObj.hover( { force : true } ); // What: Control Hover Call. Why: Hover feedback is the first thing checked, and the reach check already found the control clear. How: This moves the pointer onto the control, skipping Playwright's own waits, which a sliding skip link could hold up.

		await looHanObj.evaluate( aniFinFun ); // What: Hover Settle Call. Why: The hover look is read once it has eased in. How: This waits two frames, then for every finite animation on the element, inside it, and above it to end.


		const hovSnaArr = await looHanObj.evaluate( snaEleFun, CON_PRO_ARR ); // What: Hover Snapshot Array. Why: The hovered look is compared with rest and with pressed. How: This records it.


		if ( !conFieBoo ) await curPagObj.mouse.down(); // What: Mouse Down Call. Why: A press shows while the button is held, while pressing a text field only focuses it, which the focus read below covers. How: This holds the mouse button down on the control.



		await looHanObj.evaluate( aniFinFun ); // What: Press Settle Call. Why: The pressed look is read once it has eased in. How: This waits two frames, then for every finite animation on the element, inside it, and above it to end.


		const dowSnaArr = await looHanObj.evaluate( snaEleFun, CON_PRO_ARR );                                            // What: Down Snapshot Array. Why: The pressed look is compared with hovered. How: This records it.
		const traDurStr = await looHanObj.evaluate( ( looCurEle ) => getComputedStyle( looCurEle ).transitionDuration ); // What: Transition Duration String. Why: Reduced motion should leave nothing moving. How: This reads the control's transition durations.


		if ( !conFieBoo ) await curPagObj.mouse.up(); // What: Mouse Up Call. Why: The press has to end before the focus is read. How: This releases the button, which does nothing further since clicks are blocked.



		await parMovFun( curPagObj ); // What: Pointer Park Call. Why: The focus look is compared with no hover on it. How: This moves the pointer to a clear spot.

		await focSetFun( conCurObj, false ); // What: Control Blur Call. Why: The focus look is compared with the control unfocused, and a press or the off screen focus may have focused it. How: This blurs it, so the skip link slides back out.

		await looHanObj.evaluate( aniFinFun ); // What: Blur Settle Call. Why: The unfocused look is read once the hover and focus have faded. How: This waits two frames, then for every finite animation on the element, inside it, and above it to end.


		const bluSnaArr = await looHanObj.evaluate( snaEleFun, FOC_PRO_ARR ); // What: Blur Snapshot Array. Why: The unfocused look is what focus is compared with. How: This records the control and everything inside it, outline included.


		await focSetFun( conCurObj, true ); // What: Keyboard Focus Call. Why: The focus ring shows only for keyboard focus, and a script's focus draws it in every engine only when it asks to show the ring. How: This focuses the control with focusVisible set.

		await looHanObj.evaluate( aniFinFun ); // What: Focus Settle Call. Why: The focused look is read once it has eased in. How: This waits two frames, then for every finite animation on the element, inside it, and above it to end.


		const focSnaArr = await looHanObj.evaluate( snaEleFun, FOC_PRO_ARR ); // What: Focus Snapshot Array. Why: The focused look is compared with unfocused. How: This records it.


		await focSetFun( conCurObj, false ); // What: Control Blur Call. Why: Left focused, the control would keep its ring, or the skip link would stay in view over whatever is probed next. How: This blurs it.


		if ( offScrBoo ) await conCurObj.evaluate( aniFinFun ); // What: Skip Link Exit Wait. Why: A pointer landing on the next control while the skip link still slides out over it would hover the link instead. How: For the control that waited above the screen, this waits two frames, then for its slide back out to end.



		const hovNeeBoo = !conStiObj.hovBoo;                                 // What: Hover Needed Boolean. Why: A still control may skip the hover look. How: This is true for every other control.
		const hovSamBoo = valSigFun( resSnaArr ) === valSigFun( hovSnaArr ); // What: Hover Same Boolean. Why: A hover that changes nothing is the fault. How: This compares the resting and hovered looks.
		const notFieBoo = !conFieBoo;                                        // What: Not Field Boolean. Why: A text field has no hover or press look. How: This negates conFieBoo.

		const hovFaiBoo = notFieBoo && hovNeeBoo && hovSamBoo; // What: Hover Failed Boolean. Why: A control that owes a hover look and shows none fails. How: This combines the three checks.


		if ( hovFaiBoo ) proLisArr.push( `${ conDesStr } looks the same hovered` ); // What: Hover Check. Why: A hovered link or button has to respond. How: This records one that doesn't change, leaving out a text field, which has no hover look.



		const dowNeeBoo = !conStiObj.dowBoo;                                 // What: Down Needed Boolean. Why: A still wrapper may skip the press look. How: This is true for every other control.
		const dowSamBoo = valSigFun( hovSnaArr ) === valSigFun( dowSnaArr ); // What: Down Same Boolean. Why: A press that changes nothing is the fault. How: This compares the hovered and pressed looks.
		const labShoBoo = !labWebBoo;                                        // What: Label Shows Boolean. Why: A WebKit label can't show a press. How: This negates labWebBoo.

		const dowFaiBoo = notFieBoo && dowNeeBoo && labShoBoo && dowSamBoo; // What: Down Failed Boolean. Why: A control that owes a press look and shows none fails. How: This combines the four checks.


		if ( dowFaiBoo ) proLisArr.push( `${ conDesStr } looks the same pressed` ); // What: Press Check. Why: A press has to register before anything happens. How: This records a link or button that doesn't change, leaving out a text field, which isn't pressed.



		if ( valSigFun( bluSnaArr ) === valSigFun( focSnaArr ) ) proLisArr.push( `${ conDesStr } looks the same focused` ); // What: Focus Check. Why: A focused control has to show where focus is. How: This records one whose look and ring don't change.



		if ( redMotBoo && traDurStr.split( ',' ).some( ( parDurStr ) => parseFloat( parDurStr ) * ( parDurStr.trim().endsWith( 'ms' ) ? 1 : 1000 ) > MIN_DUR_NUM ) ) proLisArr.push( `${ conDesStr } still transitions under reduced motion (${ traDurStr })` ); // What: Reduced Motion Duration Check. Why: Asking for less motion should stop every transition. How: This records a control with any duration longer than the minimum.



		proLisArr.push( ...choProFun( redMotBoo, resSnaArr, hovSnaArr, CON_PRO_ARR, conDesStr, 'when hovered' ), ...choProFun( redMotBoo, hovSnaArr, dowSnaArr, CON_PRO_ARR, conDesStr, 'when pressed' ), ...choProFun( redMotBoo, bluSnaArr, focSnaArr, FOC_PRO_ARR, conDesStr, 'when focused' ) ); // What: Motion Change Check. Why: Each change a state causes should ease normally and switch at once under reduced motion. How: This records each property that changes against the expectation for the page's motion setting.


	}



	if ( SKI_STA_ARR.includes( staIdeStr ) && !skiFouBoo ) proLisArr.push( "the skip link isn't probed waiting above the screen" ); // What: Missing Skip Link Check. Why: A skip link that stopped waiting above the screen, or went missing, would let the focus-first branch drop out without failing. How: On the plain tab states and the legal pages, this records a problem when no probed control was the skip link resting above the screen.



	return { notArr : notLisArr, proArr : proLisArr }; // What: Probe Result Return. Why: The test prints the notes and fails on the problems. How: This hands back both lists.


}

// #endregion feeProFun



// #region hovProFun

/**
 * hovProFun = Hover Problems Function
 *
 * @summary
 * Probes the first reachable card and row of each kind that responds to hover
 * without being a control, such as a Today card, and returns a problem for
 * each one that gives no hover feedback. Each is scrolled into view, read at
 * rest with the pointer parked and again while hovered, every look read once
 * its motion has settled, and one that looks the same both ways is a problem,
 * unless {@link stiConFun} finds it still, such as an open row's header. A
 * Data section header whose click toggles it, and a Today card a click acts
 * on, one not being edited, reordered, dragged, or blocked, are also read
 * with the pointer held down on them, where each has to change again from its
 * hovered look, under the same easing rules. The pointer moves off before it
 * is released, so the press clicks nothing.
 * Normally every probed property that changes, on the card or anything inside
 * it, has to be eased ({@link snaProFun}); under reduced motion none of them
 * may ease ({@link movProFun}), while the hover look still has to change.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to probe.
 * @param redMotBoo - Reduced Motion Boolean: Whether the page is emulating
 *                    reduced motion.
 *
 * @returns A promise that resolves with every hover feedback problem found.
 * @see {@link proLisArr}
 *
 * @example
 * ```ts
 * hovProFun(page, false) // => [] when every card responds
 * ```
 *
*/

async function hovProFun ( curPagObj : Page, redMotBoo : boolean ) : Promise< string[] > {


	const kinHanArr = await kinLisFun( curPagObj, HOV_TAR_STR, 3 ); // What: Kind Handle Array. Why: One reachable card of each kind is probed. How: This collects up to three of each kind to choose from.

	const proLisArr : string[] = []; // What: Problem List Array. Why: Every problem should be reported, not just the first. How: This collects them.


	for ( const kinCurArr of kinHanArr ) { // What: Kind Probe Loop. Why: Every kind of card has to respond to hover. How: This reads the first reachable one of each kind at rest and hovered.


		const tarCurObj = await firReaFun( kinCurArr ); // What: Target Current Object. Why: The kind is probed through the first sample the pointer reaches. How: This holds it, or null when none is reached.


		if ( !tarCurObj ) continue; // What: Unreached Kind Guard. Why: A kind the pointer can't reach can't be hovered. How: This moves on.



		const tarDesStr = await tarCurObj.evaluate( ( tarCurEle ) => `${ tarCurEle.tagName.toLowerCase() } "${ ( tarCurEle.textContent || '' ).trim().slice( 0, 30 ) }" (${ ( tarCurEle.getAttribute( 'class' ) || '' ).trim().slice( 0, 40 ) })` ); // What: Target Description String. Why: A problem should name the card a person would recognize. How: This joins its tag with the start of its text and its class list.
		const tarStiObj = await tarCurObj.evaluate( stiConFun, CON_SEL_STR ); // What: Target Still Object. Why: A card whose click does nothing may stay still, per the user's decision of 2026-11-18. How: This reads whether the card may skip its hover look.
		const resSnaArr = await resSnaFun( curPagObj, tarCurObj );            // What: Rest Snapshot Array. Why: The resting look is what hover is compared with. How: This records the card and everything inside it.



		const tarPoiObj = await tarCurObj.evaluate( ( tarCurEle, conSelStr ) => { // What: Target Point Object. Why: The pointer has to land on the card itself, clear of its rounded corners and of the controls inside it. How: This scans a grid across the card for a spot whose topmost element is inside the card but inside no control or actions area, falling back to its center.


			const tarRecObj = tarCurEle.getBoundingClientRect(); // What: Target Rect Object. Why: The grid spans the card's box. How: This reads it.


			for ( const ycoFraNum of [ 0.1, 0.5, 0.9, 0.3, 0.7 ] ) for ( const xcoFraNum of [ 0.5, 0.1, 0.9, 0.3, 0.7 ] ) { // What: Grid Scan Loop. Why: A card's free space sits in different places from card to card. How: This tries each fraction of its height and width in turn.


				const hitCurEle = document.elementFromPoint( tarRecObj.left + tarRecObj.width * xcoFraNum, tarRecObj.top + tarRecObj.height * ycoFraNum ); // What: Hit Current Element. Why: The pointer lands on whatever is topmost. How: This reads the element at the spot.


				if ( hitCurEle && tarCurEle.contains( hitCurEle ) && !hitCurEle.closest( `${ conSelStr }, [class*="carActDiv"]` ) ) { // What: Clear Spot Return. Why: A spot on the card but on no control hovers just the card. How: This returns the spot, measured from the card's corner.


					return { // What: Spot Object Return. Why: The hover needs a spot to aim at. How: This returns the spot as x and y offsets.


						x : tarRecObj.width * xcoFraNum, // What: Spot X Value. Why: The spot sits a fraction of the width across. How: This scales the card's width.
						y : tarRecObj.height * ycoFraNum // What: Spot Y Value. Why: The spot sits a fraction of the height down. How: This scales the card's height.


					};


				}


			}



			return { // What: Center Fallback Return. Why: A card covered in controls still has to be hovered somewhere. How: This returns its center.


				x : tarRecObj.width / 2, // What: Center X Value. Why: The center sits half the width across. How: This halves the card's width.
				y : tarRecObj.height / 2 // What: Center Y Value. Why: The center sits half the height down. How: This halves the card's height.


			};


		}, CON_SEL_STR ); // What: Control Selector Argument. Why: The page function can't read this file's constants. How: This hands it the selector that matches controls.


		await tarCurObj.hover( { force : true, position : tarPoiObj } ); // What: Target Hover Call. Why: Hover is the one interaction a card has. How: This moves the pointer onto the clear spot on the card.

		await tarCurObj.evaluate( aniFinFun ); // What: Hover Settle Call. Why: The hover look is read once it has eased in. How: This waits two frames, then for every finite animation on the element, inside it, and above it to end.


		const hovSnaArr = await tarCurObj.evaluate( snaEleFun, CON_PRO_ARR ); // What: Hover Snapshot Array. Why: The hovered look is compared with rest. How: This records it.


		if ( !tarStiObj.hovBoo && valSigFun( resSnaArr ) === valSigFun( hovSnaArr ) ) proLisArr.push( `${ tarDesStr } looks the same hovered` ); // What: Hover Check. Why: A hovered card has to respond, under reduced motion too. How: This records one that doesn't change.



		proLisArr.push( ...choProFun( redMotBoo, resSnaArr, hovSnaArr, CON_PRO_ARR, tarDesStr, 'when hovered' ) ); // What: Motion Change Check. Why: Each change a state causes should ease normally and switch at once under reduced motion. How: This records each property that changes against the expectation for the page's motion setting.


		const preLooBoo = await tarCurObj.evaluate( ( tarCurEle, preSelStr ) => tarCurEle.matches( preSelStr ), PRE_TAR_STR ); // What: Press Look Boolean. Why: A toggling header's and a Today card's press is feedback of its own, which no control probe reads. How: This checks the card against the pressable selector.


		if ( preLooBoo ) { // What: Card Press Branch. Why: The header and the card answer a press on their own space. How: This holds the pointer down where it hovers, reads the look, and releases off the card.


			await curPagObj.mouse.down(); // What: Pointer Down Call. Why: The pressed look shows only while the pointer is held. How: This presses on the spot already hovered.

			await tarCurObj.evaluate( aniFinFun ); // What: Press Settle Call. Why: The pressed look is read once it has eased in. How: This waits two frames, then for every finite animation on the element, inside it, and above it to end.


			const preSnaArr = await tarCurObj.evaluate( snaEleFun, CON_PRO_ARR ); // What: Press Snapshot Array. Why: The pressed look is compared with the hovered one. How: This records it.


			await parMovFun( curPagObj ); // What: Pointer Park Call. Why: A release on the card would count as a click. How: This moves the pointer to a clear spot first.

			await curPagObj.mouse.up(); // What: Pointer Up Call. Why: The next kind is probed with nothing held. How: This releases the pointer.


			if ( !tarStiObj.dowBoo && valSigFun( hovSnaArr ) === valSigFun( preSnaArr ) ) proLisArr.push( `${ tarDesStr } looks the same pressed` ); // What: Press Check. Why: A pressed card has to respond, under reduced motion too. How: This records one that doesn't change.



			proLisArr.push( ...choProFun( redMotBoo, hovSnaArr, preSnaArr, CON_PRO_ARR, tarDesStr, 'when pressed' ) ); // What: Press Motion Check. Why: The press eases normally and switches at once under reduced motion. How: This records each property that changes against the expectation.


		}


	}



	return proLisArr; // What: Problem List Return. Why: The test prints whatever was found. How: This hands back every problem collected.


}

// #endregion hovProFun



// #region togSetFun

/**
 * togSetFun = Toggle Settle Function
 *
 * @summary
 * Sets or removes a state attribute on an element the test holds a handle to,
 * then waits for the change's animations to finish, so the next read sees the
 * settled look.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param hanCurObj - Handle Current Object: {@link togCurObj}
 * @param attNamStr - Attribute Name String: The attribute to set.
 * @param attValStr - Attribute Value String: Its value, or null to remove it.
 *
 * @returns A promise that settles once the look has settled, with no value.
 *
 * @example
 * ```ts
 * await togSetFun(togCurObj, 'aria-pressed', 'true') // => Promise<void>
 * ```
 *
*/

async function togSetFun ( hanCurObj : ElementHandle< Element >, attNamStr : string, attValStr : string | null ) : Promise< void > {


	await attSetFun( hanCurObj, attNamStr, attValStr ); // What: Attribute Set Call. Why: The state is marked the way the app marks it. How: This writes or removes the attribute.

	await hanCurObj.evaluate( aniFinFun ); // What: Settle Call. Why: Any earlier look has to finish fading. How: This waits two frames, then for every finite animation on the element, inside it, and above it to end.


}

// #endregion togSetFun



// #region togProFun

/**
 * togProFun = Toggle Problems Function
 *
 * @summary
 * Flips the first reachable element of each kind listed in {@link
 * TOG_TAR_ARR} and returns a problem for each one that gives no feedback.
 * The pointer is parked, and each element is scrolled into view, marked off,
 * read, marked on, read again, marked off, and read a third time, every look
 * read once its motion has settled, then left as the page had it. An element
 * that looks the same off and on is a problem. Normally every probed property
 * that changes either way, on the element or anything inside it, has to be
 * eased ({@link snaProFun}); under reduced motion none of them may ease
 * ({@link movProFun}). A row that flips a rail's scroll attribute also reads
 * its two edge fade offsets, which only a transition naming them can ease,
 * and a row that flips the custom theme's dark state also reads the
 * placeholder color property its name field eases, and a row that flips a
 * disclosure's open state also reads its grid rows. A
 * kind with no reachable element in a state its row names is a problem too,
 * so the check can't pass by quietly losing one.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to probe.
 * @param staIdeStr - State Identifier String: The state's name, which each
 *                    row's states are checked against.
 * @param redMotBoo - Reduced Motion Boolean: Whether the page is emulating
 *                    reduced motion.
 *
 * @returns A promise that resolves with every toggle feedback problem found.
 * @see {@link proLisArr}
 *
 * @example
 * ```ts
 * togProFun(page, 'settings-phone', false) // => [] when every toggle eases
 * ```
 *
*/

async function togProFun ( curPagObj : Page, staIdeStr : string, redMotBoo : boolean ) : Promise< string[] > {


	const proLisArr : string[] = []; // What: Problem List Array. Why: Every problem should be reported, not just the first. How: This collects them.


	for ( const togTarObj of TOG_TAR_ARR ) { // What: Toggle Kind Loop. Why: Each kind of switched state a row names for this state has to show and ease. How: This flips the first reachable element of each such kind off, on, and off again.


		if ( !togTarObj.staArr.includes( staIdeStr ) ) continue; // What: State Guard. Why: A kind is probed only in the states its row names, since the same element can sit in another state where its look doesn't change. How: This skips the kind for any other state.



		const togCurObj = ( await kinLisFun( curPagObj, togTarObj.selStr, 1 ) ).flat()[ 0 ]; // What: Toggle Current Object. Why: One element stands for its kind. How: This takes the first reachable one, or undefined when none is.


		if ( !togCurObj ) { proLisArr.push( `${ togTarObj.selStr } has no reachable element` ); continue; } // What: Missing Kind Guard. Why: A kind with no reachable element, whether its class was renamed or its element is disabled, hidden, or off the page, would otherwise drop out without failing. How: This records a problem naming the selector, since the row names this state, and moves on.



		const oriValStr = await togCurObj.getAttribute( togTarObj.attStr ); // What: Original Value String. Why: The element is left as the page had it. How: This reads the attribute's value, or null when it's absent.
		const proNamArr = /^data-scroll-(start|end)-active$/.test( togTarObj.attStr ) ? EDG_PRO_ARR : togTarObj.attStr === 'data-theme-dark-active' ? PLA_PRO_ARR : togTarObj.attStr === 'data-collapse-open-active' ? COL_PRO_ARR : FOC_PRO_ARR;                                                                                                    // What: Property Name Array. Why: A rail's edge fades are custom properties that only its scroll attributes change, so only those rows read them. How: This picks the list with the fade offsets for a scroll attribute row, or the focus list for any other.
		const togDesStr = await togCurObj.evaluate( eleDesFun ); // What: Toggle Description String. Why: A problem should name the element a person would recognize. How: This describes it by tag and name.


		await togCurObj.evaluate( ( togCurEle ) => togCurEle.scrollIntoView( { block : 'center', inline : 'center' } ) ); // What: Toggle Scroll Call. Why: An element's look is read on screen. How: This scrolls it to the middle of its scrollers.

		await parMovFun( curPagObj ); // What: Pointer Park Call. Why: The state's look is read with nothing hovered. How: This moves the pointer to a clear spot.

		await togSetFun( togCurObj, togTarObj.attStr, togTarObj.inaStr ); // What: Off Set Call. Why: The state is read switching on from off. How: This marks it off and waits for the look to settle.


		const inaSnaArr = await togCurObj.evaluate( snaEleFun, proNamArr ); // What: Inactive Snapshot Array. Why: The off look is what the on look is compared with. How: This records the element and everything inside it.


		await togSetFun( togCurObj, togTarObj.attStr, togTarObj.actStr ); // What: On Set Call. Why: Switching the state on is the change checked first. How: This marks it on and waits for the look to ease in.


		const actSnaArr = await togCurObj.evaluate( snaEleFun, proNamArr ); // What: Active Snapshot Array. Why: The on look is compared with off both ways. How: This records it.


		await togSetFun( togCurObj, togTarObj.attStr, togTarObj.inaStr ); // What: Off Again Set Call. Why: Switching the state off has to ease too. How: This marks it off again and waits for the look to ease out.


		const retSnaArr = await togCurObj.evaluate( snaEleFun, proNamArr ); // What: Return Snapshot Array. Why: The look switched back off is compared with on. How: This records it.


		await togSetFun( togCurObj, togTarObj.attStr, oriValStr ); // What: Original Set Call. Why: The next element is read on the page as it was, so nothing should be caught mid-fade. How: This puts the attribute back as the page had it and waits.



		if ( valSigFun( inaSnaArr ) === valSigFun( actSnaArr ) ) proLisArr.push( `${ togDesStr } (${ togTarObj.attStr }) looks the same toggled on` ); // What: Toggle Check. Why: A switched state has to show. How: This records an element that doesn't change.



		proLisArr.push( ...choProFun( redMotBoo, inaSnaArr, actSnaArr, proNamArr, togDesStr, 'when toggled on' ), ...choProFun( redMotBoo, actSnaArr, retSnaArr, proNamArr, togDesStr, 'when toggled off' ) ); // What: Motion Change Check. Why: Each change a state causes should ease normally and switch at once under reduced motion. How: This records each property that changes against the expectation for the page's motion setting.


	}



	return proLisArr; // What: Problem List Return. Why: The test prints whatever was found. How: This hands back every problem collected.


}

// #endregion togProFun

// #endregion Helpers



// #region Module Init

test.describe.configure( { mode : 'parallel' } ); // What: Parallel Mode Call. Why: Each test opens its own state in its own page, so none depends on another, and run in sequence this file alone would set the pace of the whole suite. How: This lets the file's tests spread across the workers.


for ( const redMotBoo of [ false, true ] ) for ( const staRcdObj of FEE_STA_ARR ) { // What: State Test Loop. Why: Every state is checked with motion and again under reduced motion. How: This declares one test per state and motion setting.


	test( `${ staRcdObj.ideStr } gives each kind of control hover, press, and focus feedback, and each toggle its switch${ redMotBoo ? ', without motion under reduced motion' : '' }`, async ( { page : curPagObj } ) => { // What: Feedback Test. Why: Every interaction should visibly register, and still register without moving for someone who asked for less motion. How: This opens the state, blocks clicks, flips each toggle kind, probes each kind of control and hover card, and checks it finds no problems.


		// #region Probe Setup

		await preProFun( curPagObj, redMotBoo ); // What: Probe Prepare Call. Why: Probing needs a long timeout and, on the reduced-motion pass, the preference. How: This sets both before the page loads.

		await opeStaFun( curPagObj, staRcdObj ); // What: State Open Call. Why: The controls are probed with the state settled. How: This loads and settles it.

		await curPagObj.evaluate( cliBloFun ); // What: Click Block Call. Why: Pressing a control shouldn't run its action. How: This cancels every click from here on.

		// #endregion Probe Setup



		// #region Probe Runs

		const togProArr = await togProFun( curPagObj, staRcdObj.ideStr, redMotBoo );                                            // What: Toggle Problem Array. Why: Every switched state has to show and ease. How: This flips the toggles first, since probing the controls moves focus and the pointer, which can close what a toggle shows.
		const togOnlBoo = FEE_TOG_ARR.includes( staRcdObj.ideStr );                                                             // What: Toggle Only Boolean. Why: Some states can't take a control probe. How: This is true for a state FEE_TOG_ARR names.
		const feeResObj = togOnlBoo ? { notArr : [], proArr : [] } : await feeProFun( curPagObj, staRcdObj.ideStr, redMotBoo ); // What: Feedback Result Object. Why: Every kind of control has to respond. How: This probes them, collecting problems and notes, unless the state is probed for toggles alone.
		const hovProArr = togOnlBoo ? [] : await hovProFun( curPagObj, redMotBoo );                                             // What: Hover Problem Array. Why: The cards and rows that respond to hover are checked too. How: This probes them, unless the state is probed for toggles alone.

		// #endregion Probe Runs



		// #region Probe Reporting

		for ( const notCurStr of feeResObj.notArr ) test.info().annotations.push( { description : notCurStr, type : 'unreached' } ); // What: Note Record Loop. Why: A kind the pointer couldn't reach should be visible in the report without failing the test. How: This adds each note as an annotation.



		expect( [ ...togProArr, ...feeResObj.proArr, ...hovProArr ] ).toEqual( [] ); // What: No Feedback Problems Assertion. Why: The state passes only when every probe finds nothing. How: This compares the problems with an empty list, so a failure prints each one.

		// #endregion Probe Reporting


	} );


}



for ( const redMotBoo of [ false, true ] ) for ( const legPatStr of LEG_PAT_ARR ) { // What: Legal Page Test Loop. Why: The legal pages hold links of their own, and each has to respond with motion and again under reduced motion. How: This declares one test per page and motion setting.


	test( `${ legPatStr } gives each kind of link hover, press, and focus feedback${ redMotBoo ? ', without motion under reduced motion' : '' }`, async ( { page : curPagObj } ) => { // What: Legal Feedback Test. Why: Every interaction should visibly register on the static pages too, and still run without motion when asked. How: This opens the page and probes each kind of link on it.


		// #region Probe Setup

		await preProFun( curPagObj, redMotBoo ); // What: Probe Prepare Call. Why: Probing needs a long timeout and, on the reduced-motion pass, the preference. How: This sets both before the page loads.

		await opeLegFun( curPagObj, legPatStr, 1280 ); // What: Legal Open Call. Why: The links are probed with the page settled. How: This opens and settles it at a desktop width.

		await curPagObj.evaluate( cliBloFun ); // What: Click Block Call. Why: Pressing a link shouldn't navigate away mid-check. How: This cancels every click from here on.

		// #endregion Probe Setup



		const feeResObj = await feeProFun( curPagObj, legPatStr, redMotBoo ); // What: Feedback Result Object. Why: Every kind of link has to respond. How: This probes them, collecting problems and notes.



		// #region Probe Reporting

		for ( const notCurStr of feeResObj.notArr ) test.info().annotations.push( { description : notCurStr, type : 'unreached' } ); // What: Note Record Loop. Why: A kind the pointer couldn't reach should be visible in the report without failing the test. How: This adds each note as an annotation.



		expect( feeResObj.proArr ).toEqual( [] ); // What: No Feedback Problems Assertion. Why: The page passes only when the probe finds nothing. How: This compares the problems with an empty list, so a failure prints each one.

		// #endregion Probe Reporting


	} );


}

// #endregion Module Init


