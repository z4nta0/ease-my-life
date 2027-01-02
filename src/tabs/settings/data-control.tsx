


// #region Imports

import cssModObj from './data-control.module.css'; // What: CSS Module Object. Why: DatConCom's own styles live in its module. How: Each className reads its hashed class from here.
import React     from 'react';                     // What: React. Why: DatConCom is built directly on React's own APIs. How: This is used directly (React.useEffect, for one) instead of importing individual named hooks.


import { annAftFun    } from '../../ui/announce.ts';      // What: Announce After Function. Why: A reset reloads the page, so its announcement has to be left for the next launch. How: This is called once after the wipe, just before the reload.
import { annStaFun    } from '../../ui/announce.ts';      // What: Announce Status Function. Why: Actions here, such as export, need to speak a transient status to screen readers once they finish. How: This is called after those actions complete, sometimes assertively so it is not dropped by a focus move.
import { ButBasCom    } from '../../ui/button.tsx';       // What: Button Base Component. Why: Actions in this section, such as install, are triggered from this shared button component. How: This is rendered throughout the section with varying kind/size/icon props.
import { CarSurCom    } from '../../ui/card-surface.tsx'; // What: Card Surface Component. Why: The section's rows sit inside this shared bordered container. How: This wraps every row below.
import { firTarFun    } from '../../ui/focus-handoff.ts'; // What: First Target Function. Why: A removed storage button must name the row's other button, then its label, as one lookup. How: This is called in the storage button focus effect.
import { InfTipCom    } from '../../ui/info-tip.tsx';     // What: Info Tip Component. Why: A disabled "Export"/"Reset" button still needs to explain why it is disabled. How: This wraps those buttons, given a label prop with the explanation.
import { isoDayFun    } from '../../utils/date.ts';       // What: ISO Day Function. Why: A dated backup filename needs the local calendar day. How: This formats today's date for it.
import { leaCloFun    } from '../../ui/leave-close.ts';   // What: Leave Close Function. Why: Closing the reset and import confirmations plays their leave animation, unless reduced motion applies. How: This is called with a finish function and a start-leaving function.
import { locTimFun    } from '../../utils/date.ts';       // What: Locale Time Function. Why: A time of day reads the same everywhere it's shown. How: This formats the Date shown.
import { pagFocFun    } from '../../ui/focus-handoff.ts'; // What: Page Focus Function. Why: A removed button's handoff must not take focus from another control. How: This checks focus rests on no control.
import { PWA_NAM_OBJ  } from '../../platform/pwa.ts';     // What: Progressive Web App Namespace Object. Why: The section reports install/persistence state and drives the install prompt. How: This is called through its own methods, such as isaStaFun().
import { STG_NAM_OBJ  } from '../../state/storage.ts';    // What: Storage Namespace Object. Why: The section reports where data lives and reads the true persisted pick log before exporting. How: This is called through its own methods, such as staRepFun().
import { useEscCanFun } from '../../ui/escape-cancel.ts'; // What: Use Escape Cancel Function. Why: Both the pending-import and pending-reset confirmations need Escape to back out. How: This is called once per confirmation, gated on that confirmation's own open boolean.
import { useFocHanFun } from '../../ui/focus-handoff.ts'; // What: Use Focus Handoff Function. Why: A failed reset must hand focus back to the pressed button once it is enabled. How: This is called once inside DatConCom.


import type { AccSynTyp } from '../../state/sync-run.ts';  // What: Account Sync Type. Why: The reset signs out of the account and may delete its cloud copy. How: This types its prop.
import type { ActStoTyp } from '../../state/store.ts';     // What: Action Store Type. Why: The component changes state through the store's actions. How: This types its actStoObj.
import type { RawSavTyp } from '../../core/data-model.ts'; // What: Raw Save Type. Why: A chosen backup file is parsed before it's known to be a valid save. How: This types the pending import's data.
import type { StaAppTyp } from '../../core/data-model.ts'; // What: State App Type. Why: The component reads the current app state. How: This types its staAppObj.
import type { StoRepTyp } from '../../state/storage.ts';   // What: Storage Report Type. Why: The section shows the storage report. How: This types the state holding it.

// #endregion Imports



/**
 * data-control.tsx = Data Control
 *
 * @summary
 * The Settings tab's Data control card, the rows under that section's heading
 * and intro. The first row reports where the data lives and offers to install
 * the app and to protect the data from browser cleanup, with a note for each
 * browser that installs another way. The export, import, and reset rows
 * follow. DatConCom holds this card's own state and focus handoffs, so the
 * tab passes in the app state, the store's actions, and a few shared
 * handles.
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

// #region forBytFun

/**
 * forBytFun = Format Byte Function
 *
 * @summary
 * Formats a stored byte count as a readable size: plain bytes under 1 KB,
 * whole kilobytes under 1 MB, and megabytes with one decimal above that. A
 * size not yet known reads as a dash.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param bytCouNum - Byte Count Number: The size in bytes, or null while it
 *                    is not yet known.
 *
 * @returns The formatted size, such as "12 KB".
 *
 * @example
 * ```ts
 * forBytFun(12288) // => '12 KB'
 * ```
 *
*/

function forBytFun ( bytCouNum : number | null ) : string { // What: Format Byte Function. Why: The storage row needs a human-readable size, not a raw byte count. How: This picks whichever of B/KB/MB unit reads most naturally for bytCouNum's own magnitude.


	if ( bytCouNum == null ) return '—'; // What: Missing Byte Count Guard. Why: A not-yet-known size should render as a placeholder dash, not "undefined B". How: This returns the em-dash placeholder glyph whenever bytCouNum is null/undefined.



	if ( bytCouNum < 1024 ) return bytCouNum.toLocaleString( 'en-US' ) + ' B'; // What: Byte Unit Branch. Why: A very small size reads most naturally in plain bytes. How: This returns bytCouNum suffixed with ' B' whenever it is under 1,024.



	if ( bytCouNum < 1024 * 1024 ) return Math.round( bytCouNum / 1024 ).toLocaleString( 'en-US' ) + ' KB'; // What: Kilobyte Unit Branch. Why: A size under 1 MB reads most naturally in whole kilobytes. How: This divides bytCouNum by 1,024, rounds to a whole number, and suffixes it with ' KB'.



	return ( bytCouNum / 1048576 ).toFixed( 1 ) + ' MB'; // What: Megabyte Unit Return. Why: Anything larger reads most naturally in megabytes with 1 decimal of precision. How: This divides bytCouNum by 1,048,576 and suffixes it with ' MB'.


}

// #endregion forBytFun



// #region forWheFun

/**
 * forWheFun = Format When Function
 *
 * @summary
 * Formats the fallback copy's timestamp for the storage row: "today at" and
 * the time for a timestamp from the current calendar day, otherwise a short
 * date and the time. A missing timestamp reads as "not yet this install", and
 * "unknown" is the fallback if formatting throws.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param isoTimStr - ISO Time String: The fallback copy's ISO timestamp, or
 *                    null when it has never been written.
 *
 * @returns The friendly label, such as "today at 3:42 PM".
 *
 * @example
 * ```ts
 * forWheFun(null) // => 'not yet this install'
 * ```
 *
*/

function forWheFun ( isoTimStr : string | null ) : string { // What: Format When Function. Why: The storage row's "Fallback copy" fact needs a friendly relative-or-absolute label, not a raw ISO timestamp. How: This returns 'not yet this install' for a missing timestamp and "today at TIME" for a same-day one, otherwise a short absolute date, falling back to 'unknown' if the timestamp is invalid or formatting throws.


	if ( !isoTimStr ) return 'not yet this install'; // What: Missing Timestamp Guard. Why: A fallback copy that has never actually been written needs its own distinct label. How: This returns a fixed "not yet this install" string whenever isoTimStr is falsy.



	try { // What: Timestamp Format Try. Why: An unusable timestamp must not crash the storage row while it is formatted. How: This wraps the formatting so the catch below can fall back to 'unknown'.


		const mirDatObj = new Date( isoTimStr );                                                        // What: Mirror Date Object. Why: The fallback copy's own timestamp needs to be a real Date before it can be compared or formatted. How: This parses isoTimStr.
		const nowDatObj = new Date();                                                                   // What: Now Date Object. Why: Deciding between "today" and an absolute date requires comparing against the current moment. How: This captures the current time.
		const samDayBoo = mirDatObj.toDateString() === nowDatObj.toDateString();                        // What: Same Day Boolean. Why: A same-calendar-day timestamp reads more naturally as "today" than as a repeated date. How: This compares mirDatObj's own toDateString() against nowDatObj's.
		const timLabStr = locTimFun( mirDatObj );                                                      // What: Time Label String. Why: Both the "today" and absolute-date branches need the same formatted time-of-day suffix. How: This formats mirDatObj through locTimFun.


		if ( isNaN( mirDatObj.getTime() ) ) return 'unknown'; // What: Invalid Date Guard. Why: A malformed timestamp parses to an Invalid Date without throwing, which would otherwise read "Invalid Date at Invalid Date". How: This returns the same 'unknown' label as the catch below whenever mirDatObj's own time is not a number.



		return samDayBoo ? `today at ${ timLabStr }` : mirDatObj.toLocaleDateString( [], { day : 'numeric', month : 'short' } ) + ` at ${ timLabStr }`; // What: Formatted When Return. Why: This is the function's whole purpose, a friendly relative-or-absolute label. How: This returns "today at TIME" for a same-day timestamp, otherwise a short locale month/day date plus "at TIME".


	}

	catch { return 'unknown'; } // What: Format Failure Guard. Why: A formatting call that throws must not crash the storage row. How: This falls back to a plain 'unknown' label.


}

// #endregion forWheFun

// #endregion Helpers



// #region Components

type DucProTyp = { icoNamStr : string, kinValStr : string, tipTexStr : string, worTexStr : string }; // What: Disabled-Button-Component Props Type. Why: Each disabled data button names its glyph, look, words, and reason. How: This types DisButCom's props.

// #region DisButCom

/**
 * DisButCom = Disabled Button Component
 *
 * @summary
 * A disabled data control button wrapped in a tip, so that on hover or focus
 * it still says why it can't be pressed.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.icoNamStr - Icon Name String: The button's glyph.
 * @param props.kinValStr - Kind Value String: The button's look.
 * @param props.tipTexStr - Tip Text String: Why the button is disabled.
 * @param props.worTexStr - Word Text String: The button's words.
 *
 * @returns The disabled button inside its tip.
 *
 * @example
 * ```tsx
 * DisButCom({ icoNamStr, kinValStr, ... }) // => <DisButCom />
 * ```
 *
*/

function DisButCom ( { icoNamStr, kinValStr, tipTexStr, worTexStr } : DucProTyp ) : React.JSX.Element {


	return (


		<InfTipCom
			className={ cssModObj.disTipSpa }

			labTexStr={ tipTexStr }
		>{ /* What: Info Tip Component. Why: A disabled button still needs to explain, on hover/focus, exactly why it is disabled. How: This wraps a disabled ButBasCom. */ }


			<ButBasCom
				disabled
				icoNamStr={ icoNamStr }
				kinValStr={ kinValStr }
				sizValStr='sm'
			>{ worTexStr }</ButBasCom>{ /* What: Button Base Component. Why: This is the disabled button the tip explains. How: This renders with no onClick at all, since it is always disabled. */ }


		</InfTipCom>


	);


}

// #endregion DisButCom



type IocProTyp = { labTexStr : string, steTexEle : React.ReactNode, warTexEle? : React.ReactNode }; // What: Install-Row-Component Props Type. Why: Each install note names itself and its steps, and may add a warning. How: This types InsRowCom's props.

// #region InsRowCom

/**
 * InsRowCom = Install Row Component
 *
 * @summary
 * Renders one install note in the tab's info-row shape, minus any action:
 * its name, its text (the steps to install the app, or why they aren't
 * shown), and, where it takes one, a warning about data the install doesn't
 * carry over.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.labTexStr - Label Text String: The note's own name.
 * @param props.steTexEle - Steps Text Element: The note's text.
 * @param props.warTexEle - Warning Text Element: The data-migration
 *                          warning, left out of a note that has none.
 *
 * @returns The install note row.
 *
 * @example
 * ```tsx
 * InsRowCom({ labTexStr, steTexEle, warTexEle }) // => <InsRowCom />
 * ```
 *
*/

function InsRowCom ( { labTexStr, steTexEle, warTexEle } : IocProTyp ) : React.JSX.Element {


	return (


		<div
			className={` ${ cssModObj.insRowDiv }   ${ cssModObj.insRowDivNote } `}

			data-element-name-hook='insRowDiv'
		>{ /* What: Install Row Div Element. Why: A platform-specific note needs the same info-row shape as every other row here, minus any action. How: This wraps just the info block. Its note modifier sets the note text as prose. Its data-element-name-hook is read by the tours and help mode. */ }


			<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The note's own name and its explanatory paragraphs need their own grouping. How: This wraps the name span, the text span, and the warning span when there is one. */ }


				<span className={ cssModObj.setNamSpa }>{ labTexStr }</span>{ /* What: Settings Name Span Element. Why: Each row names itself with this span. How: This renders labTexStr. */ }

				<span className={ cssModObj.setSubSpa }>{ steTexEle }</span>{ /* What: Settings Sub Span Element. Why: The note first says how to install the app, or why it can't. How: This renders steTexEle. */ }

				{ warTexEle && ( // What: Warning Check. Why: Only the iOS and macOS notes warn that installing doesn't carry existing data over. How: This renders the warning span only while warTexEle is given.


					<span className={ cssModObj.setSubSpa }>{ warTexEle }</span> // What: Settings Sub Span Element. Why: The note warns that installing doesn't carry existing data over. How: This renders warTexEle.


				) }


			</div>


		</div>


	);


}

// #endregion InsRowCom



type DccProTyp = { accSynObj : AccSynTyp, actStoObj : ActStoTyp, cliKeyRef : React.RefObject< string | null >, onNavHomFun? : () => void, staAppObj : StaAppTyp }; // What: Data-Control-Component Props Type. Why: The card reads the app state, changes it through the store's actions, signs out of an account on a reset, and shares the tab's press record. How: This types DatConCom's props.
type StaMesTyp = { okaBoo : boolean, texStr : string }; // What: Status Message Type. Why: The install, protect, and import actions each report a short success or failure line. How: This holds whether it worked and the text to show.

// #region DatConCom

/**
 * DatConCom = Data Control Component
 *
 * @summary
 * Renders the Data control card: the storage row, with its install and protect
 * actions, any install note that applies, then the export, import, and reset
 * rows. Owns the storage status, the install and protect flows, the export,
 * the import with its confirmation, and the reset with its confirmation, each
 * announcing its result and handing focus on when the control it was pressed
 * on goes.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.accSynObj   - Account Sync Object: {@link useSynRunFun}
 * @param props.actStoObj   - Action Store Object: {@link useAppStaFun}
 * @param props.cliKeyRef   - Clicked Key Reference: {@link cliKeyRef}
 * @param props.onNavHomFun - On Navigate Home Function: Navigates back to the
 *                            Today tab before a reset wipes the app.
 * @param props.staAppObj   - State App Object: {@link useAppStaFun}
 *
 * @returns The card holding the storage, export, import, and reset rows.
 *
 * @example
 * ```tsx
 * DatConCom({ accSynObj, actStoObj, onNavHomFun, ... }) // => <DatConCom />
 * ```
 *
*/

function DatConCom ( { accSynObj, actStoObj, cliKeyRef, onNavHomFun, staAppObj } : DccProTyp ) : React.JSX.Element {


	// #region Storage Status

	const [ stoStaObj, setStoStaObj ] = React.useState< StoRepTyp | null >( null ); // What: Storage Status Object And Setter. Why: The Data Control section's "Where your data lives" row needs the real, live storage status to render at all. How: This is populated by the effect below and read throughout the Data Control section. // Reports where the data actually lives, whether the browser has promised not to evict it, and how fresh the fallback copy is. Refreshed on mount and whenever the PWA layer changes (install, persistence grant).
	const [ , setPwaTicNum ]          = React.useState( 0 );                        // What: Progressive-Web-App Tick Number Setter. Why: A PWA-layer change (install, persistence grant) needs to force a re-render even though it doesn't directly change any other piece of state here. How: This is incremented by the effect below whenever PWA_NAM_OBJ.subscribe fires; the tick value itself is never read, so only the setter is bound.
	const [ perMesObj, setPerMesObj ] = React.useState< StaMesTyp | null >( null ); // What: Persist Message Object And Setter. Why: Both the "Install app" and "Protect Data" actions need somewhere to report their own outcome. How: This is set by onInsAppFun/onProDatFun and rendered as a status line in the storage row.


	React.useEffect( () => { // What: Storage Status Effect. Why: The storage row needs to read real, live status on mount and stay in sync with any later PWA-layer change. How: This reads STG_NAM_OBJ.staRepFun() once immediately, then again every time PWA reports a change, guarding against a result landing after unmount.


		let mouAliBoo = true; // What: Mount Alive Boolean. Why: An async STG_NAM_OBJ.staRepFun() read must not update state after this component has already unmounted. How: This starts true and is flipped false in this effect's own cleanup, checked before every state write below.


		const reaStaFun = () => { // What: Read Status Function. Why: This centralizes the actual status read so both the immediate call and the PWA-subscribe handler share the same logic. How: This calls STG_NAM_OBJ.staRepFun() and writes the result into stoStaObj, but only while still mounted.


			STG_NAM_OBJ.staRepFun().then( ( staResObj ) => { if ( mouAliBoo ) setStoStaObj( staResObj ); } ); // What: Status Read Call. Why: This is the actual async read of where/how data is currently stored. How: This resolves STG_NAM_OBJ.staRepFun() and writes its result into stoStaObj, guarded by mouAliBoo.


		};


		reaStaFun(); // What: Initial Status Read. Why: The row should already show real status on mount, without waiting for a PWA-layer change. How: This invokes reaStaFun once, synchronously (its own internal read is still async).


		const onPwaChaFun = () => { // What: On Progressive-Web-App Change Function. Why: An install or persistence-grant event can change both the storage status and the install/standalone flags read below. How: This bumps the tick behind setPwaTicNum to force a re-render, then re-reads the storage status.


			setPwaTicNum( ( ticCurNum ) => ticCurNum + 1 ); // What: Progressive-Web-App Tick Bump. Why: The install/standalone flags below are read fresh on every render, so a re-render is all they need. How: This increments the unread tick value.

			reaStaFun(); // What: Status Re-Read Call. Why: A PWA-layer change can also change the storage status itself. How: This re-runs reaStaFun.


		};


		const pwaOffFun = PWA_NAM_OBJ.subscribe( onPwaChaFun ); // What: Progressive-Web-App Off Function. Why: The subscription needs its own unsubscribe function kept for cleanup. How: This subscribes onPwaChaFun to PWA_NAM_OBJ's own change notifications and keeps the unsubscribe function subscribe returns.



		return () => { // What: Effect Cleanup Function. Why: Both the alive flag and the PWA subscription must be torn down together on unmount. How: This flips mouAliBoo false and calls pwaOffFun.


			mouAliBoo = false; // What: Mount Alive Clear. Why: A status read still in flight must not write state after unmount. How: This flips mouAliBoo false, checked before every write.


			pwaOffFun(); // What: Progressive-Web-App Unsubscribe Call. Why: The subscription must not outlive this component. How: This calls pwaOffFun.


		};


	}, [] ); // What: Effect Dependency Array. Why: This effect only ever needs to wire up its own subscription once, on mount. How: An empty array means it never re-subscribes; STG_NAM_OBJ and PWA_NAM_OBJ are stable module-level imports.

	// #endregion Storage Status



	// #region App Installation State

	const isaStaBoo = PWA_NAM_OBJ.isaStaFun();             // What: Is-A Standalone Boolean. Why: Several install-related rows below need to know whether the app is already running installed/standalone. How: This calls PWA_NAM_OBJ.isaStaFun().
	const canInsBoo = PWA_NAM_OBJ.canInsFun();             // What: Can Install Boolean. Why: The working "Install app" button should only render while an install prompt is actually available. How: This calls PWA_NAM_OBJ.canInsFun().
	const iosInsBoo = PWA_NAM_OBJ.isaIosBoo && !isaStaBoo; // What: iOS Install Boolean. Why: iOS/iPadOS need their own "Add to Home Screen" instructions instead of the native install prompt. How: This is true only when PWA_NAM_OBJ reports isaIosBoo and the app is not already standalone.
	const macInsBoo = PWA_NAM_OBJ.isaMacBoo && !isaStaBoo; // What: Mac Install Boolean. Why: macOS Safari needs its own "Add to Dock" instructions instead of the native install prompt. How: This is true only when PWA_NAM_OBJ reports isaMacBoo and the app is not already standalone.
	const insStaStr = PWA_NAM_OBJ.insStaFun();             // What: Install State String. Why: The Data Control section's own install-related messaging branches on this exact value. How: This calls PWA_NAM_OBJ.insStaFun(). // Feature-detected rather than named-browser: 'unsupported' means no install prompt exists, and 'pending' means support isn't known yet.

	// #endregion App Installation State



	// #region Install And Protect Actions

	const onInsAppFun = async () => { // What: On Install App Function. Why: The "Install app" button's own click handler needs to run the real install prompt and report its outcome. How: This awaits PWA_NAM_OBJ.askInsFun() and sets perMesObj based on whether the user accepted or dismissed it.


		const insResStr = await PWA_NAM_OBJ.askInsFun(); // What: Install Result String. Why: The actual outcome ('accepted' | 'dismissed') decides which message to show. How: This awaits PWA_NAM_OBJ's own askInsFun() call.


		if ( insResStr === 'accepted' ) setPerMesObj( { okaBoo : true, texStr : 'Installed. Your data is now protected from browser cleanup.' } ); // What: Accepted Branch. Why: A successful install is worth confirming, including that it also protects the user's data. How: This sets perMesObj to a success message whenever insResStr is 'accepted'.

		else if ( insResStr === 'dismissed' ) setPerMesObj( { okaBoo : false, texStr : 'Install dismissed.' } ); // What: Dismissed Branch. Why: An explicitly dismissed prompt is still worth a small acknowledgement. How: This sets perMesObj to a neutral message whenever insResStr is 'dismissed'.


	};



	const onProDatFun = async () => { // What: On Protect Data Function. Why: The "Protect Data" button's own click handler needs to run the real persistence request and report its outcome. How: This awaits PWA_NAM_OBJ.askPerFun(), sets perMesObj accordingly, then refreshes the storage status row.


		const perOkaBoo = await PWA_NAM_OBJ.askPerFun( true ); // What: Persist Okay Boolean. Why: Whether the browser actually granted persistence decides which message to show. How: This awaits PWA_NAM_OBJ's own askPerFun(true) call.


		setPerMesObj( perOkaBoo // What: Persist Message Update. Why: The user needs to know whether the grant actually happened, and what to do next if it didn't. How: This sets a success message when perOkaBoo is true, otherwise a message suggesting installing the app instead.
			? { okaBoo : true, texStr : 'Granted. This browser will not evict your data.' }                                   // What: Granted Branch. Why: A successful grant is worth confirming. How: This sets a success message.
			: { okaBoo : false, texStr : 'The browser declined for now. Installing the app is the surest way to get it.' } ); // What: Declined Branch. Why: A declined grant should point at the surer alternative. How: This sets a message suggesting installing the app instead.

		STG_NAM_OBJ.staRepFun().then( setStoStaObj ); // What: Storage Status Refresh Call. Why: A persistence grant is itself a change the storage row's own status should immediately reflect. How: This re-reads STG_NAM_OBJ.staRepFun() and writes the result straight into stoStaObj.


	};


	React.useEffect( () => { if ( perMesObj ) annStaFun( perMesObj.texStr ); }, [ perMesObj ] ); // What: Persist Message Announce Effect. Why: An install or protect result has to reach screen reader users, and the app's live region is in the page from load, unlike the message span. How: This announces each new result message once it's set, re-running whenever perMesObj changes.

	// #endregion Install And Protect Actions



	// #region Vanishing Button Focus

	const stoNamRef = React.useRef< HTMLSpanElement | null >( null ); // What: Storage Name Reference. Why: An accepted install or a granted persistence request removes its button, so focus needs the row's own label when no other button is left. How: This is attached to the storage row's name span.
	const rscDivRef = React.useRef< HTMLDivElement | null >( null );  // What: Reset-Confirm Div Reference. Why: The reset buttons disable while a reset runs, so focus needs somewhere steady to wait. How: This is attached to the confirm pair's own wrapper.
	const reqFocFun = useFocHanFun();                                 // What: Request Focus Function. Why: A failed reset re-enables its buttons, and focus must return to the one pressed once they are enabled. How: This names that button after the render that enables it.


	React.useEffect( () => { // What: Storage Button Focus Effect. Why: Once an install prompt is used or a persistence request is granted, its focused button is gone and focus falls to the page. How: This moves focus to the row's other button, else its label, when the press was on one of the two and focus has fallen.


		const butGonBoo = cliKeyRef.current === 'ins' ? !canInsBoo : cliKeyRef.current === 'pro' ? !!( stoStaObj && stoStaObj.perBoo ) : false; // What: Button Gone Boolean. Why: Only a button that really left the page needs its focus handed on. How: This checks the pressed button's own showing condition no longer holds.


		if ( !butGonBoo ) return; // What: Still Showing Guard. Why: A button that stayed keeps its own focus. How: This skips the effect while the pressed button still shows.



		cliKeyRef.current = null; // What: Press Clear. Why: The handoff happens once per press. How: This resets cliKeyRef.



		if ( !pagFocFun() ) return; // What: Focus Held Guard. Why: Focus that is already somewhere on the page must stay there. How: This skips the move unless focus has fallen to the page.



		firTarFun( () => document.querySelector< HTMLElement >( '[data-element-name-hook~="proDatBut"]' ), () => document.querySelector< HTMLElement >( '[data-element-name-hook~="insAppBut"]' ), () => stoNamRef.current )()?.focus( { preventScroll : true } ); // What: Row Focus Call. Why: Focus should stay in the row, on its other button when one is left. How: This focuses the "Protect Data" button, else the "Install app" button, else the row's name span.


	}, [ canInsBoo, cliKeyRef, stoStaObj ] ); // What: Effect Dependency Array. Why: This effect only needs to run when a button's showing condition changes. How: canInsBoo and stoStaObj are the values the guards above read, and cliKeyRef is the press record, a stable reference that never re-runs it.

	// #endregion Vanishing Button Focus



	// #region Data Control State

	const filInpRef = React.useRef< HTMLInputElement | null >( null );  // What: File Input Reference. Why: The "Import" button itself is not the real file input; it needs a handle on the real (visually hidden) one to trigger its own click. How: This is attached to the hidden file input's own ref prop below.
	const expButRef = React.useRef< HTMLButtonElement | null >( null ); // What: Export Button Reference. Why: expDatFun needs a handle on the "Export" button to restore focus to it after the download link is clicked. How: This is attached to the "Export" ButBasCom's own ref prop below. // Both actions hand focus away (export clicks a download link, import opens the file dialog), so focus returns to the button that was used and annStaFun speaks through the app-level live region.
	const impButRef = React.useRef< HTMLButtonElement | null >( null ); // What: Import Button Reference. Why: Both onImpFilFun's own failure path and the focus-restore effect below need a handle on the "Import" button. How: This is attached to the "Import" ButBasCom's own ref prop below. // Both actions hand focus away (export clicks a download link, import opens the file dialog), so focus returns to the button that was used and annStaFun speaks through the app-level live region.
	const impConRef = React.useRef< HTMLButtonElement | null >( null ); // What: Import Confirm Reference. Why: Opening the confirmation should move focus onto its own "Import" button. How: This is attached to that button's own ref prop below.
	const impFocRef = React.useRef( false );                            // What: Import Focus Reference. Why: The commit where the real "Import" button remounts happens after this closing function returns, so a plain synchronous focus call here would be too early. How: This flags that focus should be restored, consumed by the effect below once penImpObj is actually cleared. // Set when a confirm closes; consumed by the effect that runs after the "Import" button has remounted, so focus doesn't fall to <body>.
	const resButRef = React.useRef< HTMLButtonElement | null >( null ); // What: Reset Button Reference. Why: Closing the confirmation without resetting should return focus to the row's own "Reset" button. How: This is attached to that button's own ref prop below. // Same unmount-on-swap problem as the import row: the trigger button is replaced by the confirm pair, so focus has to be moved deliberately in the commit after each swap or it falls to <body>.
	const resConRef = React.useRef< HTMLButtonElement | null >( null ); // What: Reset Confirm Reference. Why: Opening the confirmation should move focus onto its own "Reset" button. How: This is attached to that button's own ref prop below. // Same unmount-on-swap problem as the import row: the trigger button is replaced by the confirm pair, so focus has to be moved deliberately in the commit after each swap or it falls to <body>.
	const resFocRef = React.useRef( false );                            // What: Reset Focus Reference. Why: The commit where the real "Reset" button remounts happens after the closing function returns, so a plain synchronous focus call here would be too early. How: This flags that focus should be restored, consumed by the effect below once conResBoo is actually cleared.

	const [ impMesObj, setImpMesObj ] = React.useState< StaMesTyp | null >( null );                               // What: Import Message Object And Setter. Why: A completed (or failed) import needs somewhere to report its own outcome once the confirmation itself is gone. How: This is rendered as a status line in the import row.
	const [ penImpObj, setPenImpObj ] = React.useState< { datObj : RawSavTyp, namStr : string } | null >( null ); // What: Pending Import Object And Setter. Why: A chosen backup file must be confirmed in-app before it actually replaces all data. How: This holds the parsed { datObj, namStr } pair while the confirm row is showing, read by runImpFun. // Parsed-but-unconfirmed backup, confirmed in-app rather than through a native confirm().
	const [ impLeaBoo, setImpLeaBoo ] = React.useState( false );                                                  // What: Import Leaving Boolean And Setter. Why: Closing the import confirmation should play its own leave animation before actually unmounting. How: This flags the confirm row as leaving for the duration of that animation.
	const [ expMesObj, setExpMesObj ] = React.useState< { entNum : number, timNum : number } | null >( null );    // What: Export Message Object And Setter. Why: A completed export needs somewhere to report how many history entries it actually included. How: This is rendered as a status line in the export row.
	const [ conResBoo, setConResBoo ] = React.useState( false );                                                  // What: Confirm Reset Boolean And Setter. Why: The Reset row needs to know whether its own confirm pair is currently showing. How: This swaps the "Reset" button for the confirm pair below.
	const [ resBusBoo, setResBusBoo ] = React.useState( false );                                                  // What: Reset Busy Boolean And Setter. Why: Deleting the cloud copy and signing out take a moment, and the buttons mustn't be pressed twice. How: This is true while a signed-in reset runs.
	const [ resLeaBoo, setResLeaBoo ] = React.useState( false );                                                  // What: Reset Leaving Boolean And Setter. Why: Closing the reset confirmation should play its own leave animation before actually unmounting. How: This flags the confirm row as leaving for the duration of that animation.
	const [ impRetBoo, setImpRetBoo ] = React.useState( false );                                                  // What: Import Returned Boolean And Setter. Why: The "Import" button that comes back after its confirm closes eases in, which one drawn with the page shouldn't. How: This turns true once a confirm has closed.
	const [ resRetBoo, setResRetBoo ] = React.useState( false );                                                  // What: Reset Returned Boolean And Setter. Why: The "Reset" button that comes back after its confirm is backed out eases in, which one drawn with the page shouldn't. How: This turns true once a confirm has been cancelled.
	const [ resMesStr, setResMesStr ] = React.useState< string | null >( null );                                  // What: Reset Message String And Setter. Why: A completed reset needs somewhere to report its own outcome, once the row's own "Reset" button has gone away. How: This is rendered as a status line in the reset row.



	const hasCdlBoo = ( staAppObj.conditionalLog || [] ).length > 0; // What: Has Conditional-Log Boolean. Why: Any conditional history is data that "Export" and "Reset" can act on. How: This checks staAppObj.conditionalLog for at least 1 entry, treating a missing array as empty.
	const hasConBoo = ( staAppObj.conditionals || [] ).length > 0;   // What: Has Conditional Boolean. Why: Any conditional is data that "Export" and "Reset" can act on. How: This checks staAppObj.conditionals for at least 1 entry, treating a missing array as empty.
	const hasIteBoo = ( staAppObj.items || [] ).length > 0;          // What: Has Item Boolean. Why: Any item is data that "Export" and "Reset" can act on. How: This checks staAppObj.items for at least 1 entry, treating a missing array as empty.
	const hasPclBoo = ( staAppObj.pickLog || [] ).length > 0;        // What: Has Pick-Log Boolean. Why: Any pick history is data that "Export" and "Reset" can act on. How: This checks staAppObj.pickLog for at least 1 entry, treating a missing array as empty.
	const hasPicBoo = ( staAppObj.pickers || [] ).length > 0;        // What: Has Picker Boolean. Why: Any picker is data that "Export" and "Reset" can act on. How: This checks staAppObj.pickers for at least 1 entry, treating a missing array as empty.
	const hasTasBoo = ( staAppObj.tasks || [] ).length > 0;          // What: Has Task Boolean. Why: Any reminder is data that "Export" and "Reset" can act on. How: This checks staAppObj.tasks for at least 1 entry, treating a missing array as empty.

	const hasDatBoo = hasPicBoo || hasIteBoo || hasConBoo || hasTasBoo || hasPclBoo || hasCdlBoo; // What: Has Data Boolean. Why: Both the Export and Reset rows need to know whether there is actually anything to export/reset at all. How: This is true whenever any one of the 6 collections above is non-empty. // Something to reset? True if the user has created any pickers, items, conditionals, or reminders, or accrued any pick or conditional history; groups exist only through pickers, so hasPicBoo covers them.

	// #endregion Data Control State



	// #region Reset

	const clrResFun = () => { // What: Clear Reset Function. Why: A backed-out reset and a finished one both remove the confirm pair and its leave state. How: This clears conResBoo and resLeaBoo.


		setConResBoo( false ); // What: Confirm Close. Why: The confirm pair must unmount. How: This flips conResBoo back to false.

		setResLeaBoo( false ); // What: Reset Leaving Clear. Why: The confirm pair is gone, so nothing is leaving anymore. How: This flips resLeaBoo back to false.


	};



	const cloResFun = () => { // What: Close Reset Function. Why: Backing out of the reset confirmation (via "Cancel" or Escape) needs the same leave-then-unmount handling as every other confirm here. How: This flags focus for restoration, then either closes immediately (reduced motion) or plays the leave animation first.


		resFocRef.current = true; // What: Reset Focus Flag Set. Why: The focus-restore effect below needs to know this specific close was a real "back out" rather than a successful reset. How: This flags resFocRef true, consumed once conResBoo actually flips back to false.



		leaCloFun( () => { // What: Leave Close Call. Why: Backing out of the reset confirmation plays its leave animation, unless reduced motion applies. How: This passes leaCloFun a finish function that closes the confirm and clears the leaving flag, and a start function that flags it leaving.


			clrResFun(); // What: Clear Reset Call. Why: The leave animation has finished, or reduced motion skipped it, so the confirm pair can unmount. How: This calls clrResFun.

			setResRetBoo( true ); // What: Reset Returned Set. Why: The "Reset" button is about to come back. How: This flags resRetBoo true.


		}, () => setResLeaBoo( true ) ); // What: Reset Leaving Flag Set. Why: This is what actually triggers the leave animation's own CSS class. How: This flags resLeaBoo true.


	};


	useEscCanFun( conResBoo && !resLeaBoo, cloResFun ); // What: Escape Cancel Function. Why: Every confirmation in this section backs out on Escape, and the reset confirm is no exception. How: This calls useEscCanFun, active only while the confirm is open and not already leaving, invoking cloResFun. // Escape backs out of the reset confirmation, like the other confirms.



	// #region resRunFun

	/**
	 * resRunFun = Reset Run Function
	 *
	 * @summary
	 * Runs a confirmed reset. Signed out, it wipes the device.
	 * Signed in, it signs out first, deleting the cloud copy too when asked,
	 * and wipes the device only once that succeeded, so a failure leaves
	 * everything in place, with the reason shown in the Account section. The
	 * wipe navigates home first, since the welcome modal that follows needs
	 * the Today tab.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param cldDelBoo - Cloud Delete Boolean: Whether to delete the cloud
	 *                    copy too.
	 *
	 * @returns A promise that settles once the reset starts or fails, with
	 *          no value.
	 *
	 * @example
	 * ```ts
	 * await resRunFun(false) // => Promise<void>
	 * ```
	 *
	*/

	const resRunFun = async ( cldDelBoo : boolean ) : Promise< void > => { // What: Reset Run Function. Why: A confirmed reset has to sign out of any account before the device is wiped. How: This runs the account wipe, then, only when it worked, navigates home, wipes the app, and reports the result.


		// #region Account Wipe

		const cliButEle = document.activeElement instanceof HTMLElement ? document.activeElement : null; // What: Clicked Button Element. Why: A failed reset must give focus back to the button that was pressed. How: This reads the focused element, which is the pressed button.


		setResBusBoo( true ); // What: Busy Mark. Why: The buttons wait while the account part runs. How: This disables them.

		rscDivRef.current?.focus( { preventScroll : true } ); // What: Busy Focus Call. Why: A focused button that disables itself leaves focus on nothing usable. How: This holds focus on the confirm pair's wrapper while the buttons are disabled.


		const accOkaBoo = await accSynObj.wipAccFun( cldDelBoo ); // What: Account Okay Boolean. Why: A failed sign-out or deletion means nothing should be reset. How: This runs the account part and reads whether it worked.


		setResBusBoo( false ); // What: Busy Clear. Why: The buttons can be used again. How: This re-enables them.

		// #endregion Account Wipe



		if ( !accOkaBoo ) { reqFocFun( () => cliButEle ); return; } // What: Failed Reset Guard. Why: Nothing was reset, and the Account section explains why, and the re-enabled buttons should have focus back. How: This asks for focus on the pressed button once it is enabled, then stops here.



		if ( onNavHomFun ) onNavHomFun(); // What: Navigate Home Call. Why: The post-reset welcome modal's own tour anchors only exist on the Today tab. How: This calls onNavHomFun, if provided, before the wipe itself.



		await actStoObj.wipAppFun(); // What: Wipe App Call. Why: This is the actual store mutation that resets every piece of data. How: This clears storage and starts the reload, and settles once the wipe is done.

		annAftFun(); // What: Reset Note Call. Why: The reload that follows the wipe loses any announcement made now, and the wipe can no longer clear the note. How: This leaves the one-time note that the next launch announces.



		// #region Reset Result

		clrResFun(); // What: Clear Reset Call. Why: The confirm pair's job is done and no leave animation should linger. How: This calls clrResFun.

		setResMesStr( 'All data reset.' ); // What: Reset Message Set. Why: The row should confirm the reset on screen. How: This writes a fixed confirmation into resMesStr.

		// #endregion Reset Result


	};

	// #endregion resRunFun



	React.useEffect( () => { // What: Reset Focus Effect. Why: Focus must follow the swap between the "Reset" button and the confirm pair in both directions, since the element under it is unmounted/remounted each time. How: This focuses the confirm's own "Reset" button on open, or restores focus to the row's own "Reset" button on a deliberate close.


		if ( conResBoo ) { if ( resConRef.current ) resConRef.current.focus(); return; } // What: Confirm Open Focus Guard. Why: Opening the confirm should move focus onto its own, now-visible "Reset" button. How: This focuses resConRef's own current element and bails out of the rest of the effect whenever conResBoo is true.



		if ( !resFocRef.current ) return; // What: No Pending Restore Guard. Why: A close that happened via a real reset (not a "Cancel"/Escape) has nowhere to restore focus to. How: This bails out whenever resFocRef was never actually flagged.



		resFocRef.current = false; // What: Reset Focus Flag Clear. Why: This restore should only ever fire once per close. How: This clears resFocRef back to false immediately, before the focus call below.


		if ( resButRef.current ) resButRef.current.focus(); // What: Reset Button Focus Call. Why: This is the actual focus restoration, back to the row's own "Reset" button. How: This focuses resButRef's own current element, if it is mounted.


	}, [ conResBoo ] ); // What: Effect Dependency Array. Why: This must re-run every time the confirm pair opens or closes, since each direction needs its own focus move. How: conResBoo is the single value both directions of this effect are built around.

	// #endregion Reset



	const expDatFun = async () => { // What: Export Data Function. Why: The "Export" button needs to build and download a full backup, sourced from the true persisted state rather than only in-memory state. How: This reads the freshest available pick log, builds a JSON blob, announces the result, then triggers the download.


		// #region Payload Read

		let expPayObj = staAppObj; // What: Export Payload Object. Why: The exported backup needs one single object to serialize, defaulting to the in-memory state. How: This starts as staAppObj itself and is only replaced below if a fresher persisted pick log is actually found. // Export from the store of record, not just memory. If this session booted from the warm localStorage mirror (which omits the pick log), the in-memory log is empty and a naive export would silently drop all history, so the Stats tab would come back blank after a round-trip.



		try { // What: Persisted Read Try. Why: Reading the persisted state can fail (a broken IDB). How: This wraps the read so the catch below can fall back to in-memory state.


			const perStaObj = await STG_NAM_OBJ.reaPerFun(); // What: Persisted State Object. Why: The real persisted pick log may be longer than whatever this session's in-memory state currently holds. How: This awaits STG_NAM_OBJ's own reaPerFun() call.


			if ( perStaObj && Array.isArray( perStaObj.pickLog ) && perStaObj.pickLog.length > ( staAppObj.pickLog || [] ).length ) expPayObj = { ...staAppObj, pickLog : perStaObj.pickLog }; // What: Fresher Pick Log Swap. Why: Only an actually-longer persisted pick log is worth swapping in; a shorter or equal one is not. How: This overwrites expPayObj's own pickLog with perStaObj's, keeping every other field from staAppObj.


		}

		catch {} // What: Persisted Read Failure Guard. Why: A failed read must never block the export. How: This silently swallows the error, falling back to in-memory state.

		// #endregion Payload Read



		// #region File Build

		const entCouNum = ( expPayObj.pickLog || [] ).length;                                                  // What: Entry Count Number. Why: Both the announcement and the on-screen status line need to say how many history entries the export actually included. How: This reads the length of expPayObj's own (possibly swapped-in) pickLog.
		const expBloObj = new Blob( [ JSON.stringify( expPayObj, null, 2 ) ], { type : 'application/json' } ); // What: Export Blob Object. Why: A downloadable file needs to exist as a real Blob, not just a JS object. How: This serializes expPayObj as pretty-printed JSON inside a JSON-typed Blob.
		const expUrlStr = URL.createObjectURL( expBloObj );                                                    // What: Export URL String. Why: A Blob needs an object URL before a real download link can reference it. How: This creates a temporary object URL for expBloObj, revoked further below once the download has started.
		const dowLinEle = document.createElement( 'a' );                                                       // What: Download Link Element. Why: Triggering a file download from script requires a real, if never-inserted, anchor element. How: This is configured below with its own href/download attributes, then clicked without ever being appended to the document.
		const datStaStr = isoDayFun();                                                                         // What: Date Stamp String. Why: The downloaded filename should carry today's own local date, not UTC's, which is already tomorrow on a US evening. How: This reads it from isoDayFun.


		dowLinEle.href     = expUrlStr;                          // What: Download Href Assignment. Why: This is what actually points the anchor at the freshly-built backup blob. How: This sets dowLinEle's own href to expUrlStr.
		dowLinEle.download = `ease-my-life-${ datStaStr }.json`; // What: Download Filename Assignment. Why: A named download attribute is what gives the saved file a sensible name instead of a random blob ID. How: This sets dowLinEle's own download attribute to a dated, app-branded filename.

		// #endregion File Build



		// #region Export Report

		setExpMesObj({ // What: Export Message Update. Why: The on-screen status line needs both a fresh React key and the actual entry count. How: This writes a timestamp/entries pair into expMesObj.


			entNum : entCouNum, // What: Entry Number. Why: The status line reports how much history the backup carried. How: This is entCouNum.
			timNum : Date.now() // What: Time Number. Why: Each export needs a fresh React key so the status line re-animates. How: This reads the current timestamp.


		});

		annStaFun( `Backup exported, including ${ entCouNum.toLocaleString( 'en-US' ) } history ${ entCouNum === 1 ? 'entry' : 'entries' }.`, { assBoo : true } ); // What: Export Announce Call. Why: A screen-reader user needs to hear the export actually happened, including how much history it carried. How: This announces the entry count assertively, pluralized correctly for exactly 1 entry. // Announce before firing the download, assertively, so the speech is already under way when the link is clicked. The file is fully built by this point, so "exported" is true when it is said.

		// #endregion Export Report



		setTimeout( () => { // What: Download Trigger Timeout. Why: The announcement above needs a brief head start before the download link steals focus. How: This waits 220ms, then clicks the anchor, restores focus, and schedules the object URL's own cleanup.


			dowLinEle.click(); // What: Download Click Call. Why: This is the actual trigger that starts the file download. How: This calls click() on the never-inserted dowLinEle. // Never put the anchor in the document: appending it and clicking it is what moved focus to <body>. A detached anchor downloads identically. Focus is then re-asserted on the button, so if the browser's download UI does not grab it, focus stays somewhere meaningful.


			if ( expButRef.current ) expButRef.current.focus(); // What: Export Button Focus Call. Why: Focus should land somewhere meaningful even if the browser's own download UI does not claim it. How: This focuses expButRef's own current element, if mounted.



			setTimeout( () => URL.revokeObjectURL( expUrlStr ), 1000 ); // What: Object URL Revoke Timeout. Why: The temporary object URL must eventually be released, but not before the browser has had time to actually start the download. How: This revokes expUrlStr 1,000ms after the click.


		}, 220 ); // What: Announcement Head Start. Why: The screen-reader announcement should land before the download steals focus. How: This waits 220ms before clicking the link.


	};



	// #region Import

	const onImpFilFun = ( chaEveObj : React.ChangeEvent< HTMLInputElement > ) => { // What: On Import File Function. Why: Choosing a backup file needs to be parsed and held for in-app confirmation before it can actually replace all data. How: This reads the chosen file as text, parses it as JSON, and either stages it as penImpObj or reports a read failure.


		const impFilObj = chaEveObj.target.files && chaEveObj.target.files[ 0 ]; // What: Import File Object. Why: The native file input may have no file chosen at all, such as a cancelled dialog. How: This reads the first (and only) selected file, or undefined.


		chaEveObj.target.value = ''; // What: File Input Reset. Why: Re-selecting the exact same file later must still fire a fresh change event. How: This clears the native input's own value back to empty.



		if ( !impFilObj ) return; // What: No File Guard. Why: A cancelled file dialog leaves nothing to read. How: This bails out early whenever impFilObj is falsy.



		const filReaObj = new FileReader(); // What: File Reader Object. Why: Reading a File's own text contents requires the FileReader API. How: This is configured below via its own onload handler, then started with readAsText.


		filReaObj.onload = () => { // What: File Reader Onload Handler. Why: The file's own text is only available once this callback fires. How: This parses the read text as JSON, validating it looks like a real backup before staging it.


			try { // What: Backup Parse Try. Why: Arbitrary file contents may not be valid JSON, or may not be a real backup. How: This wraps parsing and validation so the catch below can report either failure.


				const impDatObj = JSON.parse( filReaObj.result as string ); // What: Import Data Object. Why: A backup file's own contents must be valid JSON before anything else can happen. How: This parses filReaObj's own result string. // What: Type Assertion Note. Why: A FileReader's result is typed as a string or an ArrayBuffer. How: It's read as a string, since the file is read with readAsText.


				if ( !impDatObj || !Array.isArray( impDatObj.pickers ) ) throw new Error( 'Not an Ease My Life backup.' ); // What: Shape Validation Guard. Why: Arbitrary JSON that merely parses is not necessarily a real backup. How: This throws, routing to the catch below, whenever the parsed object is missing or has no real pickers array.



				setImpMesObj( null ); // What: Import Message Clear. Why: A fresh file choice should not carry over a stale message from an earlier attempt. How: This clears impMesObj back to null. // Hold the parsed backup and ask in-app. No separate announcement: instead focus moves, after a short delay, to the confirm button, whose name and aria-describedby warning describe the choice.

				setPenImpObj( { datObj : impDatObj, namStr : impFilObj.name } ); // What: Pending Import Set. Why: This is what actually surfaces the in-app confirmation row below. How: This stages the file's own name and parsed data together.

				setTimeout( () => { if ( impConRef.current ) impConRef.current.focus(); }, 300 ); // What: Confirm Focus Timeout. Why: The confirm button needs a moment to mount before it can take focus. How: This focuses impConRef's own current element 300ms later, if it is mounted.


			}

			catch ( errCatObj ) { // What: Backup Parse Failure Handler. Why: A file that isn't a readable backup needs a clear failure, not a silent no-op. How: This clears any pending import, reports the failure on screen and aloud, and returns focus to the "Import" button.


				console.warn( errCatObj ); // What: Error Warning Call. Why: A real failure here should stay visible to anyone debugging. How: This logs the caught error as a console warning.

				setPenImpObj( null ); // What: Pending Import Clear. Why: A failed parse must not leave a stale pending confirmation around. How: This clears penImpObj back to null.

				setImpMesObj( { okaBoo : false, texStr : 'That file couldn’t be read as a backup.' } ); // What: Import Failure Message. Why: The user needs to know clearly that this specific file did not work. How: This sets impMesObj to a fixed failure message.


				if ( impButRef.current ) impButRef.current.focus(); // What: Import Button Focus Call. Why: Focus should return to a real, actionable control after a failed read. How: This focuses impButRef's own current element, if mounted.



				annStaFun( 'That file couldn’t be read as a backup.', { assBoo : true } ); // What: Import Failure Announce Call. Why: A screen-reader user needs to hear the failure too, not just see it. How: This announces the same fixed failure message, assertively.


			}


		};


		filReaObj.readAsText( impFilObj ); // What: Read As Text Call. Why: This is what actually starts the async file read that filReaObj.onload above responds to. How: This reads impFilObj as plain text.


	};



	const cloImpFun = () => { // What: Close Import Function. Why: Backing out of (or completing) the import confirmation needs the same leave-then-unmount handling as the reset confirmation. How: This flags focus for restoration, then either closes immediately (reduced motion) or plays the leave animation first.


		impFocRef.current = true; // What: Import Focus Flag Set. Why: The focus-restore effect below needs to know this close should restore focus once the real "Import" button remounts. How: This flags impFocRef true. // Focus restore is driven by a commit-watching effect below, not from here: the "Import" button is unmounted while the confirm pair shows, and a requestAnimationFrame guess can run before React commits the remount.



		leaCloFun( () => { // What: Leave Close Call. Why: Backing out of or completing the import confirmation plays its leave animation, unless reduced motion applies. How: This passes leaCloFun a finish function that clears the pending import and the leaving flag, and a start function that flags it leaving.


			setPenImpObj( null ); // What: Pending Import Clear. Why: The leave animation has finished, or reduced motion skipped it, so the confirm pair can unmount. How: This clears penImpObj back to null.

			setImpLeaBoo( false ); // What: Import Leaving Clear. Why: The confirm pair is gone, so nothing is leaving anymore. How: This flips impLeaBoo back to false.

			setImpRetBoo( true ); // What: Import Returned Set. Why: The "Import" button is about to come back. How: This flags impRetBoo true.


		}, () => setImpLeaBoo( true ) ); // What: Import Leaving Flag Set. Why: This is what actually triggers the leave animation's own CSS class. How: This flags impLeaBoo true.


	};



	const runImpFun = () => { // What: Run Import Function. Why: Confirming the pending import needs to actually replace all data and report success. How: This calls actStoObj.impDatFun with the staged backup, announces and reports success, then closes the confirmation.


		if ( !penImpObj ) return; // What: No Pending Import Guard. Why: There is nothing to confirm if the confirmation was somehow triggered without a staged backup. How: This bails out early whenever penImpObj is null.



		actStoObj.impDatFun( penImpObj.datObj ); // What: Import Data Call. Why: This is the actual store mutation that replaces all data with the staged backup. How: This calls actStoObj.impDatFun with penImpObj's own parsed data.

		setImpMesObj( { okaBoo : true, texStr : 'Backup imported.' } ); // What: Import Success Message. Why: A status line should confirm the import once the confirmation row itself is gone. How: This sets impMesObj to a fixed success message.

		annStaFun( 'Backup imported.' ); // What: Import Success Announce Call. Why: A screen-reader user needs to hear the success too, not just see it. How: This announces the same fixed success message.

		cloImpFun(); // What: Confirm Close Call. Why: A completed import should close the confirmation the same way cancelling it does. How: This calls cloImpFun to play the leave animation and eventually unmount the confirm pair.


	};



	const canImpFun = () => { // What: Cancel Import Function. Why: Cancelling, by button or Escape, should discard the staged backup and tell the user nothing was imported. How: This announces the cancellation, then closes the confirmation the same way a successful import does.


		if ( !penImpObj ) return; // What: No Pending Import Guard. Why: There is nothing to cancel if no backup is actually staged. How: This bails out early whenever penImpObj is null.



		annStaFun( 'Import cancelled.' ); // What: Import Cancelled Announce Call. Why: A screen-reader user needs to hear the cancellation too, not just see the row close. How: This announces a fixed cancellation message.

		cloImpFun(); // What: Confirm Close Call. Why: A cancelled import should close the confirmation the same way a completed one does. How: This calls cloImpFun to play the leave animation and eventually unmount the confirm pair.


	};


	useEscCanFun( !!penImpObj && !impLeaBoo, canImpFun ); // What: Escape Cancel Function. Why: Every confirmation in this section backs out on Escape, and the import confirm is no exception. How: This calls useEscCanFun, active only while a backup is staged and not already leaving, invoking canImpFun. // Escape backs out of the import confirmation, like every other confirm here.


	React.useEffect( () => { // What: Import Focus Effect. Why: Focus must be restored to the real "Import" button only in the commit where it has actually remounted back into the tree. How: This checks impFocRef, consuming the flag and focusing impButRef only once penImpObj has actually cleared.


		if ( penImpObj || !impFocRef.current ) return; // What: No Restore Needed Guard. Why: There is nothing to restore while the confirm is still showing, or if this close never flagged a restore. How: This bails out whenever either condition holds.



		impFocRef.current = false; // What: Import Focus Flag Clear. Why: This restore should only ever fire once per close. How: This clears impFocRef back to false immediately, before the focus call below.


		if ( impButRef.current ) impButRef.current.focus(); // What: Import Button Focus Call. Why: This is the actual focus restoration, back to the row's own "Import" button. How: This focuses impButRef's own current element, if it is mounted.


	}, [ penImpObj ] ); // What: Effect Dependency Array. Why: This must re-run every time the pending import is set or cleared, since the restore can only happen once the button has actually remounted. How: penImpObj is the single value this effect's own change-detection is built around.

	// #endregion Import



	// #region Row Summary Values

	const picCouNum = ( staAppObj.pickers || [] ).length; // What: Picker Count Number. Why: The export row's own description names exactly how many pickers a backup would include. How: This reads the length of staAppObj.pickers, defaulting to an empty array.
	const iteCouNum = ( staAppObj.items || [] ).length;   // What: Item Count Number. Why: The export row's own description names exactly how many items a backup would include. How: This reads the length of staAppObj.items, defaulting to an empty array.
	const remCouNum = ( staAppObj.tasks || [] ).length;   // What: Reminder Count Number. Why: The export row's own description names exactly how many reminders a backup would include. How: This reads the length of staAppObj.tasks, defaulting to an empty array.

	// #endregion Row Summary Values



	// #region Unsupported Note Visibility

	const insUnsBoo = insStaStr === 'unsupported'; // What: Install Unsupported Boolean. Why: A browser with no install prompt still deserves guidance. How: This checks insStaStr is 'unsupported'.
	const notIosBoo = !iosInsBoo;                  // What: Not iOS Boolean. Why: iOS/iPadOS already get their own install note instead. How: This negates iosInsBoo.
	const notMacBoo = !macInsBoo;                  // What: Not Mac Boolean. Why: macOS Safari already gets its own install note instead. How: This negates macInsBoo.

	const shoUnsBoo = insUnsBoo && notIosBoo && notMacBoo; // What: Show Unsupported Boolean. Why: The Unsupported note renders only when no install prompt or platform-specific instructions apply. How: This ANDs the 3 checks above.

	// #endregion Unsupported Note Visibility



	return (


		<CarSurCom>{ /* What: Card Surface Component. Why: The storage-status row, the platform-specific install notes, and the export/import/reset rows all share one bordered container. How: This wraps every row below. */ }


			<div
				className={` ${ cssModObj.stoRowDiv }   ${ cssModObj.stoRowDivStack } `}

				data-element-name-hook='stoRowDiv'
			>{ /* What: Storage Row Div Element. Why: The storage-status label/facts and the install/protect actions need to sit in the tab's usual info-plus-action row layout. How: This wraps the info block and the store-actions block, stacking them at 500px wide and below so the facts get the full width. Its data-element-name-hook is read by help mode. */ }


				<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's own name, description, fact chips, and any persist-result message all need their own grouping. How: This wraps the name span, the description span, the facts span, and (conditionally) the persist-message span. */ }


					<span
						ref={ stoNamRef }

						className={ cssModObj.setNamSpa }

						tabIndex={ -1 }
					>Where your data lives</span>{ /* What: Settings Name Span Element. Why: Each row names itself with this span, and this one takes focus by script when "Install app" or "Protect Data" goes. How: This renders the fixed label "Where your data lives", out of the Tab order. */ }

					<span className={ cssModObj.setSubSpa }>{ /* What: Settings Sub Span Element. Why: This row's own description depends on which storage engine is actually in use. How: This renders one of 2 explanatory sentences depending on stoStaObj's own engine field. */ }
						{ stoStaObj && stoStaObj.engStr === 'idb' ? ( // What: Database Engine Check. Why: The description depends on which storage engine is actually in use. How: This renders the database copy while stoStaObj reports the 'idb' engine.


							<React.Fragment>Stored in this browser’s database on this device.</React.Fragment> // What: Database Copy Fragment. Why: This confirms the sturdier IndexedDB storage is in use. How: This renders fixed copy.


						) : ( // What: Simple Storage Branch. Why: Without IndexedDB, data falls back to the easier-to-clear localStorage. How: This renders the else branch, taken for any other engine or while status is still loading.


							<React.Fragment>Stored in this browser’s simple storage on this device, which is more likely to be cleared automatically. Exporting a backup is worth doing.</React.Fragment> // What: Simple Storage Copy Fragment. Why: The user should know this storage is more fragile and that exporting helps. How: This renders fixed copy recommending a backup.


						) }
					</span>

					<span className={ cssModObj.stoFacSpa }>{ /* What: Storage Facts Span Element. Why: The protected/size/mirror facts, plus an install confirmation, need their own grouping as a row of small chips. How: This wraps 3 always-shown chips plus an installed chip while isaStaBoo is true. */ }


						<span
							className={ cssModObj.setChiSpa }

							data-chip-ok-active={ ( stoStaObj && stoStaObj.perBoo ) || undefined } // What: Chip Ok Active Attribute. Why: Protected storage reads as good news. How: This is present only while the storage is persisted.
							data-chip-warn-active={ !( stoStaObj && stoStaObj.perBoo ) || undefined } // What: Chip Warn Active Attribute. Why: Unprotected storage is worth acting on. How: This is present only while the storage isn't persisted.
						>{ stoStaObj && stoStaObj.perBoo ? 'Protected from cleanup' : 'Not protected yet' }</span>{ /* What: Settings Chip Span Element. Why: Whether the browser has promised not to evict this app's own data is worth its own always-visible chip. How: This renders one of 2 labels, styled ok/warn, based on stoStaObj's own persisted field. */ }

						<span className={ cssModObj.setChiSpa }>{ forBytFun( stoStaObj && stoStaObj.bytNum ) } of your data</span>{ /* What: Settings Chip Span Element. Why: How much data is actually stored is worth its own always-visible chip. How: This renders forBytFun's own formatted size, reading stoStaObj's own bytNum field. */ }

						<span
							className={ cssModObj.setChiSpa }

							data-chip-warn-active={ ( stoStaObj && stoStaObj.mirBoo === false ) || undefined } // What: Chip Warn Active Attribute. Why: An out-of-date fallback copy is worth acting on. How: This is present only while mirBoo is false.
						>Fallback copy: { stoStaObj && stoStaObj.mirBoo === false ? 'out of date' : forWheFun( stoStaObj && stoStaObj.mirStr ) }</span>{ /* What: Settings Chip Span Element. Why: The freshness of the localStorage fallback mirror is worth its own always-visible chip. How: This renders either a warning or forWheFun's own formatted timestamp, reading stoStaObj's own mirBoo/mirStr fields. */ }

						{ isaStaBoo && ( // What: Installed Chip Check. Why: An installed/standalone app deserves its own small confirmation chip alongside the others. How: This renders the chip only while isaStaBoo is true.


							<span
								className={ cssModObj.setChiSpa }

								data-chip-ok-active
							>Installed</span> // What: Settings Chip Span Element. Why: This is the actual installed confirmation. How: This renders the fixed text "Installed".


						) }


					</span>

					{ perMesObj && ( // What: Persist Message Check. Why: A message should only exist right after an actual "Install app"/"Protect Data" attempt. How: This renders the message span only while perMesObj holds a value.


						<span
							key={ perMesObj.texStr } // What: Persist Message Key. Why: A new result replacing a shown one should pop in rather than swap at once. How: A new text remounts the span, replaying its pop.

							className={ cssModObj.setMesSpa }

							data-message-error-active={ !perMesObj.okaBoo || undefined } // What: Message Error Active Attribute. Why: A failed attempt reads red. How: This is present only while perMesObj.okaBoo is false.
							data-message-ok-active={ perMesObj.okaBoo || undefined } // What: Message Ok Active Attribute. Why: A successful attempt reads in the accent. How: This is present only while perMesObj.okaBoo is true.
						>{ perMesObj.texStr }</span> // What: Settings Message Span Element. Why: This is the actual outcome text from the last "Install app"/"Protect Data" attempt. How: This renders perMesObj's own text field, styled ok/err based on its own ok field.


					) }


				</div>



				<div className={ cssModObj.stoActDiv }>{ /* What: Storage Actions Div Element. Why: The "Install app" and "Protect Data" buttons need their own grouping, apart from the info block. How: This conditionally renders whichever of the 3 buttons currently applies. */ }


					{ canInsBoo && ( // What: Install Button Check. Why: The working "Install app" button should only show while a real install prompt is actually available. How: This renders the ButBasCom only while canInsBoo is true.


						<ButBasCom
							data-element-name-hook='insAppBut'

							icoNamStr='dowEle'
							kinValStr='primary'
							sizValStr='sm'

							onClick={ () => { // What: On Click. Why: An accepted install removes this button, so the focus effect below needs to know it was the one pressed. How: This marks the press in cliKeyRef, then runs the install prompt.


								cliKeyRef.current = 'ins'; // What: Click Key Mark. Why: An accepted install removes this button, so the focus effect below needs to know it was the one pressed. How: This marks the press in cliKeyRef.


								void onInsAppFun(); // What: Install Prompt Call. Why: The press must run the install prompt. How: This runs the install prompt without waiting on it.


							} }
						>Install app</ButBasCom> // What: Button Base Component. Why: This is the actual trigger for the native install prompt. How: This calls onInsAppFun when clicked. Its data-element-name-hook is read by the tours, the test suites, and this file's own focus handoff.


					) }



					{ insStaStr === 'pending' && ( // What: Pending Install Button Check. Why: While it is not yet known whether an install prompt will become available, a disabled placeholder avoids a layout jump. How: This renders a disabled ButBasCom only while insStaStr is 'pending'.


						<ButBasCom
							disabled
							icoNamStr='dowEle'
							kinValStr='secondary'
							sizValStr='sm'
						>Install app</ButBasCom> // What: Button Base Component. Why: This is a disabled placeholder shown only until install support is actually known one way or the other. How: This renders with no onClick at all, since it is always disabled.


					) }



					{ !( stoStaObj && stoStaObj.perBoo ) && ( // What: Protect Data Button Check. Why: The "Protect Data" button only makes sense while persistence has not already been granted. How: This renders the ButBasCom only while stoStaObj reports persisted as falsy (or is not yet loaded).


						<ButBasCom
							data-element-name-hook='proDatBut'

							kinValStr='secondary'
							sizValStr='sm'

							onClick={ () => { // What: On Click. Why: A granted request removes this button, so the focus effect below needs to know it was the one pressed. How: This marks the press in cliKeyRef, then runs the persistence request.


								cliKeyRef.current = 'pro'; // What: Click Key Mark. Why: A granted request removes this button, so the focus effect below needs to know it was the one pressed. How: This marks the press in cliKeyRef.


								void onProDatFun(); // What: Persistence Request Call. Why: The press must run the persistence request. How: This runs the persistence request without waiting on it.


							} }
						>Protect Data</ButBasCom> // What: Button Base Component. Why: This is the actual trigger for the storage-persistence request. How: This calls onProDatFun when clicked. Its data-element-name-hook is read by the tours, the test suites, and this file's own focus handoff.


					) }


				</div>


			</div>



			{ insStaStr === 'installed' && ( // What: Already Installed Note Check. Why: A user viewing this in a plain browser tab, while an installed copy already exists, should be pointed at that installed copy instead. How: This renders the note only while insStaStr is 'installed'.


				<InsRowCom
					labTexStr='Already installed on this device'
					steTexEle={ <>You’re viewing Ease My Life in a browser tab. Open the installed app from your home screen or app list instead. It’s the same data, and the installed copy is the one protected from browser cleanup.</> }
				/> // What: Install Row Component. Why: This note needs the same info-row shape as every other row here, minus any action. How: This renders the note's name and its text, with no warning.


			) }



			{ shoUnsBoo && ( // What: Unsupported Note Check. Why: A browser with no install prompt and no iOS/macOS-specific instructions still deserves guidance. How: This renders the note only while all 3 conditions hold.


				<InsRowCom
					labTexStr='Installing from this page isn’t available here'
					steTexEle={ <>Some browsers offer <strong>“Install app”</strong> or <strong>“Add to Home screen”</strong> in their own menu, so it’s worth a look. Others can’t install web apps at all. There you’d need a Chromium-based browser such as Chrome or Edge. Either way you can keep using Ease My Life right here. Just use the <strong>“Protect Data”</strong> control above to make this browser far less likely to clear it.</> }
				/> // What: Install Row Component. Why: This note needs the same info-row shape as every other row here, minus any action. How: This renders the note's name and its text, with no warning.


			) }



			{ iosInsBoo && ( // What: iOS Install Note Check. Why: iOS/iPadOS need their own distinct install instructions and data-migration warning. How: This renders the note only while iosInsBoo is true.


				<InsRowCom
					labTexStr='Add to your Home Screen'
					steTexEle={ <>On iPhone and iPad, tap <strong>“Share”</strong> then <strong>“Add to Home Screen”</strong>. Do this and Safari stops clearing your data when the app sits unused. Without it, everything here can be wiped after a period of not opening the app.</> }
					warTexEle={ <><strong>Warning:</strong> iOS and iPadOS do not copy over your existing data when installing the app. Please use the Export feature below to export your data and then import your data back in using the Import feature.</> }
				/> // What: Install Row Component. Why: iOS needs its own install instructions and data-migration warning, in the same info-row shape as every other row here, minus any action. How: This renders the note's name, its steps, and its warning.


			) }



			{ macInsBoo && ( // What: Mac Install Note Check. Why: macOS Safari needs its own distinct install instructions and data-migration warning. How: This renders the note only while macInsBoo is true.


				<InsRowCom
					labTexStr='Add to your Dock'
					steTexEle={ <>On Mac, open Safari’s <strong>“File”</strong> menu and choose <strong>“Add to Dock”</strong>. Do this and Safari stops clearing your data when the app sits unused. Without it, everything here can be wiped after a period of not opening the app.</> }
					warTexEle={ <><strong>Warning:</strong> macOS does not copy over your existing data when installing the app. Please use the Export feature below to export your data and then import your data back in using the Import feature.</> }
				/> // What: Install Row Component. Why: macOS needs its own install instructions and data-migration warning, in the same info-row shape as every other row here, minus any action. How: This renders the note's name, its steps, and its warning.


			) }



			<div
				className={ cssModObj.expRowDiv }

				data-element-name-hook='expRowDiv'
			>{ /* What: Export Row Div Element. Why: The export label/description and the "Export" button need to sit in the tab's usual info-plus-action row layout. How: This wraps the info block and the "Export" control. Its data-element-name-hook is read by help mode and the test suites. */ }


				<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's own name, description, and any post-export message all need their own grouping. How: This wraps the name span, the description span, and (conditionally) the export-message span. */ }


					<span className={ cssModObj.setNamSpa }>Export a backup</span>{ /* What: Settings Name Span Element. Why: Each row names itself with this span. How: This renders the fixed label "Export a backup". */ }

					<span className={ cssModObj.setSubSpa }>Downloads a JSON file of everything. This includes <strong>{ picCouNum.toLocaleString( 'en-US' ) }</strong> { picCouNum === 1 ? 'picker' : 'pickers' }, <strong>{ iteCouNum.toLocaleString( 'en-US' ) }</strong> { iteCouNum === 1 ? 'item' : 'items' }, <strong>{ remCouNum.toLocaleString( 'en-US' ) }</strong> { remCouNum === 1 ? 'reminder' : 'reminders' }, and <strong>all app settings</strong>.</span>{ /* What: Settings Sub Span Element. Why: The row's own description should say what a backup would include right now. How: This renders the fixed description, inlining the live picCouNum/iteCouNum/remCouNum counts, each with its noun singular at a count of 1. */ }

					{ expMesObj && ( // What: Export Message Check. Why: A message should only exist right after an actual export just happened. How: This renders the message span only while expMesObj holds a value.


						<span
							key={ expMesObj.timNum } // What: Export Message Key. Why: Each new export's message should pop in again. How: A new timestamp remounts the span, replaying its pop.

							className={ cssModObj.setMesSpa }

							data-message-ok-active
						>Backup exported, including <strong>{ expMesObj.entNum.toLocaleString( 'en-US' ) }</strong> history { expMesObj.entNum === 1 ? 'entry' : 'entries' }.</span> // What: Settings Message Span Element. Why: This is the actual confirmation text from the last export. How: This renders expMesObj's own entries count, pluralized correctly for exactly 1 entry.


					) }


				</div>



				{ hasDatBoo ? ( // What: Has Data Check. Why: A working "Export" trigger only makes sense while there's actually something to export. How: This renders the working "Export" button while hasDatBoo is true, an explained disabled one otherwise.


					<ButBasCom
						ref={ expButRef }

						icoNamStr='dowEle'
						kinValStr='secondary'
						sizValStr='sm'

						onClick={ expDatFun }
					>Export</ButBasCom> // What: Button Base Component. Why: This is the actual trigger for building and downloading the backup. How: This calls expDatFun when clicked.


				) : ( // What: No Data Branch. Why: With no data at all, the "Export" trigger needs to explain why it's disabled instead of silently doing nothing. How: This renders the else branch, taken while hasDatBoo is false.


					<DisButCom
						icoNamStr='dowEle'
						kinValStr='secondary'
						tipTexStr='There is no user data to export.'
						worTexStr='Export'
					/> // What: Disabled Button Component. Why: A disabled "Export" button still needs to explain why it is disabled. How: This renders the disabled button inside its tip, shown only while there is no data.


				) }


			</div>



			<div
				className={ cssModObj.impRowDiv }

				data-element-name-hook='impRowDiv'
			>{ /* What: Import Row Div Element. Why: The import label/description and the "Import" control (or its confirm pair) need to sit in the tab's usual info-plus-action row layout. How: This wraps the info block, the hidden file input, and whichever of the trigger/confirm controls currently applies. Its data-element-name-hook is read by help mode and the test suites. */ }


				<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's own name, description, and any pending/completed message all need their own grouping. How: This wraps the name span, the description span, and whichever message span currently applies. */ }


					<span className={ cssModObj.setNamSpa }>Import a backup</span>{ /* What: Settings Name Span Element. Why: Each row names itself with this span. How: This renders the fixed label "Import a backup". */ }

					<span className={ cssModObj.setSubSpa }><strong>Replaces all data</strong> that is currently being stored by this app with a previously exported file.</span>{ /* What: Settings Sub Span Element. Why: The destructive nature of import needs to be stated plainly up front. How: This renders the fixed description. */ }

					{ penImpObj && ( // What: Pending Import Message Check. Why: A confirmation prompt should only exist while a backup is actually staged and awaiting confirmation. How: This renders the message span only while penImpObj holds a value.


						<span
							id='impConSpa'

							className={ cssModObj.setMesSpa }

							data-message-leave-active={ impLeaBoo || undefined } // What: Message Leave Active Attribute. Why: The prompt leaves along with the confirm buttons rather than vanishing when they go. How: This is present while impLeaBoo is true.
							data-message-warn-active
						>Import <strong>{ penImpObj.namStr }</strong>? This <strong>replaces all data</strong> currently stored by this app.</span> // What: Settings Message Span Element. Why: This is the actual confirmation prompt, naming the staged file. How: This renders penImpObj's own name, and is referenced by the confirm button's own aria-describedby below.


					) }

					{ !penImpObj && impMesObj && ( // What: Import Outcome Message Check. Why: A completed (or failed) message should only show once no confirmation is currently pending. How: This renders the message span only while both conditions hold.


						<span
							className={ cssModObj.setMesSpa }

							data-message-error-active={ !impMesObj.okaBoo || undefined } // What: Message Error Active Attribute. Why: A failed import reads red. How: This is present only while impMesObj.okaBoo is false.
							data-message-ok-active={ impMesObj.okaBoo || undefined } // What: Message Ok Active Attribute. Why: A successful import reads in the accent. How: This is present only while impMesObj.okaBoo is true.
						>{ impMesObj.texStr }</span> // What: Settings Message Span Element. Why: This is the actual outcome text from the last import attempt. How: This renders impMesObj's own text, styled ok/err based on its own ok field.


					) }


				</div>

				<input
					ref={ filInpRef }

					style={{ display : 'none' }}

					accept='application/json,.json'
					type='file'

					aria-label='Import a backup file'

					onChange={ onImpFilFun }
				/>{ /* What: File Input Element. Why: A real, native file picker is required to choose a backup file; it stays hidden since the "Import" ButBasCom below is what the user actually sees. How: This is triggered indirectly via filInpRef.current.click() and handled by onImpFilFun. */ }



				{ penImpObj ? ( // What: Pending Import Check. Why: A staged backup awaiting confirmation replaces the plain "Import" trigger with its own confirm pair. How: This renders the confirm pair while penImpObj holds a value, the plain trigger otherwise.


					<div className={` ${ cssModObj.rowConDiv }   ${ impLeaBoo ? cssModObj.rowConDivLeaving : '' } `}>{ /* What: Row Confirm Div Element. Why: The "Import"/"Cancel" confirm pair needs its own grouping, replacing the single "Import" trigger while a backup is staged. How: This wraps the confirm's own "Import" and "Cancel" buttons. Its leaving modifier plays the swap-out while the confirm closes, whether the import is cancelled or confirmed. */ }


						<ButBasCom
							ref={ impConRef }

							kinValStr='danger'
							sizValStr='sm'

							aria-describedby='impConSpa'

							onClick={ runImpFun }
						>Import</ButBasCom>{ /* What: Button Base Component. Why: This is the actual, final confirmation that replaces all data with the staged backup. How: This calls runImpFun when clicked. */ }



						<ButBasCom
							kinValStr='ghost'
							sizValStr='sm'

							onClick={ canImpFun }
						>Cancel</ButBasCom>{ /* What: Button Base Component. Why: The confirmation needs an explicit way to back out without importing. How: This calls canImpFun when clicked. */ }


					</div>


				) : ( // What: Plain Import Branch. Why: With nothing staged yet, the row just needs its normal clickable trigger. How: This renders the else branch, taken while penImpObj is null.


					<ButBasCom
						ref={ impButRef }

						className={ impRetBoo ? cssModObj.rowTriButReturning : '' }

						icoNamStr='uplEle'
						kinValStr='secondary'
						sizValStr='sm'

						onClick={ () => filInpRef.current && filInpRef.current.click() } // What: On Click. Why: The visible button stands in for the hidden file input. How: This calls the input's click() once filInpRef holds it.
					>Import</ButBasCom> // What: Button Base Component. Why: This is the actual trigger that opens the native file picker. How: This calls the hidden file input's own click() when clicked.


				) }


			</div>



			<div
				className={` ${ cssModObj.resRowDiv }   ${ cssModObj.resRowDivDanger } `}

				data-element-name-hook='resRowDiv'
			>{ /* What: Reset Row Div Element. Why: The reset label/description and the "Reset" control (or its confirm pair) need to sit in the tab's usual info-plus-action row layout, flagged as a dangerous action. How: This wraps the info block and whichever of the trigger/confirm/disabled controls currently applies. Its data-element-name-hook is read by help mode and the test suites. */ }


				<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's own name, description, and any post-reset message all need their own grouping. How: This wraps the name span, the description span, and (conditionally) the reset-message span. */ }


					<span className={ cssModObj.setNamSpa }>Reset all data</span>{ /* What: Settings Name Span Element. Why: Each row names itself with this span. How: This renders the fixed label "Reset all data". */ }

					<span
						id='resDesSpa'

						className={ cssModObj.setSubSpa }
					>{ accSynObj.accUsrObj ? <>Wipes everything on this device and signs you out. Your cloud copy stays, so signing back in restores it, unless you delete it too. A device still signed in uploads its own copy again when it next syncs. <strong>This can’t be undone.</strong></> : <>Wipes everything and restores the app to a clean state. <strong>This can’t be undone.</strong></> }</span>{ /* What: Settings Sub Span Element. Why: The destructive and irreversible nature of reset needs to be stated plainly up front, and is also referenced by the confirm button's own aria-describedby below. How: This renders one of 2 fixed descriptions, depending on whether an account is signed in. */ }

					{ resMesStr && ( // What: Reset Message Check. Why: A message should only exist right after an actual reset just happened. How: This renders the message span only while resMesStr holds a value.


						<span
							key={ resMesStr } // What: Reset Message Key. Why: A new reset message should pop in. How: A new message remounts the span, replaying its pop.

							className={ cssModObj.setMesSpa }

							data-message-ok-active
						>{ resMesStr }</span> // What: Settings Message Span Element. Why: This is the actual confirmation text from the last reset. How: This renders resMesStr directly.


					) }


				</div>



				{ conResBoo ? ( // What: Reset Confirm Check. Why: An in-progress reset confirmation replaces the trigger with its own confirm buttons. How: This renders the confirm buttons while conResBoo is true.


					<div
						ref={ rscDivRef }

						className={` ${ cssModObj.rowConDiv }   ${ resLeaBoo ? cssModObj.rowConDivLeaving : '' } `}

						tabIndex={ -1 }
					>{ /* What: Row Confirm Div Element. Why: The confirm buttons need their own grouping, replacing the single "Reset" trigger while confirmation is pending. How: This wraps the confirm's own reset buttons (one, or two when signed in) and its "Cancel" button. Its leaving modifier swaps it back out once the confirm is cancelled, and it takes focus by script while a reset runs, so it sits out of the Tab order. */ }


						<ButBasCom
							ref={ resConRef }

							disabled={ resBusBoo }
							kinValStr='danger'
							sizValStr='sm'

							aria-describedby='resDesSpa'

							onClick={ () => void resRunFun( false ) } // What: On Click. Why: Confirming wipes this device, and signs it out first when an account is signed in. How: This runs the reset without deleting the cloud copy.
						>{ accSynObj.accUsrObj ? 'Reset this device' : 'Reset' }</ButBasCom>{ /* What: Button Base Component. Why: This is the actual, final confirmation that wipes this device's data. How: This runs the reset, its label naming the device when an account's cloud copy would stay. */ }



						{ accSynObj.accUsrObj && ( // What: Cloud Delete Check. Why: Only a signed-in account has a cloud copy to delete. How: This offers the second reset then.


							<ButBasCom
								data-element-name-hook='resCldBut'

								disabled={ resBusBoo }
								kinValStr='danger'
								sizValStr='sm'

								aria-describedby='resDesSpa'

								onClick={ () => void resRunFun( true ) } // What: On Click. Why: The person wants the cloud copy gone too. How: This deletes it, signs out, and wipes the device.
							>Reset and delete cloud copy</ButBasCom> // What: Button Base Component. Why: This is the second reset, for a signed-in person who wants the cloud copy gone too. How: This runs resRunFun( true ) when clicked, and is disabled while resBusBoo is true. Its data-element-name-hook is read by the test suites.


						) }



						<ButBasCom
							disabled={ resBusBoo }
							kinValStr='ghost'
							sizValStr='sm'

							onClick={ cloResFun }
						>Cancel</ButBasCom>{ /* What: Button Base Component. Why: The confirmation needs an explicit way to back out without resetting. How: This calls cloResFun when clicked. */ }


					</div>


				) : hasDatBoo ? ( // What: Has Data Check. Why: A working "Reset" trigger only makes sense while there's actually something to reset. How: This renders the working "Reset" button while hasDatBoo is true, an explained disabled one otherwise.


					<ButBasCom
						ref={ resButRef }

						className={ resRetBoo ? cssModObj.rowTriButReturning : '' }

						icoNamStr='refEle'
						kinValStr='danger'
						sizValStr='sm'

						onClick={ () => { // What: On Click. Why: Pressing "Reset" should open the confirm pair without a stale message lingering beside it. How: This clears resMesStr, then opens the confirmation.


							setResMesStr( null ); // What: Reset Message Clear. Why: An older confirmation message shouldn't sit beside a fresh confirm. How: This resets resMesStr back to null.

							setConResBoo( true ); // What: Confirm Open. Why: This is what actually swaps in the confirm pair. How: This flips conResBoo to true.


						} }
					>Reset</ButBasCom> // What: Button Base Component. Why: This is the actual trigger that opens the reset confirmation. How: This clears any stale message and opens the confirm pair when clicked.


				) : ( // What: No Data Branch. Why: With no data at all, the "Reset" trigger needs to explain why it's disabled instead of silently doing nothing. How: This renders the else branch, taken while hasDatBoo is false.


					<DisButCom
						icoNamStr='refEle'
						kinValStr='danger'
						tipTexStr='There is no user data to reset.'
						worTexStr='Reset'
					/> // What: Disabled Button Component. Why: A disabled "Reset" button still needs to explain why it is disabled. How: This renders the disabled button inside its tip, shown only while there is no data.


				) }


			</div>


		</CarSurCom>


	);


}

// #endregion DatConCom

// #endregion Components



// #region Exports

export { DatConCom }; // What: Named Export. Why: The Data control card is this file's one public binding. How: This exports DatConCom; the other bindings stay private to this file.

// #endregion Exports


