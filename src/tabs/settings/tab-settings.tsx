


// #region Imports

import cssModObj from './tab-settings.module.css'; // What: CSS Module Object. Why: TabSetCom's own styles live in its module. How: Each className reads its hashed class from here.
import React     from 'react';                     // What: React. Why: TabSetCom is built directly on React's own APIs. How: This is used directly (React.useCallback, for one) instead of importing individual named hooks.


import { AccSecCom    } from './account-section.tsx';               // What: Account Section Component. Why: The Account section's sign-in and sync live in their own component. How: This renders them.
import { annStaFun    } from '../../ui/announce.ts';                // What: Announce Status Function. Why: A settled notification permission prompt needs to tell screen reader users its result. How: This is called with a fixed message once the permission changes to granted or blocked.
import { APP_VER_STR  } from '../../constants.ts';                  // What: App Version String. Why: The About section shows the real build version. How: This is rendered in the About section's version row.
import { BraMarCom    } from '../../ui/brand-mark-icon.tsx';        // What: Brand Mark Component. Why: The page header draws the logo mark through this one shared component. How: This renders the logo mark SVG.
import { ButBasCom    } from '../../ui/button.tsx';                 // What: Button Base Component. Why: Actions in this tab, such as enabling notifications, are triggered from this shared button component. How: This is rendered throughout the tab with varying kind/size/icon props.
import { CarSurCom    } from '../../ui/card-surface.tsx';           // What: Card Surface Component. Why: A section's rows sit inside this shared bordered container. How: This wraps each group of rows in the sections below.
import { CelPreCom    } from './previews.tsx';                      // What: Celebration Preview Component. Why: The completion-celebration style picker needs a live preview the user can play. How: This is rendered inside the "Completion celebration" card, driven by celStyStr/celTokNum.
import { ConSupCom    } from './contact-support.tsx';               // What: Contact Support Component. Why: The About section's support form lives in its own file. How: This is rendered once in TabSetCom's About section.
import { DatConCom    } from './data-control.tsx';                  // What: Data Control Component. Why: The Data control section's storage, install, export, import, and reset rows live in their own component. How: This renders them in one card, inside the section's own element.
import { HelButCom    } from '../../help/button.tsx';               // What: Help Button Component. Why: This tab needs its own toggle for entering/exiting help mode, like every other tab. How: This is rendered in the header, toggling helModBoo.
import { HelOveCom    } from '../../help/mode.tsx';                 // What: Help Overlay Component. Why: Help mode needs its own dimmed overlay plus tooltips layered above this tab's real content. How: This is rendered once, driven by helModBoo and SET_HEL_ARR.
import { HolEdiCom    } from './holiday-editor.tsx';                // What: Holiday Editor Component. Why: The Holidays section's own editable list lives in its own file. How: This is rendered once in TabSetCom's Holidays section.
import { LegModCom    } from './legal-docs.tsx';                    // What: Legal Modal Component. Why: The Legal section's "View" buttons need somewhere to actually show the Privacy Policy/Terms of Service text. How: This is rendered once, driven by legDocStr, and closed by clearing that state back to null.
import { NOT_NAM_OBJ  } from '../../platform/notify.ts';            // What: Notification Namespace Object. Why: The Daily Generator's notify-me row needs to read/request the browser's notification permission. How: This is called through its own methods, such as perCheFun().
import { ONB_SPI_ARR  } from '../../state/onboarding-seed-data.ts'; // What: Onboarding Sample-Picker-Identifiers Array. Why: Replaying the welcome tour needs to tell a real, established account apart from one still holding only seeded sample pickers. How: This is checked against staAppObj.pickers to decide whether to self-heal stale onboarding flags before the tour starts.
import { PicAniCom    } from './previews.tsx';                      // What: Picker Animation Component. Why: The picker-animation style picker needs a live preview the user can play. How: This is rendered inside the "Picker animation" card, driven by picPreStr/picTokNum.
import { redMotFun    } from '../../utils/motion.ts';               // What: Reduced Motion Function. Why: The reduced-motion note needs to know whether the user prefers reduced motion. How: This is checked to start redMotBoo.
import { rhyPixFun    } from '../../utils/rhythm.ts';               // What: Rhythm Pixel Function. Why: Pixel layout math here needs the same step sizes the stylesheet uses. How: This returns a vertical rhythm step in pixels at the current root font size.
import { scrBehFun    } from '../../utils/motion.ts';               // What: Scroll Behavior Function. Why: Script-driven scrolls here should jump instead of glide for a user who prefers reduced motion. How: This is called for each scroll's behavior.
import { SED_NAM_OBJ  } from '../../state/seed.ts';                 // What: Seed Namespace Object. Why: The Daily Generator's run time falls back to the one default the seed owns. How: This reads DEF_RUN_STR from it.
import { SegConCom    } from '../../ui/segmented-control.tsx';      // What: Segment Control Component. Why: The tab-bar-placement control is a 3-way exclusive choice, the exact shape this shared control renders. How: This renders the bottom/side/top options, driven by the persisted tabPlacement value.
import { SET_HEL_ARR  } from '../../help/settings-catalog.tsx';     // What: Settings Help Array. Why: Help mode needs this tab's own catalog of tooltip targets. How: This is passed straight to HelOveCom.
import { StyRadCom    } from './style-radio.tsx';                   // What: Style Radio Component. Why: Appearance's "Picker animation" and "Completion celebration" pickers share one radio list. How: This is rendered twice in TabSetCom's Appearance section.
import { TheSecCom    } from './theme-picker.tsx';                  // What: Theme Section Component. Why: Appearance's own Light and Dark theme cards live in their own file. How: This is rendered once in TabSetCom's Appearance section.
import { TIP_URL_STR  } from '../../constants.ts';                  // What: Tip URL String. Why: The About section's "Buy Me a Coffee" button opens the Ko-fi tip page. How: This is opened in a new tab when the button is clicked, and disables the button while unset.
import { TogSwiCom    } from '../../ui/toggle-switch.tsx';          // What: Toggle Switch Component. Why: The setting's on and off switch is the shared sliding switch. How: This is rendered once for each switch, with this file's own module classes.
import { useEdgFadFun } from '../../ui/edge-fade.ts';               // What: Use Edge Fade Function. Why: Every scrolling rail row needs its fades wired and torn down with the component. How: This is called once, with the rail refs and the values that change what overflows.
import { useTrgMapFun } from '../../ui/focus-handoff.ts';           // What: Use Trigger Map Function. Why: The Legal section's two "View" buttons must be found again when their window closes. How: This is called once in the tab to keep each button by document key.


import type { AccSynTyp } from '../../state/sync-run.ts';  // What: Account Sync Type. Why: The Account section shows and acts on the account and its sync. How: This types its prop.
import type { ActStoTyp } from '../../state/store.ts';     // What: Action Store Type. Why: The component changes state through the store's actions. How: This types its actStoObj.
import type { StaAppTyp } from '../../core/data-model.ts'; // What: State App Type. Why: The component reads the current app state. How: This types its staAppObj.

// #endregion Imports



/**
 * tab-settings.tsx = Tab Settings
 *
 * @summary
 * The Settings tab. TabSetCom ties its sections together, each a group of rows
 * for one kind of setting (Appearance, for one), with the larger pieces, such
 * as the theme cards and the support form, in neighboring files. A section
 * rail, on the left above 760px wide and a sticky bar above the sections at
 * 760px and below, tracks and drives scroll position across all of them.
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

// #region SET_SEC_ARR

/**
 * SET_SEC_ARR = Settings Section Array
 *
 * @summary
 * Every entry below shares this exact shape, read by both the section
 * rail's own links and TabSetCom's own scroll-spy/jump-to logic; none of
 * the 7 entries repeat these same fields' own boilerplate comments (see
 * the "Repeated-shape object literals" comment exception in CLAUDE.md).
 * Each entry's own trailing comment instead just names which specific
 * section it represents. Order matters: the rail renders its links in
 * this exact order, matching the order the sections themselves render in.
 *
 * - `ideStr` (String): Identifier String uniquely identifies the section,
 *   compared against actSecStr and used as the section's own secMapRef
 *   key.
 *
 * - `labStr` (String): Label String names the section for the user,
 *   rendered as the rail link's own visible text.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const SET_SEC_ARR = [ // What: Settings Section Array. Why: This drives both the section rail (in this exact order) and the scroll-spy/jump-to logic, keeping the 2 in lockstep. How: This is mapped over in the rail's own nav links and read by the scroll-spy effect and jumSecFun.


	{ ideStr : 'appearance', labStr : 'Appearance'      }, // What: Appearance Section Object. Why: Theme, animation, and layout controls live here. How: This is the first rail link and the tab's own top section.
	{ ideStr : 'daily',      labStr : 'Daily Generator' }, // What: Daily Section Object. Why: The generator's own schedule and notifications live here. How: This is the second rail link.
	{ ideStr : 'holidays',   labStr : 'Holidays'        }, // What: Holidays Section Object. Why: The holiday and days-off editor lives here. How: This is the third rail link.
	{ ideStr : 'data',       labStr : 'Data control'    }, // What: Data Section Object. Why: Storage status, install, export, import, and reset live here. How: This is the fourth rail link.
	{ ideStr : 'account',    labStr : 'Account'         }, // What: Account Section Object. Why: Sign-in and sync live here. How: This is the fifth rail link.
	{ ideStr : 'about',      labStr : 'About'           }, // What: About Section Object. Why: App identity, the replay tour, and contact support live here. How: This is the sixth rail link.
	{ ideStr : 'legal',      labStr : 'Legal'           }  // What: Legal Section Object. Why: The Privacy Policy and Terms of Service live here. How: This is the last rail link, given extra room below it by the Legal spacer effect so its own top can scroll up to the spy's base line.


];

// #endregion SET_SEC_ARR

// #endregion Constants



// #region Helpers

// #region forRunFun

/**
 * forRunFun = Format Run Function
 *
 * @summary
 * Formats a 24-hour "HH:MM" run-time string, as persisted for the Daily
 * Generator's automatic run time, into a friendly 12-hour clock label
 * such as "4:00 AM" for the Daily Generator section's own copy.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param runTimStr - Run Time String: The raw 24-hour "HH:MM" string to
 *                    format; defaults to '04:00' when missing or falsy.
 *
 * @returns The formatted 12-hour clock label, such as "4:00 AM".
 *
 * @example
 * ```ts
 * forRunFun('04:00') // => '4:00 AM'
 * ```
 *
*/

function forRunFun ( runTimStr : string ) : string {


	const [ houValNum, minValNum ] = ( runTimStr || SED_NAM_OBJ.DEF_RUN_STR ).split( ':' ).map( Number ); // What: Hour Value Number. Why: The raw "HH:MM" string must be split into numeric parts before it can be reformatted. How: This splits runTimStr (or the default run time) on ':', maps both halves through Number, and keeps the first. // What: Minute Value Number. Why: The minutes are the second half. How: This keeps the second half.

	const merSufStr = houValNum < 12 ? 'AM' : 'PM';               // What: Meridiem Suffix String. Why: A 12-hour label needs to say whether the hour is morning or afternoon/evening. How: This reads 'AM' for any hour before noon, 'PM' otherwise.
	const houDisNum = houValNum % 12 === 0 ? 12 : houValNum % 12; // What: Hour Display Number. Why: A 24-hour hour of 0 or 12 must read as "12" on a 12-hour clock, never "0". How: This takes the 24-hour hour modulo 12, substituting 12 whenever that remainder is 0.



	return `${ houDisNum }:${ String( minValNum ).padStart( 2, '0' ) } ${ merSufStr }`; // What: Formatted Label Return. Why: This is the function's whole purpose, a friendly "H:MM AM/PM" string. How: This joins houDisNum, the zero-padded minute, and merSufStr with the literal punctuation a 12-hour clock label needs.


}

// #endregion forRunFun

// #endregion Helpers



// #region Components

type SacProTyp = { heaTexStr : string }; // What: Section-Header-Component Props Type. Why: Each section's header names the section it opens. How: This types SecHeaCom's props.

// #region SecHeaCom

/**
 * SecHeaCom = Section Header Component
 *
 * @summary
 * Renders a section's header: the small kicker heading naming the section,
 * over a dividing line, in the same style for every section.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.heaTexStr - Heading Text String: The section's own name.
 *
 * @returns The section header div holding its kicker span.
 *
 * @example
 * ```tsx
 * SecHeaCom({ heaTexStr }) // => <SecHeaCom />
 * ```
 *
*/

function SecHeaCom ( { heaTexStr } : SacProTyp ) : React.JSX.Element {


	return (


		<div className={ cssModObj.secHeaDiv }>{ /* What: Section Header Div Element. Why: Every section names itself with this same small heading style. How: This wraps the section's own kicker span below. */ }


			<span className={ cssModObj.secKicSpa }>{ heaTexStr }</span>{ /* What: Section Kicker Span Element. Why: The section's own name uses the shared small kicker style. How: This renders heaTexStr. */ }


		</div>


	);


}

// #endregion SecHeaCom



type SicProTyp = { labTexStr : string, subTexStr : string }; // What: Settings-Info-Component Props Type. Why: Each row names itself and describes itself in one block. How: This types SetInfCom's name and description.

// #region SetInfCom

/**
 * SetInfCom = Settings Info Component
 *
 * @summary
 * Renders the info block of a plain Settings row: the row's name over its
 * short description, grouped so they take the space the row's control leaves.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.labTexStr - Label Text String: The row's name.
 * @param props.subTexStr - Subtitle Text String: The row's description.
 *
 * @returns The info block div holding the name and description spans.
 *
 * @example
 * ```tsx
 * SetInfCom({ labTexStr, subTexStr }) // => <SetInfCom />
 * ```
 *
*/

function SetInfCom ( { labTexStr, subTexStr } : SicProTyp ) : React.JSX.Element {


	return (


		<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's own name and description need their own grouping, apart from its control. How: This wraps the name span and the description span. */ }


			<span className={ cssModObj.setNamSpa }>{ labTexStr }</span>{ /* What: Settings Name Span Element. Why: Each row names itself with this span. How: This renders labTexStr. */ }

			<span className={ cssModObj.setSubSpa }>{ subTexStr }</span>{ /* What: Settings Sub Span Element. Why: The row needs a short description of what it does. How: This renders subTexStr. */ }


		</div>


	);


}

// #endregion SetInfCom



type LwcProTyp = { butCalRef : ( curRefEle : HTMLElement | null ) => void, className : string, 'data-element-name-hook' : string, labTexStr : string, onOpeLegFun : () => void, subTexStr : string }; // What: Legal-Row-Component Props Type. Why: Each legal document row names its document and opens it. How: This types LegRowCom's props.

// #region LegRowCom

/**
 * LegRowCom = Legal Row Component
 *
 * @summary
 * Renders one legal document's row in the tab's info-plus-action layout:
 * the document's name and description beside a "View" button.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.butCalRef              - Button Callback Reference: The
 *                                       callback ref that records the "View"
 *                                       button, so closing the document can
 *                                       hand focus back to it.
 * @param props.className              - Class Name: The row's own class, named
 *                                       for its hook.
 * @param props.data-element-name-hook - Data Element Name Hook: The row's own
 *                                       identity hook, forwarded onto it.
 * @param props.labTexStr              - Label Text String: The document's
 *                                       name.
 * @param props.onOpeLegFun            - On Open Legal Function: Called when
 *                                       "View" is pressed.
 * @param props.subTexStr              - Subtitle Text String: What the
 *                                       document covers.
 *
 * @returns The legal document row.
 *
 * @example
 * ```tsx
 * LegRowCom({ className, labTexStr, onOpeLegFun, ... }) // => <LegRowCom />
 * ```
 *
*/

function LegRowCom ( { butCalRef, className, 'data-element-name-hook' : hooNamStr, labTexStr, onOpeLegFun, subTexStr } : LwcProTyp ) : React.JSX.Element {


	return (


		<div
			className={ className }

			data-element-name-hook={ hooNamStr }
		>{ /* What: Legal Row Div Element. Why: The label/description and the "View" button need to sit in the tab's usual info-plus-action row layout. How: This wraps the info block and the "View" button. Its data-element-name-hook is read by help mode and the test suites. */ }


			<SetInfCom
				labTexStr={ labTexStr }
				subTexStr={ subTexStr }
			/>{ /* What: Settings Info Component. Why: The row's own name and description sit in the shared info block, apart from the button. How: This renders the name span and the description span through the shared info block. */ }



			<button
				ref={ butCalRef }

				className={ cssModObj.docOpeBut }

				type='button'

				onClick={ onOpeLegFun }
			>View</button>{ /* What: Document Open Button Element. Why: This is the actual trigger that opens the document inside LegModCom. How: This calls onOpeLegFun when pressed. */ }


		</div>


	);


}

// #endregion LegRowCom



type SkcProTyp = { className : string, 'data-element-name-hook' : string, groNamStr : string, heaIntStr : string, heaTexStr : string, livPreEle : React.JSX.Element, motNotEle : React.ReactNode, onChange : ( optValStr : string ) => void, onPreStyFun : ( optValStr : string ) => void, radOptArr : { hinStr : string, labStr : string, valStr : string }[], value : string }; // What: Style-Picker-Component Props Type. Why: The celebration and picker-animation subsections share one layout and each hand in their own content and handlers, such as the options. How: This types StyPicCom's props.

// #region StyPicCom

/**
 * StyPicCom = Style Picker Component
 *
 * @summary
 * Renders one animation style subsection of the Appearance section: its
 * heading and intro, the reduced-motion note, and a card holding the style
 * radios above a live preview. The completion celebration and the picker
 * animation both draw through it, each handing in its own options, saved
 * value, handlers, and preview.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.className              - Class Name: The subsection's own
 *                                       class, named for its hook.
 * @param props.data-element-name-hook - Data Element Name Hook: The
 *                                       subsection's own identity hook,
 *                                       forwarded onto it.
 * @param props.groNamStr              - Group Name String: The radio group's
 *                                       own name.
 * @param props.heaIntStr              - Heading Intro String: The short line
 *                                       under the heading.
 * @param props.heaTexStr              - Heading Text String: The
 *                                       subsection's heading, also the radio
 *                                       group's label.
 * @param props.livPreEle              - Live Preview Element: The live preview
 *                                       drawn beneath the radios.
 * @param props.motNotEle              - Motion Note Element: The
 *                                       reduced-motion note, or null.
 * @param props.onChange               - On Change: Saves the newly chosen
 *                                       style.
 * @param props.onPreStyFun            - On Preview Style Function: Plays a
 *                                       preview of an option's style.
 * @param props.radOptArr              - Radio Option Array: One { valStr,
 *                                       labStr, hinStr } entry per style.
 * @param props.value                  - Value: The currently chosen style.
 *
 * @returns The style picker subsection.
 *
 * @example
 * ```tsx
 * StyPicCom({ className, groNamStr, heaTexStr, ... }) // => <StyPicCom />
 * ```
 *
*/

function StyPicCom ( { className, 'data-element-name-hook' : hooNamStr, groNamStr, heaIntStr, heaTexStr, livPreEle, motNotEle, onChange, onPreStyFun, radOptArr, value } : SkcProTyp ) : React.JSX.Element {


	return (


		<div
			className={ className }

			data-element-name-hook={ hooNamStr }
		>{ /* What: Style Picker Div Element. Why: Each animation style picker needs its own labeled subsection. How: This wraps its own heading, intro copy, reduced-motion note, and the style picker plus preview card. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


			<div className={ cssModObj.subHeaDiv }>{ heaTexStr }</div>{ /* What: Subsection Header Div Element. Why: This subsection names itself with the shared subsection heading style. How: This renders heaTexStr. */ }

			<p className={ cssModObj.secSubPar }>{ heaIntStr }</p>{ /* What: Section Sub Paragraph Element. Why: This subsection needs its own short intro line beneath its heading. How: This renders heaIntStr. */ }



			{ motNotEle }{ /* What: Reduced Motion Note Element. Why: A user who prefers reduced motion needs to know this animation won't play on its own, only on demand here. How: This renders the note handed in as motNotEle, or nothing. */ }



			<CarSurCom
				className={ cssModObj.styCarDiv }

				isaPadBoo={ false }
			>{ /* What: Card Surface Component. Why: The style picker and its live preview stage need a shared, unpadded bordered container. How: This wraps StyRadCom and the preview element together. */ }


				<StyRadCom
					groLabStr={ heaTexStr }
					groNamStr={ groNamStr }
					radOptArr={ radOptArr }
					value={ value }

					onChange={ onChange }
					onPreStyFun={ onPreStyFun }
				/>{ /* What: Style Radio Component. Why: This is the actual style picker. How: This lists radOptArr's options, saving through onChange and previewing through onPreStyFun. */ }



				{ livPreEle }{ /* What: Preview Element. Why: The user should be able to actually watch each style before committing to it. How: This renders the preview element handed in as livPreEle. */ }


			</CarSurCom>


		</div>


	);


}

// #endregion StyPicCom



type TecProTyp = { accSynObj : AccSynTyp, actStoObj : ActStoTyp, onNavHomFun? : () => void, onNavTabFun? : ( tabIdeStr : string ) => void, staAppObj : StaAppTyp }; // What: Tab-Settings-Component Props Type. Why: The Settings tab reads and changes the whole app state and can navigate to other tabs. How: This types TabSetCom's props, named Tec since Tsc already belongs to TheSecCom.

// #region TabSetCom

/**
 * TabSetCom = Tab Settings Component
 *
 * @summary
 * Renders the whole Settings tab: a left-hand section rail (above the sections
 * at 760px wide and below, where it becomes a sticky pill bar) beside a
 * right-hand pane holding every section in order (Appearance, Daily Generator,
 * Holidays, Data control, Account, About, Legal). Owns the Appearance preview
 * stages, the Daily Generator's notification permission flow, and the Legal
 * modal, with the Data control card in DatConCom.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.accSynObj   - Account Sync Object: {@link useSynRunFun}
 * @param props.actStoObj   - Action Store Object: {@link useAppStaFun}
 * @param props.onNavHomFun - On Navigate Home Function: Navigates back to the
 *                            Today tab.
 * @param props.onNavTabFun - On Navigate Tab Function: {@link selTabFun}
 * @param props.staAppObj   - State App Object: {@link useAppStaFun}
 *
 * @returns The tab's own header, the section rail, and every section's content
 *          in the right-hand pane, plus the Legal modal.
 *
 * @example
 * ```tsx
 * TabSetCom({ accSynObj, actStoObj, onNavHomFun, ... }) // => <TabSetCom />
 * ```
 *
*/

function TabSetCom ( { accSynObj, actStoObj, onNavHomFun, onNavTabFun, staAppObj } : TecProTyp ) : React.JSX.Element {


	const appCurObj = staAppObj.appearance; // What: Appearance Current Object. Why: The appearance rows read the persisted appearance settings. How: This reads staAppObj.appearance, which migStaFun backfills.



	// #region Legal Window Focus

	const [ legDocStr, setLegDocStr ] = React.useState< 'privacy' | 'terms' | null >( null ); // What: Legal Document String And Setter. Why: The Legal section's own "View" buttons need somewhere to record which document ('privacy' | 'terms') to show, or null for neither. How: This gates and selects LegModCom's own content below.

	const trgMapObj = useTrgMapFun();                                     // What: Trigger Map Object. Why: Each legal document's "View" button must be found again when its window closes. How: This keeps the two buttons by document key for the focus return effect below.
	const opeLegRef = React.useRef< 'privacy' | 'terms' | null >( null ); // What: Opener Legal Reference. Why: The effect below must know which document's window just closed to return focus to its "View" button. How: This holds the document while its window is open, and is cleared once focus has returned.


	React.useEffect( () => { // What: Legal Focus Return Effect. Why: Closing the window unmounts the focused control, and focus would fall to the page. How: This remembers the open document, and once it closes, focuses that document's "View" button after the modal's inert state has lifted.


		if ( legDocStr ) { opeLegRef.current = legDocStr; return; } // What: Open Document Guard. Why: While a window is open the effect only has to remember which one. How: This records the document and returns.



		if ( !opeLegRef.current ) return; // What: Nothing Closed Guard. Why: Most runs follow no close. How: This returns when no document was open.



		trgMapObj.getFun( opeLegRef.current )()?.focus( { preventScroll : true } ); // What: View Button Focus Call. Why: This is the handoff itself, run after the modal's own cleanup has made the page focusable again. How: This focuses the closed document's "View" button without moving the page.


		opeLegRef.current = null; // What: Opener Clear. Why: A later render must not take focus again. How: This empties opeLegRef.


	}, [ legDocStr, trgMapObj ] ); // What: Effect Dependency Array. Why: This effect must run when a window opens or closes. How: legDocStr changing means a window opened or closed, and trgMapObj is the lookup the effect reads.

	// #endregion Legal Window Focus



	// #region Help Mode

	const [ helModBoo, setHelModBoo ] = React.useState( false ); // What: Help Mode Boolean And Setter. Why: This whole tab needs one shared flag for whether help mode is currently active. How: This gates HelOveCom below and is toggled by the header's own HelButCom. // Help mode (see help/mode.tsx).

	const helExiFun = React.useCallback( () => setHelModBoo( false ), [] ); // What: Help Exit Function. Why: HelOveCom needs a stable callback to call when the user exits help mode from inside the overlay itself. How: This clears helModBoo; memoized with an empty dependency array since it only ever closes over a stable setter.

	// #endregion Help Mode



	// #region Style Previews

	const [ celTokNum, setCelTokNum ] = React.useState( 0 );                     // What: Celebration Token Number And Setter. Why: CelPreCom needs a bump-to-replay signal distinct from which style is selected. How: This is incremented by plaCelFun and passed straight through as CelPreCom's own repTokNum prop. // Appearance preview stages: bumping a token replays; celStyStr and picPreStr hold the style being previewed (picPreStr null means the selected style shows).
	const [ celStyStr, setCelStyStr ] = React.useState( 'confetti' );            // What: Celebration Style String And Setter. Why: The preview stage needs to know which specific style to actually play. How: This is set by plaCelFun and passed straight through as CelPreCom's own styKeyStr prop.
	const [ picTokNum, setPicTokNum ] = React.useState( 0 );                     // What: Picker Token Number And Setter. Why: PicAniCom needs a bump-to-replay signal distinct from which style is selected. How: This is incremented by plaPicFun and passed straight through as PicAniCom's own repTokNum prop.
	const [ picPreStr, setPicPreStr ] = React.useState< string | null >( null ); // What: Picker Preview String And Setter. Why: The picker-animation stage should keep showing whichever style was last previewed, not the selected style, once its own cycle finishes. How: This is set by plaPicFun and, while non-null, overrides the selected pickAnim value passed to PicAniCom.



	// #region plaCelFun

	/**
	 * plaCelFun = Play Celebration Function
	 *
	 * @summary
	 * Plays a completion celebration style in its preview stage. It selects
	 * newStyStr for the stage and bumps the replay token, which is what makes
	 * CelPreCom play again even when the same style is previewed twice.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param newStyStr - New Style String: The celebration style to preview,
	 *                    e.g. 'confetti'.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * plaCelFun('confetti') // => void
	 * ```
	 *
	*/

	const plaCelFun = ( newStyStr : string ) => { // What: Play Celebration Function. Why: Pressing "Preview" on a celebration style option needs to both select and immediately replay that style. How: This sets celStyStr to newStyStr, then bumps celTokNum to trigger CelPreCom's own replay effect.


		setCelStyStr( newStyStr ); // What: Celebration Style Set. Why: The stage needs to know which style to play. How: This writes newStyStr into celStyStr.

		setCelTokNum( ( tokCurNum ) => tokCurNum + 1 ); // What: Celebration Token Bump. Why: A fresh token is what actually replays the stage, even for the same style twice. How: This increments celTokNum.


	};

	// #endregion plaCelFun



	// #region plaPicFun

	/**
	 * plaPicFun = Play Pick Function
	 *
	 * @summary
	 * Plays a picker animation style in its preview stage. It holds newStyStr
	 * as the previewed style, which the stage keeps showing after the
	 * animation ends, and bumps the replay token so PicAniCom remounts and
	 * plays again.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param newStyStr - New Style String: The picker animation style to
	 *                    preview, e.g. 'reel'.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * plaPicFun('reel') // => void
	 * ```
	 *
	*/

	const plaPicFun = ( newStyStr : string ) => { // What: Play Pick Function. Why: Pressing "Preview" on a picker-animation style option needs to both select and immediately replay that style. How: This sets picPreStr and bumps picTokNum to trigger PicAniCom's own remount. // picPreStr keeps holding the previewed style after the animation ends, so the stage keeps its final frame instead of snapping to another style.


		setPicPreStr( newStyStr ); // What: Picker Preview Set. Why: The stage needs to know which style to play. How: This writes newStyStr into picPreStr.

		setPicTokNum( ( tokCurNum ) => tokCurNum + 1 ); // What: Picker Token Bump. Why: A fresh token is what actually remounts PicAniCom, even for the same style twice. How: This increments picTokNum.


	};

	// #endregion plaPicFun

	// #endregion Style Previews



	// #region Scroll-Spy And Jump-To

	const [ actSecStr, setActSecStr ] = React.useState( 'daily' ); // What: Active Section String And Setter. Why: Both the rail's own highlighted link and the scroll-spy effect below need one shared source of truth for which section reads as current. How: This is written by the scroll-spy effect during normal scrolling and by jumSecFun when a rail link is clicked. // Mirrors the Today tab's own group rail. The scroll container is the app's main content element (hook appConMai); sections live in the right pane, and the rail, a sticky column on the left above 760px wide and a sticky bar above the sections at 760px and below, tracks and drives position.
	const [ legMinNum, setLegMinNum ] = React.useState( 0 );       // What: Legal Minimum Number And Setter. Why: Legal is the last section, so without extra room below it the page runs out of scroll before its own top can reach the spy's base line. How: This holds the minimum height the Legal section needs, measured by the Legal spacer effect below and applied as its own minHeight.

	const secMapRef = React.useRef< Record< string, HTMLElement | null > >( {} ); // What: Section Map Reference. Why: Every section below registers itself here via its own ref callback, giving the scroll-spy/jump-to logic a live lookup from section ID to DOM element. How: This is written to by each section's own ref prop and read throughout this component.
	const raiEleRef = React.useRef< HTMLElement | null >( null );                 // What: Rail Element Reference. Why: stiOffFun and the rail-fade effect both need a handle on the rail's own outer element. How: This is attached to the aside's own ref prop below.
	const raiScrRef = React.useRef< HTMLDivElement | null >( null );              // What: Rail Scroll Reference. Why: The rail-fade effect needs to read scroll position from the actual scrolling element, distinct from the sticky outer rail the fade attributes are toggled on. How: This is attached to the rail's own inner scroll wrapper below.
	const rooEleRef = React.useRef< HTMLDivElement | null >( null );              // What: Root Element Reference. Why: The scroll-spy effect needs a handle on this component's own root to find its nearest appConMai scroll ancestor. How: This is attached to the tab's own outer div below.
	const skiSpyRef = React.useRef( false );                                      // What: Skip Spy Reference. Why: A section just jumped to via the rail must not have scroll-spy immediately recompute over it mid-scroll. How: This is set true for the duration of jumSecFun's own scroll animation and read as a guard at the top of the scroll-spy handler.



	// #region stiOffFun

	/**
	 * stiOffFun = Sticky Offset Function
	 *
	 * @summary
	 * Returns how far below the scroll viewport's top a section should sit
	 * when it is jumped to or read as current: the base rhythm step, plus the
	 * rail's own height and an m02 step while the rail renders as a
	 * horizontal sticky bar on mobile. It measures the rail fresh on each
	 * call, so it follows layout changes.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns The offset, in pixels.
	 *
	 * @example
	 * ```ts
	 * stiOffFun() // => 14.572
	 * ```
	 *
	*/

	const stiOffFun = () => { // What: Sticky Offset Function. Why: Everything that places a section against the sticky rail needs the exact same "how far below the viewport top" figure, computed fresh each time layout may have changed. How: This measures the rail's own current orientation and height, returning the extra offset a mobile sticky bar needs on top of a base-step margin. // Where a jumped-to section should land below the top of the scroll viewport (the desktop rail sticks at a base rhythm step; on mobile the rail is a sticky bar, so its own height is added too). Measured live so the 2 stay in agreement.


		const raiCurEle = raiEleRef.current;                                                    // What: Rail Current Element. Why: This gives a stable local handle on the rail for this measurement pass. How: This is read once from raiEleRef.current.
		const lisCurEle = raiCurEle && raiCurEle.querySelector( 'ul' );                         // What: List Current Element. Why: The rail's own flex-direction is not a reliable signal; its child ul's is. How: This queries the rail's own <ul> child. // setRaiAsi is display:block; only its own <ul> flips to row on mobile, so orientation is read from the ul (the rail's own flex-direction is always the 'row' default and would misreport as horizontal on desktop).
		const horDirBoo = !!lisCurEle && getComputedStyle( lisCurEle ).flexDirection === 'row'; // What: Horizontal Direction Boolean. Why: The extra offset is only needed while the rail actually renders as a horizontal mobile bar. How: This checks the ul's own computed flex-direction for 'row'.



		return ( horDirBoo ? raiCurEle.offsetHeight + rhyPixFun( 'm02' ) : 0 ) + rhyPixFun( 'bas' ); // What: Sticky Offset Return. Why: This is the actual usable offset callers add to their own scroll-position math. How: This adds the rail's own measured height plus an m02 step only in the horizontal/mobile case, then always adds a flat base-step margin. // Vertical Rhythm Base Minus 2 ~= 8.304px, Vertical Rhythm Base ~= 14.572px


	};

	// #endregion stiOffFun



	React.useEffect( () => { // What: Scroll Spy Effect. Why: The rail's own active link must track which section is actually in view as the user scrolls, without fighting a section the user just explicitly jumped to. How: This computes, on every scroll, which registered section's own top has crossed the spy's base line.


		const secEntArr = SET_SEC_ARR.filter( ( secConObj ) => secMapRef.current[ secConObj.ideStr ] ).map( ( secConObj ) : [ string, HTMLElement ] => [ secConObj.ideStr, secMapRef.current[ secConObj.ideStr ]! ] ); // What: Section Entry Array. Why: Only sections that have actually mounted and registered a ref can be measured. How: This drops any SET_SEC_ARR entry whose element is still missing, then maps the rest to [id, element] pairs. // What: Non-Null Note. Why: The filter just kept only sections whose element is registered. How: The ! tells TypeScript the map reads a real element.


		if ( !secEntArr.length ) return; // What: No Sections Guard. Why: There is nothing to spy on before any section has mounted. How: This bails out of the whole effect early when secEntArr came back empty.



		const scrConEle = rooEleRef.current?.closest( '[data-element-name-hook~="appConMai"]' );   // What: Scroll Container Element. Why: The shared appConMai scroller, not the window, is what actually needs to be measured/listened to in the normal case. How: This walks up from this component's own root to the nearest appConMai ancestor.
		const spyIdeSet = new Set( [ 'daily', 'holidays', 'data', 'account', 'about', 'legal' ] ); // What: Spy Identifier Set. Why: Every section after the first should be assignable active purely from scroll position. How: This is checked inside the loop below, skipping any section whose ID is not a member. // Appearance is left out on purpose: it's the fallback whenever no later section has crossed the base line. Legal can take part like every other section thanks to the Legal spacer effect below, which gives it enough scroll room to reach the base line.


		const onScrEveFun = () => { // What: On Scroll Event Function. Why: This is the actual scroll-spy computation, re-run on every scroll event. How: This finds the last spy-eligible section whose own top has crossed the base line.


			if ( skiSpyRef.current ) return; // What: Skip Spy Guard. Why: A section the user just explicitly jumped to must not be immediately overridden mid-animation by this same computation. How: This bails out early while skiSpyRef.current is true.



			const basLinNum = ( scrConEle ? scrConEle.getBoundingClientRect().top : 0 ) + stiOffFun() + rhyPixFun( 'm02' ); // What: Base Line Number. Why: A section only counts as "reached" once its own top has scrolled up past this line. How: This adds the sticky offset plus an m02 rhythm step of margin to the scroll container's own top (or 0 for the window case). // Vertical Rhythm Base Minus 2 ~= 8.304px

			let besIdeStr = secEntArr[ 0 ][ 0 ]; // What: Best Identifier String. Why: Some section must always end up active, defaulting to the very first one. How: This starts at the first entry's own ID and is overwritten below as later, already-reached sections are found.


			for ( const [ secIdeStr, secCurEle ] of secEntArr ) { // What: Section Scan Loop. Why: The last spy-eligible section whose own top has crossed the base line is the one that should read active. How: This iterates every registered section in order, keeping the latest one that qualifies.


				if ( !spyIdeSet.has( secIdeStr ) ) continue; // What: Spy Eligibility Guard. Why: Appearance, the fallback section, must never be assigned active by this scan. How: This skips any section ID not present in spyIdeSet.



				if ( secCurEle.getBoundingClientRect().top <= basLinNum ) besIdeStr = secIdeStr; // What: Reached Section Update. Why: A later section whose own top has already crossed the base line should win over an earlier one. How: This overwrites besIdeStr whenever the current section's own top is at or above the base line.


			}



			setActSecStr( besIdeStr ); // What: Active Section Update Call. Why: This is what actually moves the rail's own highlighted link. How: This writes besIdeStr into actSecStr.


		};


		onScrEveFun(); // What: Initial Scroll Spy Call. Why: The rail should already reflect the right section on mount, without waiting for the first scroll event. How: This invokes onScrEveFun once, synchronously.

		( scrConEle || window ).addEventListener( 'scroll', onScrEveFun, { passive : true } ); // What: Scroll Container Listener. Why: Most of the time there is a real appConMai scroller to listen to directly. How: This subscribes onScrEveFun to the container's own scroll event, or the window's if no container was found.
		window.addEventListener( 'scroll', onScrEveFun, { passive : true } );                  // What: Window Scroll Listener. Why: The spy also needs to run when the window itself scrolls instead of the container. How: This subscribes onScrEveFun to the window's own scroll event as well.



		return () => { // What: Effect Cleanup Function. Why: Neither listener may outlive this effect run. How: This removes both the container-level and window-level scroll listeners.


			( scrConEle || window ).removeEventListener( 'scroll', onScrEveFun ); // What: Scroll Container Listener Teardown. Why: This matches the addEventListener above so the listener does not outlive this run. How: This removes the same onScrEveFun reference from the same target.
			window.removeEventListener( 'scroll', onScrEveFun );                  // What: Window Scroll Listener Teardown. Why: This matches the addEventListener above so the listener does not outlive this run. How: This removes the same onScrEveFun reference from the window.


		};


	}, [] ); // What: Effect Dependency Array. Why: This effect only ever needs to wire up its own listeners once, on mount. How: An empty array means it never re-subscribes; every value it reads (refs, SET_SEC_ARR, and stiOffFun, which only reads refs) stays valid across renders anyway.



	// #region Rail Fade

	useEdgFadFun( [ raiScrRef ], [], raiEleRef ); // What: Use Edge Fade Call. Why: The mobile pill bar's own start/end fade edges need to reflect real scroll position, toggled on the non-scrolling outer rail. How: This wires the inner scroller's edge fades, written onto the outer rail, through useEdgFadFun, once on mount, and the empty list means no other values change what overflows. // Scroll-edge fades on the mobile rail (horizontal pill bar), the same affordance as the Data/Stats filter rows. The fade itself (setRaiAsi::before/::after, tab-settings.module.css) lives on the sticky outer rail, not on the element that actually scrolls (raiScrRef, the inner wrapper around <ul>); an earlier version put overflow-x and the fade pseudo-elements on the same (outer) element, which meant the fade (a position:absolute child of that scrolling element) scrolled away with the pills instead of staying pinned to the visible edges (confirmed on real devices, not a Chromium-sandbox-only quirk: reproduced in both Firefox and Chrome emulation). Reading scroll state from the inner wrapper but toggling the state attributes on the outer (non-scrolling) rail keeps the fade itself immobile while still tracking real scroll position.

	// #endregion Rail Fade



	// #region Legal Spacer

	React.useEffect( () => { // What: Legal Spacer Effect. Why: Legal is the last section, so the page used to run out of scroll before its own top could reach the spy's base line, leaving it impossible to highlight by scrolling (or to stay highlighted after a jump). How: This measures how tall Legal must be for its own top to scroll up to the sticky offset, re-measuring whenever the scroll container resizes, and stores that in legMinNum.


		const legCurEle = secMapRef.current[ 'legal' ];                                          // What: Legal Current Element. Why: The Legal section is the one being sized. How: This looks up its own registered element in secMapRef.
		const scrConEle = rooEleRef.current?.closest( '[data-element-name-hook~="appConMai"]' ); // What: Scroll Container Element. Why: The shared appConMai scroller's own height and scroll range drive the measurement. How: This walks up from this component's own root to the nearest appConMai ancestor.


		if ( !legCurEle || !scrConEle ) return; // What: Missing Element Guard. Why: Nothing can be measured if either element is not actually mounted. How: This bails out early whenever either lookup above failed.



		const meaSpaFun = () => { // What: Measure Spacer Function. Why: The needed height depends on the live viewport and the sticky rail's own offset, both of which can change. How: This subtracts the content below Legal and the sticky offset from the container's own visible height.


			const legRecObj = legCurEle.getBoundingClientRect();                                                   // What: Legal Rect Object. Why: Legal's own bottom edge marks where the content below it starts. How: This reads Legal's own current on-screen rect.
			const conRecObj = scrConEle.getBoundingClientRect();                                                   // What: Container Rect Object. Why: Legal's own position has to be converted into the container's own content coordinates. How: This reads the container's own current on-screen rect.
			const belLegNum = scrConEle.scrollHeight - ( legRecObj.bottom - conRecObj.top + scrConEle.scrollTop ); // What: Below Legal Number. Why: Content below Legal (the container's own bottom padding) also counts toward its scroll room. How: This subtracts Legal's own bottom, in content coordinates, from the container's own full scroll height.


			setLegMinNum( Math.max( 0, Math.ceil( scrConEle.clientHeight - stiOffFun() - belLegNum ) ) ); // What: Legal Minimum Update Call. Why: Legal's own top can only reach the sticky offset once Legal plus everything below it fills the rest of the visible height. How: This stores the container's own visible height minus the sticky offset and the content below Legal, never below 0.


		};


		meaSpaFun(); // What: Initial Spacer Measure Call. Why: The spacer should already be correct on mount. How: This invokes meaSpaFun once, synchronously.


		const resObsObj = new ResizeObserver( meaSpaFun ); // What: Resize Observer Object. Why: A window resize, rotation, or tab-bar placement change can change the container's own visible height. How: This creates an observer that re-runs meaSpaFun whenever the container resizes.


		resObsObj.observe( scrConEle ); // What: Resize Observer Start Call. Why: This is what actually begins watching the container for size changes. How: This starts the observer created just above.



		return () => resObsObj.disconnect(); // What: Effect Cleanup Function. Why: The observer must not keep watching after this effect run ends. How: This disconnects resObsObj entirely.


	}, [] ); // What: Effect Dependency Array. Why: This effect only ever needs to wire up its own observer once, on mount. How: An empty array means it never re-subscribes; the refs it reads are stable, and stiOffFun, though recreated every render, only ever reads those same refs, so the first render's copy always measures correctly.

	// #endregion Legal Spacer



	// #region jumSecFun

	/**
	 * jumSecFun = Jump Section Function
	 *
	 * @summary
	 * Jumps to one of the Settings sections from its rail link. It marks the
	 * section active at once and flags scroll-spy to stand down, scrolls the
	 * shared main scroller (or the window when there is none) so the section
	 * sits below the sticky offset, and clears the flag 620ms later. The first
	 * section scrolls to the very top, so the tab's own header shows too, an
	 * unregistered section is ignored, and the scroll jumps instead of
	 * animating under reduced motion.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param secIdeStr - Section Identifier String: The ID of the section to
	 *                    jump to.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * jumSecFun('daily') // => void
	 * ```
	 *
	*/

	const jumSecFun = ( secIdeStr : string ) => { // What: Jump Section Function. Why: Clicking a rail link should scroll straight to that section and mark it active immediately, rather than waiting on the scroll-spy to catch up. How: This marks the target active, then scrolls the right container to the right offset.


		const secCurEle = secMapRef.current[ secIdeStr ]; // What: Section Current Element. Why: There is nothing to jump to if this section has not actually registered a ref. How: This looks up secIdeStr in secMapRef.


		if ( !secCurEle ) return; // What: Missing Section Guard. Why: A stale or unregistered section ID must not crash the jump. How: This bails out early when secCurEle came back undefined.



		// #region Spy Suppression

		setActSecStr( secIdeStr ); // What: Active Section Update Call. Why: The rail should highlight the target section immediately, not wait for the scroll to finish. How: This writes secIdeStr into actSecStr.


		skiSpyRef.current = true; // What: Skip Spy Set. Why: The scroll-spy handler must not fight this deliberate jump while it is still animating. How: This flags skiSpyRef true, checked as a guard at the top of onScrEveFun above.

		// #endregion Spy Suppression



		// #region Jump Target Values

		const scrConEle = secCurEle.closest( '[data-element-name-hook~="appConMai"]' ); // What: Scroll Container Element. Why: The shared appConMai scroller, not the window, is what actually needs scrolling in the normal case. How: This walks up from secCurEle to its nearest appConMai ancestor.
		const jumTopBoo = secIdeStr === SET_SEC_ARR[ 0 ].ideStr;                        // What: Jump Top Boolean. Why: Jumping to the very first section should reveal the tab's own header too, not just that section. How: This is true only when secIdeStr matches SET_SEC_ARR's own first entry. // The first section is the top of the tab; scroll all the way up so the header comes back into view rather than stopping at the section.

		// #endregion Jump Target Values



		if ( scrConEle ) { // What: Container Scroll Check. Why: The normal case scrolls inside appConMai, while the fallback scrolls the window. How: This takes the container branch whenever an appConMai ancestor was found.


			const offDelNum = secCurEle.getBoundingClientRect().top - scrConEle.getBoundingClientRect().top; // What: Offset Delta Number. Why: The scroll target must be computed relative to the container's own current scroll position, not an absolute page position. How: This is the section's own top minus the container's own top.
			const topPosNum = jumTopBoo ? 0 : scrConEle.scrollTop + offDelNum - stiOffFun();                 // What: Top Position Number. Why: This is the actual scrollTop value to animate to. How: This is 0 for the top-of-tab case, otherwise the container's own current scrollTop plus offDelNum, minus the sticky offset so the section lands below the rail/header.


			scrConEle.scrollTo({ // What: Container Scroll Call. Why: This is the actual scroll animation for the normal, in-appConMai case. How: This scrolls scrConEle to topPosNum, animated unless reduced motion is preferred.


				behavior : scrBehFun(), // What: Behavior. Why: A user who prefers reduced motion should not see an animated scroll. How: This picks 'auto' under reduced motion, 'smooth' otherwise.
				top      : topPosNum    // What: Top. Why: This is the computed landing position. How: This passes topPosNum straight through.


			});


		}

		else { // What: Window Scroll Branch. Why: With no appConMai ancestor, the window itself is what scrolls. How: This runs only when scrConEle is missing.


			const topPosNum = jumTopBoo ? 0 : secCurEle.getBoundingClientRect().top + window.scrollY - stiOffFun(); // What: Top Position Number. Why: This is the actual scrollTo value for the fallback, window-level scroll case. How: This is 0 for the top-of-tab case, otherwise the section's own viewport top plus the current window scroll, minus the sticky offset.


			window.scrollTo({ // What: Window Scroll Call. Why: This is the actual scroll animation for the fallback case, when no appConMai ancestor was found. How: This scrolls the window to topPosNum, animated unless reduced motion is preferred.


				behavior : scrBehFun(), // What: Behavior. Why: A user who prefers reduced motion should not see an animated scroll. How: This picks 'auto' under reduced motion, 'smooth' otherwise.
				top      : topPosNum    // What: Top. Why: This is the computed landing position. How: This passes topPosNum straight through.


			});


		}



		setTimeout( () => { skiSpyRef.current = false; }, 620 ); // What: Skip Spy Release. Why: The scroll-spy handler should resume normal computation once the jump's own scroll animation has had time to finish. How: This clears skiSpyRef back to false 620ms later.


	};

	// #endregion jumSecFun

	// #endregion Scroll-Spy And Jump-To



	// #region Reduced Motion Note

	const [ redMotBoo, setRedMotBoo ] = React.useState( () => redMotFun() ); // What: Reduced Motion Boolean And Setter. Why: Both style-picker sections need to know live whether the OS currently prefers reduced motion. How: This starts from an immediate redMotFun() check, then is kept in sync by the effect below. // Both animation-choice sections are inert while the OS "reduce motion" setting is on: the app skips the pick reveal and the completion celebration entirely. The previews still play on demand (pressing "Preview" is explicit consent), so without this note the choice would look active when it isn't. Tracked live so the note appears/disappears if the OS setting changes mid-session.


	React.useEffect( () => { // What: Reduced Motion Listener Effect. Why: redMotBoo needs to update live if the OS setting changes while the app is open, not just reflect its value at mount. How: This subscribes a change listener to the prefers-reduced-motion media query and cleans it up on unmount.


		if ( !window.matchMedia ) return; // What: No MatchMedia Guard. Why: Calling window.matchMedia where it is missing would throw. How: This bails out of the effect entirely when window.matchMedia is missing, leaving redMotBoo at its initial value.



		const medQueObj = window.matchMedia( '(prefers-reduced-motion: reduce)' ); // What: Media Query Object. Why: The same query used for the initial value must be reused here so the listener matches. How: This is the live MediaQueryList the change listener below attaches to.


		const onMotChaFun = () => setRedMotBoo( medQueObj.matches ); // What: On Motion Change Function. Why: The OS's own reduced-motion setting can change at any time while the app is open. How: This updates redMotBoo to the media query's current match state whenever it fires a change event.


		if ( medQueObj.addEventListener ) medQueObj.addEventListener( 'change', onMotChaFun ); // What: Modern Subscribe Call. Why: Current browsers subscribe to a media query through addEventListener. How: This registers onMotChaFun for change events when that method exists.

		else medQueObj.addListener( onMotChaFun ); // What: Legacy Subscribe Call. Why: Older browsers only support the deprecated addListener form. How: This registers onMotChaFun through it instead.



		return () => { // What: Effect Cleanup Return. Why: The change listener must not outlive this effect run. How: This removes the same onMotChaFun reference, via whichever method it was originally added with.


			if ( medQueObj.removeEventListener ) medQueObj.removeEventListener( 'change', onMotChaFun ); // What: Modern Unsubscribe Call. Why: A listener added through addEventListener has to be removed the same way. How: This removes onMotChaFun when that method exists.

			else medQueObj.removeListener( onMotChaFun ); // What: Legacy Unsubscribe Call. Why: Older browsers only support the deprecated removeListener form. How: This removes onMotChaFun through it instead.


		};


	}, [] ); // What: Effect Dependency Array. Why: This effect only ever needs to subscribe once, on mount. How: An empty array means it never re-subscribes or re-runs after the initial mount.



	// #region motNotFun

	/**
	 * motNotFun = Motion Note Function
	 *
	 * @summary
	 * Returns the reduced-motion note for a style picker, naming the feature
	 * it covers, while the user prefers reduced motion, and null otherwise.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param namTexStr - Name Text String: What the note says won't play, such
	 *                    as "celebrations".
	 *
	 * @returns The note paragraph, or null while motion is allowed.
	 *
	 * @example
	 * ```tsx
	 * motNotFun('celebrations') // => <p /> or null
	 * ```
	 *
	*/

	const motNotFun = ( namTexStr : string ) => redMotBoo ? ( // What: Motion Note Function. Why: Both style-picker sections need the exact same reduced-motion note, differing only in what they name. How: This returns the note paragraph while redMotBoo is true, or null to render nothing.


		<p className={` ${ cssModObj.secSubPar }   ${ cssModObj.secSubParMotion } `}>Your system is set to reduce motion, so { namTexStr } will not play in the app. You can still preview each style here.</p> // What: Section Sub Paragraph Element. Why: This is the actual note copy, naming whichever feature the caller passed in. How: This carries the secSubParMotion modifier and renders namTexStr inline inside the fixed surrounding sentence.


	) : null; // What: No Note Branch. Why: Nothing needs saying while motion is allowed. How: This returns null so the caller renders nothing.

	// #endregion motNotFun

	// #endregion Reduced Motion Note



	// #region Daily Generator Notifications

	const [ notPerStr, setNotPerStr ] = React.useState( () => NOT_NAM_OBJ.perCheFun() ); // What: Notification Permission String And Setter. Why: The notify-me row needs the browser's own current notification permission to decide which of its 3 states to show. How: This starts from an immediate NOT_NAM_OBJ.perCheFun() check, then is kept in sync by the effect below. // Permission is asked from the run-time change gesture: that is the moment the user has shown they care when the generator runs, and a denied prompt can't be re-shown by us.


	React.useEffect( () => { // What: Notification Permission Subscribe Effect. Why: notPerStr needs to update live if permission changes outside this row's own controls, such as via the browser's own site settings. How: This subscribes to NOT_NAM_OBJ's own change notifications and cleans up on unmount.


		return NOT_NAM_OBJ.subAddFun( () => setNotPerStr( NOT_NAM_OBJ.perCheFun() ) ); // What: Permission Subscribe Return. Why: This both wires up the live subscription and returns its own unsubscribe function for cleanup. How: This calls NOT_NAM_OBJ.subAddFun with a handler that refreshes notPerStr, returning the subscription's own teardown function directly.


	}, [] ); // What: Effect Dependency Array. Why: This effect only ever needs to subscribe once, on mount. How: An empty array means it never re-subscribes; NOT_NAM_OBJ itself is a stable module-level import.



	// #region perSetFun

	/**
	 * perSetFun = Permission Set Function
	 *
	 * @summary
	 * Refreshes the notify-me row once a notification prompt has settled. It
	 * reads the browser's current permission, stores it in notPerStr, and
	 * announces a grant or a block when the answer differs from what the row
	 * already showed, staying silent for a dismissed prompt or an answer given
	 * earlier. It does nothing where notifications are unsupported.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * perSetFun() // => void
	 * ```
	 *
	*/

	const perSetFun = () => { // What: Permission Set Function. Why: A settled prompt has to reach screen reader users too, since the "Enable" button or the chip that replaces it is the only other sign. How: This reads the permission, stores it in notPerStr, and announces a grant or a block when it changed, staying silent for a dismissed prompt or an answer given earlier.


		const nowPerStr = NOT_NAM_OBJ.perCheFun(); // What: Now Permission String. Why: The announcement depends on what the prompt settled on. How: This reads the browser's current permission.


		setNotPerStr( nowPerStr ); // What: Permission State Set Call. Why: The notify-me row shows its state from notPerStr. How: This stores the permission just read.



		if ( nowPerStr === notPerStr ) return; // What: Unchanged Guard. Why: A run time change after the prompt was answered asks nothing, so there is nothing new to announce. How: This returns when the permission matches what the row already showed.



		if ( nowPerStr === 'granted' ) annStaFun( 'Notifications on.' ); // What: Granted Announce Call. Why: A screen reader user has to hear that the prompt was allowed. How: This announces a fixed confirmation.

		else if ( nowPerStr === 'denied' ) annStaFun( 'Notifications are blocked for this site.' ); // What: Denied Announce Call. Why: A screen reader user has to hear that the prompt was refused. How: This announces a fixed note.


	};

	// #endregion perSetFun



	const onRunChaFun = ( newTimStr : string ) => { // What: On Run Change Function. Why: Changing the run-time is a deliberate gesture this section can ask notification permission from. How: This saves the new run time, then calls askOncFun, which prompts only until the user has answered and does nothing where notifications are unsupported.


		actStoObj.daiTimFun( newTimStr ); // What: Run Time Save Call. Why: This is the actual persisted setting the Daily Generator reads to know when to run. How: This calls actStoObj.daiTimFun with newTimStr.


		NOT_NAM_OBJ.askOncFun().then( () => perSetFun() ); // What: Ask Once Call. Why: This specific gesture is the one moment this app ever asks for notification permission unprompted. How: This calls NOT_NAM_OBJ.askOncFun, then perSetFun refreshes notPerStr and announces a changed answer once it resolves.


	};



	const enaNotFun = () => { NOT_NAM_OBJ.reqPerFun().then( () => perSetFun() ); }; // What: Enable Notification Function. Why: The notify-me row's own explicit "Enable" button needs a direct way to (re-)request permission. How: This calls NOT_NAM_OBJ.reqPerFun, then perSetFun refreshes notPerStr and announces the answer once it resolves.

	// #endregion Daily Generator Notifications



	// #region Vanishing Button Focus

	const notNamRef = React.useRef< HTMLSpanElement | null >( null ); // What: Notify Name Reference. Why: A granted or blocked permission removes the "Enable" button, so focus needs the row's own label to land on. How: This is attached to the notify-me row's name span.
	const cliKeyRef = React.useRef< string | null >( null );          // What: Clicked Key Reference. Why: Only a button the person pressed should hand focus on when it goes, never one removed by the browser's own state changing. How: This holds 'ena', 'ins', or 'pro' from the press until its button goes, and is also handed to DatConCom as cliKeyRef.


	React.useEffect( () => { // What: Enable Focus Effect. Why: Once permission is granted or blocked the focused "Enable" button is gone and focus falls to the page. How: This moves focus to the notify-me row's label when the press was on "Enable" and focus has fallen.


		if ( cliKeyRef.current !== 'ena' || notPerStr === 'default' ) return; // What: Not Pressed Guard. Why: Only the press on "Enable" and a decided permission matter here. How: This skips the effect until both hold.



		cliKeyRef.current = null; // What: Press Clear. Why: The handoff happens once per press. How: This resets cliKeyRef.



		if ( document.activeElement && document.activeElement !== document.body ) return; // What: Focus Held Guard. Why: Focus that is already somewhere on the page must stay there. How: This skips the move unless focus has fallen to the page.



		notNamRef.current?.focus( { preventScroll : true } ); // What: Label Focus Call. Why: The row has no other control to take focus. How: This focuses the notify-me row's name span.


	}, [ notPerStr ] ); // What: Effect Dependency Array. Why: This effect only needs to run when the permission state changes. How: notPerStr is the value the guards above read.

	// #endregion Vanishing Button Focus



	const daiModStr = ( staAppObj.daily && staAppObj.daily.mode ) || 'auto';                     // What: Daily Mode String. Why: The Daily Generator section's own copy and controls all branch on whether the generator runs automatically or manually. How: This reads staAppObj.daily's own mode, defaulting to 'auto'.
	const picAniStr = ( staAppObj.appearance && staAppObj.appearance.pickAnim ) || 'reel';       // What: Pick Animation String. Why: The reveal style is read in several places and needs one fallback. How: This reads the saved pickAnim, defaulting to 'reel' when appearance or the style is missing.
	const runTimStr = ( staAppObj.daily && staAppObj.daily.runTime ) || SED_NAM_OBJ.DEF_RUN_STR; // What: Run Time String. Why: The run time is read in several places and needs one fallback. How: This reads the saved runTime, defaulting to the seed's default run time when daily or the time is missing.
	const tabPlaStr = ( staAppObj.appearance && staAppObj.appearance.tabPlacement ) || 'bottom'; // What: Tab Placement String. Why: The tab-bar placement is read in several places and needs one fallback. How: This reads the saved tabPlacement, defaulting to 'bottom' when appearance or the placement is missing.



	const bmcIdeStr = 'braMarCli--set'; // What: Brand-Mark-ClipPath Identifier String. Why: This header renders the same logo SVG as every other tab header, and clipPath IDs must be document-unique. How: This appends a `--set` modifier to the shared braMarCli base ID, keeping it distinct from the nav's own unmodified `braMarCli` and the other tabs' logos.



	return (


		<div
			ref={ rooEleRef }

			className={ cssModObj.tabPagDiv }
		>{ /* What: Tab Page Div Element. Why: This is TabSetCom's own root element, giving the scroll-spy effect a handle to find its nearest appConMai ancestor. How: This wraps the help overlay, the header, the section rail plus right-hand pane, and the Legal modal. */ }


			<HelOveCom
				actModBoo={ helModBoo }
				helIteArr={ SET_HEL_ARR }

				onCloAllFun={ helExiFun }
			/>{ /* What: Help Overlay Component. Why: This tab needs its own help-mode overlay, like every other tab. How: This is driven by helModBoo and SET_HEL_ARR. */ }



			<header className={ cssModObj.pagHeaHed }>{ /* What: Page Header Header Element. Why: The page header holds a kicker row, a brand lockup, and an intro paragraph. How: This wraps the kicker/help-button row, the brand mark plus title, and the intro paragraph. */ }


				<div className={ cssModObj.kicRowDiv }>{ /* What: Kicker Row Div Element. Why: The section kicker and the help toggle share one row. How: This wraps the kicker div and the HelButCom. */ }


					<div className={ cssModObj.pagKicDiv }>Settings</div>{ /* What: Page Kicker Div Element. Why: The header names itself with this small kicker label. How: This renders the fixed text "Settings". */ }



					<HelButCom
						actModBoo={ helModBoo }

						onTogModFun={ () => setHelModBoo( ( modCurBoo ) => !modCurBoo ) }
					/>{ /* What: Help Button Component. Why: This tab needs its own toggle for entering/exiting help mode. How: This flips helModBoo when clicked. */ }


				</div>



				<div
					className={ cssModObj.heaLeaDiv }

					data-element-name-hook='heaLeaDiv'
				>{ /* What: Header Lead Div Element. Why: The brand mark and the page title sit side by side in this lead row. How: This wraps the braMarBut button and the page title. Its data-element-name-hook is read by help mode. */ }


					<button
						className={ cssModObj.braMarBut }

						data-element-name-hook='braMarBut'

						type='button'

						aria-label='Ease My Life, go to the Today page'

						onClick={ onNavHomFun }
					>{ /* What: Brand Mark Button Element. Why: The logo doubles as a shortcut back to the Today tab, same as every other header. How: This calls onNavHomFun when clicked. Its data-element-name-hook is read by help mode. */ }


						<BraMarCom
							claNamStr={ cssModObj.braMarSvg }
							cliIdeStr={ bmcIdeStr }
							isaHidBoo
						/>{ /* What: Brand Mark Component. Why: This draws the small square "Ease My Life" logo mark. How: This renders the shared logo mark with its own class and a clip ID no other page header uses, hidden from screen readers. */ }


					</button>



					<div className={ cssModObj.heaTitDiv }>{ /* What: Header Title Div Element. Why: The page title needs its own small wrapper. How: This wraps the h1 title below. */ }


						<h1 className={ cssModObj.pagTitHea }>Behind the scenes, of your <span className={ cssModObj.titAccSpa }>eased</span> life.</h1>{ /* What: Page Title Heading Element. Why: The page names itself with this title style. How: This renders the fixed title text, with "eased" set off in the shared accent span. */ }


					</div>


				</div>



				<p className={ cssModObj.pagSubPar }>All app-wide settings can be found here: the app’s appearance, the Daily Generator, holiday preferences, importing, exporting, and resetting your data, your account, and the About and Legal sections. All conditionals, reminders, pickers, and their items’ settings can be found in the <button className={ cssModObj.subLinBut } type='button' onClick={ () => onNavTabFun && onNavTabFun( 'data' ) }>Data page</button>.</p>{ /* What: Page Sub Paragraph Element. Why: The header ends with this short intro paragraph. How: This renders the fixed intro copy, with a link to the Data tab via onNavTabFun. */ }


			</header>



			<div className={ cssModObj.setGriDiv }>{ /* What: Settings Grid Div Element. Why: The section rail and the right-hand pane need to sit side by side, with the rail above the sections at 760px wide and below. How: This wraps the rail aside and the setSecDiv div. */ }


				<aside
					ref={ raiEleRef }

					className={ cssModObj.setRaiAsi }

					data-element-name-hook='setRaiAsi'

					aria-label='Settings sections'
				>{ /* What: Settings Rail Aside Element. Why: This is the sticky/scrollable rail of section links tracked by scroll-spy and driven by jumSecFun. How: This wraps the rail's own kicker and the scrolling div that holds its list of section links. Its data-element-name-hook is read by help mode. */ }


					<div className={ cssModObj.raiKicDiv }>Sections</div>{ /* What: Rail Kicker Div Element. Why: The rail needs its own small heading, matching the kicker style used elsewhere. How: This renders the fixed text "Sections", hidden at 760px wide and below. */ }



					<div
						ref={ raiScrRef }

						className={ cssModObj.raiScrDiv }

						data-rail-wheel-scroll // What: Rail Wheel Scroll Attribute. Why: A rail that scrolls sideways needs the shared wheel and focus scrolling to reach it. How: This presence-only attribute marks the scroller for the handlers that read it.
					>{ /* What: Rail Scroll Div Element. Why: The rail-fade effect needs a dedicated scrolling element distinct from the non-scrolling outer rail its attributes are toggled on. How: This wraps the actual <ul> of section links. */ }


						<ul className={ cssModObj.raiLisUno }>{ /* What: Rail List Unordered Element. Why: One link is needed per entry in SET_SEC_ARR. How: This maps SET_SEC_ARR into one rail button per section. */ }


							{ SET_SEC_ARR.map( ( secConObj ) => ( // What: Section Link Map. Why: One rail link is needed per registered section, in the same fixed order the sections themselves render in. How: This maps SET_SEC_ARR to one <li><button> pair per entry, keyed by its own ideStr.


								<li key={ secConObj.ideStr }>{ /* What: Rail Link Li Element. Why: Every rail link needs its own list item, matching standard nav-list markup. How: This wraps the single raiSecBut button below. */ }


									<button
										className={ cssModObj.raiSecBut }

										data-rail-select-active={ actSecStr === secConObj.ideStr || undefined } // What: Rail Select Active Attribute. Why: The section in view should stand out in the rail. How: This is present only on the button whose section actSecStr names.

										onClick={ () => jumSecFun( secConObj.ideStr ) }
									>{ /* What: Rail Section Button Element. Why: This is the actual clickable control that jumps to and highlights this specific section. How: This calls jumSecFun with this section's own ideStr when clicked, and carries data-rail-select-active while actSecStr matches. */ }


										<span className={ cssModObj.raiNamSpa }>{ secConObj.labStr }</span>{ /* What: Rail Name Span Element. Why: Every rail link needs its own visible section name. How: This renders secConObj's own labStr. */ }


									</button>


								</li>


							))}


						</ul>


					</div>


				</aside>



				<div className={ cssModObj.setSecDiv }>{ /* What: Settings Sections Div Element. Why: The sections' own real content, in the same fixed order as the rail, sits beside the rail above 760px wide and below it at 760px and below. How: This renders one <section> per entry in SET_SEC_ARR, each registering itself into secMapRef via its own ref callback. */ }


					<section
						ref={ ( secCurEle ) => { secMapRef.current[ 'appearance' ] = secCurEle; } } // What: Section Reference Callback. Why: The rail's scroll tracking and jump links look each section up by its ID. How: This writes the section's element into secMapRef under its 'appearance' key.

						className={ cssModObj.setAppSec }

						data-element-name-hook='setAppSec'
					>{ /* What: Settings Appearance Section Element. Why: This is the Appearance section's own root, registering itself for scroll-spy/jump-to. How: This wraps the section header, the intro copy, the system-preference row, the Theme cards, the 2 style pickers, and the tab-placement control. Its data-element-name-hook is read by the tours and help mode. */ }


						<SecHeaCom heaTexStr='Appearance' />{ /* What: Section Header Component. Why: Every section names itself with this same small heading style. How: This is passed the section's own name, "Appearance". */ }



						<p className={ cssModObj.secSubPar }>Control the appearance of Ease My Life, including colors, animations, and tab placement.</p>{ /* What: Section Sub Paragraph Element. Why: Every section has its own short intro line beneath its heading. How: This renders the fixed intro copy for Appearance. */ }



						<div
							className={ cssModObj.sysPreDiv }

							data-element-name-hook='sysPreDiv'
						>{ /* What: System Preferences Div Element. Why: The system-preference toggle needs its own labeled subsection, first among Appearance's own controls. How: This wraps the toggle row's own CarSurCom. Its data-element-name-hook is read by the tours. */ }


							<CarSurCom>{ /* What: Card Surface Component. Why: The toggle row needs the same bordered container as every other row in this tab. How: This wraps the system-preference row below. */ }


								<div
									className={ cssModObj.setRowDiv }

									data-element-name-hook='setRowDiv'
								>{ /* What: Settings Row Div Element. Why: The label/description and the switch need to sit in the tab's usual info-plus-action row layout. How: This wraps the info block and the switch button. Its data-element-name-hook is read by help mode. */ }


									<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's own name and its live-updating description need their own grouping, apart from the switch. How: This wraps the name span and the description span. */ }


										<span className={ cssModObj.setNamSpa }>System preference</span>{ /* What: Settings Name Span Element. Why: Each row names itself with this span. How: This renders the fixed label "System preference". */ }

										<span
											key={ String( !!appCurObj.autoSystem ) }

											className={` ${ cssModObj.setSubSpa }   ${ cssModObj.setSubSpaFade } `}
										>{ /* What: Settings Sub Span Element. Why: This row's own description changes meaning based on the toggle's own state, and should fade between the 2 versions. How: This remounts (via its own boolean-string key) and renders one of 2 explanatory sentences depending on appCurObj.autoSystem. */ }
											{ appCurObj.autoSystem ? ( // What: Auto System Check. Why: The description reads differently depending on whether the system preference is on. How: This renders the automatic copy while appCurObj.autoSystem is truthy, otherwise the manual copy.


												<React.Fragment>Your <strong>system</strong> will apply light and dark themes <strong>according to its preferences</strong>. Whichever theme is selected below will apply its counterpart (e.g. Ink → Night) when applicable.</React.Fragment> // What: Automatic Copy Fragment. Why: This explains what the system preference does while it is on. How: This renders fixed copy with its key phrases in bold.


											) : ( // What: Manual Copy Branch. Why: With the system preference off, themes only change by hand. How: This renders the else branch, taken while appCurObj.autoSystem is falsy.


												<React.Fragment>Themes will only be applied <strong>manually</strong> according to whichever preference you select in the options below.</React.Fragment> // What: Manual Copy Fragment. Why: This explains that themes only change by hand while the preference is off. How: This renders fixed copy with "manually" in bold.


											) }
										</span>


									</div>



									<TogSwiCom
										claModObj={ cssModObj }

										ariActBoo={ !!appCurObj.autoSystem }
										ariLabStr='System preference'

										onTogSwiFun={ () => actStoObj.setSysFun( !appCurObj.autoSystem ) }
									/>{ /* What: Toggle Switch Component. Why: This is the actual control that flips between automatic and manual theme selection. How: This calls actStoObj.setSysFun with the toggled value when clicked. Its data-element-name-hook is read by help mode and the test suites. */ }


								</div>


							</CarSurCom>


						</div>



						<TheSecCom
							actStoObj={ actStoObj }
							staAppObj={ staAppObj }
						/>{ /* What: Theme Section Component. Why: The Light and Dark theme cards are substantial enough to live in their own component. How: This renders both cards, driven by the same shared state/actions this whole tab receives. */ }



						<StyPicCom
							className={ cssModObj.celStyDiv }

							data-element-name-hook='celStyDiv'

							groNamStr='completionStyle'
							heaIntStr='Pick which animation will play when all tasks are marked as completed inside of the Today page.'
							heaTexStr='Completion celebration'
							livPreEle={ ( // What: Live Preview Element. Why: The user should be able to watch each celebration style before committing to it. How: This is the preview that plays celStyStr, replaying every time celTokNum bumps.


								<CelPreCom
									repTokNum={ celTokNum }
									styKeyStr={ celStyStr }
								/> // What: Celebration Preview Component. Why: This is the actual preview stage. How: This plays celStyStr, replaying every time celTokNum bumps.


							) }
							motNotEle={ motNotFun( 'celebrations' ) } // What: Motion Note Element. Why: A user who prefers reduced motion needs to know this animation won't play on its own, only on demand here. How: This is motNotFun's own note naming "celebrations", or null while redMotBoo is false.
							radOptArr={ [ // What: Radio Option Array. Why: The celebration picker needs one row per supported completion style. How: Each entry follows StyRadCom's own { valStr, labStr, hinStr } option shape.


								{ hinStr : 'A burst of accent-colored confetti drifts out across your cards.', labStr : 'Confetti', valStr : 'confetti' }, // What: Confetti Option Object. Why: This is the default celebration style. How: This names and describes the confetti burst.
								{ hinStr : 'The progress ring ripples, and each card exhales in turn.',        labStr : 'Ripple',   valStr : 'ripple'   }, // What: Ripple Option Object. Why: This is a quieter alternative to confetti. How: This names and describes the ring ripple.
								{ hinStr : 'Soft accent-colored sparkles twinkle briefly across your cards.',  labStr : 'Sparkle',  valStr : 'sparkle'  }  // What: Sparkle Option Object. Why: This is a softer alternative to confetti. How: This names and describes the sparkle twinkle.


							] }
							value={ ( staAppObj.appearance && staAppObj.appearance.completionStyle ) || 'confetti' } // What: Value. Why: The radios need a style chosen even when none is saved. How: This reads the saved completionStyle, or 'confetti' when appearance or the style is missing.

							onChange={ actStoObj.setCelFun }
							onPreStyFun={ plaCelFun }
						/>{ /* What: Style Picker Component. Why: The completion-celebration style picker needs its own labeled subsection. How: This renders the heading, intro copy, reduced-motion note, and the style picker with its preview, bound to the persisted completionStyle. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }



						<StyPicCom
							className={ cssModObj.picAniDiv }

							data-element-name-hook='picAniDiv'

							groNamStr='pickAnim'
							heaIntStr='Pick which animation will play when the “Pick One” button is clicked inside of the Pickers page.'
							heaTexStr='Picker animation'
							livPreEle={ ( // What: Live Preview Element. Why: The user should be able to watch each picker-animation style before committing to it. How: This is the preview that plays picPreStr while a preview is active, otherwise the selected pickAnim, replaying every time picTokNum bumps.


								<PicAniCom
									repTokNum={ picTokNum }
									styKeyStr={ picPreStr || picAniStr } // What: Style Key String. Why: A preview plays its own style in place of the saved one. How: This picks picPreStr while a preview runs, then the saved pickAnim, then 'reel'.
								/> // What: Picker Animation Component. Why: This is the actual preview stage. How: This plays picPreStr while a preview is active, otherwise the selected pickAnim, replaying every time picTokNum bumps.


							) }
							motNotEle={ motNotFun( 'this animation' ) } // What: Motion Note Element. Why: A user who prefers reduced motion needs to know this animation won't play on its own, only on demand here. How: This is motNotFun's own note naming "this animation", or null while redMotBoo is false.
							radOptArr={ [ // What: Radio Option Array. Why: The picker-animation picker needs one row per supported reveal style. How: Each entry follows StyRadCom's own { valStr, labStr, hinStr } option shape.


								{ hinStr : 'Candidates cycle past like a slot-machine reel before landing on the pick.', labStr : 'Reel',      valStr : 'reel'      }, // What: Reel Option Object. Why: This is the default reveal style. How: This names and describes the slot-machine reel.
								{ hinStr : 'A spotlight sweeps across the candidates and settles on the pick.',          labStr : 'Spotlight', valStr : 'spotlight' }, // What: Spotlight Option Object. Why: This is an alternative reveal that sweeps a spotlight across the candidates. How: This names and describes the sweeping spotlight.
								{ hinStr : 'Candidates crossfade in place, dissolving into the final pick.',             labStr : 'Dissolve',  valStr : 'dissolve'  }  // What: Dissolve Option Object. Why: This is the calmest reveal style. How: This names and describes the in-place crossfade.


							] }
							value={ picAniStr } // What: Value. Why: The radios need a style chosen even when none is saved. How: This reads the saved pickAnim, or 'reel' when appearance or the style is missing.

							onChange={ ( newValStr ) => { // What: On Change Handler. Why: Choosing a new style must also drop any stale preview, so the stage shows the newly selected style. How: This clears picPreStr, then saves the new style.


								setPicPreStr( null ); // What: Picker Preview Clear. Why: A leftover preview would otherwise keep overriding the newly selected style. How: This resets picPreStr back to null.

								actStoObj.setAniFun( newValStr ); // What: Picker Animation Save Call. Why: This is the actual persisted setting change. How: This calls actStoObj.setAniFun with newValStr.


							} }
							onPreStyFun={ plaPicFun }
						/>{ /* What: Style Picker Component. Why: The picker-animation style picker needs its own labeled subsection. How: This renders the heading, intro copy, reduced-motion note, and the style picker with its preview, bound to the persisted pickAnim. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }



						<div
							className={ cssModObj.setLayDiv }

							data-element-name-hook='setLayDiv'
						>{ /* What: Settings Layout Div Element. Why: The tab-bar-placement control needs its own labeled subsection. How: This wraps its own heading, intro copy, and the placement row's own CarSurCom. Its data-element-name-hook is read by help mode. */ }


							<div className={ cssModObj.subHeaDiv }>Layout</div>{ /* What: Subsection Header Div Element. Why: This subsection names itself with the shared subsection heading style. How: This renders the fixed text "Layout". */ }

							<p className={ cssModObj.secSubPar }>Pick where the app’s main navigation links should be located.</p>{ /* What: Section Sub Paragraph Element. Why: This subsection needs its own short intro line beneath its heading. How: This renders the fixed intro copy for the placement control. */ }



							<CarSurCom>{ /* What: Card Surface Component. Why: The placement row needs the same bordered container as every other row in this tab. How: This wraps the placement row below. */ }


								<div
									className={` ${ cssModObj.setRowDiv }   ${ cssModObj.setRowDivStack } `}

									data-element-name-hook='setRowDiv'
								>{ /* What: Settings Row Div Element. Why: The label/description and the SegConCom control need to sit in the tab's usual info-plus-action row layout. How: This wraps the info block and the SegConCom control, stacking them at 500px wide and below so the description gets the full width. Its data-element-name-hook is read by help mode. */ }


									<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's own name and its live-updating description need their own grouping, apart from the control. How: This wraps the name span and the description span. */ }


										<span className={ cssModObj.setNamSpa }>Tab bar placement</span>{ /* What: Settings Name Span Element. Why: Each row names itself with this span. How: This renders the fixed label "Tab bar placement". */ }

										<span
											key={ tabPlaStr } // What: Placement Description Key. Why: The description fades whenever the placement changes. How: This keys the span on the saved tabPlacement, or 'bottom' when none is saved.

											className={` ${ cssModObj.setSubSpa }   ${ cssModObj.setSubSpaFade }   ${ cssModObj.setSubSpaLayout } `}
										>{ /* What: Settings Sub Span Element. Why: This row's own description changes meaning based on the selected placement, and should fade between versions. How: This remounts (via its own placement key) and renders whichever of 3 explanatory sentences matches the current placement. Its layout modifier caps its width so the segmented control keeps room on its line, and the cap lifts once the row stacks at 500px wide or less. */ }
											{ tabPlaStr === 'bottom' ? ( // What: Bottom Placement Check. Why: The description names wherever the tab bar currently sits. How: This renders the bottom copy while tabPlacement is 'bottom' (or unset).


												<React.Fragment>The main navigation is now a floating bar towards the <strong>bottom of the screen</strong>.</React.Fragment> // What: Bottom Copy Fragment. Why: This describes the default floating bottom bar. How: This renders fixed copy with the location in bold.


											) : tabPlaStr === 'side' ? ( // What: Side Placement Check. Why: A side placement needs its own description. How: This renders the side copy while tabPlacement is 'side'.


												<React.Fragment>The main navigation is now a sidebar on the <strong>left side of the screen</strong>.</React.Fragment> // What: Side Copy Fragment. Why: This describes the vertical sidebar placement. How: This renders fixed copy with the location in bold.


											) : ( // What: Top Placement Branch. Why: The only remaining placement is the top bar. How: This renders the else branch, taken while tabPlacement is 'top'.


												<React.Fragment>The main navigation is now a bar at the <strong>top of the screen</strong>.</React.Fragment> // What: Top Copy Fragment. Why: This describes the top bar placement. How: This renders fixed copy with the location in bold.


											) }
										</span>


									</div>



									<SegConCom
										optIteArr={ [ // What: Option Item Array. Why: The segmented control needs one button per supported tab-bar placement. How: Each entry's own keyStr is compared against the current tabPlacement and written back on selection, while its labStr is the button's own visible text.


											{ keyStr : 'bottom', labStr : 'Bottom' }, // What: Bottom Option Object. Why: This is the tab bar's own default placement. How: This names the floating bottom bar.
											{ keyStr : 'side',   labStr : 'Side'   }, // What: Side Option Object. Why: This puts the tab bar in a vertical rail instead. How: This names the sidebar placement.
											{ keyStr : 'top',    labStr : 'Top'    }  // What: Top Option Object. Why: This puts the tab bar above the page content instead. How: This names the top bar placement.


										] }
										value={ tabPlaStr } // What: Value. Why: The control needs a placement chosen even when none is saved. How: This reads the saved tabPlacement, or 'bottom' when appearance or the placement is missing.

										ariLabStr='Tab bar placement'

										onChange={ actStoObj.setPlaFun }
									/>{ /* What: Segment Control Component. Why: This is the actual 3-way exclusive control for the tab-bar placement. How: This is bound to the persisted tabPlacement, saving via actStoObj.setPlaFun. */ }


								</div>


							</CarSurCom>


						</div>


					</section>



					<section
						ref={ ( secCurEle ) => { secMapRef.current[ 'daily' ] = secCurEle; } } // What: Section Reference Callback. Why: The rail's scroll tracking and jump links look each section up by its ID. How: This writes the section's element into secMapRef under its 'daily' key.

						className={ cssModObj.setDaiSec }

						data-element-name-hook='setDaiSec'
					>{ /* What: Settings Daily Section Element. Why: This is the Daily Generator section's own root, registering itself for scroll-spy/jump-to. How: This wraps the section header, the intro copy, and the generator's own settings CarSurCom. Its data-element-name-hook is read by the tours and help mode. */ }


						<SecHeaCom heaTexStr='Daily Generator' />{ /* What: Section Header Component. Why: Every section names itself with this same small heading style. How: This is passed the section's own name, "Daily Generator". */ }



						<p className={ cssModObj.secSubPar }>The Daily Generator can always be run manually from the Today page regardless of this setting. Which pickers are included in the Daily Generator can be found with their own settings in the Data page.</p>{ /* What: Section Sub Paragraph Element. Why: Every section has its own short intro line beneath its heading. How: This renders the fixed intro copy for the Daily Generator. */ }



						<CarSurCom>{ /* What: Card Surface Component. Why: The auto-run toggle, its run-time row, and the notify-me row share one bordered container. How: This wraps the auto-run row and the run-time row, plus the notify-me row while it shows. */ }


							<div
								className={ cssModObj.setRowDiv }

								data-element-name-hook='setRowDiv'
							>{ /* What: Settings Row Div Element. Why: The label/description and the switch need to sit in the tab's usual info-plus-action row layout. How: This wraps the info block and the switch button. Its data-element-name-hook is read by help mode. */ }


								<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's own name and its live-updating description need their own grouping, apart from the switch. How: This wraps the name span and the description span. */ }


									<span className={ cssModObj.setNamSpa }>Run automatically</span>{ /* What: Settings Name Span Element. Why: Each row names itself with this span. How: This renders the fixed label "Run automatically". */ }

									<span
										key={ daiModStr + ( staAppObj.daily && staAppObj.daily.runTime ) } // What: Mode And Time Key. Why: The description fades whenever the mode or run time changes. How: This joins daiModStr with the saved runTime, so a change to either remounts the span.

										className={` ${ cssModObj.setSubSpa }   ${ cssModObj.setSubSpaFade } `}
									>{ /* What: Settings Sub Span Element. Why: This row's own description changes meaning based on the mode and run time, and should fade between versions. How: This remounts (via its own mode+time key) and renders one of 2 explanatory sentences depending on daiModStr. */ }
										{ daiModStr === 'auto' ? ( // What: Auto Mode Check. Why: The description reads differently depending on whether the generator runs on its own. How: This renders the scheduled copy while daiModStr is 'auto', otherwise the manual copy.


											<React.Fragment>The Daily Generator will run automatically every day at <strong>{ forRunFun( runTimStr ) }</strong>.</React.Fragment> // What: Scheduled Copy Fragment. Why: This tells the user exactly when the generator will next run. How: This renders the formatted run time in bold via forRunFun.


										) : ( // What: Manual Mode Branch. Why: With auto mode off, the generator only runs by hand. How: This renders the else branch, taken while daiModStr is 'manual'.


											<React.Fragment>The Daily Generator can only be run <strong>manually</strong> via the generator button at the bottom of the Today page.</React.Fragment> // What: Manual Copy Fragment. Why: This points the user at the manual generator button instead. How: This renders fixed copy with "manually" in bold.


										) }
									</span>


								</div>



								<TogSwiCom
									claModObj={ cssModObj }

									ariActBoo={ daiModStr === 'auto' }
									ariLabStr='Run the Daily Generator automatically'

									onTogSwiFun={ () => actStoObj.daiModFun( daiModStr === 'auto' ? 'manual' : 'auto' ) } // What: On Toggle Switch Function. Why: Each press flips the generator between its two modes. How: This saves 'manual' while daiModStr is 'auto' and 'auto' otherwise.
								/>{ /* What: Toggle Switch Component. Why: This is the actual control that flips between automatic and manual generator runs. How: This calls actStoObj.daiModFun with the toggled value when clicked. Its data-element-name-hook is read by help mode and the test suites. */ }


							</div>



							<div
								className={` ${ cssModObj.runTimDiv }   ${ cssModObj.runTimDivSub } `}

								data-element-name-hook='runTimDiv'
								data-row-disabled-active={ daiModStr !== 'auto' || undefined } // What: Row Disabled Active Attribute. Why: The run time does nothing while the generator runs manually, so the row dims. How: This is present only while daiModStr isn't 'auto'.
							>{ /* What: Run Time Div Element. Why: The run-time input is only meaningful while auto mode is on, so this whole row visually disables itself otherwise. How: This wraps the info block and the time input. Its sub modifier sets it under its toggle as a dependent row that dims while unused. Its data-element-name-hook is read by help mode. */ }


								<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's own name and its live-updating description need their own grouping, apart from the input. How: This wraps the name span and the description span. */ }


									<span className={ cssModObj.setNamSpa }>Run automatically at</span>{ /* What: Settings Name Span Element. Why: Each row names itself with this span. How: This renders the fixed label "Run automatically at". */ }

									<span
										key={ daiModStr }

										className={` ${ cssModObj.setSubSpa }   ${ cssModObj.setSubSpaFade } `}
									>{ /* What: Settings Sub Span Element. Why: This row's own description changes meaning based on the mode, and should fade between versions. How: This remounts (via its own mode key) and renders one of 2 explanatory sentences depending on daiModStr. */ }
										{ daiModStr === 'auto' ? 'A quiet, early hour works best so that your list is ready for you first thing in the morning.' : 'Auto-generation is turned off. Turn it on to modify this setting.' }{ /* What: Run Time Copy Expression. Why: The run-time row explains itself differently depending on whether it is editable. How: This renders a scheduling tip while daiModStr is 'auto', otherwise a note that the setting is disabled. */ }
									</span>


								</div>

								<input
									className={ cssModObj.runTimInp }

									disabled={ daiModStr !== 'auto' }
									type='time'
									value={ runTimStr } // What: Run Time Value. Why: The time field needs a time to show even when none is saved. How: This reads the saved runTime, or '04:00' when daily or runTime is missing.

									aria-label='Daily Generator run time'

									onChange={ ( chaEveObj ) => onRunChaFun( chaEveObj.target.value ) }
									onKeyDown={ ( keyEveObj ) => { if ( keyEveObj.key === 'Escape' ) keyEveObj.currentTarget.blur(); } } // What: Run Time Key Down Handler. Why: Escape should leave the time field so keyboard focus is not held in it. How: This blurs the input only when the pressed key is Escape and ignores every other key.
								/>{ /* What: Run Time Input Element. Why: This is the actual control for the generator's own scheduled run time. How: This is bound to the persisted runTime, saving (and asking notification permission) via onRunChaFun. */ }


							</div>



							{ daiModStr === 'auto' && notPerStr !== 'unsupported' && ( // What: Notify Row Visibility Check. Why: The notify-me row only makes sense while the generator actually runs automatically, and only in an environment that supports notifications at all. How: This renders the whole row only while both conditions hold.


								<div
									className={ cssModObj.notRowDiv }

									data-element-name-hook='notRowDiv'
								>{ /* What: Notify Row Div Element. Why: The label/description and the permission control need to sit in the tab's usual info-plus-action row layout. How: This wraps the info block and whichever of the 3 permission-state controls below applies. Its data-element-name-hook is read by help mode. */ }


									<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's own name and its permission-dependent description need their own grouping, apart from the control. How: This wraps the name span and the description span. */ }


										<span
											ref={ notNamRef }

											className={ cssModObj.setNamSpa }

											tabIndex={ -1 }
										>Notify me when it runs</span>{ /* What: Settings Name Span Element. Why: Each row names itself with this span, and this one takes focus by script when "Enable" goes. How: This renders the fixed label "Notify me when it runs", out of the Tab order. */ }

										<span className={ cssModObj.setSubSpa }>{ /* What: Settings Sub Span Element. Why: This row's own description depends on the real current notification permission. How: This renders one of 3 explanatory sentences depending on notPerStr. */ }
											{ notPerStr === 'granted' ? ( // What: Granted Permission Check. Why: The description depends on the real current notification permission. How: This renders the granted copy while notPerStr is 'granted'.


												<React.Fragment>You’ll get a notification once your list has been generated, but only while the app is open in a tab or window.</React.Fragment> // What: Granted Copy Fragment. Why: This explains what a granted permission actually delivers. How: This renders fixed copy about open-app-only notifications.


											) : notPerStr === 'denied' ? ( // What: Denied Permission Check. Why: A blocked permission needs its own explanation. How: This renders the denied copy while notPerStr is 'denied'.


												<React.Fragment>Notifications are blocked for this site. You’ll need to allow them in your browser’s site settings.</React.Fragment> // What: Denied Copy Fragment. Why: The app can't re-ask once blocked, so the user needs to know where to fix it. How: This renders fixed copy pointing at the browser's own site settings.


											) : ( // What: Default Permission Branch. Why: Permission hasn't been decided either way yet. How: This renders the else branch, taken while notPerStr is 'default'.


												<React.Fragment>Get a nudge once your list has been generated. It only works while the app is open in a tab or window.</React.Fragment> // What: Default Copy Fragment. Why: This pitches the feature before permission is asked. How: This renders fixed copy describing the nudge.


											) }
										</span>


									</div>



									{ notPerStr === 'default' && ( // What: Enable Button Check. Why: An "Enable" button only makes sense while permission has not yet been decided either way. How: This renders the ButBasCom only while notPerStr is 'default'.


										<ButBasCom
											kinValStr='secondary'
											sizValStr='sm'

											onClick={ () => { // What: On Click Handler. Why: A grant or a block removes this button, so the focus effect above needs to know it was the one pressed. How: This marks the press in cliKeyRef, then requests the permission.


												cliKeyRef.current = 'ena'; // What: Click Key Mark. Why: A grant or a block removes this button, so the focus effect above needs to know it was the one pressed. How: This marks the press in cliKeyRef.


												enaNotFun(); // What: Notification Enable Call. Why: The press must request the permission. How: This requests the notification permission.


											} }
										>Enable</ButBasCom> // What: Button Base Component. Why: This is the actual explicit request for notification permission. How: This calls enaNotFun when clicked.


									) }



									{ notPerStr === 'granted' && ( // What: Granted Chip Check. Why: A granted state deserves a small positive confirmation instead of an action button. How: This renders the chip only while notPerStr is 'granted'.


										<span
											className={ cssModObj.setChiSpa }

											data-chip-ok-active
										>On</span> // What: Settings Chip Span Element. Why: This is the actual granted-state confirmation. How: This renders the fixed text "On".


									) }

									{ notPerStr === 'denied' && ( // What: Blocked Chip Check. Why: A denied state deserves a small warning confirmation instead of an action button, since it cannot be re-requested by this app. How: This renders the chip only while notPerStr is 'denied'.


										<span
											className={ cssModObj.setChiSpa }

											data-chip-warn-active
										>Blocked</span> // What: Settings Chip Span Element. Why: This is the actual denied-state confirmation. How: This renders the fixed text "Blocked".


									) }


								</div>


							) }


						</CarSurCom>


					</section>



					<section
						ref={ ( secCurEle ) => { secMapRef.current[ 'holidays' ] = secCurEle; } } // What: Section Reference Callback. Why: The rail's scroll tracking and jump links look each section up by its ID. How: This writes the section's element into secMapRef under its 'holidays' key.

						className={ cssModObj.setHolSec }

						data-element-name-hook='setHolSec'
					>{ /* What: Settings Holidays Section Element. Why: This is the Holidays section's own root, registering itself for scroll-spy/jump-to. How: This wraps the section header, the intro copy, and the card surface holding HolEdiCom. Its data-element-name-hook is read by the tours. */ }


						<SecHeaCom heaTexStr='Holidays' />{ /* What: Section Header Component. Why: Every section names itself with this same small heading style. How: This is passed the section's own name, "Holidays". */ }



						<p className={ cssModObj.secSubPar }>Any pickers that are set to “Skip on holidays” will not be run on the days that are toggled on here. Toggle off any that you don’t observe, or even add your own! Dates shown are for { new Date().getFullYear() }.</p>{ /* What: Section Sub Paragraph Element. Why: Every section has its own short intro line beneath its heading. How: This renders the fixed intro copy for Holidays, inlining the real current year. */ }



						<CarSurCom>{ /* What: Card Surface Component. Why: The whole holiday list and its add-form need a shared bordered container. How: This wraps HolEdiCom. */ }


							<HolEdiCom
								actStoObj={ actStoObj }
								staAppObj={ staAppObj }
							/>{ /* What: Holiday Editor Component. Why: The holiday list and its add-form are substantial enough to live in their own component. How: This renders it, driven by the same shared state/actions this whole tab receives. */ }


						</CarSurCom>


					</section>



					<section
						ref={ ( secCurEle ) => { secMapRef.current[ 'data' ] = secCurEle; } } // What: Section Reference Callback. Why: The rail's scroll tracking and jump links look each section up by its ID. How: This writes the section's element into secMapRef under its 'data' key.

						className={ cssModObj.setDatSec }

						data-element-name-hook='setDatSec'
					>{ /* What: Settings Data Section Element. Why: This is the Data control section's own root, registering itself for scroll-spy/jump-to. How: This wraps the section header, the intro copy, and DatConCom. Its data-element-name-hook is read by the tours. */ }


						<SecHeaCom heaTexStr='Data control' />{ /* What: Section Header Component. Why: Every section names itself with this same small heading style. How: This is passed the section's own name, "Data control". */ }



						<p className={ cssModObj.secSubPar }>All of your data is stored locally, on this device, to do with it as you will, unless you turn on sync in the Account section, which also keeps a copy in your account. Without sync, using this app on a different device means exporting your data here and then using the import feature on the other device. Exporting your data is also a good way to back up your data, just in case something were to happen either to your device or to the browser and its stored data.</p>{ /* What: Section Sub Paragraph Element. Why: Every section has its own short intro line beneath its heading. How: This renders the fixed intro copy for Data control. */ }



						<DatConCom
							accSynObj={ accSynObj }
							actStoObj={ actStoObj }
							cliKeyRef={ cliKeyRef }
							staAppObj={ staAppObj }

							onNavHomFun={ onNavHomFun }
						/>{ /* What: Data Control Component. Why: The storage, install, export, import, and reset rows hold their own state and focus handoffs, so they live in their own component. How: This renders them in one card, driven by the same shared state, actions, and account this whole tab receives, and shares cliKeyRef so one press record serves every button that vanishes. */ }


					</section>



					<section
						ref={ ( secCurEle ) => { secMapRef.current[ 'account' ] = secCurEle; } } // What: Section Reference Callback. Why: The rail's scroll tracking and jump links look each section up by its ID. How: This writes the section's element into secMapRef under its 'account' key.

						className={ cssModObj.setAccSec }

						data-element-name-hook='setAccSec'
					>{ /* What: Settings Account Section Element. Why: This is the Account section's own root, registering itself for scroll-spy/jump-to. How: This wraps the section's heading and AccSecCom. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


						<SecHeaCom heaTexStr='Account' />{ /* What: Section Header Component. Why: Every section names itself with this same small heading style. How: This is passed the section's own name, "Account". */ }



						<AccSecCom accSynObj={ accSynObj } />{ /* What: Account Section Component. Why: Signing in and sync have their own component, since they hold their own state and forms. How: This renders the Account section's content, driven by accSynObj. */ }


					</section>



					<section
						ref={ ( secCurEle ) => { secMapRef.current[ 'about' ] = secCurEle; } } // What: Section Reference Callback. Why: The rail's scroll tracking and jump links look each section up by its ID. How: This writes the section's element into secMapRef under its 'about' key.

						className={ cssModObj.setAboSec }

						data-element-name-hook='setAboSec'
					>{ /* What: Settings About Section Element. Why: This is the About section's own root, registering itself for scroll-spy/jump-to. How: This wraps the section header and the intro copy, plus 4 cards: the app identity, the "Buy Me a Coffee" row, the replay-tour row, and ConSupCom. Its data-element-name-hook is read by the tours. */ }


						<SecHeaCom heaTexStr='About' />{ /* What: Section Header Component. Why: Every section names itself with this same small heading style. How: This is passed the section's own name, "About". */ }



						<p className={ cssModObj.secSubPar }>Ease My Life is a labor of love for me. I have been using a version of this app on my own home server for years, and I have always wanted to turn it into a “proper app” that I could share with everyone else. I hope there are at least a few people out there that find it as useful as I do. You can find out more about me by visiting the link below to my personal website, which includes links to some of my other projects.</p>{ /* What: Section Sub Paragraph Element. Why: Every section has its own short intro line beneath its heading, and About's own is a longer personal note. How: This renders the fixed first paragraph. */ }

						<p className={ cssModObj.secSubPar }>You will also find the link to this app’s source code on GitHub. Its source is available under the PolyForm Noncommercial License 1.0.0, which allows anyone to freely fork and modify the project’s source code for any noncommercial purpose (so no selling the software or making money off it in any way), as long as the license and its notice come along with it. Please be responsible with the source code, because I am just one person maintaining the project in my free time while trying to make a living. This is not some big company with vast resources trying to extract every dollar that they can.</p>{ /* What: Section Sub Paragraph Element. Why: The license terms deserve their own separate paragraph from the personal note above. How: This renders the fixed second paragraph. */ }



						<CarSurCom>{ /* What: Card Surface Component. Why: The app's own name, version, and creator/GitHub links need a shared bordered container. How: This wraps the aboInfDiv div below. */ }


							<div
								className={ cssModObj.aboInfDiv }

								data-element-name-hook='aboInfDiv'
							>{ /* What: About Info Div Element. Why: The brand name, version, and links all belong to one identity block. How: This wraps the brand div and the version, creator, and GitHub spans. Its data-element-name-hook is read by help mode. */ }


								<div className={ cssModObj.aboBraDiv }>{ /* What: About Brand Div Element. Why: The brand name needs its own small wrapper, separate from the version/link lines below it. How: This wraps the single aboNamSpa span. */ }


									<span className={ cssModObj.aboNamSpa }>Ease My Life</span>{ /* What: About Name Span Element. Why: The identity block needs its own visible app name. How: This renders the fixed text "Ease My Life". */ }


								</div>

								<span className={ cssModObj.aboVerSpa }>{ APP_VER_STR == null ? 'Version: 1.0' : `Version: ${ APP_VER_STR }` }</span>{ /* What: About Version Span Element. Why: The real build version belongs in this identity block. How: This renders APP_VER_STR, falling back to "1.0" when the build-time define is missing. */ }

								<span className={ cssModObj.aboLinSpa }>Creator: <a className={ cssModObj.aboLinAnc } href='https://techgeek.dev/' rel='noopener noreferrer' target='_blank'>https://techgeek.dev/<span data-new-tab-note> (opens in a new tab)</span></a></span>{ /* What: About Line Span Element. Why: The identity block links to the creator's developer site. How: This renders a fixed external link, opened in a new tab. */ }

								<span className={ cssModObj.aboLinSpa }>GitHub: <a className={ cssModObj.aboLinAnc } href='https://github.com/z4nta0/ease-my-life' rel='noopener noreferrer' target='_blank'>https://github.com/z4nta0/ease-my-life<span data-new-tab-note> (opens in a new tab)</span></a></span>{ /* What: About Line Span Element. Why: The identity block also links to the project's own source code. How: This renders a fixed external link, opened in a new tab. */ }


							</div>


						</CarSurCom>



						<CarSurCom>{ /* What: Card Surface Component. Why: The "Support the project" row needs the same bordered container as every other row in this tab. How: This wraps the support-project row below. */ }


							<div
								className={ cssModObj.supProDiv }

								data-element-name-hook='supProDiv'
							>{ /* What: Support Project Div Element. Why: The label/description and the "Buy Me a Coffee" button need to sit in the tab's usual info-plus-action row layout. How: This wraps the info block and the ButBasCom. Its data-element-name-hook is read by help mode. */ }


								<SetInfCom
									labTexStr='Support the project'
									subTexStr={ TIP_URL_STR ? 'Enjoying Ease My Life? Consider buying me a coffee on Ko-fi, any amount you like. It opens in a new tab.' : 'Enjoying Ease My Life? Consider buying me a coffee.' } // What: Subtitle Text String. Why: The note says the tip opens in a new tab only when a tip address is set. How: This picks the longer wording while TIP_URL_STR is set, else the shorter one.
								/>{ /* What: Settings Info Component. Why: The row's own name and description sit in the shared info block, apart from the button. How: This renders the name span and the description span through the shared info block. */ }



								<ButBasCom
									data-element-name-hook='tipCofBut'

									disabled={ !TIP_URL_STR }
									kinValStr='secondary'
									sizValStr='sm'

									onClick={ () => { if ( TIP_URL_STR ) window.open( TIP_URL_STR, '_blank', 'noopener,noreferrer' ); } } // What: On Click Handler. Why: The Ko-fi tip page is a separate site, and leaving the app for it would lose the user's place. How: This opens TIP_URL_STR in a new tab, cut off from this page, only while it is set.
								>{ TIP_URL_STR ? <>Buy Me a Coffee<span data-new-tab-note> (opens Ko-fi in a new tab)</span></> : 'Coming Soon' }</ButBasCom>{ /* What: Button Base Component. Why: This opens the Ko-fi tip page, or stands in disabled while a build has none. How: This reads "Buy Me a Coffee" while TIP_URL_STR is set, and "Coming Soon" otherwise. Its data-element-name-hook is read by the test suites. */ }


							</div>


						</CarSurCom>



						<CarSurCom>{ /* What: Card Surface Component. Why: The "Replay the welcome tour" row needs the same bordered container as every other row in this tab. How: This wraps the replay-tour row below. */ }


							<div
								className={ cssModObj.repTouDiv }

								data-element-name-hook='repTouDiv'
							>{ /* What: Replay Tour Div Element. Why: The label/description and the "Replay Tour" button need to sit in the tab's usual info-plus-action row layout. How: This wraps the info block and the "Replay Tour" ButBasCom. Its data-element-name-hook is read by help mode and the test suites. */ }


								<SetInfCom
									labTexStr='Replay the welcome tour'
									subTexStr='Runs the first-run walkthrough again, including the welcome message, a guided tour of pickers, generating your day, and reminders.'
								/>{ /* What: Settings Info Component. Why: The row's own name and description sit in the shared info block, apart from the button. How: This renders the name span and the description span through the shared info block. */ }



								<ButBasCom
									icoNamStr='refEle'
									kinValStr='secondary'
									sizValStr='sm'

									onClick={ () => { // What: On Click Handler. Why: Replaying the tour needs to start from the Today tab with the onboarding flags reset. How: This navigates home, then resets (and, for an established account, self-heals) the onboarding flags.


										if ( onNavHomFun ) onNavHomFun(); // What: Navigate Home Call. Why: The Welcome Tour's own anchors only exist on the Today tab. How: This calls onNavHomFun, if provided, before touching any onboarding flags below.



										const hasReaBoo = staAppObj.pickers.some( ( picCurObj ) => !ONB_SPI_ARR.includes( picCurObj.id ) ); // What: Has Real Boolean. Why: Only a real, established account (one holding at least 1 non-sample picker) needs this self-healing correction applied. How: This is true whenever any of staAppObj.pickers is not one of the seeded sample picker IDs. // Self-healing for accounts whose checklistDone and appFeaturesIntroSeen were left false by an old migration gap: an account with a real picker is past onboarding, so both are set true before the replay starts.


										actStoObj.setOnbFun({ // What: Set Onboarding Call. Why: This is the actual reset of the tour's own onboarding flags, always writing the core 5 and conditionally correcting the 2 self-healing ones. How: This spreads in appFeaturesIntroSeen/checklistDone only while hasReaBoo is true.


											appFeatures                : {},    // What: App Features. Why: Replaying should show every App Features card as unseen again. How: This resets the per-feature seen map to empty.
											appFeaturesSectionResolved : false, // What: App Features Section Resolved. Why: The App Features section should reappear on replay. How: This clears its resolved flag.
											checklist                  : {},    // What: Checklist. Why: The replay walks the checklist from the start. How: This resets the per-step checklist map to empty.
											dismissed                  : true,  // What: Dismissed. Why: A replay must not regenerate the list or unhide the original sample data, since the user's own real data is already in place. How: This marks the account as a replay rather than a true first run.
											welcomed                   : false, // What: Welcomed. Why: The welcome modal should show again on replay. How: This clears the welcomed flag, which reopens the modal on the already-mounted app.

											...( hasReaBoo ? { appFeaturesIntroSeen : true, checklistDone : true } : {} ) // What: Self-Healing Flags Spread. Why: An established account must not fall back into first-time checklist mode or re-trigger the one-time App Features intro. How: This forces both flags true only while hasReaBoo is true, adding nothing otherwise.


										});


									} }
								>Replay Tour</ButBasCom>{ /* What: Button Base Component. Why: This is the actual trigger that restarts the first-run walkthrough. How: This navigates home, then resets (and, for an established account, self-heals) the onboarding flags when clicked. */ }


							</div>


						</CarSurCom>



						<ConSupCom />{ /* What: Contact Support Component. Why: The support form is substantial enough to live in its own component. How: This renders it with no props, since it keeps all of its own state locally. */ }


					</section>



					<section
						ref={ ( secCurEle ) => { secMapRef.current[ 'legal' ] = secCurEle; } } // What: Section Reference Callback. Why: The rail's scroll tracking and jump links look each section up by its ID. How: This writes the section's element into secMapRef under its 'legal' key.

						className={ cssModObj.setLegSec }

						style={{ minHeight : legMinNum }}

						data-element-name-hook='setLegSec'
					>{ /* What: Settings Legal Section Element. Why: This is the Legal section's own root, registering itself for scroll-spy/jump-to. How: This wraps the section header, the intro copy, and the Privacy Policy/Terms of Service rows. Its data-element-name-hook is read by the tours. */ }


						<SecHeaCom heaTexStr='Legal' />{ /* What: Section Header Component. Why: Every section names itself with this same small heading style. How: This is passed the section's own name, "Legal". */ }



						<p className={ cssModObj.secSubPar }>The documents below outline what you’re agreeing to by using Ease My Life.</p>{ /* What: Section Sub Paragraph Element. Why: Every section has its own short intro line beneath its heading. How: This renders the fixed intro copy for Legal. */ }



						<CarSurCom>{ /* What: Card Surface Component. Why: Both document rows share one bordered container. How: This wraps the Privacy Policy row and the Terms of Service row. */ }


							<LegRowCom
								className={ cssModObj.priRowDiv }

								data-element-name-hook='priRowDiv'

								butCalRef={ trgMapObj.setFun( 'privacy' ) } // What: Button Callback Reference. Why: Closing the Privacy Policy window hands focus back to this row's "View" button. How: This files the button under the 'privacy' key in the trigger map.
								labTexStr='Privacy Policy'
								subTexStr='How your data is collected, used, and stored.'

								onOpeLegFun={ () => setLegDocStr( 'privacy' ) }
							/>{ /* What: Legal Row Component. Why: The Privacy Policy needs the tab's usual info-plus-action row, with a "View" button. How: This renders the name, its description, and a "View" button that sets legDocStr to 'privacy'. Its data-element-name-hook is read by help mode and the test suites. */ }



							<LegRowCom
								className={ cssModObj.terRowDiv }

								data-element-name-hook='terRowDiv'

								butCalRef={ trgMapObj.setFun( 'terms' ) } // What: Button Callback Reference. Why: Closing the Terms of Service window hands focus back to this row's "View" button. How: This files the button under the 'terms' key in the trigger map.
								labTexStr='Terms of Service'
								subTexStr='The rules for using Ease My Life, including paid features.'

								onOpeLegFun={ () => setLegDocStr( 'terms' ) }
							/>{ /* What: Legal Row Component. Why: The Terms of Service needs the tab's usual info-plus-action row, with a "View" button. How: This renders the name, its description, and a "View" button that sets legDocStr to 'terms'. Its data-element-name-hook is read by help mode and the test suites. */ }


						</CarSurCom>


					</section>


				</div>


			</div>



			<LegModCom
				legDocStr={ legDocStr }

				onCloModFun={ () => setLegDocStr( null ) }
			/>{ /* What: Legal Modal Component. Why: Both Legal rows above need somewhere to actually show their own document text. How: This shows whichever document legDocStr names, or nothing while it is null, and clears it on close. */ }


		</div>


	);


}

// #endregion TabSetCom

// #endregion Components



// #region Exports

export { TabSetCom }; // What: Named Export. Why: The Settings tab is this file's one public binding. How: This exports TabSetCom by name, and every other binding stays private to this file.

// #endregion Exports


