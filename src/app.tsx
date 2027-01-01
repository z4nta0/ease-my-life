


// #region Imports

import cssModObj from './app.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in app.module.css to its hashed module class.
import React     from 'react';            // What: React. Why: This is the UI library the entire file's components and hooks are built on. How: This is used directly (React.useState, for one) throughout, instead of importing individual named hooks.


import { APP_NAM_OBJ  } from './platform/appearance.ts';         // What: Appearance Namespace Object. Why: The root component resolves and applies the active palette through the appearance module's theme functions. How: This supplies the palette effect's theme and palette resolution and its palette application.
import { BacFloCom    } from './ui/bg-flourish.tsx';             // What: Background Flourish Component. Why: The decorative background glyphs are rendered behind every non-Today tab. How: This is passed the shared maiInnDiv ref and the current tab ID.
import { BraMarCom    } from './ui/brand-mark-icon.tsx';         // What: Brand Mark Component. Why: The logo mark is drawn through this one shared component. How: This renders the logo mark SVG.
import { durMilFun    } from './utils/rhythm.ts';                // What: Duration Millisecond Function. Why: Timers that wait on a CSS animation must end with it. How: This returns a duration step's length in milliseconds, matching the stylesheet's own --dur-* tokens.
import { FEA_TOU_STR  } from './state/tour-bus.ts';              // What: Feature Tour String. Why: An App Features tour ID opens with this prefix. How: This is joined or matched against a tour ID.
import { FeaTouCom    } from './onboarding/app-features.tsx';    // What: Feature Tour Component. Why: This drives the App Features tutorial overlay. How: This is rendered while actFeaStr holds a feature ID, passed the shared state/actions and a close handler.
import { IcoSvgCom    } from './ui/icon.tsx';                    // What: Icon SVG Component. Why: Every tab button needs a recognizable glyph alongside its label. How: This is rendered inside TabBarCom with the name from each tab's own icoStr.
import { modCliFun    } from './utils/click.ts';                 // What: Modified Click Function. Why: The skip link leaves a modified click to the browser. How: This is checked first in the skip link's click handler.
import { PAG_TOU_STR  } from './state/tour-bus.ts';              // What: Page Tour String. Why: A page tour ID opens with this prefix. How: This is joined or matched against a tour ID.
import { PagTouCom    } from './onboarding/page-tours.tsx';      // What: Page Tour Component. Why: This drives the currently-running "Explore the page" mini-tour. How: This is rendered while actPagStr holds a page ID.
import { PIC_TOU_STR  } from './state/tour-bus.ts';              // What: Picker Tour String. Why: A picker mini-tour ID opens with this prefix. How: This is joined or matched against a tour ID.
import { PicTouCom    } from './onboarding/picker-tours.tsx';    // What: Picker Tour Component. Why: This drives the currently-running sample-picker mini-tour. How: This is rendered while actPicStr holds a picker ID.
import { redMotFun    } from './utils/motion.ts';                // What: Reduced Motion Function. Why: A user who prefers reduced motion shouldn't see the ghost/enter animation. How: This is checked inside the animation effect to bail out early when it reports true.
import { SED_NAM_OBJ  } from './state/seed.ts';                  // What: Seed Namespace Object. Why: The onboarding demo needs a fresh, non-persisted state to run against instead of the user's real data. How: This is called (buiCleFun) to seed useAppStaFun when the onboarding demo flag is set.
import { TAB_OBJ_ARR  } from './constants.ts';                   // What: Tab Object Array. Why: The tab bar renders one button per tab of the shared table. How: This is mapped over in TabBarCom's JSX to render one nav button per entry.
import { TabDatCom    } from './tabs/data/tab-data.tsx';         // What: Tab Data Component. Why: This is the actual Data tab content. How: This is rendered while actIdeStr is 'data', passed the shared state/actions.
import { TabPicCom    } from './tabs/pickers/tab-picker.tsx';    // What: Tab Picker Component. Why: This is the actual Pickers tab content. How: This is rendered while actIdeStr is 'picker', passed the shared state/actions plus the persisted pick-animation style.
import { TabSetCom    } from './tabs/settings/tab-settings.tsx'; // What: Tab Settings Component. Why: This is the actual Settings tab content. How: This is rendered while actIdeStr is 'settings', passed the shared state/actions.
import { TabStaCom    } from './tabs/stats/tab-stats.tsx';       // What: Tab Stats Component. Why: This is the actual Stats tab content. How: This is rendered while actIdeStr is 'stats', passed the shared state/actions.
import { TabTodCom    } from './tabs/today/tab-today.tsx';       // What: Tab Today Component. Why: This is the actual Today tab content and its own onboarding tour launchers. How: This is rendered while actIdeStr is 'today', passed the shared state/actions and the tour-starting setters.
import { UpdNotCom    } from './ui/update-note.tsx';             // What: Update Note Component. Why: A new version waiting on work still under way is offered at the top of the open tab. How: This renders the note inside the main area.
import { useAppStaFun } from './state/store.ts';                 // What: Use App State Function. Why: This is the entire state layer, the app's persisted state and the actions that mutate it. How: This is called once, seeded with a clean non-persisted state during the onboarding demo, otherwise loading the real persisted state.
import { useEmlTouFun } from './state/tour-bus.ts';              // What: Use Ease-My-Life Tour Function. Why: The Welcome Tour needs to auto-open/close the rail while running, outside the user's own manual toggling. How: This is called once to subscribe to the shared tour event bus.
import { useEscCanFun } from './ui/escape-cancel.ts';            // What: Use Escape Cancel Function. Why: The open rail drawer closes on Escape. How: This registers the close handler on the shared escape stack.
import { useModIneFun } from './ui/modal-inert.ts';              // What: Use Modal Inert Function. Why: An open rail drawer must hold the visitor against layers on the body too. How: This is called once with the scrim and the drawer layer flag.
import { useRaiFocFun } from './ui/rail-focus.ts';               // What: Use Rail Focus Function. Why: A keyboard-focused pill at a rail's edge would stay half clipped. How: This is called once below to keep focused rail controls in view.
import { useRaiWheFun } from './ui/rail-wheel.ts';               // What: Use Rail Wheel Function. Why: The pill rails scroll sideways, which a mouse wheel can't do on its own. How: This is called once in AppRooCom.
import { useSynRunFun } from './state/sync-run.ts';              // What: Use Sync Run Function. Why: Paid sync runs from the app root, beside the state it syncs. How: This is called once, after useAppStaFun.
import { WelTouCom    } from './onboarding/welcome-tour.tsx';    // What: Welcome Tour Component. Why: The first-run welcome modal and its driven tour need to run above every tab. How: This is rendered once, passed the shared state/actions plus the active tab and the tab-switching function.


import type { StaAppTyp } from './core/data-model.ts'; // What: State App Type. Why: resTouFun reads the persisted onboarding record out of the whole app state. How: This types its first parameter.

// #endregion Imports



/**
 * app.tsx = App
 *
 * @summary
 * The app's own root component. AppRooCom owns the single active-tab-ID in
 * React state, calls useAppStaFun() once for the entire state layer, and
 * renders one of the five tabs directly; there is no router. It also owns
 * theme application (resolving and writing the active palette's own CSS custom
 * properties), the onboarding demo's clean-state seeding, and mounts WelTouCom
 * plus whichever mini-tour overlay (FeaTouCom/PagTouCom/PicTouCom) is
 * currently running.
 *
 * TabBarCom is the shared nav bar AppRooCom renders, built from TAB_OBJ_ARR's
 * fixed tab list. It owns the sliding active-tab indicator's measurement, and
 * it can render as a decorative ghost copy of itself (tbcGhoBoo) for the
 * placement-switch transition that AppRooCom stages.
 *
 * Sections:
 *  - Helpers
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region resTouFun

/**
 * resTouFun = Resumed Tour Function
 *
 * @summary
 * The ID a reload resumes for one kind of mini-tour. The persisted
 * activeTour record holds the running tour's ID with a kind prefix
 * (`picker-`, `page-`, or `appfeature-`), and this returns the part after the
 * prefix when the record's ID starts with it, or null when no tour was running
 * or the running one belongs to a different kind.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param staAppObj - State App Object: The app state whose onboarding
 *                    activeTour record is read.
 * @param kinPrfStr - Kind Prefix String: The kind prefix to match, such as
 *                    'picker-'.
 *
 * @returns The ID after the prefix, or null.
 *
 * @example
 * ```ts
 * resTouFun(staAppObj, 'picker-') // => 'abc123' or null
 * ```
 *
*/

const resTouFun = ( staAppObj : StaAppTyp, kinPrfStr : string ) : string | null => { // What: Resumed Tour Function. Why: Each tour kind seeds its own state from the same persisted record, matching only its own prefix. How: This reads the activeTour record and strips kinPrfStr from its ID when the ID starts with it.


	const actTouObj = staAppObj.onboarding.activeTour; // What: Active Tour Object. Why: This is the persisted record of whichever onboarding tour (if any) was mid-progress on last save. How: This is read from the app's own onboarding state and checked below for kinPrfStr.



	return ( actTouObj && typeof actTouObj.id === 'string' && actTouObj.id.startsWith( kinPrfStr ) ) ? actTouObj.id.slice( kinPrfStr.length ) : null; // What: Resumed ID Return. Why: Only an activeTour ID with the matching prefix belongs to the caller's state. How: This strips the prefix and returns the remaining ID, or null if no matching tour was active.


};

// #endregion resTouFun

// #endregion Helpers



// #region Components

type TbcProTyp = { actIdeStr : string, className? : string, onChange : ( tabIdeStr : string ) => void, onTogRaiFun : () => void, raiOpeBoo : boolean, tabPlaStr : string, tbcGhoBoo? : boolean }; // What: Tab-Bar-Component Props Type. Why: The tab bar shows the active tab, switches tabs, and opens its rail, and a ghost copy plays the placement switch. How: This types TabBarCom's props.

// #region TabBarCom

/**
 * TabBarCom = Tab Bar Component
 *
 * @summary
 * Renders the app's persistent tab bar, showing one button per entry in
 * TAB_OBJ_ARR next to a sliding indicator pill that tracks the active tab's
 * measured position and size. Also renders the pull handle used to open the
 * off-canvas rail on small screens when the bar is placed on the side. Can
 * render as a decorative ghost copy of itself, flagged via tbcGhoBoo, so a
 * placement-change animation can crossfade between the old and new bar without
 * waiting on a full remount.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actIdeStr   - Active Identifier String: {@link actIdeStr}
 * @param props.className   - Class Name: Extra class name(s) to append;
 *                            defaults to an empty string.
 * @param props.onChange    - On Change: {@link selTabFun}
 * @param props.onTogRaiFun - On Toggle Rail Function: Toggles the rail open or
 *                            closed.
 * @param props.raiOpeBoo   - Rail Open Boolean: {@link raiOpeBoo}
 * @param props.tabPlaStr   - Tab Placement String: {@link tabPlaStr}
 * @param props.tbcGhoBoo   - Tab-Bar-Component Ghost Boolean: Marks this as a
 *                            decorative ghost copy during a placement-change
 *                            animation; defaults to false.
 *
 * @returns The tab bar's own nav element, including each tab button, the
 *          sliding indicator, the brand button, and the rail pull handle
 *          (drawn only in the side placement when the app is 720px wide or
 *          less).
 *
 * @example
 * ```tsx
 * TabBarCom({ actIdeStr, className, onChange, ... }) // => <TabBarCom />
 * ```
 *
*/

function TabBarCom ( { actIdeStr, className = '', onChange, onTogRaiFun, raiOpeBoo, tabPlaStr, tbcGhoBoo = false } : TbcProTyp ) : React.JSX.Element {


	const navEleRef = React.useRef< HTMLElement | null >( null ); // What: Nav Element Reference. Why: This gives the effect a handle on the actual nav DOM node. How: This is attached via the nav element's ref prop and read inside the layout effect to query and measure it.

	const [ indRecObj, setIndRecObj ] = React.useState< { heiNum : number, lefNum : number, topNum : number, widNum : number } | null >( null ); // What: Indicator Rect Object And Setter. Why: This holds the active tab's measured position and size so the sliding indicator pill can be rendered. How: This is computed by meaPosFun and consumed in the JSX style to position the indicator span.


	React.useLayoutEffect( () => { // What: Indicator Position Layout Effect. Why: This must measure and set the indicator's position before the browser paints, avoiding a visible flash. How: This measures the active button on mount and on dependency change, re-measures on resize via a ResizeObserver and a window resize listener, and cleans both up on unmount.


		// #region Measure Position

		const meaPosFun = () => { // What: Measure Position Function. Why: This centralizes the logic for locating the active tab button and computing the indicator's rect. How: This queries the active button, bails out if none exists, then sets indRecObj from its bounding rect relative to the nav.


			// #region Active Tab Lookup

			const navCurEle = navEleRef.current; // What: Nav Current Element. Why: This gives a stable local reference to the live nav DOM node for this measurement pass. How: This is read once from navEleRef.current and reused for the querySelector and rect calls below.


			if ( !navCurEle ) return; // What: Nav Missing Guard. Why: The ref's type allows null, so the guard narrows it before it is used. How: This bails out of the measurement early when there is no nav element to measure against.



			const butActEle = navCurEle.querySelector( '[data-element-name-hook~="navTabBut"][aria-current="page"]' ); // What: Button Active Element. Why: This is the specific tab button the indicator needs to sit under. How: This is found by querying the nav for the tab button whose aria-current is `page`.


			if ( !butActEle ) { setIndRecObj( null ); return; } // What: No Active Button Guard. Why: No tab is currently marked active, such as mid-transition. How: This clears the indicator to hide it and bails out of the rest of the measurement.

			// #endregion Active Tab Lookup



			// #region Indicator Measurement

			const navRecObj = navCurEle.getBoundingClientRect(); // What: Nav Rect Object. Why: The indicator's position must be relative to the nav rather than the viewport. How: This is used to subtract the nav's own offset from the active button's rect below.
			const butRecObj = butActEle.getBoundingClientRect(); // What: Button Rect Object. Why: This gives the raw viewport position and size of the active tab. How: This is combined with navRecObj to compute the nav-relative position stored in indRecObj.


			setIndRecObj({ // What: Indicator Rect Update Call. Why: This publishes the freshly-measured position and size so the indicator pill re-renders in the right place. How: This builds the lefNum/topNum/widNum/heiNum shape from the two bounding rects above.


				heiNum : butRecObj.height,                                       // What: Height Number. Why: This sizes the indicator pill to match the active tab's height. How: This is taken directly from the active button's bounding rect.
				lefNum : butRecObj.left - navRecObj.left + navCurEle.scrollLeft, // What: Left Number. Why: This positions the indicator pill horizontally over the active tab. How: This is computed from the active button's bounding rect minus the nav's, plus the current scroll offset.
				topNum : butRecObj.top - navRecObj.top + navCurEle.scrollTop,    // What: Top Number. Why: This positions the indicator pill vertically over the active tab. How: This is computed from the active button's bounding rect minus the nav's, plus the current scroll offset.
				widNum : butRecObj.width                                         // What: Width Number. Why: This sizes the indicator pill to match the active tab's width. How: This is taken directly from the active button's bounding rect.


			});

			// #endregion Indicator Measurement


		};


		meaPosFun(); // What: Initial Measurement Call. Why: This positions the indicator immediately on mount or dependency change, without waiting for a resize. How: This invokes meaPosFun once, synchronously.

		// #endregion Measure Position



		// #region Resize Observation

		const navCurEle = navEleRef.current;                                                           // What: Nav Current Element. Why: This is needed here to set up the resize observation below. How: This is read once and reused for the ResizeObserver's observe call and the guard on the next line.
		const resObsObj = navCurEle && window.ResizeObserver ? new ResizeObserver( meaPosFun ) : null; // What: Resize Observer Object. Why: The indicator must re-measure whenever the nav's own layout changes size, not just the window. How: This is created only when both the nav element and the ResizeObserver API are available, and it calls meaPosFun on every observed resize.


		if ( resObsObj && navCurEle ) resObsObj.observe( navCurEle ); // What: Resize Observer Start Guard. Why: This should only begin observing once both the observer and the nav element actually exist. How: This starts watching the nav element for size changes.



		window.addEventListener( 'resize', meaPosFun ); // What: Window Resize Listener. Why: This catches viewport-level resizes that would not necessarily change the nav element's own size but could still shift the tab layout. How: This re-runs meaPosFun on every window resize event.

		// #endregion Resize Observation



		return () => { // What: Effect Cleanup Function. Why: This prevents leaking the observer and listener across re-runs or after unmount. How: This disconnects the resize observer and removes the window resize listener.


			if ( resObsObj ) resObsObj.disconnect(); // What: Resize Observer Teardown Guard. Why: This should only disconnect if an observer was actually created. How: This stops the observer from watching the nav element.



			window.removeEventListener( 'resize', meaPosFun ); // What: Window Resize Listener Teardown. Why: This matches the addEventListener above so the listener does not outlive this effect run. How: This removes the same function reference that was registered.


		};


	}, [ actIdeStr, tabPlaStr, raiOpeBoo ] ); // What: Effect Dependency Array. Why: This effect must re-run whenever a change to one of these values could move or resize the active tab's indicator target. How: actIdeStr changes which button is marked active, tabPlaStr changes the tab bar's placement and therefore its whole layout, and raiOpeBoo toggling the rail open or closed can resize the nav itself.



	return (


		<nav
			ref={ navEleRef }

			className={` ${ cssModObj.appTabNav }   ${ tabPlaStr === 'bottom' ? cssModObj.appTabNavBottom : '' }   ${ tabPlaStr === 'side' ? cssModObj.appTabNavSide : '' }   ${ tabPlaStr === 'top' ? cssModObj.appTabNavTop : '' }   ${ className } `}

			data-element-name-hook='appTabNav'
			data-rail-open-active={ raiOpeBoo || undefined } // What: Rail Open Active Attribute. Why: The side rail slides into view as a drawer on a small screen while it's open. How: This sets the presence-only attribute while raiOpeBoo is true and removes it otherwise.

			aria-hidden={ tbcGhoBoo || undefined } // What: ARIA Hidden Attribute. Why: A ghost copy is purely decorative during its exit animation. How: This hides the bar from assistive technology only while tbcGhoBoo is true and leaves the attribute off otherwise.
			aria-label='Sections'
		>{ /* What: App Tab Nav Element. Why: This is TabBarCom's own root element, holding the tab buttons, the brand button, the rail handle, and the sliding indicator. How: This renders as an actual <nav> landmark, positioned and laid out per tabPlaStr and styled with the caller's own className. Its data-element-name-hook is read by the tours, help mode, the support form, and the test suites. */ }


			{ indRecObj && ( // What: Indicator Visibility Check. Why: There is nothing to position until a measurement has actually happened. How: This renders the indicator span only while indRecObj holds a value, otherwise it renders nothing at all.


				<span
					className={ cssModObj.tabIndSpa }

					style={{
						height    : indRecObj.heiNum + 'px',
						transform : `translate( ${ indRecObj.lefNum }px, ${ indRecObj.topNum }px )`,
						width     : indRecObj.widNum + 'px'
					}}

					aria-hidden='true'
				/> // What: Tab Indicator Span Element. Why: This is the small sliding pill that visually marks the active tab. How: This is positioned absolutely by its module, then moved and sized by inline style from indRecObj's measured offsets and size.


			) }



			<button
				className={ cssModObj.tabBraBut }

				type='button'

				aria-label='Ease My Life, go to the Today page'

				onClick={ () => onChange( 'today' ) }
			>{ /* What: Tab Brand Button Element. Why: The logo/wordmark should also work as a shortcut back to the Today tab, except in the bottom placement, which hides the brand button. How: This wraps the wordmark span in a real button and jumps to 'today' on click. */ }


				<span
					className={ cssModObj.braWorSpa }

					aria-hidden='true'
				>{ /* What: Brand Wordmark Span Element. Why: The side and top bars lead with the full "Ease My Life" wordmark, which the top bar cuts to the mark alone when the app is 500px wide or less. How: This wraps a small logo mark and the two text lines below, hidden from screen readers since the button's own label already covers it. */ }


					<span className={ cssModObj.worMarSpa }>{ /* What: Wordmark Mark Span Element. Why: The wordmark shows the small logo mark beside the text. How: This wraps a simplified copy of the logo SVG. */ }


						<BraMarCom claNamStr={ cssModObj.worMarSvg } />{ /* What: Brand Mark Component. Why: This draws the small logo mark that accompanies the wordmark text. How: This renders the shared logo mark in its simplified form, the glyph alone, without the grid lines or clipped badge outline. */ }


					</span>



					<span className={ cssModObj.worLinSpa }>{ /* What: Wordmark Lines Span Element. Why: The wordmark's text reads more naturally as two stacked lines than one long run. How: This wraps the "Ease" and "My Life" spans below. */ }


						<span className={ cssModObj.worEasSpa }>Ease</span>{ /* What: Wordmark Ease Span Element. Why: This is the wordmark's first line of text. How: This renders the literal word "Ease" on its own line. */ }

						{ ' ' }{ /* What: Wordmark Space Text. Why: The two stacked lines read as "Ease My Life" to anything that joins the visible text, and an accessible name must contain that text. How: This renders a space that takes no room, since the lines sit in a flex column that ignores whitespace between its items. */ }

						<span className={ cssModObj.worLifSpa }>My Life</span>{ /* What: Wordmark Life Span Element. Why: This is the wordmark's second line of text. How: This renders the literal words "My Life" on their own line. */ }


					</span>


				</span>


			</button>



			{ TAB_OBJ_ARR.map( ( tabConObj ) => ( // What: Tab Button List Render. Why: One button is needed per configured tab, and the set of tabs is data, not hardcoded markup. How: This maps TAB_OBJ_ARR to one button element per entry, keyed by its ideStr.


				<button
					key={ tabConObj.ideStr }

					className={ cssModObj.navTabBut }

					data-element-name-hook='navTabBut'
					data-tab-button-key={ tabConObj.ideStr }

					aria-current={ tabConObj.ideStr === actIdeStr ? 'page' : undefined } // What: ARIA Current Attribute. Why: Assistive technology should announce which tab is open. How: This marks the button as the current page when its ideStr matches actIdeStr and leaves the attribute off otherwise.
					aria-label={ tabConObj.labStr } // What: ARIA Label. Why: When the label is hidden (the bottom bar narrower than 720px, the top bar 720px wide or less), the button shows only its icon, which leaves it nameless to screen readers. How: This names the button with the same text as its label, so it reads the same at every width.

					onClick={ () => onChange( tabConObj.ideStr ) }
				>{ /* What: Nav Tab Button Element. Why: This is the clickable control for switching to this specific tab. How: This marks itself current via aria-current when its own ideStr matches actIdeStr, and calls onChange with its ideStr when clicked. Its data-element-name-hook is read by layout code and the test suites. */ }


					<IcoSvgCom
						className={ cssModObj.tabIcoSvg }

						icoNamStr={ tabConObj.icoStr }
						sizSteStr='p01' // Vertical Rhythm Base Plus 1 ~= 19.304px
					/>{ /* What: Icon SVG Component. Why: Every tab needs a recognizable glyph alongside its label. How: This renders the icon named by the tab's own icoStr at a fixed size. */ }



					<span className={ cssModObj.tabLabSpa }>{ tabConObj.labStr }</span>{ /* What: Tab Label Span Element. Why: Each tab carries its own text label, hidden when the bottom bar is narrower than 720px or the top bar is 720px wide or less. How: This renders the tab's own labStr. */ }


				</button>


			))}



			<button
				className={ cssModObj.raiHanBut }

				data-element-name-hook='raiHanBut'

				type='button'

				aria-expanded={ raiOpeBoo }
				aria-label={ raiOpeBoo ? 'Collapse menu' : 'Expand menu' } // What: ARIA Label. Why: The handle's name should say what pressing it will do. How: This reads "Collapse menu" while raiOpeBoo is true and "Expand menu" otherwise.

				onClick={ onTogRaiFun }
			>{ /* What: Rail Handle Button Element. Why: On small screens the rail collapses into an off-canvas drawer that needs a visible, CSS-gated pull handle to open and close it, riding the rail's outer edge. How: This toggles raiOpeBoo via onTogRaiFun and flips its own chevron icon to reflect the current state. Its data-element-name-hook is read by help mode, this file's own focus handoff, and the test suites. */ }


				<svg
					className={ cssModObj.raiChvSvg }

					fill='none'
					stroke='currentColor'
					strokeLinecap='round'
					strokeLinejoin='round'
					strokeWidth='2.2'
					viewBox='0 0 24 24'
				>{ /* What: Rail Chevron SVG Element. Why: The handle needs a small directional icon showing which way it will move. How: This is a fixed-viewBox icon sized by its class to the rhythm's base step, which its class turns half way round while the handle reads expanded. */ }


					<path d='M 9 6 L 15 12 L 9 18' />{ /* What: Chevron Path Element. Why: This draws the actual arrow shape the handle icon shows. How: This draws a right-pointing chevron. */ }


				</svg>


			</button>


		</nav>


	);


}

// #endregion TabBarCom



// #region AppRooCom

/**
 * AppRooCom = App Root Component
 *
 * @summary
 * Owns the single source of truth for which of the five tabs is active and
 * renders the app's shell around it, including the persistent tab bar (plus
 * its ghost copy during a placement-change animation), the active tab's own
 * content component, and every onboarding/tour overlay layered on top. Also
 * resolves and applies the current color palette, tracks the system's
 * dark-mode preference, and manages the animated crossfade between tab bar
 * placements when the user changes it in Settings.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props - This component does not use any props.
 *
 * @returns The app's rendered shell, including the current tab bar, the active
 *          tab's own content, and any onboarding overlay that's currently
 *          running.
 *
 * @example
 * ```tsx
 * AppRooCom() // => <AppRooCom />
 * ```
 *
*/

function AppRooCom () : React.JSX.Element {


	// #region App State Setup

	const onbDemBoo = typeof location !== 'undefined' && location.hash.indexOf( 'onboard' ) !== -1; // What: Onboard Demo Boolean. Why: This lets #onboard-demo/#onboard run the app against a fresh clean state without touching the user's real saved data. How: This checks the URL hash for the `onboard` substring.

	const [ staAppObj, actStoObj ] = useAppStaFun( onbDemBoo ? { iniObj : SED_NAM_OBJ.buiCleFun(), perBoo : false } : undefined ); // What: State App Object. Why: This is the entire app's persisted state. How: This calls useAppStaFun, seeded with a clean, non-persisted state when the onboarding demo flag is set, otherwise loading the real persisted state normally. // What: Action Store Object. Why: These are the actions that mutate that state. How: This reads the second value useAppStaFun returns.

	const accSynObj = useSynRunFun( actStoObj, staAppObj, !onbDemBoo ); // What: Account Sync Object. Why: Paid sync follows the account and syncs the state from the app root, where both live. How: This runs the sync hook, switched off for the onboarding demo, whose state must never sync.

	// #endregion App State Setup



	// #region Rail Scroll Hooks

	useRaiFocFun(); // What: Use Rail Focus Function Call. Why: A keyboard-focused control in a pill rail should stay in view. How: This attaches the shared focus listener for as long as the app is mounted.

	useRaiWheFun(); // What: Use Rail Wheel Function Call. Why: A pill rail should scroll with a mouse wheel. How: This attaches the shared wheel listener for as long as the app is mounted.

	// #endregion Rail Scroll Hooks



	// #region Tab And Rail State

	const [ actIdeStr, setActIdeStr ] = React.useState( () => ( // What: Active Identifier String And Setter. Why: This tracks which of the five tabs is currently shown. How: This starts on 'settings' when the URL hash is #settings (a deep link), otherwise defaults to 'today'.


		location.hash === '#settings' ? 'settings' : 'today' // What: Deep Link Check. Why: This decides which tab the app should first show. How: This checks the URL hash for #settings and defaults to 'today' otherwise.


	) );



	const maiInnRef = React.useRef< HTMLDivElement | null >( null ); // What: Main Inner Reference. Why: Every non-Today tab shares one .maiInnDiv wrapper (remounted per switch), so a single ref reused across all of them is enough, unlike Today which manages its own instance. How: This is attached to the shared maiInnDiv div's ref prop below and read by BacFloCom to measure it.



	const [ raiOpeBoo, setRaiOpeBoo ] = React.useState( false ); // What: Rail Open Boolean And Setter. Why: On small screens the nav collapses into an off-canvas drawer that starts closed. How: This is toggled by the pull handle and by a running tour, and closed by choosing a tab, by Escape, or by a tap on the scrim.

	// #endregion Tab And Rail State



	// #region Tour Resume State

	const [ actPicStr, setActPicStr ] = React.useState( () => resTouFun( staAppObj, PIC_TOU_STR ) ); // What: Active Picker String And Setter. Why: This tracks which sample picker's mini-tour is running, kept here (not in TabTodCom) since Step 1 navigates away to the Pickers tab and would unmount TabTodCom. How: This seeds itself from a persisted activeTour on first mount so a reload resumes the tour instead of losing it.
	const [ actPagStr, setActPagStr ] = React.useState( () => resTouFun( staAppObj, PAG_TOU_STR ) ); // What: Active Page String And Setter. Why: This tracks which "Explore the {page}" page tour is running, kept here for the same reason as actPicStr: some page tours navigate away from Today and would unmount it. How: This seeds itself from a persisted activeTour on first mount so a reload resumes the tour instead of losing it.
	const [ actFeaStr, setActFeaStr ] = React.useState( () => resTouFun( staAppObj, FEA_TOU_STR ) ); // What: Active Feature String And Setter. Why: This tracks which App Features tutorial is running, kept here since most of these live on Pickers/Settings, not Today. How: This seeds itself from a persisted activeTour on first mount so a reload resumes the tour instead of losing it.

	// #endregion Tour Resume State



	// #region Tour Rail Sync

	const onbEveObj = useEmlTouFun(); // What: Onboarding Event Object. Why: The Welcome Tour needs to auto-open/close the rail while running, even outside the user's own manual toggling. How: This subscribes to the shared tour event bus's touPhaStr/wanRaiBoo/touSteNum fields, read by the effect right below.


	React.useEffect( () => { // What: Rail Sync Effect. Why: A running tour needs to force the rail open/closed to spotlight nav buttons, without fighting the user's own manual toggle outside of a tour. How: This applies onbEveObj.wanRaiBoo to raiOpeBoo whenever the bus reports an active tour phase.


		if ( onbEveObj.touPhaStr === 'tour' && typeof onbEveObj.wanRaiBoo === 'boolean' ) setRaiOpeBoo( onbEveObj.wanRaiBoo ); // What: Tour Rail Sync Guard. Why: Only a tour actively publishing a boolean wanRaiBoo should override the rail's state. How: This applies the bus's requested open/closed value to raiOpeBoo when both conditions hold.


	}, [ onbEveObj.touPhaStr, onbEveObj.wanRaiBoo, onbEveObj.touSteNum ] ); // What: Effect Dependency Array. Why: This effect re-runs whenever the tour's phase, desired rail state, or step changes. How: touPhaStr/wanRaiBoo changes are the obvious triggers; touSteNum is included too so two consecutive nav-button steps (which both want the rail open, an unchanged value) still get re-evaluated and re-corrected.

	// #endregion Tour Rail Sync



	// #region Rail Drawer Layer

	const [ draLayBoo, setDraLayBoo ] = React.useState( false ); // What: Drawer Layer Boolean And Setter. Why: The rail is only a dimming drawer at 720px wide and below in the side placement, and the keyboard and inert behavior below belong to that layer alone. How: This holds whether the scrim is drawn, measured by the effect below.
	const [ scrMouBoo, setScrMouBoo ] = React.useState( false ); // What: Scrim Mounted Boolean And Setter. Why: The scrim has to stay in the page while it fades out after the drawer closes. How: This turns true as the drawer opens and false once the fade-out ends.

	const scrEleRef = React.useRef< HTMLDivElement | null >( null ); // What: Scrim Element Reference. Why: The effect below reads whether the scrim is drawn, and so whether the rail is acting as a drawer. How: This is attached to the scrim.

	const modLayBoo = raiOpeBoo && draLayBoo && onbEveObj.touPhaStr !== 'tour'; // What: Modal Layer Boolean. Why: An open drawer dims the page and holds the visitor in it, but a running tour opens the rail itself and drives it. How: This is true while the drawer is open as a layer and no tour is running.



	React.useEffect( () => { // What: Drawer Measure Effect. Why: Whether the scrim is drawn depends on the app's width and the tab placement, which a resize can change while the drawer is open. How: This reads the scrim's display now and again on every resize while the drawer is open.


		const meaDraFun = () => setDraLayBoo( !!scrEleRef.current && getComputedStyle( scrEleRef.current ).display !== 'none' ); // What: Measure Drawer Function. Why: Both the first run and each resize need the same reading. How: This sets draLayBoo to whether the scrim, when mounted, is drawn.


		meaDraFun(); // What: First Measure Call. Why: The drawer's state is known as soon as it opens or closes. How: This takes a reading now.



		if ( !raiOpeBoo ) return; // What: Closed Drawer Guard. Why: Only an open drawer can be resized into or out of its layer. How: This skips the resize listener while the rail is closed.



		window.addEventListener( 'resize', meaDraFun ); // What: Resize Listener Add Call. Why: Widening the window turns the drawer into an ordinary rail. How: This measures again on every resize.



		return () => window.removeEventListener( 'resize', meaDraFun ); // What: Resize Listener Cleanup. Why: A closed drawer needs no listener. How: This removes it.


	}, [ raiOpeBoo, staAppObj.appearance.tabPlacement ] ); // What: Effect Dependency Array. Why: This must measure again whenever the rail opens or closes or the placement changes. How: raiOpeBoo and the placement are the two values the scrim's display follows.



	React.useEffect( () => { // What: Scrim Mount Effect. Why: The scrim has to exist while the drawer is open and until its fade-out has played. How: This mounts it as the rail opens, and drops it at once when it isn't drawn.


		if ( raiOpeBoo ) setScrMouBoo( true ); // What: Open Branch. Why: An open rail always has its scrim in the page. How: This mounts it.

		else if ( !draLayBoo ) setScrMouBoo( false ); // What: Undrawn Branch. Why: A scrim that isn't drawn plays no fade-out to wait for. How: This unmounts it at once.


	}, [ raiOpeBoo, draLayBoo ] ); // What: Effect Dependency Array. Why: This must check again whenever the rail opens or closes or the scrim's drawn state is measured. How: raiOpeBoo and draLayBoo are the two values it reads.



	const cloRaiFun = () => { // What: Close Rail Function. Why: Escape and a tap on the scrim both close the drawer, and focus has to come back to the handle that opened it. How: This closes the rail, then focuses its handle.


		setRaiOpeBoo( false ); // What: Rail Close Call. Why: The drawer closes. How: This resets raiOpeBoo to false.

		document.querySelector< HTMLElement >( '[data-element-name-hook~="raiHanBut"]' )?.focus(); // What: Handle Focus Call. Why: The visitor should land where the drawer was opened from instead of on the page. How: This focuses the rail's handle, found by its hook, the first one in the page being the real bar's.


	};


	useEscCanFun( modLayBoo, cloRaiFun ); // What: Use Escape Cancel Function Call. Why: Escape should close the open drawer layer. How: This registers cloRaiFun on the escape stack while modLayBoo is true.

	useModIneFun( scrEleRef, modLayBoo ); // What: Use Modal Inert Function Call. Why: A layer portaled onto the body, such as help mode's overlay, must not take focus or be read over the open drawer. How: This makes the body's other children inert while modLayBoo is true, live regions aside.

	// #endregion Rail Drawer Layer



	const maiEleRef = React.useRef< HTMLElement | null >( null ); // What: Main Element Reference. Why: selTabFun resets the shared main scroller's position on tab switch, and it and the skip link move focus to it. How: This is attached to main's own ref prop below.



	// #region Placement Switch State

	const [ exiPlaStr, setExiPlaStr ] = React.useState< string | null >( null ); // What: Exiting Placement String And Setter. Why: The old nav bar's ghost copy needs to know which placement it's animating away from. How: This is set to the previous placement when tabPlaStr changes, then cleared after the exit keyframe finishes.
	const [ navEntBoo, setNavEntBoo ] = React.useState( false );                 // What: Nav Entering Boolean And Setter. Why: The real nav bar needs to know when it's mid-entrance so it can play its staggered enter-from-edge keyframe. How: This is set true when tabPlaStr changes and cleared after the enter keyframe finishes.

	const prePlaRef = React.useRef( staAppObj.appearance.tabPlacement ); // What: Previous Placement Reference. Why: The layout-switch effect needs to remember the last placement across renders to detect an actual change. How: This starts at the current persisted placement and is updated by the effect below whenever tabPlaStr changes.

	// #endregion Placement Switch State



	// #region Tab Selection

	const actIdeRef = React.useRef( actIdeStr ); // What: Active Identifier Reference. Why: selTabFun is created once, so it needs the shown tab's current ID to tell a real switch from a press on the same tab. How: This starts at the first tab and is written by selTabFun.


	const selTabFun = React.useCallback( ( tabIdeStr : string ) => { // What: Select Tab Function. Why: Switching tabs should always land at the top of the new tab, not keep the previous tab's scroll position. How: This sets the active tab, closes the rail, moves focus to the rail's handle from a tab bar where it's drawn or to the main area from inside the leaving tab, and resets the shared main scroller's scrollTop to 0.


		setActIdeStr( tabIdeStr ); // What: Active Tab Update Call. Why: This is the actual tab switch. How: This writes the requested tab ID into actIdeStr.

		setRaiOpeBoo( false ); // What: Rail Close Call. Why: Selecting a tab should always close an open rail drawer. How: This forces raiOpeBoo to false regardless of its prior value.


		if ( document.activeElement?.closest( '[data-element-name-hook~="appTabNav"]' ) ) document.querySelector< HTMLElement >( '[data-element-name-hook~="raiHanBut"]' )?.focus(); // What: Drawer Focus Handoff. Why: A closing drawer hides the tab that holds focus, which would drop focus to the page. How: This focuses the rail's handle when focus sits in a tab bar, which does nothing where the handle isn't drawn.


		if ( tabIdeStr !== actIdeRef.current && maiEleRef.current?.contains( document.activeElement ) ) maiEleRef.current.focus( { preventScroll : true } ); // What: Main Focus Handoff. Why: A header's page link or logo unmounts with its tab, which would drop focus to the page. How: This focuses the main area, which stays mounted, when a real switch is pressed from inside it.

		actIdeRef.current = tabIdeStr; // What: Active Identifier Update. Why: The next press compares against this tab. How: This stores the requested ID.


		if ( maiEleRef.current ) maiEleRef.current.scrollTop = 0; // What: Scroll Reset Guard. Why: The shared main scroller would otherwise keep the previous tab's scroll position. How: This zeroes the scroll position of the main element, if it's currently mounted.


	}, [] ); // What: Callback Dependency Array. Why: selTabFun only closes over stable setters and refs, none of which ever change identity. How: An empty array means this callback is created once and never recreated.

	// #endregion Tab Selection



	// #region System Dark And Theme Application

	const [ sysDarBoo, setSysDarBoo ] = React.useState( () => ( // What: System Dark Boolean And Setter. Why: When the user has "System preference" selected, the applied theme must track the OS's own light/dark setting. How: This starts from the current prefers-color-scheme media query result, then is kept in sync by the effect below.


		typeof matchMedia === 'function' && matchMedia( '(prefers-color-scheme: dark)' ).matches // What: Initial Dark Mode Check. Why: The starting value for sysDarBoo must reflect the OS's current preference immediately, without waiting for the effect below to run. How: This safely checks matchMedia support before querying the prefers-color-scheme media query's current match state.


	) );


	React.useEffect( () => { // What: System Dark Listener Effect. Why: sysDarBoo needs to update live if the OS switches light/dark mode while the app is open, not just on load. How: This subscribes a change listener to the prefers-color-scheme media query and cleans it up on unmount.


		if ( typeof matchMedia !== 'function' ) return; // What: No MatchMedia Guard. Why: The listener only works where matchMedia exists. How: This bails out of the effect entirely when matchMedia isn't available, leaving sysDarBoo at its initial value.



		const medQueObj = matchMedia( '(prefers-color-scheme: dark)' ); // What: Media Query Object. Why: The same query used for the initial value must be reused here so the listener matches. How: This is the live MediaQueryList that the change listener below attaches to.


		const onDarChaFun = ( chaEveObj : MediaQueryListEvent ) => setSysDarBoo( chaEveObj.matches ); // What: On Dark Change Function. Why: The OS's own light/dark setting can change at any time while the app is open. How: This updates sysDarBoo to the media query's current match state whenever it fires a change event.


		medQueObj.addEventListener( 'change', onDarChaFun ); // What: Dark Change Subscribe Call. Why: sysDarBoo needs to be kept live, not just set once at mount. How: This registers onDarChaFun to run on every future change event from medQueObj.



		return () => medQueObj.removeEventListener( 'change', onDarChaFun ); // What: Effect Cleanup Return. Why: The change listener must not outlive this effect run. How: This removes the exact same onDarChaFun reference that was added above.


	}, [] ); // What: Effect Dependency Array. Why: This effect only ever needs to subscribe once, on mount. How: An empty array means it never re-subscribes or re-runs after the initial mount.



	React.useEffect( () => { // What: Theme Application Effect. Why: The active palette must be recalculated and applied whenever the persisted appearance settings or the system's dark-mode state change. How: This resolves the active theme key, picks the matching palette (built-in or custom), and applies it to the document.


		const appCurObj = staAppObj.appearance;                          // What: Appearance Current Object. Why: The theme key and the custom palette branches below read the persisted appearance settings. How: This reads staAppObj.appearance.
		const theKeyStr = APP_NAM_OBJ.resTheFun( appCurObj, sysDarBoo ); // What: Theme Key String. Why: The actual palette to apply depends on the user's theme choice combined with the current system dark-mode state. How: This resolves both into a single concrete theme key, such as 'ink' or 'customLight'.

		let palResObj; // What: Palette Resolved Object. Why: The concrete color palette to apply isn't known yet, since it depends on which branch below resolves it. How: This is declared here and assigned in exactly one of the branches that follow.


		if ( theKeyStr === 'customLight' && appCurObj.customLight ) palResObj = APP_NAM_OBJ.resCusFun( 'light', appCurObj.customLight ); // What: Custom Light Branch. Why: A user-defined light palette takes priority when that theme key is active and a custom palette actually exists. How: This resolves the user's own saved custom-light colors into a usable palette object.

		else if ( theKeyStr === 'customDark' && appCurObj.customDark ) palResObj = APP_NAM_OBJ.resCusFun( 'dark', appCurObj.customDark ); // What: Custom Dark Branch. Why: Same reasoning as the light branch, for a user-defined dark palette. How: This resolves the user's own saved custom-dark colors into a usable palette object.

		else palResObj = APP_NAM_OBJ.PAL_SET_OBJ[ theKeyStr ] || APP_NAM_OBJ.PAL_SET_OBJ.ink; // What: Built-in Palette Branch. Why: Every other theme key maps to one of the app's own built-in palettes. How: This looks up the resolved key in PAL_SET_OBJ, falling back to the ink palette if the key is somehow unrecognized.



		APP_NAM_OBJ.appPalFun( palResObj ); // What: Apply Palette Call. Why: Resolving a palette does nothing on its own, since it still has to be written to the page. How: This applies the resolved palette's colors onto the document.


	}, [ staAppObj.appearance, sysDarBoo ] ); // What: Effect Dependency Array. Why: The applied palette only ever needs to change when the persisted appearance settings or the system dark-mode state change. How: staAppObj.appearance covers the user's own theme choice/custom colors; sysDarBoo covers the OS-level light/dark toggle.

	// #endregion System Dark And Theme Application



	// #region Placement Switch Animation

	const tabPlaStr = staAppObj.appearance.tabPlacement; // What: Tab Placement String. Why: Both the JSX below and the layout-switch effect need the current resolved placement as a plain value, not buried in staAppObj. How: This reads the persisted tabPlacement.


	React.useLayoutEffect( () => { // What: Layout Switch Animation Effect. Why: Moving the tab bar to a new placement needs a ghost of the old bar to play an exit keyframe while the real bar enters from its new edge. How: This detects an actual placement change, stages the ghost's exit and the real bar's enter flags, then clears them after their keyframes finish.


		// #region Placement Change Detection

		const prePlaStr = prePlaRef.current; // What: Previous Placement String. Why: Detecting an actual change requires comparing against what was last recorded, not just the current value. How: This reads prePlaRef.current, the placement recorded on the previous run.


		if ( prePlaStr === tabPlaStr ) return; // What: No Change Guard. Why: The whole ghost/enter animation should only run when the placement actually changed. How: This bails out of the effect early when the previous and current placement are identical.



		prePlaRef.current = tabPlaStr; // What: Previous Placement Update. Why: The next run of this effect needs to compare against the placement that's current now. How: This overwrites prePlaRef with the newly-confirmed placement.

		// #endregion Placement Change Detection



		if ( redMotFun() ) return; // What: Reduced Motion Guard. Why: A user who prefers reduced motion shouldn't see the ghost/enter animation at all. How: This bails out of the effect, skipping the animation entirely, when the shared redMotFun check reports true.



		// #region Ghost Animation Start

		setExiPlaStr( prePlaStr ); // What: Ghost Exit Trigger. Why: The old nav bar's ghost copy needs to know which placement it's animating away from. How: This mounts the ghost TabBarCom at the previous placement so it can play its exit keyframe.

		setNavEntBoo( true ); // What: Real Bar Enter Trigger. Why: The real nav bar, now in its new slot, needs to play its staggered enter-from-edge keyframe. How: This flags the real bar as entering, which the JSX applies as a className modifier.


		const exiEndTim = setTimeout( () => setExiPlaStr( null ), durMilFun( 'p03' ) );                       // What: Exit End Timeout. Why: The ghost bar must be unmounted once its own exit keyframe has actually finished playing. How: This clears exiPlaStr, removing the ghost, after the exit animation's own p03 duration step. // Duration Base Plus 3 ~= 366.9ms
		const entEndTim = setTimeout( () => setNavEntBoo( false ), durMilFun( 'p03' ) + durMilFun( 'm01' ) ); // What: Enter End Timeout. Why: The entering module class only needs to apply for the duration of the enter keyframe. How: This clears navEntBoo after the enter animation's own p03 duration plus its m01 delay. // Duration Base Plus 3 ~= 366.9ms, Duration Base Minus 1 ~= 119.2ms

		// #endregion Ghost Animation Start



		return () => { // What: Effect Cleanup Function. Why: Both scheduled timeouts must not fire after this effect re-runs or the component unmounts. How: This clears both the exit-end and enter-end timeouts.


			clearTimeout( exiEndTim ); // What: Exit Timeout Clear. Why: A stale exit-end callback firing after a newer effect run began would incorrectly clear a different render's ghost state. How: This cancels the scheduled clearing of exiPlaStr.
			clearTimeout( entEndTim ); // What: Enter Timeout Clear. Why: Same reasoning as the exit timeout, for the enter-end callback. How: This cancels the scheduled clearing of navEntBoo.


		};


	}, [ tabPlaStr ] ); // What: Effect Dependency Array. Why: The whole ghost/enter animation sequence only needs to re-evaluate when the resolved placement itself changes. How: tabPlaStr is the single value this effect's own change-detection, via prePlaRef, is built around.

	// #endregion Placement Switch Animation



	return (


		<div
			className={ cssModObj.appRooDiv }

			data-placement={ tabPlaStr }
		>{ /* What: App Root Div Element. Why: This is AppRooCom's own root element, holding the skip link, the real and ghost nav bars, the rail scrim, the main area, and every onboarding overlay. How: This renders as a plain div, tagged with the current tabPlaStr via a data attribute for CSS layout. */ }


			<a
				className={ cssModObj.skiLinAnc }

				data-element-name-hook='skiLinAnc'

				href='#main'
				inert={ modLayBoo || undefined } // What: Skip Link Inert Attribute. Why: An open drawer layer inerts the main area the link targets, so the link goes inert with the rest of the page. How: This sets the boolean attribute while modLayBoo is true and removes it otherwise.

				onClick={ ( cliEveObj ) => { // What: On Click. Why: The skip link should move focus past the tab bar to the open tab without leaving a hash in the address. How: This leaves a modified click to the browser, then cancels the jump and focuses the main area.


					if ( modCliFun( cliEveObj ) ) return; // What: Modified Click Guard. Why: A click with another button or a modifier key held should open the link the browser's usual way. How: This leaves any such click alone.



					cliEveObj.preventDefault(); // What: Default Jump Cancel. Why: The default jump would add #main to the address. How: This stops the browser's own navigation.

					maiEleRef.current?.focus(); // What: Main Focus Call. Why: The next Tab should continue into the open tab. How: This focuses the main area, which takes focus through its tabIndex of -1.


				} }
			>Skip to main content</a>{ /* What: Skip Link Anchor Element. Why: A keyboard user's first Tab should offer a way straight past the tab bar to the open tab. How: This sits above the screen until focused, then slides into view. Its data-element-name-hook is read by help mode, the tours, the legal pages' script, and the test suites. */ }



			<TabBarCom
				className={ navEntBoo ? cssModObj.appTabNavEntering : '' }

				actIdeStr={ actIdeStr }
				raiOpeBoo={ raiOpeBoo }
				tabPlaStr={ tabPlaStr }

				onChange={ selTabFun }
				onTogRaiFun={ () => setRaiOpeBoo( ( curOpeBoo ) => !curOpeBoo ) }
			/>{ /* What: Tab Bar Component. Why: This is the app's persistent navigation bar. How: This renders in its current placement/entering state, driven by the app's own active tab, rail-open, and placement values. */ }



			{ exiPlaStr && ( // What: Ghost Bar Visibility Check. Why: A ghost copy of the old nav bar only needs to exist while it's still playing its exit keyframe. How: This mounts a second TabBarCom (flagged as a ghost) only while exiPlaStr holds the placement it's animating away from, otherwise nothing.


				<TabBarCom
					className={ cssModObj.appTabNavExiting }

					actIdeStr={ actIdeStr }
					raiOpeBoo={ false }
					tabPlaStr={ exiPlaStr }
					tbcGhoBoo

					onChange={ () => {} }
					onTogRaiFun={ () => {} }
				/> // What: Tab Bar Component. Why: This plays the exit-toward-edge keyframe for the old placement while the real bar above enters its new slot. How: This is rendered at the previous placement, flagged tbcGhoBoo so it is hidden from assistive technology, with no-op handlers since it's purely decorative during its exit animation.


			) }



			{ ( raiOpeBoo || scrMouBoo ) && ( // What: Rail Scrim Visibility Check. Why: A dimming scrim behind the rail should exist while the rail is open and until its fade-out has played. How: This renders the scrim while raiOpeBoo or scrMouBoo is true, otherwise nothing.


				<div
					ref={ scrEleRef }

					className={ cssModObj.raiScrDiv }

					data-element-name-hook='raiScrDiv'
					data-scrim-closing-active={ !raiOpeBoo || undefined } // What: Scrim Closing Active Attribute. Why: Once the rail has closed, the scrim fades out instead of fading in. How: This sets the presence-only attribute while raiOpeBoo is false.

					aria-hidden='true'

					onAnimationEnd={ () => { if ( !raiOpeBoo ) setScrMouBoo( false ); } } // What: On Animation End. Why: The scrim can only leave the page once its fade-out has played. How: This unmounts it when an animation ends while the rail is closed.
					onClick={ cloRaiFun }
				/> // What: Rail Scrim Div Element. Why: A tap on the dimmed area outside an open rail drawer should close it. How: This renders a full-screen overlay that closes the rail when clicked, drawn only in the side placement when the app is 720px wide or less, and hidden from screen readers since it's purely a visual/interaction affordance. Its data-element-name-hook is read by help mode, which leaves a tap on it through so the drawer can close, and by the test suites.


			) }



			<main
				ref={ maiEleRef }

				id='main'

				className={ cssModObj.appConMai }

				data-element-name-hook='appConMai'
				data-tab-today-active={ actIdeStr === 'today' || undefined } // What: Tab Today Active Attribute. Why: The Today tab runs edge to edge in the bottom (below 880px) and top placements, so the main area drops its base side padding while it shows. How: This sets the presence-only attribute while actIdeStr is 'today' and removes it otherwise.

				inert={ modLayBoo || undefined } // What: Main Inert Attribute. Why: An open drawer layer holds the visitor in itself, so the content behind its dimmed scrim can't take focus or be read. How: This sets the boolean attribute while modLayBoo is true and removes it otherwise.

				tabIndex={ -1 } // What: Main Tab Index. Why: The skip link moves focus here, but the main area isn't a control. How: A tabIndex of -1 lets it take focus without joining the Tab order.
			>{ /* What: App Content Main Element. Why: This is the single shared scroll container for whichever tab is currently active, and the skip link's target. How: This renders the update note, then the Today tab directly or every other tab inside a shared maiInnDiv wrapper, based on actIdeStr. Its ID is kept plain as the skip link's target, and its data-element-name-hook is read by the tours, help mode, layout, scroll, and drag-to-reorder code, the support form, and the test suites. */ }


				<UpdNotCom />{ /* What: Update Note Component. Why: A new version that couldn't reload while the app was hidden, since work was still under way, is offered here. How: This renders the note's status region first in the main area, above whichever tab is open. */ }



				{ actIdeStr === 'today' && ( // What: Today Tab Visibility Check. Why: The Today tab is rendered directly, not through the shared maiInnDiv wrapper other tabs use. How: This renders TabTodCom, wrapped in its own fade/key transition div, only while actIdeStr is 'today'.


					<div
						key='today'

						className={ cssModObj.tabFadDiv }
					>{ /* What: Tab Fade Div Element. Why: Switching tabs should play a fade transition, and React needs a stable key to treat each tab as a distinct mounted instance. How: This wraps TabTodCom and remounts (replaying the fade) whenever the active tab changes back to 'today'. */ }


						<TabTodCom
							actStoObj={ actStoObj }
							staAppObj={ staAppObj }
							synBefFun={ accSynObj.synBefFun }
							synNeeFun={ accSynObj.synNeeFun }

							onNavHomFun={ () => selTabFun( 'today' ) }
							onNavTabFun={ selTabFun }
							onStaFeaFun={ setActFeaStr }
							onStaPagFun={ setActPagStr }
							onStaPicFun={ setActPicStr }
						/>{ /* What: Tab Today Component. Why: This is the actual Today tab content and its own onboarding tour launchers. How: This is passed the shared state/actions and the tour-starting setters so it can kick off the picker, page, or app-feature tours. */ }


					</div>


				) }



				{ actIdeStr !== 'today' && ( // What: Other Tabs Visibility Check. Why: Every tab except Today shares one fade wrapper and one maiInnDiv column for its background flourish. How: This renders the two, and inside them whichever specific tab matches actIdeStr, only while actIdeStr isn't 'today'.


					<div
						key={ actIdeStr }

						className={ cssModObj.tabFadDiv }
					>{ /* What: Tab Fade Div Element. Why: Each tab should fade in as it opens, and its flourish has to be clipped before it widens the main area. How: The per-tab key remounts this on every switch, replaying the fade, and its full width clips whatever its column's glyphs push past the edges. */ }


						<div
							ref={ maiInnRef }

							className={ cssModObj.maiInnDiv }
						>{ /* What: Main Inner Div Element. Why: Every non-Today tab needs the same centered column and a shared ref for the background flourish to measure. How: This holds whichever tab matches actIdeStr below, beside its flourish. */ }


							<BacFloCom
								meaEleRef={ maiInnRef }
								tabIdeStr={ actIdeStr }
							/>{ /* What: Background Flourish Component. Why: The decorative background glyphs need to know which tab they're behind and where to measure their bounds. How: This is passed the shared maiInnDiv ref and the current tab ID. */ }



							{ actIdeStr === 'picker' && ( // What: Picker Tab Visibility Check. Why: Only one tab's content should render at a time. How: This renders TabPicCom only while actIdeStr is 'picker'.


								<TabPicCom
									actStoObj={ actStoObj }
									aniStyStr={ staAppObj.appearance.pickAnim }
									staAppObj={ staAppObj }

									onNavHomFun={ () => selTabFun( 'today' ) }
									onNavTabFun={ selTabFun }
								/> // What: Tab Picker Component. Why: This is the actual Pickers tab content. How: This is passed the shared state/actions plus the persisted pick-animation style.


							) }



							{ actIdeStr === 'stats' && ( // What: Stats Tab Visibility Check. Why: Only one tab's content should render at a time. How: This renders TabStaCom only while actIdeStr is 'stats'.


								<TabStaCom
									actStoObj={ actStoObj }
									staAppObj={ staAppObj }

									onNavHomFun={ () => selTabFun( 'today' ) }
									onNavTabFun={ selTabFun }
								/> // What: Tab Stats Component. Why: This is the actual Stats tab content. How: This is passed the shared state/actions.


							) }



							{ actIdeStr === 'data' && ( // What: Data Tab Visibility Check. Why: Only one tab's content should render at a time. How: This renders TabDatCom only while actIdeStr is 'data'.


								<TabDatCom
									actStoObj={ actStoObj }
									staAppObj={ staAppObj }

									onNavHomFun={ () => selTabFun( 'today' ) }
									onNavTabFun={ selTabFun }
								/> // What: Tab Data Component. Why: This is the actual Data tab content. How: This is passed the shared state/actions.


							) }



							{ actIdeStr === 'settings' && ( // What: Settings Tab Visibility Check. Why: Only one tab's content should render at a time. How: This renders TabSetCom only while actIdeStr is 'settings'.


								<TabSetCom
									accSynObj={ accSynObj }
									actStoObj={ actStoObj }
									staAppObj={ staAppObj }

									onNavHomFun={ () => selTabFun( 'today' ) }
									onNavTabFun={ selTabFun }
								/> // What: Tab Settings Component. Why: This is the actual Settings tab content. How: This is passed the shared state/actions.


							) }


						</div>


					</div>


				) }


			</main>



			<WelTouCom
				actIdeStr={ actIdeStr }
				actStoObj={ actStoObj }
				selTabFun={ selTabFun }
				staAppObj={ staAppObj }
			/>{ /* What: Welcome Tour Component. Why: The first-run welcome modal and its driven tour need to run above every tab, regardless of which one is active. How: This is passed the shared state/actions plus the current active tab and the tab-switching function. */ }



			{ actPicStr && ( // What: Picker Tour Visibility Check. Why: A picker mini-tour overlay should only exist while one is actually running. How: This renders PicTouCom only while actPicStr holds a picker ID.


				<PicTouCom
					picIdeStr={ actPicStr }

					actIdeStr={ actIdeStr }
					actStoObj={ actStoObj }
					selTabFun={ selTabFun }
					staAppObj={ staAppObj }

					onCloTouFun={ () => setActPicStr( null ) }
				/> // What: Picker Tour Component. Why: This drives the currently-running sample-picker mini-tour. How: This is passed the specific picker's ID, the shared state/actions, the active tab, the tab-switching function, and a close handler that clears actPicStr.


			) }



			{ actPagStr && ( // What: Page Tour Visibility Check. Why: A page mini-tour overlay should only exist while one is actually running. How: This renders PagTouCom only while actPagStr holds a page ID.


				<PagTouCom
					pagIdeStr={ actPagStr }

					actIdeStr={ actIdeStr }
					actStoObj={ actStoObj }
					selTabFun={ selTabFun }
					staAppObj={ staAppObj }

					onCloTouFun={ () => setActPagStr( null ) }
				/> // What: Page Tour Component. Why: This drives the currently-running "Explore the page" tour. How: This is passed the specific page's ID, the shared state/actions, the active tab, the tab-switching function, and a close handler that clears actPagStr.


			) }



			{ actFeaStr && ( // What: App Feature Tour Visibility Check. Why: An App Features tutorial overlay should only exist while one is actually running. How: This renders FeaTouCom only while actFeaStr holds a feature ID.


				<FeaTouCom
					feaIdeStr={ actFeaStr }

					actIdeStr={ actIdeStr }
					actStoObj={ actStoObj }
					selTabFun={ selTabFun }
					staAppObj={ staAppObj }

					onCloTouFun={ () => setActFeaStr( null ) }
				/> // What: Feature Tour Component. Why: This drives the currently-running App Features tutorial. How: This is passed the specific feature's ID, the shared state/actions, the active tab, the tab-switching function, and a close handler that clears actFeaStr.


			) }


		</div>


	);


}

// #endregion AppRooCom

// #endregion Components



// #region Exports

export { AppRooCom }; // What: Named Export. Why: The root component is this file's only public binding. How: This exports AppRooCom by name, and every other binding in this file stays internal.

// #endregion Exports


