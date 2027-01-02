


// #region Imports

import cssModObj from './mode.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in mode.module.css to its hashed module class.
import React     from 'react';             // What: React. Why: HelOveCom is built directly on React's own APIs. How: This is used directly (React.useCallback, for one) instead of importing individual named hooks.


import { badRecFun    } from './geometry.ts';         // What: Badge Rect Function. Why: Each highlighted target's badge is positioned against its own rect. How: This is called to place each badge, and again for each grouped target's badge anchor.
import { CHR_ROW_ARR  } from './geometry.ts';         // What: Chrome Row Array. Why: Each highlight is clipped against the always-on-top chrome this table lists. How: This is mapped to the chrome elements found on the current page.
import { claPadFun    } from './geometry.ts';         // What: Clamp Pad Function. Why: A highlight's padding must not spill past nearby app chrome. How: This is called once per highlighted target.
import { cliChrFun    } from './geometry.ts';         // What: Clip Chrome Function. Why: A highlight must not paint over fixed app chrome above it. How: This is called once per highlighted target.
import { cliHorFun    } from '../ui/target-rects.ts'; // What: Clip Horizontal Function. Why: A highlight inside a horizontal scroller must stop at the scroller's own visible edges. How: This is called once per matched element of a mulBoo item.
import { createPortal } from 'react-dom';             // What: Create Portal. Why: The dim layer, highlight spots, badges, and the open tip must render into <body> so they clamp to the viewport instead of being clipped by an ancestor's own overflow. How: This is called with HelOveCom's own JSX and document.body inside its return.
import { defPadFun    } from './geometry.ts';         // What: Default Pad Function. Why: A side with no recorded pad takes the flat pad margin. How: This is called wherever a pad falls back.
import { defRadFun    } from './geometry.ts';         // What: Default Radius Function. Why: A target with no measured shape takes the app's default radius. How: This is called inside resBoxFun when a rect has no measured shape.
import { detEdgFun    } from './geometry.ts';         // What: Detect Edge Function. Why: The tab bar's own clipped edge depends on its placement, so its side is detected from its rect. How: This is called for each chrome item whose side is 'auto'.
import { finTarFun    } from '../ui/target-rects.ts'; // What: Find Targets Function. Why: Each help item names its target by selector, which may match several elements. How: This is called once per help item.
import { HelTipCom    } from './tooltip.tsx';         // What: Help Tip Component. Why: A clicked badge reveals its own target's tip. How: This is rendered once for the open help item, given its target rect and item.
import { IcoBloCom    } from './icon-block.tsx';      // What: Icon Block Component. Why: The navigation help item's own bodEle renders each tab's real nav icon next to its label and description. How: This is rendered once per tab entry inside NAV_HEL_OBJ's own bodEle JSX.
import { isaTruFun    } from '../utils/guard.ts';     // What: Is-A Truthy Function. Why: The chrome matches drop their misses before being measured. How: This filters them so the rest read as real matches.
import { resTitFun    } from './catalog-item.ts';     // What: Resolve Title Function. Why: The badge's accessible name reads an item's title, which may be a function of its rect. How: This is called once per highlighted item.
import { rhyPixFun    } from '../utils/rhythm.ts';    // What: Rhythm Pixel Function. Why: Pixel layout math here needs the same step sizes the stylesheet uses. How: This returns a vertical rhythm step in pixels at the current root font size.
import { scrBehFun    } from '../utils/motion.ts';    // What: Scroll Behavior Function. Why: Script-driven scrolls here should jump instead of glide for a user who prefers reduced motion. How: This is called for a scroll's behavior.
import { shaRadFun    } from './geometry.ts';         // What: Shape Radius Function. Why: Each highlight cutout roughly matches its own target's border radius. How: This is called for each highlighted target that is a single element.
import { TAB_LAB_OBJ  } from '../constants.ts';       // What: Tab Label Object. Why: The navigation tip names each tab with the tab bar's own words. How: This is read by tab ID in the tip's body.
import { uniRecFun    } from '../ui/target-rects.ts'; // What: Union Rect Function. Why: A help item covering several elements highlights them as one box. How: This is called once per matched item that is not a mulBoo item.
import { useLeaMouFun } from '../ui/leave-mount.ts';  // What: Use Leave Mount Function. Why: The open help tip and the overlay itself each play a leave before they unmount. How: This is called twice, once to keep the last open tip mounted through its leave and once to keep the overlay mounted through its fade out.


import type { HelIteTyp } from './catalog-item.ts'; // What: Help Item Type. Why: The overlay renders its page's catalog items plus the shared nav and rail handle items. How: This types those items and HocProTyp's catalog.
import type { HelRecTyp } from './geometry.ts';     // What: Help Rect Type. Why: Every measured item is stored as one help rect. How: This types the rect map and resBoxFun's rect.
import type { ShaRadTyp } from './geometry.ts';     // What: Shape Radius Type. Why: resBoxFun resolves the corner radii. How: This types the radius pair in its return.

// #endregion Imports



/**
 * mode.tsx = Mode
 *
 * @summary
 * On-demand "help mode": a per-page toggle that, once on, simultaneously
 * highlights every tagged element on the current page with a small
 * corner badge; clicking a badge reveals that element's tip (title plus
 * body, no "Step N of N" / "Skip" / "Back" / "Next"; see
 * onboarding/tour-runner.tsx for that, a genuinely different engine).
 * Deliberately not built on top of GuiTouCom, since that engine is
 * sequential/single-spotlight and its dimming trick (one element's own
 * box-shadow spread darkening everything outside it) does not compose
 * for "many holes at once". This instead paints a single SVG mask (a
 * full-viewport white rect, plus one black rounded-rect per highlighted
 * target) so arbitrarily many cutouts coexist in one dim layer, each
 * shaped to roughly match its own target's own border-radius rather
 * than always being a plain square. What does carry over from the tour
 * is reusing its exact coach visual language (.coaCarDiv and its arrow)
 * for the tip itself, per the design conversation this was built from;
 * the only difference is the tip's own content (no nav chrome) and how
 * it is triggered (click a badge, not "the current tour step").
 *
 * Ownership: the on/off boolean arrives as the actModBoo prop, and
 * onCloAllFun asks the parent to turn it off, deliberately not a global bus
 * like emlTouObj.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const NAV_TAB_ARR = [ // What: Nav Tab Array. Why: The shared nav tip describes each of the 5 tabs in the same icon/label/description form. How: NAV_HEL_OBJ's own bodEle maps every row to one IcoBloCom block.


	{ // What: Today Tab Row. Why: This describes the Today tab inside the shared nav tip. How: The map below renders its icon, label, and description.


		icoStr : 'today', // What: Icon String. Why: Each row needs the tab icon the nav tip shows beside its label. How: This is the tab's ID, which names its icon and its label.

		desStr : 'This is the main page of the app and contains your auto-generated daily todo list.' // What: Description String. Why: Each tab needs the sentence the nav tip gives about it. How: This is that sentence, shown beside the tab's icon and label.


	},

	{ // What: Pickers Tab Row. Why: This describes the Pickers tab inside the shared nav tip. How: The map below renders its icon, label, and description.


		icoStr : 'picker', // What: Icon String. Why: Each row needs the tab icon the nav tip shows beside its label. How: This is the tab's ID, which names its icon and its label.

		desStr : 'This is where you can manually run a picker to generate a task and then push it to the Today page’s todo list. This is also where you can create new pickers and their items.' // What: Description String. Why: Each tab needs the sentence the nav tip gives about it. How: This is that sentence, shown beside the tab's icon and label.


	},

	{ // What: Stats Tab Row. Why: This describes the Stats tab inside the shared nav tip. How: The map below renders its icon, label, and description.


		icoStr : 'stats', // What: Icon String. Why: Each row needs the tab icon the nav tip shows beside its label. How: This is the tab's ID, which names its icon and its label.

		desStr : 'This is where you can view all of the statistics for everything that you have created. That includes conditionals, reminder items, pickers, and picker items. You can see how many times an item has been picked, items’ pick frequency, and much more.' // What: Description String. Why: Each tab needs the sentence the nav tip gives about it. How: This is that sentence, shown beside the tab's icon and label.


	},

	{ // What: Data Tab Row. Why: This describes the Data tab inside the shared nav tip. How: The map below renders its icon, label, and description.


		icoStr : 'data', // What: Icon String. Why: Each row needs the tab icon the nav tip shows beside its label. How: This is the tab's ID, which names its icon and its label.

		desStr : 'This is where you can view and edit everything that you have created. You can also create new conditionals, new reminder items, and new picker items.' // What: Description String. Why: Each tab needs the sentence the nav tip gives about it. How: This is that sentence, shown beside the tab's icon and label.


	},

	{ // What: Settings Tab Row. Why: This describes the Settings tab inside the shared nav tip. How: The map below renders its icon, label, and description.


		icoStr : 'settings', // What: Icon String. Why: Each row needs the tab icon the nav tip shows beside its label. How: This is the tab's ID, which names its icon and its label.

		desStr : 'This is where you can customize the app, adjust the Daily Generator, edit which holidays are observed, control your data, install the app, get app information, and view legal documents.' // What: Description String. Why: Each tab needs the sentence the nav tip gives about it. How: This is that sentence, shown beside the tab's icon and label.


	}


];



// #region NAV_HEL_OBJ

/**
 * NAV_HEL_OBJ = Nav Help Object
 *
 * @summary
 * Always included ahead of whatever page-specific items are passed into
 * HelOveCom, since every page shares the same bottom, side, or top nav, and it
 * was flagged as a real point of user confusion (icon-only on mobile, no
 * label) worth explaining everywhere rather than something each page's own
 * catalog has to remember to add. One shared badge/tip covers the whole bar
 * rather than one per button, the same reasoning behind clustering e.g. a
 * card's "Re-Roll", "Skip", and "Edit" buttons under one badge.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const NAV_HEL_OBJ : HelIteTyp = { // What: Nav Help Object. Why: Every page shares the same nav, so its own help item is defined once here. How: HelOveCom prepends this ahead of every page's own catalog.


	absStr    : ':is([data-placement="side"], [data-placement="top"]) > [data-element-name-hook~="appTabNav"]', // What: Always-Below-Selector String. Why: On 'side' placement the target can span most of the viewport's height, and on 'top' the fits-below check can flip to above on a short viewport and cover the navbar entirely. How: HelOveCom sets alwBelBoo whenever this selector matches, so plaTipFun always places the tip below.
	ideStr    : '__nav',                                                                                        // What: Identifier String. Why: This is the item's own unique key. How: HelOveCom compares it against its own open-ID state to track which tip is open.
	mtwBoo    : true,                                                                                           // What: Match-Target-Width Boolean. Why: This tip's own content grew to several paragraphs, and the usual fixed tip width read too cramped. How: HelTipCom sizes the tip to the width mwsStr measures.
	mwsStr    : '[data-element-name-hook~="appTabNav"]',                                                        // What: Match-Width-Selector String. Why: The tip should be as wide as the navbar itself. How: HelOveCom measures this element's own width on 'bottom' placement.
	padYcoNum : 7,                                                                                              // What: Pad Y-Coordinate Number. Why: The highlight should sit flush with the tab bar's own outer edge on 'bottom' placement. How: This overrides the flat vertical pad.
	scrBoo    : true,                                                                                           // What: Scroll Boolean. Why: On 'side' placement the target can span most of the viewport's own height. How: HelTipCom caps the body to the room plaTipFun found and scrolls past it.
	selStr    : '[data-tab-button-key]',                                                                        // What: Selector String. Why: Every nav button shares one badge and one tip. How: finTarFun matches all five tab buttons, which HelOveCom unions into one highlight.
	titStr    : 'Navigation',                                                                                   // What: Title String. Why: This is the tip's own heading text. How: HelTipCom renders it as the tip's title.

	bodEle : ( // What: Body Element. Why: This is NAV_HEL_OBJ's own tip content, one block per tab. How: This maps NAV_TAB_ARR, rendering each tab's nav icon through IcoBloCom.


		<>{ /* What: Nav Tip Fragment. Why: The tip body is several sibling blocks with no wrapper of its own. How: This groups one IcoBloCom per NAV_TAB_ARR row. */ }


			{ NAV_TAB_ARR.map( ( curTabObj ) => ( // What: Tab Row Map. Why: Each tab row renders the same icon/label/description block. How: This maps every NAV_TAB_ARR row to an IcoBloCom block.


				<IcoBloCom
					key={ curTabObj.icoStr }

					bloDesStr={ curTabObj.desStr }
					bloLabStr={ TAB_LAB_OBJ[ curTabObj.icoStr ] } // What: Block Label String. Why: The tab's name has to match the tab bar's own label, and each row's icon name is its tab's ID. How: This reads the shared tab label table by that icon name.
					icoNamStr={ curTabObj.icoStr }
				/> // What: Icon Block Component. Why: Each tab gets its own icon, name, and description block inside the shared nav tip. How: This renders curTabObj's own icon, label, and description.


			))}


		</>


	),

	shaStr : ( padWidNum, padHeiNum ) => { // What: Shape String. Why: A multi-element union like the nav bar has no single source element's own border-radius to read. How: This computes a true-pill radius only once the box is meaningfully elongated, matching 'bottom'/'top' placement but not 'side'.


		const shoPilNum = Math.min( padWidNum, padHeiNum );                                // What: Short Pill Number. Why: The elongation check and the pill radius itself both need to know which dimension is smaller. How: This takes the smaller of padWidNum/padHeiNum.
		const lonPilNum = Math.max( padWidNum, padHeiNum );                                // What: Long Pill Number. Why: The elongation check needs the larger dimension to compare against shoPilNum. How: This takes the larger of padWidNum/padHeiNum.
		const radPilNum = lonPilNum / shoPilNum >= 2 ? shoPilNum / 2 : rhyPixFun( 'm01' ); // What: Radius Pill Number. Why: Only a box at least twice as long as it is short reads correctly as a true pill; a nearly-square union (the 'side' stack) would otherwise round into a circle/oval. How: This picks half of shoPilNum once elongated enough, otherwise the app's own default radius. // Vertical Rhythm Base Minus 1 = 11px



		return { radXcoNum : radPilNum, radYcoNum : radPilNum }; // What: Pill Radius Return. Why: The caller needs both radii in the same { radXcoNum, radYcoNum } shape every other shape source in this file already returns. How: This returns radPilNum for both axes, since a pill radius is always equal on both.


	}


};

// #endregion NAV_HEL_OBJ



// #region RAI_HAN_OBJ

/**
 * RAI_HAN_OBJ = Rail Handle Object
 *
 * @summary
 * The rail's own pull handle is only displayed (it is hidden elsewhere,
 * which finTarFun's own width/height check filters out) on 'side' tab-bar
 * placement's narrow/drawer breakpoint, so this naturally shows up
 * only there without needing its own placement check the way
 * NAV_HEL_OBJ's absStr does. This gets its own separate item (not folded into
 * NAV_HEL_OBJ) since it is a single real button with a single description, not
 * one of the 5 nav tabs.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const RAI_HAN_OBJ : HelIteTyp = { // What: Rail Handle Object. Why: The side rail's own pull handle needs its own help item on every page. How: HelOveCom prepends this ahead of every page's own catalog, right after NAV_HEL_OBJ.


	ideStr : '__railHandle',                          // What: Identifier String. Why: This is the item's own unique key. How: HelOveCom compares it against its own open-ID state to track which tip is open.
	selStr : '[data-element-name-hook~="raiHanBut"]', // What: Selector String. Why: The handle is a single real button. How: finTarFun matches it only while the drawer breakpoint renders it.
	titStr : 'Sidebar Toggle',                        // What: Title String. Why: This is the tip's own heading text. How: HelTipCom renders it as the tip's title.

	bodEle : <>This button will open the app’s navigation, allowing you to navigate to the app’s other pages.</> // What: Body Element. Why: This is the tip's own explanatory text. How: HelTipCom renders it as the tip's body.


};

// #endregion RAI_HAN_OBJ

// #endregion Constants



// #region Helpers

// #region resBoxFun

/**
 * resBoxFun = Resolve Box Function
 *
 * @summary
 * Resolves the corner radii and the padded box one measured highlight is
 * drawn with. A rect with no measured shape (a multi-element
 * union) takes the app's default radius, and a side with no surviving pad
 * takes the flat pad margin, so the mask cutout and the rendered spot
 * always draw the same box.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curRecObj - Current Rect Object: The measured help rect to draw.
 *
 * @returns { boxHeiNum, boxLefNum, boxTopNum, boxWidNum, radXcoNum, radYcoNum
 *          }, each in pixels.
 *
 * @example
 * ```ts
 * resBoxFun(curRecObj) // => { boxHeiNum : 40.6, ..., radYcoNum : 11 }
 * ```
 *
*/

const resBoxFun = ( curRecObj : HelRecTyp ) : ShaRadTyp & { boxHeiNum : number, boxLefNum : number, boxTopNum : number, boxWidNum : number } => { // What: Resolve Box Function. Why: The mask cutout and the highlight spot must draw each target with the same radii and padding. How: This reads the rect's own shape and pads, falling back to the default radius and the flat pad margin.


	const { radXcoNum, radYcoNum } = curRecObj.shaObj || defRadFun(); // What: Radius X-Coordinate Number. Why: A multi-element union with no single shape falls back to the app's own default radius. How: This reads curRecObj's own shape's horizontal radius, or the default's. // What: Radius Y-Coordinate Number. Why: The vertical radius follows the same fallback. How: This reads the shape's vertical radius, or the default's.

	const padBotNum = curRecObj.padBotNum ?? defPadFun(); // What: Pad Bottom Number. Why: The box extends below the target by this pad. How: This reads curRecObj's own padBotNum, falling back to the flat default.
	const padLefNum = curRecObj.padLefNum ?? defPadFun(); // What: Pad Left Number. Why: A clipped side keeps only the pad that survived. How: This reads curRecObj's own padLefNum, falling back to the flat default.
	const padRigNum = curRecObj.padRigNum ?? defPadFun(); // What: Pad Right Number. Why: A clipped side keeps only the pad that survived. How: This reads curRecObj's own padRigNum, falling back to the flat default.
	const padTopNum = curRecObj.padTopNum ?? defPadFun(); // What: Pad Top Number. Why: The box extends above the target by this pad. How: This reads curRecObj's own padTopNum, falling back to the flat default.



	return { // What: Resolved Box Return. Why: The mask cutout and the highlight spot take their radii and padded box from this one result. How: This returns the radii above and the target's box grown by each side's pad.


		radXcoNum, // What: Radius X-Coordinate Number. Why: The cutout and spot round their horizontal corners by this. How: This is the shape's own value or the default.
		radYcoNum, // What: Radius Y-Coordinate Number. Why: The cutout and spot round their vertical corners by this. How: This is the shape's own value or the default.

		boxHeiNum : curRecObj.height + padTopNum + padBotNum, // What: Box Height Number. Why: The box spans the target plus its top and bottom pads. How: This adds both onto curRecObj's own height.
		boxLefNum : curRecObj.left - padLefNum,               // What: Box Left Number. Why: The box starts left of the target by its left pad. How: This subtracts padLefNum from curRecObj's own left.
		boxTopNum : curRecObj.top - padTopNum,                // What: Box Top Number. Why: The box starts above the target by its top pad. How: This subtracts padTopNum from curRecObj's own top.
		boxWidNum : curRecObj.width + padLefNum + padRigNum   // What: Box Width Number. Why: The box spans the target plus its left and right pads. How: This adds both onto curRecObj's own width.


	};


};

// #endregion resBoxFun

// #endregion Helpers



// #region Components

type HocProTyp = { actModBoo : boolean, helIteArr : HelIteTyp[], onCloAllFun : () => void }; // What: Help-Overlay-Component Props Type. Why: The overlay highlights its page's catalog items while help mode is on and turns itself off. How: This types HelOveCom's props.

// #region HelOveCom

/**
 * HelOveCom = Help Overlay Component
 *
 * @summary
 * helIteArr is [{ bodEle, ideStr, selStr, titStr, ... }], where selStr follows
 * the guided tour's own comma-fallback convention and can match several
 * elements at once, the same way a tour step's selStr can; the whole group
 * shares one badge and one tip, positioned off their combined union (unless
 * the item sets mulBoo, which gives each element its own badge), the same
 * "union of matched elements" idea {@link uniRecFun} uses. onCloAllFun fires
 * when the user asks to leave help mode entirely (Escape with no tip open, or
 * a second Escape after one closes), since the parent is the one that actually
 * flips its own active state back off in response.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actModBoo   - Active Mode Boolean: Whether help mode is
 *                            currently on for this page.
 * @param props.helIteArr   - Help Item Array: The page-specific catalog of
 *                            help items; {@link NAV_HEL_OBJ} and {@link
 *                            RAI_HAN_OBJ} are always prepended ahead of these.
 * @param props.onCloAllFun - On Close All Function: Called once help mode
 *                            itself should close entirely, as opposed to just
 *                            closing one open tip.
 *
 * @returns The whole overlay (dim layer, highlight spots, badges, and at most
 *          one open tip), portaled to document.body, or null once help mode is
 *          off and its fade out has ended.
 *
 * @example
 * ```tsx
 * HelOveCom({ actModBoo, helIteArr, onCloAllFun }) // => <HelOveCom />
 * ```
 *
*/

function HelOveCom ( { actModBoo, helIteArr, onCloAllFun } : HocProTyp ) : React.JSX.Element | null {


	// #region Overlay State Setup

	const allIteArr = React.useMemo( () => [ NAV_HEL_OBJ, RAI_HAN_OBJ, ...helIteArr ], [ helIteArr ] ); // What: All Items Array And Memo. Why: The nav item and rail handle item are shared by every page, ahead of whatever page-specific items the caller passed. How: This concatenates the 2 shared items ahead of helIteArr, recomputed only when helIteArr itself changes.

	const [ recMapObj, setRecMapObj ] = React.useState< Record< string, HelRecTyp > >( {} );                                               // What: Rect Map Object And Setter. Why: Every tagged element's own current rect (keyed by its own catalog ID) drives the whole rendered overlay. How: This starts empty and is written wholesale by meaTarFun below on every animation frame while actModBoo.
	const [ opeIdeStr, setOpeIdeStr ] = React.useState< string | null >( null );                                                           // What: Open Identifier String And Setter. Why: At most one tip can be open at a time, tracked by its own (possibly mulBoo-suffixed) ID. How: This starts null (no tip open) and is toggled by a badge's own onClick below.
	const [ togRecObj, setTogRecObj ] = React.useState< { height : number, left : number, top : number, width : number } | null >( null ); // What: Toggle Rect Object And Setter. Why: The page's own help toggle button needs a mask cutout too, even though it is never one of allIteArr. How: This is written by meaTarFun below whenever the helTogBut hooked button is found on the page.

	// #endregion Overlay State Setup



	// #region Rect Tracking

	const meaTarFun = React.useCallback( () => { // What: Measure Target Function. Why: Every tagged element's own rect must be recomputed every frame while active, to stay correct under scrolling/reflow, and also right after a click that could have changed the DOM. How: This rebuilds the whole rect map from scratch and writes it via setRecMapObj.


		const nexMapObj : Record< string, HelRecTyp > = {}; // What: Next Map Object. Why: The whole rect map is rebuilt from scratch every call rather than patched incrementally. How: This starts empty and is filled in by the loops below before being committed via setRecMapObj.



		// #region Chrome Collection

		const chrMatArr = CHR_ROW_ARR // What: Chrome Match Array. Why: Only chrome that actually exists on the current page (e.g. the Settings rail only on Settings) should ever be clipped against. How: This looks each selector up once per frame and drops any that found nothing.
			.map( ( { selStr : chrSelStr, sidStr : chrSidStr } ) => { // What: Chrome Lookup Callback. Why: Each chrome selector needs its own live element found before it can be measured. How: This queries chrSelStr once and wraps the result with its own selector and side, or null when nothing matched.


				const chrDomEle = document.querySelector< HTMLElement >( chrSelStr ); // What: Chrome DOM Element. Why: The chrome item's own live element is what later gets measured and compared against targets. How: This queries chrSelStr once.



				return chrDomEle ? { chrDomEle, chrSelStr, chrSidStr } : null; // What: Chrome Match Return. Why: A selector that matched nothing must drop out in the filter below. How: This returns the wrapped match, or null.


			} )
			.filter( isaTruFun ); // What: Missing Chrome Filter. Why: Chrome absent from this page must never be clipped against. How: This drops every null from the map above.



		const chrIteArr = chrMatArr // What: Chrome Item Array. Why: cliChrFun needs each chrome item's own real rect and resolved side, not just its selector. How: This measures every matched chrome element and resolves 'auto' via detEdgFun, since only the tab bar's own placement varies at runtime.
			.map( ( { chrDomEle, chrSelStr, chrSidStr } ) => { // What: Chrome Measure Callback. Why: Each matched chrome element needs its own live rect and a concrete side. How: This measures chrDomEle and resolves an 'auto' side from that rect.


				const chrRecObj = chrDomEle.getBoundingClientRect(); // What: Chrome Rect Object. Why: Both the side detection and every later clip read this chrome item's own real rect. How: This reads chrDomEle's own bounding rect.



				return { // What: Chrome Item Return. Why: cliChrFun reads every one of these fields per chrome item. How: This carries the element, rect, and selector through, resolving the side.


					chrDomEle, // What: Chrome DOM Element. Why: cliChrFun checks whether a target sits inside this element. How: This passes the matched element through unchanged.
					chrRecObj, // What: Chrome Rect Object. Why: cliChrFun clips targets against this rect. How: This passes the rect measured above.
					chrSelStr, // What: Chrome Selector String. Why: cliChrFun looks this selector up in CHR_PRI_OBJ. How: This passes the selector through unchanged.

					chrSidStr : chrSidStr === 'auto' ? detEdgFun( chrRecObj ) : chrSidStr // What: Chrome Side String. Why: Only the tab bar's own side varies at runtime. How: This resolves 'auto' via detEdgFun, otherwise keeps the fixed side.


				};


			} )
			.filter( ( chrIteObj ) => chrIteObj.chrSidStr ); // What: Sided Chrome Filter. Why: A chrome item with no resolved side has no direction to clip in. How: This keeps only items whose own chrSidStr is set.

		// #endregion Chrome Collection



		allIteArr.forEach( ( curIteObj ) => { // What: Item Rect Loop. Why: Every catalog item's own current rect must be measured fresh this frame. How: This walks allIteArr, branching on mulBoo/feoBoo before falling through to the ordinary single-union case.


			// #region Target Lookup

			let tarEleArr = finTarFun( curIteObj.selStr ); // What: Target Element Array. Why: A catalog item's own selector might currently match nothing at all (e.g. a conditional row that is not rendered right now). How: This runs curIteObj's own selStr through finTarFun.


			if ( !tarEleArr.length ) return; // What: No Match Guard. Why: An item with no currently-matched elements has nothing to highlight this frame. How: This skips the rest of this iteration once tarEleArr is empty.

			// #endregion Target Lookup



			// #region Item Padding

			const padHorNum = curIteObj.padXcoNum ?? defPadFun(); // What: Pad Horizontal Number. Why: Both branches below pad this item by its own horizontal override. How: This reads curIteObj's own padXcoNum override, or the flat default.
			const padVerNum = curIteObj.padYcoNum ?? defPadFun(); // What: Pad Vertical Number. Why: Both branches below pad this item by its own vertical override. How: This reads curIteObj's own padYcoNum override, or the flat default.

			// #endregion Item Padding



			if ( curIteObj.mulBoo ) { // What: Per Element Branch. Why: Some items (every group's own "Log" button, say) need one badge per matched element instead of unioning them into one. How: This gives each matched element its own synthesized sub-ID and its own independently-clipped rect.


				tarEleArr.forEach( ( curTarEle, curIndNum ) => { // What: Per Element Loop. Why: Every one of this item's own matched elements needs its own rect computed and stored under its own sub-ID. How: This walks tarEleArr, writing one nexMapObj entry per element.


					// #region Element Clipping

					let tarRecObj = cliHorFun( curTarEle.getBoundingClientRect(), curTarEle ); // What: Target Rect Object. Why: A target scrolled past the edge of a horizontally scrollable row (e.g. a picker tab) must not draw a bogus highlight. How: This runs curTarEle's own bounding rect through cliHorFun.


					if ( !tarRecObj ) return; // What: Fully Clipped Guard. Why: An element clipped away entirely has nothing to highlight. How: This skips this element once cliHorFun returned null.



					tarRecObj = cliChrFun( tarRecObj, chrIteArr, [ curTarEle ] ); // What: Chrome Clipped Rect. Why: This one element must also stay clear of any chrome it is not itself part of. How: This runs tarRecObj back through cliChrFun, exempting only the chrome curTarEle is a member of.



					if ( !tarRecObj ) return; // What: Fully Clipped Guard. Why: An element clipped away by chrome has nothing to highlight. How: This skips this element once cliChrFun returned null.

					// #endregion Element Clipping



					// #region Element Measurements

					const eleWidNum = tarRecObj.right - tarRecObj.left; // What: Element Width Number. Why: The shape/pad math below both need this element's own final width. How: This subtracts tarRecObj's own left from its right.
					const eleHeiNum = tarRecObj.bottom - tarRecObj.top; // What: Element Height Number. Why: The shape/pad math below both need this element's own final height. How: This subtracts tarRecObj's own top from its bottom.


					if ( !Number.isFinite( eleWidNum ) || !Number.isFinite( eleHeiNum ) ) return; // What: Finite Guard. Why: A degenerate rect must never reach the SVG mask below as an Infinity-valued rect. How: This skips this element once either dimension is not a finite number.



					const shaRadObj = shaRadFun( curTarEle, eleWidNum + defPadFun() * 2, eleHeiNum + defPadFun() * 2, typeof curIteObj.shaStr === 'string' ? curIteObj.shaStr : undefined ); // What: Shape Radius Object. Why: Each mulBoo instance reads its own border-radius independently. How: This calls shaRadFun with curTarEle's own padded box size, passing shaStr only when it's a string, since a shape function is only used for unions.

					// #endregion Element Measurements



					// #region Sub Entry Write

					const curLabStr = curIteObj.labStr // What: Current Label String. Why: A mulBoo row's own title can read from its own name or label rather than one generic title shared by every instance. How: This reads text (or an input's own value, for a row currently open/editing) from within curTarEle only, when curIteObj.labStr is set.
						? ( curTarEle.querySelector( curIteObj.labStr )?.textContent || curTarEle.querySelector< HTMLInputElement >( curIteObj.labStr )?.value ) // What: Live Label Read. Why: A row's own name is its text, or an input's value while it is being edited. How: This queries labStr inside curTarEle and reads either.
						: undefined; // What: No Label Fallback. Why: An item without labStr has no per-row name. How: This leaves the label undefined.

					const padSurObj = claPadFun( tarRecObj, padHorNum, padVerNum, chrIteArr, [ curTarEle ] ); // What: Pad Surviving Object. Why: This element's own surviving per-side padding must be computed the same way as the ordinary single-union case below. How: This calls claPadFun with padHorNum and padVerNum, resolved above.


					nexMapObj[ `${ curIteObj.ideStr }::${ curIndNum }` ] = { // What: Sub Identifier Map Write. Why: Each mulBoo instance is stored under its own synthesized sub-ID, all sharing the parent item's own titStr/bodEle when opened. How: This writes the merged rect/shape/pad/label into nexMapObj.


						...tarRecObj, // What: Clipped Rect Spread. Why: The entry starts from this element's own clipped edges. How: This spreads tarRecObj's own top/left/right/bottom in first.

						height : eleHeiNum, // What: Height Value. Why: The mask and spot size themselves from this. How: This is the element's own final height.
						labStr : curLabStr, // What: Label String. Why: A function titStr reads this element's own live name back out. How: This is the label resolved above, or undefined.
						shaObj : shaRadObj, // What: Shape Object. Why: The mask and spot round their corners from this. How: This is the radius pair shaRadFun returned.
						width  : eleWidNum, // What: Width Value. Why: The mask and spot size themselves from this. How: This is the element's own final width.

						...padSurObj // What: Pad Surviving Spread. Why: The mask, spot, and badge read each side's own surviving pad. How: This spreads claPadFun's own four pad fields in last, none of which overlap the keys above.


					};

					// #endregion Sub Entry Write


				} );



				return; // What: Per Element Return. Why: A mulBoo item is fully handled by the loop above; it must never also fall through to the ordinary single-union branch below. How: This exits the outer forEach's own callback for this item.


			}



			// #region Union And Clipping

			if ( curIteObj.feoBoo ) tarEleArr = tarEleArr.slice( 0, 1 ); // What: First Only Slice. Why: Some selectors match one entry per section (one per-group card, say), where CSS's own :first-of-type cannot express "first anywhere on the page". How: This keeps only the first document-order match when curIteObj.feoBoo is set.



			let tarRecObj = uniRecFun( tarEleArr ); // What: Target Rect Object. Why: The ordinary case unions every remaining matched element into one combined rect. How: This runs tarEleArr through uniRecFun.


			if ( !Number.isFinite( tarRecObj.width ) || !Number.isFinite( tarRecObj.height ) ) return; // What: Finite Guard. Why: Every matched element can still end up fully clipped away by uniRecFun's own horizontal-scroll clipping. How: This skips this item once either dimension is not a finite number, the same "no badge this frame" outcome as finding zero elements at all.



			const cliRecObj = cliChrFun( tarRecObj, chrIteArr, tarEleArr ); // What: Clipped Rect Object. Why: The unioned rect must also stay clear of any chrome it is not itself part of. How: This runs tarRecObj through cliChrFun, exempting only the chrome tarEleArr is a member of.


			if ( !cliRecObj ) return; // What: Fully Clipped Guard. Why: An item clipped away by chrome entirely has nothing to highlight this frame. How: This skips this item once cliChrFun returned null.



			tarRecObj = { // What: Finalized Rect Object. Why: Every later step in this branch needs the clipped rect's own derived width/height alongside its edges. How: This spreads cliRecObj and adds width/height back on.


				...cliRecObj, // What: Clipped Rect Spread. Why: The finalized rect starts from the chrome-clipped edges. How: This spreads cliRecObj's own top/left/right/bottom in first.

				height : cliRecObj.bottom - cliRecObj.top, // What: Height Value. Why: Later steps size the highlight from this. How: This subtracts the clipped top from the clipped bottom.
				width  : cliRecObj.right - cliRecObj.left  // What: Width Value. Why: Later steps size the highlight from this. How: This subtracts the clipped left from the clipped right.


			};

			// #endregion Union And Clipping



			// #region Highlight Sizing

			const shaRadObj = typeof curIteObj.shaStr === 'function' // What: Shape Radius Object. Why: A multi-element union like the nav bar has no single source element's own border-radius to read, so its own shape function (passed the box's own padded dimensions) computes a radius directly instead. How: This calls curIteObj.shaStr when it is a function; otherwise a single-element union still reads a real border-radius via shaRadFun, and anything wider falls back to no shape at all.
				? curIteObj.shaStr( tarRecObj.width + padHorNum * 2, tarRecObj.height + padVerNum * 2 )                                // What: Shape Function Call. Why: A multi-element union computes its own radius from the padded box size. How: This calls curIteObj.shaStr with the padded width and height.
				: tarEleArr.length === 1                                                                                               // What: Single Element Check. Why: Only a single element has one real border-radius to read. How: This checks tarEleArr's own length.
				? shaRadFun( tarEleArr[ 0 ], tarRecObj.width + defPadFun() * 2, tarRecObj.height + defPadFun() * 2, curIteObj.shaStr ) // What: Element Radius Read. Why: A single element's own rounding should carry over to its highlight. How: This calls shaRadFun with the padded box size.
				: null; // What: No Shape Fallback. Why: A wider union has no one radius to reuse. How: This leaves the shape null so the default radius applies.

			const matWidEle = curIteObj.mwsStr ? document.querySelector( curIteObj.mwsStr ) : null; // What: Match Width Element. Why: mwsStr sizes the open tip to a different element's own width than whatever is highlighted, e.g. the nav tip's own .appTabNav container. How: This looks mwsStr up directly, independent of tarEleArr.

			const tipWidNum = matWidEle && matWidEle.matches( '[data-placement="bottom"] > [data-element-name-hook~="appTabNav"]' ) // What: Tip Width Number. Why: "As wide as the navbar itself" is only sane on 'bottom' placement, where the container really is a reasonably-sized pill; 'top'/'side' would either run off-screen or force the tip's own text into an extremely tall narrow column. How: This reads matWidEle's own real width only while it sits directly under a [data-placement="bottom"] parent, otherwise leaves this undefined.
				? matWidEle.getBoundingClientRect().width // What: Navbar Width Read. Why: On 'bottom' placement the tip matches the navbar's own width. How: This reads matWidEle's own current width.
				: undefined;                              // What: No Width Fallback. Why: Other placements keep the usual fixed tip width. How: This leaves the width undefined.

			const alwBelBoo = curIteObj.absStr ? !!document.querySelector( curIteObj.absStr ) : false; // What: Always Below Boolean. Why: Only a page/placement where absStr's own target actually exists (e.g. the nav on side placement) should skip the normal above/below choice. How: This checks whether absStr currently matches anything at all.
			const padSurObj = claPadFun( tarRecObj, padHorNum, padVerNum, chrIteArr, tarEleArr );      // What: Pad Surviving Object. Why: This item's own surviving per-side padding must be computed the same way as the mulBoo branch above. How: This calls claPadFun with the same padHorNum/padVerNum already resolved above.

			// #endregion Highlight Sizing



			nexMapObj[ curIteObj.ideStr ] = { // What: Item Map Write. Why: The rendered overlay reads this exact merged shape back for its own mask cutout, highlight spot, badge, and (once opened) its own tip. How: This writes the finalized rect plus every derived field into nexMapObj.


				...tarRecObj, // What: Finalized Rect Spread. Why: The entry starts from this item's own finalized edges and size. How: This spreads tarRecObj in first.

				alwBelBoo : alwBelBoo, // What: Always Below Boolean. Why: plaTipFun skips its above/below choice when this is set. How: This is the absStr check resolved above.
				shaObj    : shaRadObj, // What: Shape Object. Why: The mask and spot round their corners from this. How: This is the radius pair resolved above.
				tipWidNum : tipWidNum, // What: Tip Width Number. Why: HelTipCom sizes a mtwBoo tip to this width. How: This is the mwsStr width resolved above.

				...padSurObj // What: Pad Surviving Spread. Why: The mask, spot, and badge read each side's own surviving pad. How: This spreads claPadFun's own four pad fields in last, none of which overlap the keys above.


			};


		} );



		// #region Column-Group Snapping

		const groMapObj : Record< string, string[] > = {}; // What: Group Map Object. Why: Column group items (the Day Log panel's per-column highlights) need their own siblings gathered together before they can be snapped edge-to-edge below. How: This starts empty and is filled by the loop directly below.


		allIteArr.forEach( ( curIteObj ) => { // What: Group Gather Loop. Why: Only an item that both declares a column group and actually has a rect this frame belongs in a group. How: This pushes curIteObj's own ideStr into groMapObj under its own groStr key.


			if ( !curIteObj.groStr || !nexMapObj[ curIteObj.ideStr ] ) return; // What: Not Grouped Guard. Why: An item with no groStr, or one that found nothing this frame, contributes to no group at all. How: This skips this item once either condition fails.



			( groMapObj[ curIteObj.groStr ] || ( groMapObj[ curIteObj.groStr ] = [] ) ).push( curIteObj.ideStr ); // What: Group Push. Why: Every member of the same groStr must end up in the same array, in whatever order they were encountered. How: This lazily creates the group's own array on first use, then pushes this item's own ideStr.


		} );



		Object.values( groMapObj ).forEach( ( groIdeArr ) => { // What: Group Snap Loop. Why: Each column's own union naturally shrinks to just its content's width, leaving dead gaps between neighbors; this snaps every group's own members edge-to-edge instead. How: This walks each column group's own member IDs, adjusting their shared rects in place.


			const groTopNum = Math.min( ...groIdeArr.map( ( curIdeStr ) => nexMapObj[ curIdeStr ].top ) );    // What: Group Top Number. Why: Every member of the group must share one continuous table height rather than some columns overhanging their shorter siblings. How: This takes the smallest top among every member's own current rect.
			const groBotNum = Math.max( ...groIdeArr.map( ( curIdeStr ) => nexMapObj[ curIdeStr ].bottom ) ); // What: Group Bottom Number. Why: Same reasoning as groTopNum, for the bottom edge. How: This takes the largest bottom among every member's own current rect.


			groIdeArr.forEach( ( curIdeStr ) => { // What: Vertical Snap. Why: Every member's own rect must actually reflect the shared top/bottom/height just computed. How: This overwrites each member's own top/bottom/height in place.


				nexMapObj[ curIdeStr ].top    = groTopNum;             // What: Top Snap. Why: Every member shares the group's own top. How: This writes groTopNum.
				nexMapObj[ curIdeStr ].bottom = groBotNum;             // What: Bottom Snap. Why: Every member shares the group's own bottom. How: This writes groBotNum.
				nexMapObj[ curIdeStr ].height = groBotNum - groTopNum; // What: Height Snap. Why: The height must match the snapped edges. How: This subtracts groTopNum from groBotNum.


			} );


			groIdeArr.sort( ( ideOneStr, ideTwoStr ) => nexMapObj[ ideOneStr ].left - nexMapObj[ ideTwoStr ].left ); // What: Left To Right Sort. Why: The horizontal snap below needs each member's own left neighbor known, which only works once the group is ordered left to right. How: This sorts groIdeArr in place by each member's own current left edge.


			groIdeArr.forEach( ( curIdeStr, curIndNum ) => { // What: Horizontal Snap Loop. Why: Interior boundaries between neighboring columns must meet at the exact midpoint between them, with no gap and no overlap. How: This walks groIdeArr in left-to-right order, adjusting each member's own left/right in place.


				// #region Pad Reset

				const curRecObj = nexMapObj[ curIdeStr ]; // What: Current Rect Object. Why: This member's own rect is read and mutated repeatedly below. How: This is a direct reference into nexMapObj, so mutating it here mutates the map itself.


				curRecObj.padLefNum = 0; // What: Left Pad Reset. Why: This member's own left already carries its final, edge-to-edge-adjusted value; padding it again would reopen the exact gap/overlap this snap exists to close. How: This zeroes the left pad.
				curRecObj.padRigNum = 0; // What: Right Pad Reset. Why: This member's own right already carries its final, edge-to-edge-adjusted value; padding it again would reopen the exact gap/overlap this snap exists to close. How: This zeroes the right pad.

				// #endregion Pad Reset



				// #region Edge Adjustments

				if ( curIndNum === 0 ) curRecObj.left -= defPadFun(); // What: First Column Guard. Why: Only the group's own leftmost outer edge should get normal breathing room, since it has no left neighbor to snap flush against. How: This subtracts the flat pad margin from curRecObj's own left only on the first iteration.



				if ( curIndNum === groIdeArr.length - 1 ) { // What: Last Column Guard. Why: The group's own rightmost outer edge also needs normal breathing room, since it has no right neighbor either. How: This adds the flat pad margin to curRecObj's own right only on the last iteration.


					curRecObj.right += defPadFun(); // What: Last Column Pad Add. Why: The group's own rightmost outer edge needs the same normal breathing room a non-grouped item would get. How: This adds the flat pad margin back onto curRecObj's own right edge.


				}

				else { // What: Interior Boundary Branch. Why: Every other boundary is shared, touching ground between this member and its own right neighbor. How: This computes the exact midpoint between the two and snaps both edges to it.


					const nexRecObj = nexMapObj[ groIdeArr[ curIndNum + 1 ] ];  // What: Next Rect Object. Why: The midpoint below needs this member's own right neighbor's rect. How: This reads the next ID in groIdeArr's own sorted order.
					const midBouNum = ( curRecObj.right + nexRecObj.left ) / 2; // What: Midpoint Boundary Number. Why: This is the exact shared boundary both neighbors must snap to. How: This averages curRecObj's own right and nexRecObj's own left.


					curRecObj.right = midBouNum; // What: Right Boundary Snap. Why: This member's own right edge must meet its neighbor exactly. How: This writes midBouNum onto curRecObj.right.
					nexRecObj.left  = midBouNum; // What: Left Boundary Snap. Why: The neighbor's own left edge must meet this member exactly. How: This writes midBouNum onto nexRecObj.left.


				}

				// #endregion Edge Adjustments



				// #region Width And Badge Update

				curRecObj.width = curRecObj.right - curRecObj.left; // What: Width Update. Why: curRecObj's own width must reflect whatever its left/right just settled to. How: This recomputes width directly from the just-adjusted edges.

				nexMapObj[ curIdeStr ].badAncNum = badRecFun( curRecObj, true ).top; // What: Badge Anchor Stash. Why: plaTipFun's own "flips above" branch needs to know where this member's own centered badge sits, well above curRecObj.top itself. How: This computes the centered badge rect (badRecFun's own cenBadBoo mode) now that curRecObj's own group-adjusted top/width are both final, and stashes just its own top as badAncNum.

				// #endregion Width And Badge Update


			} );


		} );

		// #endregion Column-Group Snapping



		setRecMapObj( nexMapObj ); // What: Rect Map Commit. Why: The whole freshly-recomputed map must replace the previous one in one single state update. How: This writes nexMapObj into recMapObj via its own setter.



		// #region Toggle Rect Handling

		const togButEle = document.querySelector( '[data-element-name-hook~="helTogBut"]' ); // What: Toggle Button Element. Why: The page's own toggle button sits inside sticky/stacked chrome that traps its own z-index below the dim layer's, so it needs its own mask cutout even though it is never one of allIteArr. How: This looks up the one helTogBut hooked button currently on the page.


		if ( togButEle ) { // What: Toggle Found Guard. Why: Only write a toggle rect when the button was actually found. How: This measures and stores togButEle's own bounding rect.


			const butRecObj = togButEle.getBoundingClientRect(); // What: Button Rect Object. Why: The mask cutout below needs the toggle button's own real on-screen position and size. How: This reads togButEle's own bounding rect.


			setTogRecObj( { height : butRecObj.height, left : butRecObj.left, top : butRecObj.top, width : butRecObj.width } ); // What: Toggle Rect Commit. Why: The rendered mask reads togRecObj directly for its own always-on-top cutout. How: This writes a plain { height, left, top, width } copy of butRecObj into togRecObj via its own setter.


		}

		// #endregion Toggle Rect Handling


	}, [ allIteArr ] ); // What: Callback Dependency Array. Why: This callback's own identity only needs to change when the underlying catalog itself changes. How: allIteArr is read directly throughout the callback body above.



	const safMeaFun = React.useCallback( () => { // What: Safe Measure Function. Why: A thrown error from a single bad measurement (e.g. a target mid-reflow) must not kill the rAF loop permanently, since an uncaught exception would skip the requestAnimationFrame call after it and silently stop all per-frame tracking. How: This wraps meaTarFun in a try/catch, logging and swallowing any error instead of letting it propagate.


		try { meaTarFun(); } // What: Measure Try. Why: A thrown error from a single bad measurement must not escape this wrapper uncaught. How: This calls meaTarFun inside the guarded block.

		catch ( errCatObj ) { console.warn( errCatObj ); } // What: Measure Catch. Why: Swallowing the error here, instead of letting it propagate, is what keeps the rAF loop alive for every later frame. How: This logs errCatObj to the console and does nothing else.


	}, [ meaTarFun ] ); // What: Callback Dependency Array. Why: This callback's own identity only needs to change when meaTarFun's own identity does. How: meaTarFun is called directly inside the try block above.



	React.useEffect( () => { // What: Request-Animation-Frame Tracking Effect. Why: Every tagged element's own rect must be recomputed every animation frame while help mode is active, to stay correct under scrolling/reflow. How: This starts a self-rescheduling requestAnimationFrame loop on activation and cancels it on cleanup.


		if ( !actModBoo ) return; // What: Inactive Guard. Why: The measuring loop below runs only while help mode is on, and the overlay's own state is cleared once its leave ends, not here. How: This bails out before scheduling any frame.



		let rafIdeNum : number;          // What: Request-Animation-Frame Identifier Number. Why: The cleanup below needs to cancel whichever pending frame is currently scheduled. How: This starts undefined and is (re)assigned every time looRafFun schedules its own next frame.
		let looCanBoo : boolean = false; // What: Loop Cancelled Boolean. Why: A frame already in flight when this effect is cleaned up must not schedule yet another one after it fires. How: This starts false and is flipped true by the cleanup function below.


		const looRafFun = () => { // What: Loop Request-Animation-Frame Function. Why: This is the actual self-rescheduling tick that keeps every rect fresh every frame. How: This bails out once cancelled, otherwise recomputes and reschedules itself.


			if ( looCanBoo ) return; // What: Cancelled Guard. Why: A frame that fires after cleanup must do nothing at all. How: This returns immediately once looCanBoo is true.



			safMeaFun(); // What: Safe Measure Call. Why: This is the actual per-frame work, wrapped so one bad frame cannot kill the whole loop. How: This calls safMeaFun, which itself calls meaTarFun inside a try/catch.


			rafIdeNum = requestAnimationFrame( looRafFun ); // What: Next Frame Schedule. Why: The loop must keep going every frame while still active. How: This schedules looRafFun itself again and stashes the new frame ID.


		};


		rafIdeNum = requestAnimationFrame( looRafFun ); // What: First Frame Schedule. Why: The loop must start immediately on activation rather than waiting for some other trigger. How: This schedules looRafFun's own very first tick.



		return () => { // What: Loop Cleanup Return. Why: The rAF loop must stop the instant this effect re-runs or the component unmounts. How: This returns a cleanup function that flips looCanBoo and cancels the pending frame.


			looCanBoo = true; // What: Loop Cancel Flag. Why: A frame already in flight when cleanup runs must still check this before doing any work. How: This flips looCanBoo true.


			cancelAnimationFrame( rafIdeNum ); // What: Frame Cancel Call. Why: A frame that hasn't fired yet must not fire after cleanup either. How: This cancels whatever frame rafIdeNum currently holds.


		};


	}, [ actModBoo, allIteArr, safMeaFun ] ); // What: Effect Dependency Array. Why: This effect must restart whenever help mode itself toggles, or the loop would keep measuring with an out-of-date safMeaFun. How: actModBoo gates whether the loop runs at all, safMeaFun is called directly inside looRafFun above, and allIteArr is listed because safMeaFun changes whenever the catalog does.

	// #endregion Rect Tracking



	React.useEffect( () => { // What: Click Guard Effect. Why: Anything not currently tagged (or part of help mode's own UI) must be blocked from interaction while active, the same capture-phase idea as the guided tour's own click-guard. How: This registers a capture-phase click listener, a keydown listener, and a focusin listener that closes an open tip once focus moves past its badge, all cleaned up together.


		if ( !actModBoo ) return; // What: Inactive Guard. Why: There is nothing to guard while help mode itself is off. How: This skips registering the listeners while actModBoo is false.



		// #region Event Handlers

		const hitTarFun = ( cliEveObj : MouseEvent ) => { // What: Hit Target Function. Why: A click is allowed through only when it lands on something help mode itself recognizes. How: This checks the app's own always-exempt chrome first, then falls back to checking every catalog item's own matched elements.


			if ( ( cliEveObj.target as Element ).closest( '[data-element-name-hook~="helBadBut"], [data-element-name-hook~="helTipDiv"], [data-element-name-hook~="helTogBut"], [data-element-name-hook~="appTabNav"], [data-element-name-hook~="touOveDiv"], [data-element-name-hook~="legBacDiv"], [data-element-name-hook~="raiScrDiv"], [data-element-name-hook~="skiLinAnc"]' ) ) return true; // What: Exempt Chrome Guard. Why: Help mode's own badges, tip, and toggle must stay clickable, navigating away (the tab bar) must still work while help mode is up, a guided tour walking through this exact feature owns its own clicks already, a legal document modal opened over help mode must still close and scroll, a tap on the rail drawer's scrim must still close the drawer, and the skip link must still move focus to the main area. How: This allows the click through once it lands inside any of these 8 always-exempt regions, reading the event's target as the Element a click always lands on. // What: Type Assertion Note. Why: A click always lands on an element in the page, while the event types its target as any EventTarget. How: The as Element lets it be read as one.



			return allIteArr.some( ( curIteObj ) => finTarFun( curIteObj.selStr ).some( ( curTarEle ) => curTarEle.contains( cliEveObj.target as Node ) ) ); // What: Tagged Element Check. Why: A click on any currently-highlighted target itself must also be allowed through. How: This checks whether the click's own target falls inside any catalog item's own currently-matched elements. // What: Type Assertion Note. Why: A click always lands on a node in the page, while the event types its target as any EventTarget. How: The as Node lets it be read as one.


		};



		const cliCapFun = ( cliEveObj : MouseEvent ) => { // What: Click Capture Function. Why: This is the capture-phase guard that blocks a click landing outside every target and exempt region. How: This lets a genuine target click through (re-measuring shortly after), otherwise swallows the click and closes whatever tip is open.


			if ( hitTarFun( cliEveObj ) ) { // What: On Target Branch. Why: A click that lands on a real target (such as "Save" closing an editor) must not be blocked, just re-measured. How: This defers to a macrotask so the resulting DOM/React commit has already landed before recomputing.


				setTimeout( safMeaFun, 0 ); // What: Deferred Measure Schedule. Why: The click's own resulting DOM/React commit (e.g. an editor closing) needs a tick to actually land before recomputing rects. How: This schedules safMeaFun on a macrotask via a 0ms timeout.



				return; // What: On Target Return. Why: A genuine target click must not be swallowed like an off-target one is below. How: This exits the handler once the deferred recompute has been scheduled.


			}



			cliEveObj.preventDefault(); // What: Default Prevention. Why: A click outside any tagged target must never reach whatever it would have normally activated. How: This prevents the click's own default action.

			cliEveObj.stopPropagation(); // What: Propagation Stop. Why: Same reasoning as preventDefault above, for any other listener that might otherwise see this click. How: This stops the click from bubbling further.

			setOpeIdeStr( null ); // What: Open Close. Why: An untagged click is also help mode's own signal to close whatever tip happens to be open. How: This clears opeIdeStr back to null.


		};



		const keyDowFun = ( keyDowObj : KeyboardEvent ) => { // What: Key Down Function. Why: Escape closes one thing at a time, a tip first if one is open, then help mode itself on a second press. How: This checks the key, then which of the 2 close targets currently applies.


			if ( keyDowObj.key !== 'Escape' || keyDowObj.defaultPrevented ) return; // What: Non Escape Guard. Why: Only an Escape nothing else already handled (such as one that just closed a legal document modal) is meaningful here. How: This ignores every other key and any already-handled Escape.



			if ( opeIdeStr != null ) { // What: Close Tip Guard. Why: Backing out of an open tip should not also leave help mode altogether. How: This closes just the open tip and stops, once one is actually open.


				if ( document.activeElement?.closest( '[data-element-name-hook~="helTipDiv"]' ) ) document.querySelector< HTMLElement >( '[data-badge-open-active]' )?.focus( { preventScroll : true } ); // What: Tip Focus Handoff Guard. Why: A scrolling tip can hold focus, and closing it would drop focus to the page. How: This focuses the open tip's badge first when focus sits inside the tip.



				setOpeIdeStr( null ); // What: Tip Close Call. Why: Escape backs out of the open tip. How: This clears opeIdeStr back to null.



				return; // What: Tip Closed Return. Why: Help mode stays on after this Escape. How: This stops before the exit below.


			}



			if ( document.activeElement?.closest( '[data-element-name-hook~="modOveDiv"]' ) ) document.querySelector< HTMLElement >( '[data-element-name-hook~="helTogBut"]' )?.focus( { preventScroll : true } ); // What: Focus Handoff Guard. Why: Leaving help mode unmounts the overlay's badges, so a focused badge would drop focus to the page. How: This focuses the page's help toggle first when focus sits inside the overlay.



			onCloAllFun(); // What: Exit Call. Why: A second Escape (with no tip open) is what actually leaves help mode entirely. How: This calls the caller's own onCloAllFun, which flips its own active state back off.


		};



		const focMovFun = ( focEveObj : FocusEvent ) => { // What: Focus Move Function. Why: An open tip doesn't hold focus, so Tab could move on to a control the tip covers. How: This closes the tip when focus lands anywhere but its own open badge or the tip itself.


			if ( opeIdeStr == null || !( focEveObj.target instanceof Element ) ) return; // What: Nothing Open Guard. Why: With no tip open, or focus landing on no element, there's nothing to close. How: This returns early.



			if ( !focEveObj.target.closest( '[data-badge-open-active], [data-element-name-hook~="helTipDiv"]' ) ) setOpeIdeStr( null ); // What: Tip Close Call. Why: Focus has moved past the open tip and its badge. How: This clears opeIdeStr unless focus landed on that badge or in the tip, which a scrolling tip can take.


		};

		// #endregion Event Handlers



		// #region Listener Registration

		document.addEventListener( 'click', cliCapFun, true ); // What: Click Listener Add. Why: The capture phase ensures this guard runs before any inner element's own handler could otherwise fire. How: This registers cliCapFun for every click in the document.
		document.addEventListener( 'keydown', keyDowFun );     // What: Keydown Listener Add. Why: Escape must close something regardless of which element currently has focus. How: This registers keyDowFun for every keydown in the document.
		document.addEventListener( 'focusin', focMovFun );     // What: Focusin Listener Add. Why: Focus moving anywhere must be seen, and focusin bubbles from every focused element. How: This registers focMovFun on the document.

		// #endregion Listener Registration



		return () => { // What: Listener Cleanup Return. Why: Every listener must stop the instant this effect re-runs or help mode turns off. How: This returns a cleanup function that removes the click, keydown, and focusin listeners.


			document.removeEventListener( 'click', cliCapFun, true ); // What: Click Listener Remove. Why: The capture-phase guard must not keep intercepting clicks once this effect cleans up. How: This removes cliCapFun, matching the same phase/type it was added with.
			document.removeEventListener( 'keydown', keyDowFun );     // What: Keydown Listener Remove. Why: Escape must stop being intercepted once this effect cleans up. How: This removes keyDowFun.
			document.removeEventListener( 'focusin', focMovFun );     // What: Focusin Listener Remove. Why: A closed or inactive help mode has no tip to close. How: This removes focMovFun.


		};


	}, [ actModBoo, allIteArr, onCloAllFun, opeIdeStr, safMeaFun ] ); // What: Effect Dependency Array. Why: This effect must re-run whenever help mode itself toggles, or close over a fresh reference to any of the values its own handlers read. How: actModBoo gates registration, allIteArr/safMeaFun are read inside hitTarFun/cliCapFun, onCloAllFun/opeIdeStr are read inside keyDowFun.



	// #region Open Tip Leave

	const basIdeStr = opeIdeStr ? opeIdeStr.split( '::' )[ 0 ] : null;                                            // What: Base Identifier String. Why: opeIdeStr can be a mulBoo sub-ID, so the catalog lookup below needs the ID with any `::N` suffix stripped off. How: This splits opeIdeStr on '::' and keeps just the first segment.
	const opeIteObj = basIdeStr ? allIteArr.find( ( curIteObj ) => curIteObj.ideStr === basIdeStr ) : null;       // What: Open Item Object. Why: The open tip needs the catalog item whose titStr/bodEle every mulBoo instance shares. How: This finds the one entry in allIteArr whose own ideStr matches basIdeStr.
	const opeRecObj = opeIdeStr ? recMapObj[ opeIdeStr ] : null;                                                  // What: Open Rect Object. Why: The open tip needs the full ID's own rect, not the base ID's. How: This looks opeIdeStr straight up in recMapObj.
	const tipLeaObj = useLeaMouFun( opeIteObj && opeRecObj ? { iteObj : opeIteObj, recObj : opeRecObj } : null ); // What: Tip Leave Object. Why: The open tip must stay mounted through its leave after it closes. How: Its valAny keeps the last open item and rect until the leave animation ends, and is null while no tip is shown or leaving.

	// #endregion Open Tip Leave



	// #region Overlay Leave

	const oveLeaObj = useLeaMouFun< boolean >( actModBoo ? true : null ); // What: Overlay Leave Object. Why: The overlay must stay mounted through its fade out after help mode turns off. How: This holds the overlay through its leave, until its fade out's end event unmounts it.


	React.useEffect( () => { // What: Overlay State Clear Effect. Why: No rect, open tip, or toggle cutout should stay considered on-screen once help mode is off, but the leaving overlay still draws them until its fade out ends. How: This resets the rect map, open tip, and toggle rect once help mode is off and its leave is over, leaving each as it is when already empty.


		if ( actModBoo || oveLeaObj.cloBoo ) return; // What: Still Shown Guard. Why: Clearing must wait for help mode to be off and its leave to be over. How: This bails out while help mode is on or the overlay is still leaving.



		setRecMapObj( ( curMapObj ) => Object.keys( curMapObj ).length ? {} : curMapObj ); // What: Rect Map Clear. Why: No rect should stay considered on-screen once help mode is off. How: This resets recMapObj to its empty default, keeping the same object when it is already empty.

		setOpeIdeStr( null ); // What: Open ID Clear. Why: No tip should stay marked open once help mode is off. How: This resets opeIdeStr back to null.

		setTogRecObj( null ); // What: Toggle Rect Clear. Why: The toggle button's own cutout must disappear along with everything else. How: This resets togRecObj back to null.


	}, [ actModBoo, oveLeaObj.cloBoo ] ); // What: Effect Dependency Array. Why: This effect must re-run when help mode toggles or its leave ends. How: actModBoo and the leave's closing flag are both read by the guard above.

	// #endregion Overlay Leave



	if ( !actModBoo && !oveLeaObj.cloBoo ) return null; // What: Inactive Guard. Why: Nothing at all should render once help mode itself is off and its leave is over. How: This returns null before building any of the JSX below, unless the overlay is still fading out.



	// #region Derived Render Values

	const vieWidNum = window.innerWidth;           // What: Viewport Width Number. Why: The SVG mask below needs the current viewport width to fully cover the screen. How: This reads window.innerWidth once per render.
	const vieHeiNum = window.innerHeight;          // What: Viewport Height Number. Why: The SVG mask below needs the current viewport height to fully cover the screen. How: This reads window.innerHeight once per render.
	const togHeiNum = togRecObj ? togRecObj.height + defPadFun() * 2 : 0; // What: Toggle Height Number. Why: The toggle cutout's padded height sets its height and both corner radii. How: This pads togRecObj's own height on both sides, or is 0 while there is no toggle rect.
	const recEntArr = Object.entries( recMapObj ); // What: Rect Entries Array. Why: Both the mask cutouts and the rendered highlight spots below need to walk every current [id, rect] pair. How: This converts recMapObj into a plain array via Object.entries.

	// #endregion Derived Render Values



	return createPortal( // What: Portal Return. Why: The whole overlay must render into <body> (not wherever this component happens to sit in the tree) so it clamps to the viewport instead of being clipped by an ancestor's own overflow. How: This calls createPortal with the JSX below and document.body as the target.


		<div
			className={ cssModObj.modOveDiv }

			data-element-name-hook='modOveDiv'
			data-mode-leave-active={ oveLeaObj.cloBoo || undefined }

			inert={ oveLeaObj.cloBoo } // What: Leaving Inert Flag. Why: A fading overlay's badges must take no click and no focus. How: This makes the whole overlay inert only while it is leaving.

			aria-label='Help mode'
			role='region'

			onAnimationEnd={ oveLeaObj.onLeaEndFun }
		>{ /* What: Mode Overlay Div Element. Why: This is HelOveCom's own root portaled element, a labelled region so the tips and badges sit inside a landmark. How: This wraps the dim-layer SVG, the rendered highlight spots, every badge, and at most one open tip below, and stays mounted and inert through its own fade out once help mode turns off. Its data-element-name-hook is read by the Escape handler to tell whether focus is inside the overlay, and by the test suites. */ }


			<svg
				className={ cssModObj.dimLaySvg }

				height={ vieHeiNum }
				width={ vieWidNum }
			>{ /* What: Dim Layer SVG Element. Why: This paints the single dim layer with cutouts for every currently-highlighted target. How: This wraps a <mask> defining the cutouts and a full-viewport <rect> filled through that mask below. */ }


				<mask id='helDimMas'>{ /* What: Help Mask Element. Why: One shared SVG mask lets arbitrarily many cutouts coexist in a single dim layer, instead of the guided tour's own single-spotlight box-shadow trick. How: This paints a full white rect, then one black rounded-rect per highlighted target/toggle button below. */ }


					<rect
						fill='#fff'
						height={ vieHeiNum }
						width={ vieWidNum }
						x='0'
						y='0'
					/>{ /* What: Mask Base Rect Element. Why: A fully-white base means "dim everything" by default, before any cutouts punch through it. How: This is a plain full-viewport white rect. */ }

					{ recEntArr.map( ( [ curIdeStr, curRecObj ] ) => { // What: Mask Cutout Map. Why: Every currently-highlighted target needs its own black cutout rect, shaped and padded to match how it is actually rendered on top. How: This maps recEntArr, reading each rect's own shape/pad fields.


						const { boxHeiNum, boxLefNum, boxTopNum, boxWidNum, radXcoNum, radYcoNum } = resBoxFun( curRecObj ); // What: Box Height Number. Why: The cutout is drawn over the target's padded box. How: This reads its height from resBoxFun. // What: Box Left Number. Why: The cutout starts at the box's left edge. How: This reads it from resBoxFun. // What: Box Top Number. Why: The cutout starts at the box's top edge. How: This reads it from resBoxFun. // What: Box Width Number. Why: The cutout spans the box's width. How: This reads it from resBoxFun. // What: Radius X-Coordinate Number. Why: The cutout's corners follow the target's horizontal radius. How: This reads it from resBoxFun. // What: Radius Y-Coordinate Number. Why: The cutout's corners follow the target's vertical radius. How: This reads it from resBoxFun.



						return (


							<rect
								key={ curIdeStr }

								fill='#000'
								height={ boxHeiNum }
								rx={ radXcoNum }
								ry={ radYcoNum }
								width={ boxWidNum }
								x={ boxLefNum }
								y={ boxTopNum }
							/> // What: Mask Cutout Rect Element. Why: Every currently-highlighted target needs its own black cutout, shaped and padded to match how it is actually rendered on top. How: This is punched at curRecObj's own padded position/size, using radXcoNum/radYcoNum from its own shape (or the default).


						);


					})}

					{ togRecObj && ( // What: Toggle Cutout Check. Why: The page's own toggle button sits inside sticky chrome whose own stacking context traps it below the dim layer's z-index, so it needs a cutout too even though it is never one of allIteArr. How: This renders a padded, fully rounded cutout only while togRecObj holds a measured rect.


						<rect
							fill='#000'
							height={ togHeiNum }
							rx={ togHeiNum / 2 }
							ry={ togHeiNum / 2 }
							width={ togRecObj.width + defPadFun() * 2 }
							x={ togRecObj.left - defPadFun() }
							y={ togRecObj.top - defPadFun() }
						/> // What: Toggle Cutout Rect Element. Why: The toggle button's own cutout needs the same treatment as every other target, just fully rounded and flatly padded. How: This is punched with rx/ry set to half the padded height at togRecObj's own padded position/size.


					) }


				</mask>

				<rect
					className={ cssModObj.dimFilRec }

					height={ vieHeiNum }
					mask='url(#helDimMas)'
					width={ vieWidNum }
					x='0'
					y='0'
				/>{ /* What: Dim Fill Rect Element. Why: This is the actual visible dim layer, its own cutouts coming entirely from the mask above. How: This is a full-viewport rect filled through url(#helDimMas). */ }


			</svg>


			{ recEntArr.map( ( [ curIdeStr, curRecObj ] ) => { // What: Highlight Spot Map. Why: Alongside the mask's own dim-layer cutout, each target also gets a rendered help spot div, e.g. for its own visible border styling. How: This maps recEntArr the same way the mask cutouts above do.


				const { boxHeiNum, boxLefNum, boxTopNum, boxWidNum, radXcoNum, radYcoNum } = resBoxFun( curRecObj ); // What: Box Height Number. Why: The spot must draw the same box as its mask cutout. How: This reads its height from resBoxFun. // What: Box Left Number. Why: The spot starts at the same left edge. How: This reads it from resBoxFun. // What: Box Top Number. Why: The spot starts at the same top edge. How: This reads it from resBoxFun. // What: Box Width Number. Why: The spot spans the same width. How: This reads it from resBoxFun. // What: Radius X-Coordinate Number. Why: The spot's corners match the cutout's horizontal radius. How: This reads it from resBoxFun. // What: Radius Y-Coordinate Number. Why: The spot's corners match the cutout's vertical radius. How: This reads it from resBoxFun.

				const spoStyObj = { // What: Spot Style Object. Why: The rendered highlight spot needs its own absolute position/size plus a border-radius matching radXcoNum/radYcoNum exactly. How: This is applied directly as this div's own inline style below.


					borderRadius : `${ radXcoNum }px / ${ radYcoNum }px`, // What: Spot Border Radius. Why: The rendered spot's own rounding must exactly match the mask cutout's own radXcoNum/radYcoNum, or the two would visibly mismatch. How: This builds the 2-value CSS border-radius shorthand from radXcoNum/radYcoNum.
					height       : boxHeiNum,                             // What: Spot Height. Why: The rendered spot must span the padded box's height, matching the mask cutout above. How: This is resBoxFun's own height.
					left         : boxLefNum,                             // What: Left Position. Why: The rendered spot must sit at the padded box's left edge, matching the mask cutout above. How: This is resBoxFun's own left.
					top          : boxTopNum,                             // What: Top Position. Why: The rendered spot must sit at the padded box's top edge, matching the mask cutout above. How: This is resBoxFun's own top.
					width        : boxWidNum                              // What: Spot Width. Why: The rendered spot must span the padded box's width, matching the mask cutout above. How: This is resBoxFun's own width.


				};



				return (


					<div
						key={ curIdeStr }

						className={ cssModObj.higSpoDiv }

						style={ spoStyObj }
					/> // What: Highlight Spot Div Element. Why: This is the actual visible highlight box drawn around a target, e.g. for its own border styling. How: This is positioned and shaped by spoStyObj, keyed by curIdeStr for React's own list reconciliation.


				);


			})}

			{ allIteArr.flatMap( ( curIteObj ) => { // What: Badge Flat Map. Why: Every catalog item contributes 0 or more badges, one per mulBoo sub-ID or exactly one for the ordinary union case. How: This flat-maps allIteArr into a single flat array of rendered badge buttons.


				const badIdeArr = curIteObj.mulBoo // What: Badge Identifier Array. Why: mulBoo items have no single recMapObj[id]; one badge per synthesized sub-ID instead. How: This filters recMapObj's own keys down to this item's own sub-IDs, or falls back to its own single ID when it has a rect at all.
					? Object.keys( recMapObj ).filter( ( curKeyStr ) => curKeyStr.startsWith( `${ curIteObj.ideStr }::` ) ) // What: Sub Identifier Filter. Why: A mulBoo item gets one badge per synthesized sub-ID. How: This keeps every recMapObj key prefixed with this item's own ID.
					: recMapObj[ curIteObj.ideStr ]                                                                         // What: Rect Found Check. Why: An ordinary item only gets a badge once it has a rect this frame. How: This looks its own ID up in recMapObj.
					? [ curIteObj.ideStr ]                                                                                  // What: Single Badge Identifier. Why: An ordinary item has exactly one badge. How: This wraps its own ID in an array.
					: [];                                                                                                   // What: No Badge Fallback. Why: An item with no rect this frame gets no badge. How: This returns an empty array.



				return badIdeArr.map( ( curIdeStr ) => { // What: Badge ID Map. Why: Every ID this item resolved to above needs its own rendered badge button. How: This maps badIdeArr, reading each one's own current rect back out of recMapObj.


					const curRecObj = recMapObj[ curIdeStr ]; // What: Current Rect Object. Why: The badge's own position and its title function (if any) both need this ID's own current rect. How: This reads curIdeStr straight out of recMapObj.
					const badRecObj = badRecFun( curRecObj, !!curIteObj.groStr );                                                                                       // What: Badge Rect Object. Why: The badge itself renders at its own anchor point, not at the highlighted target's own position. How: This calls badRecFun, centering only when this item is part of a column group.
					const badLabStr = typeof curIteObj.titStr === 'function' || typeof curIteObj.titStr === 'string' ? resTitFun( curIteObj, curRecObj ) : 'More info'; // What: Badge Label String. Why: The badge's own accessible name should reflect a dynamic title (e.g. a row's own live name) when curIteObj.titStr is a function. How: This resolves curIteObj's title through resTitFun when it is a function or a string, otherwise falls back to a generic label.



					return (


						<button
							key={ curIdeStr }

							className={ cssModObj.helBadBut }

							style={{
								left : badRecObj.left,
								top  : badRecObj.top
							}}

							data-badge-open-active={ opeIdeStr === curIdeStr || undefined } // What: Badge Open Active Attribute. Why: The badge whose tip is open is filled in the accent color. How: This sets the presence-only attribute while this badge's own ID is the open one.
							data-element-name-hook='helBadBut'

							type='button'

							aria-label={ badLabStr }

							onClick={ ( cliEveObj ) => { // What: On Click. Why: A badge click should not bubble on to any ancestor's own click handler. How: This stops propagation, then toggles this badge's own tip open or closed.


								cliEveObj.stopPropagation(); // What: Propagation Stop. Why: The capture-phase guard already let this click through, and nothing above the badge needs it. How: This stops the click from bubbling further.

								setOpeIdeStr( ( preIdeStr ) => preIdeStr === curIdeStr ? null : curIdeStr ); // What: Open Toggle. Why: Clicking an open badge closes its tip, clicking any other badge opens its own. How: This compares the previous open ID against curIdeStr.


							} }
							onFocus={ () => { // What: On Focus. Why: Badges float beside their targets even when those targets have scrolled out of view, so tabbing could land on a badge off screen. How: When the focused badge sits outside the viewport, this scrolls the main area by its offset, which brings its target into view and lets the overlay re-place the badge beside it.


								const offTopBoo = badRecObj.top < 0;                                     // What: Off Top Boolean. Why: A badge above the viewport can't be seen. How: This checks its top edge.
								const offBotBoo = badRecObj.top + badRecObj.height > window.innerHeight; // What: Off Bottom Boolean. Why: A badge below the viewport can't be seen either. How: This checks its bottom edge.


								if ( !offTopBoo && !offBotBoo ) return; // What: On Screen Guard. Why: A visible badge needs no scrolling. How: This returns early.



								document.querySelector( '[data-element-name-hook~="appConMai"]' )?.scrollBy({ // What: Main Scroll Call. Why: The badge's target has to come into view. How: This scrolls the main area so the badge lands mid-screen, jumping instead of gliding under reduced motion.


									behavior : scrBehFun(),                           // What: Behavior. Why: The scroll should glide unless less motion was asked for. How: This jumps under reduced motion and glides otherwise.
									top      : badRecObj.top - window.innerHeight / 2 // What: Top. Why: The badge should land mid-screen. How: This is its distance from the viewport's middle.


								});


							} }
						>i</button> // What: Help Badge Button Element. Why: This is the actual clickable "i" marker opening/closing this target's own tip. How: This marks itself open via data-badge-open-active while opeIdeStr === curIdeStr and toggles opeIdeStr when clicked. Its data-element-name-hook is read by help mode and the test suites.


					);


				} );


			})}



			{ tipLeaObj.valAny && ( // What: Open Tip Check. Why: At most one tip is ever rendered at a time, and only once both its own catalog item and its own current rect are known, and it stays through its leave. How: This renders HelTipCom only while tipLeaObj holds an item and rect.


				<HelTipCom
					isaCloBoo={ tipLeaObj.cloBoo }
					tarRecObj={ tipLeaObj.valAny.recObj }
					tipIteObj={ tipLeaObj.valAny.iteObj }

					onLeaEndFun={ tipLeaObj.onLeaEndFun }
				/> // What: Help Tip Component. Why: The currently-open item's own tip must render on top of everything else once it has both a catalog item and a measured rect to anchor to. How: This renders HelTipCom with tipLeaObj's item and rect as its own tipIteObj/tarRecObj props, flagging the leave and handing over the end handler.


			) }


		</div>,

		document.body // What: Document Body Target. Why: The whole overlay must render outside the app's own DOM subtree so ancestor overflow/stacking never clips or buries it. How: This is createPortal's own target container argument.


	);


}

// #endregion HelOveCom

// #endregion Components



// #region Exports

export { HelOveCom }; // What: Named Export. Why: The help overlay is this file's one public binding. How: This exports HelOveCom; every other binding in this file is internal-only.

// #endregion Exports


