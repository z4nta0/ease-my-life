


// #region Imports

import cssModObj from './reminders-section.module.css'; // What: CSS Module Object. Why: This file's elements are styled from their own module. How: This maps each class name in reminders-section.module.css to its hashed module class.
import React     from 'react';                          // What: React. Why: The components use React's own APIs directly (hooks, Fragment, and types). How: This is used directly (React.useEffect, for one) instead of importing individual named hooks.


import { ADD_REM_STR  } from './editor-slot.ts';                    // What: Add Reminder String. Why: The quick-add form claims the editor slot under this value. How: This is compared against, claimed, and released.
import { annStaFun    } from '../../ui/announce.ts';                // What: Announce Status Function. Why: A confirmed delete or skip removes its card, which a screen reader user must still hear happened. How: This is called with a short confirmation once the delete or skip is chosen.
import { ButBasCom    } from '../../ui/button.tsx';                 // What: Button Base Component. Why: The quick-add form and each reminder card's own actions need consistently-styled buttons. How: This is rendered by RemSecCom for its buttons, such as the quick-add form's "Add".
import { CheButCom    } from './check-button.tsx';                  // What: Check Button Component. Why: The reminder card's done-toggle checkbox is drawn by the shared check button. How: This is rendered with this module's classes.
import { ColDisCom    } from '../../ui/collapse.tsx';               // What: Collapse Disclosure Component. Why: Panels that open and close in place need to animate instead of snapping. How: This wraps the day-log panel, for one, in RemSecCom, driven by its own open state.
import { DAY_MIL_NUM  } from '../../utils/date.ts';                 // What: Day Milliseconds Number. Why: Tomorrow's date key in the skip confirm is worked out by adding one day to the current timestamp. How: This is the length of one day in milliseconds, added to Date.now() for the tomorrow key.
import { durMilFun    } from '../../utils/rhythm.ts';               // What: Duration Millisecond Function. Why: Timers that wait on a CSS animation must end with it. How: This returns a duration step's length in milliseconds, matching the stylesheet's own --dur-* tokens.
import { EdiFooCom    } from '../../ui/editor-footer.tsx';          // What: Editor Footer Component. Why: A saved reminder's inline editor ends with the shared "Delete"/"Cancel"/"Save" row. How: This is rendered at the bottom of InlEdiCom.
import { ediKeyFun    } from '../../ui/focus-handoff.ts';           // What: Edit Key Function. Why: A row's "Edit" button is filed and looked up under one key. How: This builds that trigger map key.
import { emlTouObj    } from '../../state/tour-bus.ts';             // What: Ease-My-Life Tour Object. Why: A reminder mini-tour publishes prefill data and reads the live draft's own repeat kind through this shared bus. How: This is read via .get() in staAddFun and written to via .set() below.
import { firTarFun    } from '../../ui/focus-handoff.ts';           // What: First Target Function. Why: Focus after a card leaves goes to the first usable control among several choices. How: This is called with the next card's check button, the previous card's, and the add button.
import { froActFun    } from './actions-strip.ts';                  // What: From Actions Function. Why: A click inside the card's actions strip is left to its own buttons. How: This reports whether a click landed in that strip, so the row click handler can return early.
import { GroHeaCom    } from './group-header.tsx';                  // What: Group Header Component. Why: The Reminders block opens with the same header every group does. How: This renders the header with a fixed name and an add button of its own.
import { IcoSvgCom    } from '../../ui/icon.tsx';                   // What: Icon SVG Component. Why: The reminder cards' and header's icon buttons need recognizable glyphs. How: This is rendered throughout RemCarCom and RemSecCom.
import { InfTipCom    } from '../../ui/info-tip.tsx';               // What: Info Tip Component. Why: A disabled add control still needs to explain why it can't be clicked while a mini-tour checklist is in progress. How: This stands in for the add button in RemSecCom, wrapping its plus icon, while a tutorial is in progress.
import { isoDayFun    } from '../../utils/date.ts';                 // What: ISO Day Function. Why: Dates are stored and compared as local-calendar YYYY-MM-DD keys. How: This formats a Date (or now) as that key.
import { lonDatFun    } from '../../utils/date.ts';                 // What: Long Date Function. Why: A later next day is named with its weekday and date. How: This formats that day.
import { nexDatFun    } from '../../utils/date.ts';                 // What: Next Date Function. Why: A reminder's next occurrence reads as a full prose date. How: This is called with the date and whether the year must always show.
import { ONB_CHE_OBJ  } from '../../state/onboarding-checklist.ts'; // What: Onboarding Checklist Object. Why: The quick-add entry point must stay disabled while an onboarding tutorial other than a reminder tour is in progress, and a tutorial card needs its own launch state. How: This is read via its own tutProFun and entLooFun helpers.
import { ONB_RCT_OBJ  } from '../../state/onboarding-seed-data.ts'; // What: Onboarding Reminder-Card-Text Object. Why: A still-hidden sample reminder's own mini-tour launcher card needs copy distinct from its real schedule summary. How: This is looked up by sample task ID inside RemCarCom's own isaTutBoo branch.
import { ONB_STI_ARR  } from '../../state/onboarding-seed-data.ts'; // What: Onboarding Sample-Task-Identifiers Array. Why: Only the Welcome Tour's own seeded sample reminders should ever render as a mini-tour launcher card. How: This is checked against a hidden task's own ID inside RemSecCom's tutTasArr filter.
import { parDatFun    } from '../../utils/date.ts';                 // What: Parse Date Function. Why: Today's reminders are generator-driven, so their date checks pin to the last generation's own date. How: This parses that generation timestamp, or gives the current moment when there is none.
import { redMotFun    } from '../../utils/motion.ts';               // What: Reduced Motion Function. Why: A user who prefers reduced motion should get an instant close, skip, or remove instead of a timed animation. How: This is checked before each staged close, skip, or remove in RemSecCom.
import { relEdiFun    } from './editor-slot.ts';                    // What: Release Editor Function. Why: Closing an editor must not clear a slot a different editor has since claimed. How: This builds the updater that clears the slot only while it still holds this editor's own value.
import { REM_TOU_STR  } from '../../state/tour-bus.ts';             // What: Reminder Tour String. Why: A reminder mini-tour ID opens with this prefix. How: This is joined or matched against a tour ID.
import { RemLogCom    } from './day-log.tsx';                       // What: Reminders Log Component. Why: The Reminders section's own header chip opens this exact audit panel. How: This is rendered inside RemSecCom, gated on logOpeBoo.
import { samVisFun    } from './group-entries.ts';                  // What: Sample Visible Function. Why: Whether a sample reminder keeps its launcher card is one decision shared with the picker cards. How: This filters the sample reminders into tutTasArr.
import { SchEdiCom    } from '../../ui/schedule-editor.tsx';        // What: Schedule Editor Component. Why: A reminder's own repeat and schedule fields are edited with one shared editor. How: This is rendered for the add form and each open reminder.
import { staFreFun    } from './fresh-cue.ts';                      // What: Stage Fresh Function. Why: A just-checked row stages its brief fresh cue the same way in every list. How: This is called with the state setter, the row's ID, and the duration step the cue lasts.
import { TAS_NAM_OBJ  } from '../../core/tasks.ts';                 // What: Tasks Namespace Object. Why: Due-ness, visibility, and summary computations for Today's reminder cards defer to the reminders engine instead of duplicating its logic. How: This namespace object is called throughout RemCarCom and RemSecCom.
import { TutCarCom    } from './tutorial-card.tsx';                 // What: Tutorial Card Component. Why: A mini-tour launcher card renders through the shared tutorial card. How: This renders the card with this module's classes and the sample's own wording and handlers.
import { useEscCanFun } from '../../ui/escape-cancel.ts';           // What: Use Escape Cancel Function. Why: The quick-add form needs Escape to discard its in-progress edits. How: This is called once inside RemSecCom.
import { useFocHanFun } from '../../ui/focus-handoff.ts';           // What: Use Focus Handoff Function. Why: A card that leaves with its focused button must hand focus to a control that stays. How: This is called once in the section to get the function that requests the new focus.
import { useLeaMouFun } from '../../ui/leave-mount.ts';             // What: Use Leave Mount Function. Why: The added-message note plays a leave before it unmounts. How: This is called once to keep the last message mounted through the leave.
import { useTasDraFun } from '../../ui/record-draft.ts';            // What: Use Task Draft Function. Why: An open reminder's name input and schedule editor share one local draft, committed only on "Save". How: This is called once inside RemSecCom with the open reminder.
import { useTrgMapFun } from '../../ui/focus-handoff.ts';           // What: Use Trigger Map Function. Why: Each card's "Edit" and "Skip" buttons must be found again when their disclosures close. How: This is called once inside RemSecCom.


import type { ActStoTyp } from '../../state/store.ts';     // What: Action Store Type. Why: The section and its cards change reminders through the store's actions. How: This types their actStoObj.
import type { StaAppTyp } from '../../core/data-model.ts'; // What: State App Type. Why: The section reads its reminders and options from the app state. How: This types its staAppObj.
import type { TasRcdTyp } from '../../core/data-model.ts'; // What: Task Record Type. Why: Each card and editor shows one reminder. How: This types the reminder and its draft.

// #endregion Imports



/**
 * reminders-section.tsx = Reminders Section
 *
 * @summary
 * The reminders list atop Today: RemSecCom renders every reminder due today as
 * a RemCarCom card (checkable, skippable, and openable in place), plus its own
 * quick-add form, and InlEdiCom is the inline editor an open card expands
 * into, built from the shared schedule editor and editor footer.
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

const REM_PRE_STR = 'reminder:'; // What: Reminder Prefix String. Why: A saved reminder's editor slot is told apart from the other editors' slots by this prefix. How: This leads every reminder slot key.

// #endregion Constants



// #region Helpers

const cheKeyFun = ( tasIdeStr : string | undefined ) : string => `che:${ tasIdeStr }`;                                                         // What: Check Key Function. Why: A card's check button is filed and looked up in the trigger map under one key. How: This prefixes the reminder's ID with "che:".
const isaSloFun = ( sloStr : string | null | undefined ) : sloStr is string => typeof sloStr === 'string' && sloStr.startsWith( REM_PRE_STR ); // What: Is-A Slot Function. Why: A saved reminder's editor slot must be told apart from the other editors' slots. How: This is true for a string that starts with REM_PRE_STR.
const remSloFun = ( tasIdeStr : string ) => REM_PRE_STR + tasIdeStr;                                                                           // What: Reminder Slot Function. Why: Each saved reminder's editor claims the shared slot under its own key. How: This joins the prefix and the reminder's ID.
const skiKeyFun = ( tasIdeStr : string ) : string => `ski:${ tasIdeStr }`;                                                                     // What: Skip Key Function. Why: A card's "Skip" button is filed and looked up in the trigger map under one key. How: This prefixes the reminder's ID with "ski:".

// #endregion Helpers



// #region Components

type IdcProTyp = { draTasObj : TasRcdTyp, onCloEdiFun : () => void, onDelTasFun : () => void, onPatTasFun : ( patValObj : Partial< TasRcdTyp > ) => void, onSavTasFun : () => void, staAppObj : StaAppTyp }; // What: Inline-Edit-Component Props Type. Why: The inline editor edits a reminder's draft and runs its parent's "Cancel", "Delete", and "Save". How: This types InlEdiCom's props, named Idc since Iec already belongs to IcoSetCom.

// #region InlEdiCom

/**
 * InlEdiCom = Inline Edit Component
 *
 * @summary
 * Today's inline editor for a saved reminder. Edits the section's own
 * draft of the reminder (never the store directly), shared with the
 * card's name input, so changing the schedule, e.g. moving a weekly
 * reminder off today, doesn't immediately filter the row out of the live
 * list; every change, the name included, only lands on "Save".
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.draTasObj   - Draft Task Object: The open reminder's draft.
 * @param props.onCloEdiFun - On Close Edit Function: Closes this inline editor
 *                            without saving, dropping the draft.
 * @param props.onDelTasFun - On Delete Task Function: Deletes the underlying
 *                            reminder outright.
 * @param props.onPatTasFun - On Patch Task Function: {@link patDraFun}
 * @param props.onSavTasFun - On Save Task Function: Commits the draft onto the
 *                            real reminder and closes this editor.
 * @param props.staAppObj   - State App Object: {@link useAppStaFun}
 *
 * @returns The inline editor's own schedule editor plus its footer.
 *
 * @example
 * ```tsx
 * InlEdiCom({ draTasObj, onCloEdiFun, ... }) // => <InlEdiCom />
 * ```
 *
*/

function InlEdiCom ( { draTasObj, onCloEdiFun, onDelTasFun, onPatTasFun, onSavTasFun, staAppObj } : IdcProTyp ) : React.JSX.Element {


	return (


		<div
			className={ cssModObj.inlEdiDiv }

			data-element-name-hook='inlEdiDiv'
		>{ /* What: Inline Editor Div Element. Why: This groups the schedule editor and its own footer as one visual unit. How: This renders SchEdiCom against draTasObj, then EdiFooCom below it. Its data-element-name-hook is read by help mode and the test suites. */ }


			<SchEdiCom
				layVarStr='stacked' // What: Layout Variant String. Why: Today's editor keeps each label above its control, with dividers between fields. How: SchEdiCom's own module applies its stacked layout class.
				staAppObj={ staAppObj }
				tasRcdObj={ draTasObj }

				onPatTasFun={ onPatTasFun }
			/>{ /* What: Schedule Editor Component. Why: This is the actual schedule editor, operating on the draft. How: This is passed the draft and its patch function, so every edit stays local until "Save". */ }



			<EdiFooCom
				onCanTasFun={ onCloEdiFun }
				onDelTasFun={ onDelTasFun }
				onDonTasFun={ onSavTasFun }
			/>{ /* What: Editor Footer Component. Why: This is the shared "Cancel"/"Save"/"Delete" footer. How: "Cancel" just closes, dropping the draft; "Save" commits it through onSavTasFun. */ }


		</div>


	);


}

// #endregion InlEdiCom



type RccProTyp = { actStoObj : ActStoTyp, cheCalRef? : ( curRefEle : HTMLElement | null ) => void, cheDatObj? : Date, draNamStr? : string, ediCalRef? : ( curRefEle : HTMLElement | null ) => void, extClaStr? : string, isaOpeBoo? : boolean, isaTutBoo? : boolean, jusCheStr? : string | null, onAniEndFun? : ( aniEveObj : React.AnimationEvent ) => void, onEdiTasFun? : () => void, onPlaTutFun? : ( touKinStr : string, touIdeStr : string ) => void, onRenTasFun? : ( renNamStr : string ) => void, onSkiTasFun? : () => void, onTogTasFun? : ( tasRcdObj : TasRcdTyp ) => void, onUncTutFun? : ( touIdeStr : string ) => void, skiCalRef? : ( curRefEle : HTMLElement | null ) => void, tasRcdObj : TasRcdTyp, tutDonBoo? : boolean }; // What: Reminder-Card-Component Props Type. Why: A reminder card renders either a due reminder with its check, edit, rename, and skip actions, or a sample's tutorial launcher, which passes only a few of them. How: This types RemCarCom's props, with everything beyond the actions bag and the reminder optional.

// #region RemCarCom

/**
 * RemCarCom = Reminder Card Component
 *
 * @summary
 * Today: a single reminder row. Matches the picker EntCarCom's own
 * structure: the whole row toggles done; the actions area (skip/edit)
 * is click-isolated. The schedule summary sits where a picker entry
 * shows its picker name. Also doubles as a mini-tour launcher card
 * (isaTutBoo) for a still-hidden sample reminder, offered until it's
 * resolved by any of the 3 ways the Welcome Tour checklist recognizes.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj   - Action Store Object: {@link useAppStaFun}
 * @param props.cheCalRef   - Check Callback Reference: The callback ref that
 *                            records this card's check button, so a leaving
 *                            neighbor can hand focus to it.
 * @param props.cheDatObj   - Check Date Object: {@link ancDatObj}
 * @param props.draNamStr   - Draft Name String: The open editor's draft name,
 *                            shown in the name input instead of the real one,
 *                            or undefined when this card isn't being edited.
 * @param props.ediCalRef   - Edit Callback Reference: The callback ref that
 *                            records this card's "Edit" button, so its editor
 *                            hands focus back to it when it closes.
 * @param props.extClaStr   - Extra Class String: Extra module class name(s)
 *                            driving the card's own insert/remove/purge
 *                            animations, defaulting to an empty string.
 * @param props.isaOpeBoo   - Is-An Open Boolean: Whether this card's own
 *                            inline editor is currently open.
 * @param props.isaTutBoo   - Is-A Tutorial Boolean: Whether this instance is a
 *                            mini-tour launcher card for a still-hidden
 *                            sample, rather than a real due reminder.
 * @param props.jusCheStr   - Just Checked String: {@link jusCheStr}
 * @param props.onAniEndFun - On Animation End Function: Fires when this card's
 *                            own outer animation ends.
 * @param props.onEdiTasFun - On Edit Task Function: Opens/closes this card's
 *                            own inline editor.
 * @param props.onPlaTutFun - On Play Tutorial Function: Starts this sample's
 *                            own mini-tour.
 * @param props.onRenTasFun - On Rename Task Function: Writes a typed name into
 *                            the open editor's draft.
 * @param props.onSkiTasFun - On Skip Task Function: Opens/closes this card's
 *                            own skip confirm.
 * @param props.onTogTasFun - On Toggle Task Function: {@link onTogDonFun}
 * @param props.onUncTutFun - On Uncheck Tutorial Function: Un-resolves this
 *                            sample's own mini-tour.
 * @param props.skiCalRef   - Skip Callback Reference: The callback ref that
 *                            records this card's "Skip" button, so its skip
 *                            confirm hands focus back to it when it closes.
 * @param props.tasRcdObj   - Task Record Object: The reminder/task record this
 *                            card renders, real or (while isaTutBoo) a
 *                            still-hidden sample.
 * @param props.tutDonBoo   - Tutorial Done Boolean: Whether this sample's own
 *                            mini-tour has already been resolved; only
 *                            meaningful while isaTutBoo.
 *
 * @returns Either the mini-tour launcher card's own markup (isaTutBoo) or the
 *          real reminder row's own markup.
 *
 * @example
 * ```tsx
 * RemCarCom({ actStoObj, cheDatObj, extClaStr, ... }) // => <RemCarCom />
 * ```
 *
*/

function RemCarCom ( { actStoObj, cheCalRef, cheDatObj, draNamStr, ediCalRef, extClaStr = '', isaOpeBoo, isaTutBoo, jusCheStr, onAniEndFun, onEdiTasFun, onPlaTutFun, onRenTasFun, onSkiTasFun, onTogTasFun, onUncTutFun, skiCalRef, tasRcdObj, tutDonBoo } : RccProTyp ) : React.JSX.Element {


	if ( isaTutBoo ) { // What: Tutorial Branch. Why: A still-hidden sample reminder renders as a mini-tour launcher card instead of a real due-reminder row. How: This returns the launcher card's own markup outright, never falling through to the real row below.


		const oveTexObj : { kicStr? : string, namStr? : string, timStr? : string } = ONB_RCT_OBJ[ tasRcdObj.id ] || {}; // What: Override Text Object. Why: A sample's own launcher card copy can override the real schedule summary/name/time. How: This looks up tasRcdObj's own ID in ONB_RCT_OBJ, falling back to an empty object when there's no override.

		const texDisObj = { // What: Text Display Object. Why: This resolves the 3 pieces of copy the card below actually renders, in one place. How: This falls back to the real schedule summary/name when no override was found, and leaves timStr undefined when none was given.


			kicStr : oveTexObj.kicStr || TAS_NAM_OBJ.sumTasFun( tasRcdObj ), // What: Kicker String. Why: The card's small top line describes the reminder's schedule. How: This uses the override when one exists, otherwise the real schedule summary.
			namStr : oveTexObj.namStr || tasRcdObj.name,                     // What: Name String. Why: The card's main line names the reminder. How: This uses the override when one exists, otherwise the reminder's own name.
			timStr : oveTexObj.timStr                                        // What: Time String. Why: A sample can show its own time line. How: This passes the override's time, undefined when none was given.


		};



		return (


			<TutCarCom
				bloReaStr={ null }
				claModObj={ cssModObj }
				extClaStr={ extClaStr }
				hooNamStr='todCarArt tutCarArt remCarArt'
				metClaStr={ cssModObj.metLabSpa }
				metLabStr={ texDisObj.kicStr }
				timEstStr={ texDisObj.timStr || '' } // What: Time Estimate String. Why: A sample may have no time line of its own. How: This passes the override's time, or an empty string when none was given.
				tutDonBoo={ !!tutDonBoo } // What: Tutorial Done Boolean. Why: The sample's done flag may be omitted by a caller. How: This turns it into a plain boolean.
				tutKinStr='tutorial'
				tutLabStr={ texDisObj.namStr }
				tutNamEle={ texDisObj.namStr }

				onCanCarFun={ () => actStoObj.setCarFun( tasRcdObj.id, { status : 'cancelled' } ) } // What: On Cancel Card Function. Why: Cancelling marks the sample's own checklist entry cancelled without resolving it. How: This sets the entry's status to 'cancelled'.
				onPlaCarFun={ () => onPlaTutFun!( 'reminder', tasRcdObj.id ) } // What: On Play Card Function. Why: This starts the sample's own reminder mini-tour. How: This calls onPlaTutFun with the 'reminder' tour kind and the sample's own ID. // What: Non-Null Note. Why: The tutorial card is only rendered with isaTutBoo, which expects the tutorial handlers from its caller. How: This asserts onPlaTutFun is defined.
				onUncCarFun={ () => onUncTutFun!( tasRcdObj.id ) } // What: On Uncheck Card Function. Why: This un-resolves the sample's own mini-tour. How: This calls onUncTutFun with the sample's own ID. // What: Non-Null Note. Why: The tutorial card is only rendered with isaTutBoo, which expects the tutorial handlers from its caller. How: This asserts onUncTutFun is defined.
			/> // What: Tutorial Card Component. Why: A still-hidden sample reminder renders through the shared tutorial card, styled from this module. How: This renders TutCarCom with this module's classes, the reminder's extra class, and the sample's own copy and handlers.


		);


	}



	const isaDonBoo = TAS_NAM_OBJ.isaDonFun( tasRcdObj, cheDatObj ); // What: Is-A Done Boolean. Why: Both the card's own checkbox state and its "fresh" flourish depend on today's real completion state. How: This calls TAS_NAM_OBJ.isaDonFun against tasRcdObj and cheDatObj.
	const isaFreBoo = jusCheStr === tasRcdObj.id && isaDonBoo;       // What: Is-A Fresh Boolean. Why: Only a reminder that was just checked (not one that was already done) should play the brief fresh flourish. How: This combines the jusCheStr match with isaDonBoo itself.



	const onRowCliFun = ( cliEveObj : React.MouseEvent ) => { // What: On Row Click Function. Why: Clicking anywhere on the row (other than its own actions area or the open name input) should toggle done. How: This checks both exclusion zones first, then calls onTogTasFun.


		if ( froActFun( cliEveObj ) ) return; // What: Actions Area Guard. Why: The "Skip" and "Edit" buttons have their own click handling and must not also toggle done. How: This bails out when froActFun reports the click landed inside the actions area.



		if ( ( cliEveObj.target as Element ).closest( '[data-element-name-hook~="remNamInp"]' ) ) return; // What: Name Input Guard. Why: Typing in the open name input must not also toggle done. How: This bails out when the click landed inside the name input. // What: Type Assertion Note. Why: An event's target is typed as a plain EventTarget. How: It's read as an element here, since a click on a card always lands on one.



		onTogTasFun!( tasRcdObj ); // What: Toggle Done Call. Why: Once neither exclusion zone matched, the click is a genuine row toggle. How: This calls onTogTasFun against tasRcdObj. // What: Non-Null Note. Why: A due-reminder card is rendered with onTogTasFun set. How: The ! tells TypeScript the callback is set here.


	};



	return (


		<article
			className={` ${ cssModObj.todCarArt }   ${ isaFreBoo ? cssModObj.todCarArtFresh : '' }   ${ extClaStr } `}

			data-card-done-active={ isaDonBoo || undefined } // What: Card Done Active Attribute. Why: A done card is shaded, its checkbox filled, and its name struck through by its module. How: This sets the presence-only attribute while isaDonBoo is true.
			data-card-edit-active={ isaOpeBoo || undefined } // What: Card Edit Active Attribute. Why: While its editor is open, the card stops looking clickable. How: This sets the presence-only attribute while isaOpeBoo is true.
			data-element-name-hook='todCarArt remCarArt'

			onAnimationEnd={ onAniEndFun }
			onClick={ onRowCliFun }
		>{ /* What: Today Card Article Element. Why: This is the real reminder row's own root element, matching a picker EntCarCom's structure. How: This marks itself done, fresh, or editing from isaDonBoo, isaFreBoo, and isaOpeBoo, plus whatever animation class extClaStr carries. Its data-element-name-hook is read by help mode, the ripple and drag-to-reorder code, and the test suites. */ }


			<CheButCom
				ref={ cheCalRef }

				ariSubStr={ tasRcdObj.name }
				claModObj={ cssModObj }
				isaDonBoo={ !!isaDonBoo }

				onTogCheFun={ () => onTogTasFun!( tasRcdObj ) } // What: On Toggle Check Function. Why: The checkbox toggles the reminder's own done state. How: This calls onTogTasFun with the task. // What: Non-Null Note. Why: A due-reminder card is rendered with onTogTasFun set. How: The ! tells TypeScript the callback is set here.
			/>{ /* What: Check Button Component. Why: The checkbox is also independently clickable, isolated from the row's own onRowCliFun. How: This renders the shared check button with this module's classes and the card's own ref. */ }



			<div className={ cssModObj.carBodDiv }>{ /* What: Card Body Div Element. Why: The schedule-summary meta row and the name (or its inline editor) need to sit together. How: This wraps the meta row and the name/input below. */ }


				<div className={ cssModObj.carMetDiv }>{ /* What: Card Meta Div Element. Why: A small type icon and the schedule summary read together as one line. How: This renders the type icon, then the summary span. */ }


					<IcoSvgCom
						className={ cssModObj.typIcoSvg }

						icoNamStr={ tasRcdObj.repeat === 'once' ? 'pinEle' : 'calEle' } // What: Icon Name String. Why: A one-time reminder and a recurring one look different at a glance. How: This picks the pin for 'once' and the calendar otherwise.
						sizSteStr='m01' // Vertical Rhythm Base Minus 1 = 11px
					/>{ /* What: Icon SVG Component. Why: This distinguishes a one-time reminder from a recurring one at a glance. How: This renders the 'pinEle' icon for a 'once' repeat, otherwise the 'calEle' icon. */ }



					<span className={ cssModObj.metLabSpa }>{ TAS_NAM_OBJ.sumTasFun( tasRcdObj ) }</span>{ /* What: Meta Label Span Element. Why: This is the row's own schedule summary, sharing the class the launcher card's kicker uses. How: This calls TAS_NAM_OBJ.sumTasFun against tasRcdObj. */ }


				</div>



				{ isaOpeBoo ? ( // What: Name Editing Check. Why: The name area swaps between a live input and plain text depending on whether the row is being renamed. How: This renders the input while isaOpeBoo is true, the plain name div otherwise.


					<input
						className={ cssModObj.remNamInp }

						data-element-name-hook='remNamInp'

						autoComplete='off'
						autoFocus
						maxLength={ 60 }
						placeholder='Take out the trash'
						type='text'
						value={ draNamStr ?? tasRcdObj.name } // What: Value. Why: The name being typed lives in the editor's draft until "Save". How: This shows the draft's name, falling back to the real one.

						aria-label='Reminder name'

						onChange={ ( chaEveObj ) => onRenTasFun!( chaEveObj.target.value ) } // What: On Change. Why: Typing in the name field edits the open reminder's draft. How: This hands the new value to onRenTasFun. // What: Non-Null Note. Why: A due-reminder card is rendered with onRenTasFun set. How: The ! tells TypeScript the callback is set here.
						onClick={ ( cliEveObj ) => cliEveObj.stopPropagation() } // What: On Click. Why: Clicking into the name input must not also toggle the row done. How: This stops the click from bubbling to the card.
					/> // What: Reminder Name Input Element. Why: While isaOpeBoo, the plain name div below is replaced with a live-editable input. How: This writes every change into the editor's draft through onRenTasFun, trimmed on "Save", and keeps focus on Enter. Its data-element-name-hook is read by help mode, the card click handlers, and the test suites.


				) : ( // What: Plain Name Branch. Why: Outside editing, the plain non-editable name div belongs here instead. How: This renders the else branch, taken while isaOpeBoo is false.


					<div className={ cssModObj.carNamDiv }>{ tasRcdObj.name }</div> // What: Card Name Div Element. Why: The plain, non-editing state just shows the name as text. How: This renders tasRcdObj's own name directly.


				) }


			</div>



			<div
				className={ cssModObj.carActDiv }

				data-element-name-hook='carActDiv'
			>{ /* What: Card Actions Div Element. Why: "Skip" and "Edit" are the row's own click-isolated actions. How: This wraps both buttons below. Its data-element-name-hook is read by help mode and the card click handlers. */ }


				<button
					ref={ skiCalRef }

					className={ cssModObj.actIcoBut }

					aria-label='Skip reminder'
					title='Skip'

					onClick={ ( cliEveObj ) => { // What: On Click. Why: "Skip" must not also toggle the row done. How: This isolates the click, then toggles the skip confirm.


						cliEveObj.stopPropagation(); // What: Row Click Isolation. Why: The card's own row click must not also fire for this control. How: This stops the click from bubbling to the article.

						onSkiTasFun!(); // What: Skip Toggle Call. Why: This opens or closes the card's own skip confirm. How: This calls onSkiTasFun. // What: Non-Null Note. Why: A due-reminder card is rendered with onSkiTasFun set. How: The ! tells TypeScript the callback is set here.


					} }
				>{ /* What: Action Icon Button Element. Why: This opens/closes this card's own skip confirm. How: This is isolated from the row's own onRowCliFun via stopPropagation. */ }


					<IcoSvgCom
						className={ cssModObj.actIcoSvg }

						icoNamStr='skiEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: This is the "Skip" action's own glyph. How: This renders the 'skiEle' icon. */ }


				</button>



				<button
					ref={ ediCalRef }

					className={ cssModObj.actIcoBut }

					aria-expanded={ isaOpeBoo }
					aria-label='Edit reminder'
					title='Edit'

					onClick={ ( cliEveObj ) => { // What: On Click. Why: "Edit" must not also toggle the row done. How: This isolates the click, then toggles the editor.


						cliEveObj.stopPropagation(); // What: Row Click Isolation. Why: The card's own row click must not also fire for this control. How: This stops the click from bubbling to the article.

						onEdiTasFun!(); // What: Edit Toggle Call. Why: This opens or closes the card's own inline editor. How: This calls onEdiTasFun. // What: Non-Null Note. Why: A due-reminder card is rendered with onEdiTasFun set. How: The ! tells TypeScript the callback is set here.


					} }
				>{ /* What: Action Icon Button Element. Why: This opens/closes this card's own inline schedule editor. How: This is isolated from the row's own onRowCliFun via stopPropagation. */ }


					<IcoSvgCom
						className={ cssModObj.actIcoSvg }

						icoNamStr='ediEle'
						sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
					/>{ /* What: Icon SVG Component. Why: This is the "Edit" action's own glyph. How: This renders the 'ediEle' icon. */ }


				</button>


			</div>


		</article>


	);


}

// #endregion RemCarCom



type RscProTyp = { actEdiStr : string | null, actStoObj : ActStoTyp, ariTasSet : Set< string >, cheExiBoo : boolean, ediModBoo : boolean, leaTasSet : Set< string >, logOpeBoo : boolean, onGriDowFun : ( poiEveObj : React.PointerEvent< HTMLElement > ) => void, onPlaTutFun : ( touKinStr : string, touIdeStr : string ) => void, onTogLogFun : () => void, onUncTutFun : ( touIdeStr : string ) => void, secCalRef : ( secCurEle : HTMLElement | null ) => void, setActEdiStr : React.Dispatch< React.SetStateAction< string | null > >, staAppObj : StaAppTyp }; // What: Reminder-Section-Component Props Type. Why: The Reminders section lists today's reminders and shares Today's single open-editor slot, Edit Mode, and log panel. How: This types RemSecCom's props.

// #region RemSecCom

/**
 * RemSecCom = Reminder Section Component
 *
 * @summary
 * Today's Reminders section: the list of due reminders with their inline
 * editors and skip confirms, the mini-tour launcher cards for still-hidden
 * sample reminders, and the quick-add form, under a group header. Rendered
 * by tab-today.tsx.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actEdiStr    - Active Editor String: {@link actEdiStr}
 * @param props.actStoObj    - Action Store Object: {@link useAppStaFun}
 * @param props.ariTasSet    - Arriving Task Set: {@link ariTasSet}
 * @param props.cheExiBoo    - Checklist Exiting Boolean: {@link cheExiBoo}
 * @param props.ediModBoo    - Edit Mode Boolean: {@link ediModBoo}
 * @param props.leaTasSet    - Leaving Task Set: {@link leaTasSet}
 * @param props.logOpeBoo    - Log Open Boolean: Whether the Reminders day-log
 *                             panel is currently open.
 * @param props.onGriDowFun  - On Grip Down Function: {@link groDraFun}
 * @param props.onPlaTutFun  - On Play Tutorial Function: {@link staTouFun}
 * @param props.onTogLogFun  - On Toggle Log Function: Toggles the day-log
 *                             panel above.
 * @param props.onUncTutFun  - On Uncheck Tutorial Function: {@link uncTutFun}
 * @param props.secCalRef    - Section Callback Reference: A ref callback
 *                             registering this section's own DOM node by group
 *                             key.
 * @param props.setActEdiStr - Set Active Editor String: {@link setActEdiStr}
 * @param props.staAppObj    - State App Object: {@link useAppStaFun}
 *
 * @returns The full Reminders section: its header, optional day-log panel, and
 *          its list of tutorial cards, quick-add form, and real reminder
 *          cards.
 *
 * @example
 * ```tsx
 * RemSecCom({ actEdiStr, actStoObj, ariTasSet, ... }) // => <RemSecCom />
 * ```
 *
*/

function RemSecCom ( { actEdiStr, actStoObj, ariTasSet, cheExiBoo, ediModBoo, leaTasSet, logOpeBoo, onGriDowFun, onPlaTutFun, onTogLogFun, onUncTutFun, secCalRef, setActEdiStr, staAppObj } : RscProTyp ) : React.JSX.Element {


	// #region Due And Tutorial Lists

	const ancDatObj = parDatFun( staAppObj.today && staAppObj.today.generatedAt );                                     // What: Anchor Date Object. Why: A reminder due on a new day shouldn't appear until the generator actually runs on or after that day. How: This calls parDatFun against staAppObj's own last generation timestamp.
	const dueTasArr = TAS_NAM_OBJ.visTodFun( staAppObj.tasks, staAppObj.reminderOpts, staAppObj.holidays, ancDatObj ); // What: Due Task Array. Why: This is the real, non-sample reminder list this section actually renders. How: This calls TAS_NAM_OBJ.visTodFun against staAppObj's own tasks/reminderOpts/holidays, anchored to ancDatObj.



	const cheDonBoo = !!staAppObj.onboarding.checklistDone; // What: Checklist Done Boolean. Why: Mini-tour launcher cards behave differently before vs. after the original first-time checklist concludes (see tutTasArr below). How: This reads staAppObj's own onboarding.checklistDone.



	const actTouStr = staAppObj.onboarding.activeTour && staAppObj.onboarding.activeTour.id; // What: Active Tour String. Why: This decides whether a reminder mini-tour specifically (not just any tour) is currently running. How: This reads staAppObj's own onboarding.activeTour.id, or a falsy value when no tour is active.
	const remTouBoo = typeof actTouStr === 'string' && actTouStr.startsWith( REM_TOU_STR );  // What: Reminder Tour Boolean. Why: The add button below must stay clickable during a reminder mini-tour's own Step 1, which needs the user to click it themselves rather than a simulated click. How: This checks actTouStr's own prefix.
	const tutProBoo = ONB_CHE_OBJ.tutProFun( staAppObj ) && !remTouBoo;                      // What: Tutorial Progress Boolean. Why: Every other tutorial still disables the add button as normal; only a reminder tour itself is exempted. How: This combines ONB_CHE_OBJ's own check with the negation of remTouBoo.


	const tutTasArr = staAppObj.tasks.filter( ( curTasObj ) => samVisFun( staAppObj, curTasObj, ONB_STI_ARR, staAppObj.tasks, cheDonBoo ) ); // What: Tutorial Task Array. Why: One mini-tour launcher card is needed per still-hidden, still-relevant sample reminder. How: This keeps the tasks samVisFun accepts, a hidden sample unless it's already resolved post-checklistDone, or a same-named real reminder has since been created post-checklistDone.

	// #endregion Due And Tutorial Lists



	// #region Editor Slots

	const addOpeBoo = actEdiStr === ADD_REM_STR; // What: Add Open Boolean. Why: This decides whether the quick-add form's own actEdiStr slot is currently claimed. How: This compares actEdiStr against ADD_REM_STR.

	const opeTasStr = isaSloFun( actEdiStr ) // What: Open Task String. Why: This is the ID of whichever saved reminder's own inline editor is currently open, distinct from the quick-add form. How: This strips the 'reminder:' prefix off actEdiStr when it has one, otherwise null.
		? actEdiStr.slice( REM_PRE_STR.length ) // What: Prefixed ID Branch. Why: A saved reminder's editor slot is 'reminder:' plus its ID. How: This strips the prefix to leave the ID.
		: null;                                 // What: No Open Task Branch. Why: Any other slot value means no saved reminder's editor is open. How: This is null.

	const opeTasObj = opeTasStr ? staAppObj.tasks.find( ( curTasObj ) => curTasObj.id === opeTasStr ) || null : null; // What: Open Task Object. Why: The open editor's draft is a copy of this reminder. How: This looks the open ID up among the tasks, or null when no saved reminder's editor is open.

	const { cmtDraFun, draTasObj : opeDraObj, patDraFun } = useTasDraFun( actStoObj, opeTasObj ); // What: Commit Draft Function. Why: The open card's name input and its schedule editor both edit one local draft, committed only on "Save". How: This calls useTasDraFun with the open reminder and keeps its commit. // What: Open Draft Object. Why: The card's controls show the draft. How: This keeps the hook's draTasObj as opeDraObj. // What: Patch Draft Function. Why: Each control edits the draft. How: This keeps the hook's patcher.


	const carDraFun = ( tasIdeStr : string ) => opeDraObj && opeDraObj.id === tasIdeStr ? opeDraObj : null; // What: Card Draft Function. Why: Only the open reminder's own card reads the draft. How: This returns the draft when it belongs to the ID, else null.

	// #endregion Editor Slots



	// #region Card Transitions

	const [ insIdeStr, setInsIdeStr ] = React.useState< string | null >( null ); // What: Insert Identifier String And Setter. Why: A newly-added card needs to play its own entrance animation exactly once. How: This is set to the new card's own ID right when commit finishes, then cleared on that card's own animation end.
	const [ rmvIdeStr, setRmvIdeStr ] = React.useState< string | null >( null ); // What: Removing Identifier String And Setter. Why: A card slated for delete/skip needs to play its own collapse-out animation before the underlying task is actually removed. How: This is set right before that animation starts, then cleared once it ends.
	const [ skiIdeStr, setSkiIdeStr ] = React.useState< string | null >( null ); // What: Skip Identifier String And Setter. Why: A card's own skip confirm is its own independent open/closed slot, separate from actEdiStr. How: This holds whichever task's own skip confirm is currently open.
	const [ jusCheStr, setJusCheStr ] = React.useState< string | null >( null ); // What: Just Checked String And Setter. Why: A reminder that was just checked needs a brief "fresh" flourish, distinct from one that was already done. How: This is set on each fresh check and cleared after the p05 duration step.

	const trgMapObj = useTrgMapFun();                                // What: Trigger Map Object. Why: Each card's editor and skip confirm hand focus back to the button that opened them when they close. How: This keeps each card's "Edit" and "Skip" buttons by key for the two ColDisCom elements below, and its check button so a leaving neighbor can hand focus to it.
	const reqFocFun = useFocHanFun();                                // What: Request Focus Function. Why: A card that leaves takes its focused button with it, and focus must land on a control that stays. How: This is called through leaCarFun, naming the control that takes focus.
	const rmvActRef = React.useRef< ( () => void ) | null >( null ); // What: Remove Action Reference. Why: "Delete" and "Skip" share the same collapse-out animation, but each needs its own action to run once it finishes. How: This holds whichever thunk should run on the removing card's own animation end.



	const onTogDonFun = ( curTasObj : TasRcdTyp ) => { // What: On Toggle Done Function. Why: Toggling a reminder's own done state also needs to trigger its brief "fresh" flourish, but only on a genuine 0-to-1 transition. How: This calls actStoObj.togTasFun, then stages jusCheStr only when curTasObj wasn't already done.


		const wasDonBoo = TAS_NAM_OBJ.isaDonFun( curTasObj, ancDatObj ); // What: Was Done Boolean. Why: The fresh flourish must never replay for a reminder that was already checked before this toggle. How: This reads curTasObj's own done state before the toggle below applies.


		actStoObj.togTasFun( curTasObj.id ); // What: Toggle Done Call. Why: This is the actual state change the branch below reacts to. How: This calls actStoObj.togTasFun against curTasObj's own ID.


		if ( !wasDonBoo ) { // What: Fresh Flourish Guard. Why: Only a genuine 0-to-1 transition should play the flourish. How: This stages and later clears jusCheStr only while wasDonBoo was false.


			staFreFun( setJusCheStr, curTasObj.id, 'p05' ); // What: Fresh Flourish Stage Call. Why: The card needs to know it was just checked so it can play its own fresh flourish, and the flourish must not replay on every future re-render. How: This publishes curTasObj's own ID into jusCheStr and clears it after the check ripple's own p05 duration step. // Duration Base Plus 5 ~= 643.9ms


		}


	};



	// #region leaCarFun

	/**
	 * leaCarFun = Leaving Card Function
	 *
	 * @summary
	 * Hands keyboard focus on for a due reminder card that is about to leave
	 * through a delete, a skip, or a save that takes it off today, since the
	 * button holding focus goes with it. Focus goes to the check button of the
	 * next due card, else the previous one's, else the "Add a Reminder"
	 * button, whichever is mounted and enabled first.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param leaTasObj - Leaving Task Object: The reminder whose card leaves.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * leaCarFun(curTasObj) // => void
	 * ```
	 *
	*/

	const leaCarFun = ( leaTasObj : TasRcdTyp ) => { // What: Leaving Card Function. Why: See the doc comment just above. How: This finds the leaving card's neighbors in dueTasArr and requests focus on the first usable control among their check buttons and the add button.


		const leaIndNum = dueTasArr.findIndex( ( rowTasObj ) => rowTasObj.id === leaTasObj.id ); // What: Leaving Index Number. Why: The neighbors are counted from the leaving card's place. How: This reads its position in dueTasArr.
		const nexIdeStr = dueTasArr[ leaIndNum + 1 ]?.id ?? '';                                  // What: Next Identifier String. Why: The card after the leaving one is the first choice. How: This reads its ID, or an empty string, which finds no button, for the last card.
		const preIdeStr = dueTasArr[ leaIndNum - 1 ]?.id ?? '';                                  // What: Previous Identifier String. Why: The card before the leaving one is the second choice. How: This reads its ID, or an empty string for the first card.


		reqFocFun( firTarFun( trgMapObj.getFun( cheKeyFun( nexIdeStr ) ), trgMapObj.getFun( cheKeyFun( preIdeStr ) ), () => document.querySelector< HTMLElement >( '[data-element-name-hook~="remAddBut"]' ) ) ); // What: Focus Request Call. Why: The leaving card's focused button goes with it, so focus would fall to the page. How: This asks for the next card's check button, else the previous one's, else the add button.


	};

	// #endregion leaCarFun



	// #region leaRmvFun

	/**
	 * leaRmvFun = Leaving Remove Function
	 *
	 * @summary
	 * Takes a due reminder card out through a delete or a skip. It hands focus
	 * on, announces the result, and then runs the removal at once under
	 * reduced motion, or otherwise stages it to run when the card's
	 * collapse-out animation ends.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param leaTasObj - Leaving Task Object: The reminder whose card leaves.
	 * @param annMesStr - Announcement Message String: The confirmation
	 *                    announced to screen readers.
	 * @param rmvActFun - Remove Action Function: The delete or skip, run once
	 *                    the card has collapsed.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * leaRmvFun(tasObj, 'Deleted.', () => actStoObj.delTasFun(id)) // => void
	 * ```
	 *
	*/

	const leaRmvFun = ( leaTasObj : TasRcdTyp, annMesStr : string, rmvActFun : () => void ) => { // What: Leaving Remove Function. Why: See the doc comment just above. How: This calls leaCarFun and annStaFun, then runs rmvActFun at once under reduced motion, or stages it in rmvActRef and marks the card removing.


		leaCarFun( leaTasObj ); // What: Focus Handoff Call. Why: The card leaves with its focused button. How: This hands focus to a neighboring card's check button or the add button.

		annStaFun( annMesStr ); // What: Removal Announce Call. Why: A screen-reader user needs to hear that the removal worked, since the card goes away. How: This announces annMesStr.



		if ( redMotFun() ) { rmvActFun(); return; } // What: Reduced Motion Guard. Why: A user who prefers reduced motion should get an instant removal instead of an animated collapse-then-remove. How: This calls rmvActFun directly and returns early.



		rmvActRef.current = rmvActFun; // What: Remove Action Stage Call. Why: The card's own collapse-out animation must finish before the actual removal runs. How: This stores rmvActFun in rmvActRef, which the card's own onAniEndFun reads once that animation ends.


		setRmvIdeStr( leaTasObj.id ); // What: Removal Stage Call. Why: The card must play its own collapse-out animation before the staged action actually runs, on that card's own onAniEndFun. How: This stages leaTasObj's own ID as the currently-removing card.


	};

	// #endregion leaRmvFun

	// #endregion Card Transitions



	// #region Add Announcement

	const [ addMesObj, setAddMesObj ] = React.useState< { okaBoo : boolean, texStr : string } | null >( null ); // What: Added Message Object And Setter. Why: After a successful add, silence is indistinguishable from a failed save whenever the new reminder won't actually appear today, so this needs an explicit announcement. How: This is populated by annAddFun below and cleared by the timeout annAddFun schedules.

	const addTimRef = React.useRef< number | undefined >( undefined ); // What: Added Timeout Reference. Why: The scheduled clearing of addMesObj needs to be cancellable if a second add happens before the first message times out. How: This holds whichever setTimeout ID is currently pending.
	const addLeaObj = useLeaMouFun( addMesObj );                       // What: Added Leave Object. Why: The added-message note must stay mounted through its leave after addMesObj clears. How: This keeps the last message mounted until the leave animation ends.


	React.useEffect( () => () => clearTimeout( addTimRef.current ), [] ); // What: Added Timer Cleanup Effect. Why: A pending message-clear timeout must not outlive this component. How: This clears addTimRef's own timeout ID on unmount.


	const annAddFun = ( curTasObj : TasRcdTyp ) => { // What: Announce Added Function. Why: This decides and stages the actual wording of the post-add announcement. How: This computes curTasObj's own real visibility, then picks a success or a "won't show today" message accordingly.


		// #region Message Build

		const visResObj = TAS_NAM_OBJ.todVisFun( curTasObj, staAppObj.reminderOpts, staAppObj.holidays ); // What: Visibility Result Object. Why: The message below depends entirely on whether the new reminder is actually visible today. How: This calls TAS_NAM_OBJ.todVisFun against curTasObj.
		const nexLabStr = nexDatFun( visResObj.nexObj, curTasObj.repeat === 'annual' );                   // What: Next Label String. Why: A hidden-today message should still say when the reminder will next appear, when known. How: This calls nexDatFun against visResObj's own nexObj date.

		const newMesObj = visResObj.visBoo // What: New Message Object. Why: The announcement differs for an add that shows today versus one that doesn't. How: This picks the success or hidden-today message object based on visResObj's own visBoo flag.
			? { okaBoo : true, texStr : `“${ curTasObj.name }” added.` } // What: Success Message Object. Why: A visible-today add just needs a short confirmation. How: This names curTasObj's own name in the confirmation text.
			: { okaBoo : false, texStr : `“${ curTasObj.name }” added, but it will not show up in today’s todo list.${ nexLabStr ? ` It will next appear on ${ nexLabStr }.` : '' }` }; // What: Hidden Message Object. Why: A not-visible-today add needs the fuller explanation, plus the next-appearance date when known. How: This names curTasObj's own name and appends nexLabStr's own sentence when it resolved to something.

		// #endregion Message Build



		// #region Message Staging

		setAddMesObj( newMesObj ); // What: Add Message Stage Call. Why: This is the actual announcement staged for the timer below to auto-clear. How: This stores newMesObj for the message paragraph to render.

		clearTimeout( addTimRef.current ); // What: Stale Timer Clear. Why: A previous message's own scheduled clear must not fire early and wipe this fresh one. How: This clears whatever timeout ID addTimRef currently holds.


		addTimRef.current = setTimeout( () => setAddMesObj( null ), visResObj.visBoo ? 3000 : 9000 ); // What: Message Auto-Clear Call. Why: A hidden-today message is more important and gets more time on screen before it fades. How: This schedules addMesObj back to null after 3s (visible) or 9s (hidden).

		// #endregion Message Staging


	};

	// #endregion Add Announcement



	// #region Quick-Add Form

	const [ visForBoo, setVisForBoo ] = React.useState( addOpeBoo );                // What: Visible Form Boolean And Setter. Why: The quick-add form must stay mounted for its own exit animation even after actEdiStr has already moved on to a different editor. How: This starts at addOpeBoo and is later set by the effect below and by endAddFun.
	const [ draTasObj, setDraTasObj ] = React.useState< TasRcdTyp | null >( null ); // What: Draft Task Object And Setter. Why: The quick-add form holds a full draft task so the same SchEdiCom used on an existing reminder can configure recurrence before it's ever created. How: This starts null and is populated by staAddFun below.
	const [ addCloBoo, setAddCloBoo ] = React.useState( false );                    // What: Add Closing Boolean And Setter. Why: The quick-add form's own exit animation needs a flag distinct from visForBoo, so the form stays mounted but visually collapsing during the close. How: This is set true when a close begins and reset when it ends.

	const wasAddRef = React.useRef( addOpeBoo );                       // What: Was Adding Reference. Why: The effect below needs to detect an addOpeBoo transition, not just its current value. How: That same effect reads it in its forced-close check and overwrites it at its end.
	const selCloRef = React.useRef( false );                           // What: Self Closing Reference. Why: Our own cancel/commit already starts the exit animation itself; the effect below must not also re-trigger it as if some other editor forced this one closed. How: This is set just before that self-initiated close begins.
	const cloTimRef = React.useRef< number | undefined >( undefined ); // What: Close Timeout Reference. Why: The scheduled end of an in-progress close animation needs to be cancellable if a fresh open/close interrupts it. How: This holds whichever setTimeout ID is currently pending.
	const inpEleRef = React.useRef< HTMLInputElement | null >( null ); // What: Input Element Reference. Why: The quick-add form's own name input needs to be focusable programmatically. How: This is attached to that input's own ref prop below.
	const cmtTasRef = React.useRef( false );                           // What: Commit Task Reference. Why: A rapid double-click on "Add" must not commit the same draft twice. How: This is checked and set near the top of cmtAddFun below, then cleared 500ms after it commits.



	const disDraFun = () => { // What: Discard Draft Function. Why: Each way the quick-add form closes drops its draft and hides it. How: This clears draTasObj and visForBoo.


		setDraTasObj( null ); // What: Draft Clear Call. Why: The closed form's draft is spent or discarded. How: This resets draTasObj to null.

		setVisForBoo( false ); // What: Form Hide Call. Why: The form stops rendering. How: This flips visForBoo false.


	};



	React.useEffect( () => { if ( addOpeBoo && inpEleRef.current ) inpEleRef.current.focus(); }, [ addOpeBoo ] ); // What: Focus Effect. Why: Opening the quick-add form should focus its own name input immediately. How: This focuses inpEleRef's own current node whenever addOpeBoo becomes true.


	React.useEffect( () => { // What: Forced Close Effect. Why: Another editor opening elsewhere should force this quick-add form closed, playing the same exit animation "Cancel" itself uses rather than snapping shut. How: This detects an addOpeBoo transition to false that wasn't our own doing, then stages the same close sequence canAddFun uses.


		if ( addOpeBoo ) { setVisForBoo( true ); } // What: Opening Branch. Why: A genuine open transition just needs the form to become visible again. How: This sets visForBoo true while addOpeBoo is true.

		else if ( wasAddRef.current && !selCloRef.current ) { // What: Forced Close Branch. Why: A transition to closed that wasn't flagged as self-initiated means some other editor forced this one shut. How: This stages the same close sequence canAddFun uses, respecting reduced motion.


			clearTimeout( cloTimRef.current ); // What: Stale Timer Clear. Why: A close already scheduled a moment ago must not also fire after this fresh forced-close begins. How: This clears whatever timeout ID cloTimRef currently holds.


			if ( redMotFun() ) { // What: Reduced Motion Branch. Why: A user who prefers reduced motion should get an instant discard instead of an animated close. How: This clears the draft and hides the form immediately.


				disDraFun(); // What: Discard Draft Call. Why: With motion reduced the form's draft is dropped and it hides at once. How: This calls disDraFun.


			}

			else { // What: Animated Branch. Why: Otherwise the animated close should play, matching canAddFun's own sequence. How: This stages addCloBoo, then clears the draft/form after the closing animation finishes.


				setAddCloBoo( true ); // What: Add Closing Flag Set. Why: The form needs to stay mounted but visually collapsing while the close animation plays. How: This flips addCloBoo true.


				cloTimRef.current = setTimeout( () => { // What: Deferred Discard Call. Why: The actual unmount must wait for the close animation to finish first. How: This schedules the draft clear, then stores the timeout ID for possible cancellation.


					disDraFun(); // What: Discard Draft Call. Why: The closed form's draft is spent, and the close animation has finished, so it can unmount. How: This calls disDraFun.

					setAddCloBoo( false ); // What: Add Closing Flag Reset. Why: The next open must not start mid-close. How: This clears addCloBoo.


				}, durMilFun( 'p01' ) ); // What: Close Animation Delay. Why: The form must finish its close fade before it unmounts. How: This waits the same p01 duration step its closing keyframes play over. // Duration Base Plus 1 ~= 209.1ms


			}


		}



		selCloRef.current = false; // What: Self-Close Flag Reset. Why: This effect's own guard only needs to suppress its reaction to the very next addOpeBoo transition our own code caused. How: This clears selCloRef back to false every run.

		wasAddRef.current = addOpeBoo; // What: Was-Adding Snapshot Update. Why: The next run of this effect needs to compare against whatever addOpeBoo is right now. How: This overwrites wasAddRef with addOpeBoo's own current value.


	}, [ addOpeBoo ] ); // What: Effect Dependency Array. Why: This effect only needs to re-run when addOpeBoo itself changes, since that's the exact transition it's watching for. How: addOpeBoo is compared against wasAddRef's own remembered prior value.



	const patAddFun = ( patValObj : Partial< TasRcdTyp > ) => setDraTasObj( ( curDraObj ) => ( { ...curDraObj!, ...patValObj } ) ); // What: Patch Add Function. Why: The quick-add form's schedule editor changes a field or two of its draft task. How: This merges patValObj into draTasObj. // What: Non-Null Note. Why: The quick-add form only renders, and so only edits, while a draft is open. How: The ! tells TypeScript the previous draft is set.



	const draRepStr = draTasObj ? draTasObj.repeat : null; // What: Draft Repeat String. Why: The effect below publishes only the draft's repeat field, so it should depend on that one value. How: This reads draTasObj's repeat, or null while no draft exists.


	React.useEffect( () => { // What: Draft Repeat Publish Effect. Why: A reminder mini-tour's later steps need to show copy matching whichever schedule type is currently selected in this draft, without lifting this local state anywhere else. How: This republishes draTasObj's own repeat field onto the shared tour bus.


		emlTouObj.set( { draRepStr : draRepStr } ); // What: Draft Repeat Publish Call. Why: A running mini-tour reads this field to decide which copy variant to show next. How: This writes draRepStr onto the shared tour bus.


	}, [ draRepStr ] ); // What: Effect Dependency Array. Why: Only the draft's own repeat field is published, so only a change to that specific field needs to re-run this effect. How: draRepStr is the exact value being published.



	const staAddFun = () => { // What: Start Add Function. Why: Opening the quick-add form needs to build a fresh draft task, optionally pre-filled from a running mini-tour's own sample. How: This resolves the tour bus's own prefill (if any), builds a defaulted draft via TAS_NAM_OBJ.defTasFun, and claims the actEdiStr slot.


		clearTimeout( cloTimRef.current ); // What: Stale Timer Clear. Why: A pending forced-close discard from a moment ago shouldn't wipe this fresh draft once it lands. How: This clears whatever timeout ID cloTimRef currently holds.


		const touBusObj = emlTouObj.get(); // What: Tour Bus Object. Why: A reminder mini-tour publishes the sample it's walking through here so the real add button (which the tour has the user click themselves) opens pre-filled with that sample's data instead of blank. How: This reads the shared tour bus's own current snapshot.


		setDraTasObj( TAS_NAM_OBJ.defTasFun({ // What: Draft Task Seed. Why: Any reminder created while the mini-tour checklist is up should stay hidden from the real list until it concludes, not just a tour's own reminders. How: This spreads touBusObj's own prefill (or a plain 'once' default) plus a hidden flag whenever touBusObj's own shoCheBoo is set.


			...( touBusObj.prePayObj || { repeat : 'once' } ),  // What: Prefill Spread. Why: A mini-tour's staged sample should open the form pre-filled, and an ordinary open needs a plain default. How: This spreads touBusObj's own prefill, or a one-time default when there is none.
			...( touBusObj.shoCheBoo ? { hidden : true } : {} ) // What: Hidden Flag Spread. Why: A reminder made while the mini-tour checklist is up stays out of the real list until it concludes. How: This spreads in hidden only while shoCheBoo is set.


		}) );

		setAddCloBoo( false ); // What: Add Closing Flag Reset. Why: A freshly-opened form must not start out mid-close, in case a previous close was still in flight. How: This clears addCloBoo back to false.

		setActEdiStr( ADD_REM_STR ); // What: Active Editor Claim. Why: The quick-add form needs to claim the shared actEdiStr slot, which closes a different open editor. How: This sets actEdiStr to ADD_REM_STR.


	};



	const cloAddFun = () => setActEdiStr( relEdiFun( ADD_REM_STR ) ); // What: Close Add Function. Why: The shared actEdiStr slot may have already moved on to a different editor by the time a scheduled close finishes; only clear it if it's still ours. How: This clears actEdiStr only while it still equals ADD_REM_STR.



	// #region endAddFun

	/**
	 * endAddFun = End Add Function
	 *
	 * @summary
	 * Ends the quick-add form: it clears the draft, hides the form, releases
	 * the shared editor slot if this form still holds it, and resets the
	 * closing flag so the next open doesn't start mid-close.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * endAddFun() // => void
	 * ```
	 *
	*/

	const endAddFun = () => { // What: End Add Function. Why: Cancelling and committing the quick-add form both end it the same way. How: This calls disDraFun, releases the slot, and resets the closing flag, in order.


		disDraFun(); // What: Discard Draft Call. Why: The form's draft is spent or discarded, and the form stops rendering. How: This calls disDraFun.

		cloAddFun(); // What: Close Add Call. Why: The shared editor slot must be released. How: This clears actEdiStr while it is still this form's own sentinel.

		setAddCloBoo( false ); // What: Add Closing Flag Reset. Why: The next open must not start mid-close. How: This clears addCloBoo.


	};

	// #endregion endAddFun



	const canAddFun = () => { // What: Cancel Add Function. Why: "Cancel" (and Escape) both discard the in-progress draft, playing the same collapse animation the forced-close effect above uses. How: This flags selCloRef first, then either discards instantly (reduced motion) or stages the animated close.


		selCloRef.current = true; // What: Self-Close Flag Set. Why: The forced-close effect above must not also react to the addOpeBoo transition this cancel is about to cause. How: This flags selCloRef before anything else below runs.


		if ( document.activeElement?.closest( '[data-element-name-hook~="remAddDiv"]' ) ) document.querySelector< HTMLElement >( '[data-element-name-hook~="remAddBut"]' )?.focus( { preventScroll : true } ); // What: Add Button Focus Handoff. Why: The form's "Cancel" (or the focus Escape was pressed in) is about to unmount with the form, so focus must move to the section's "Add a Reminder" button, which stays. How: This focuses that button, found by its hook, only while focus is inside the form, and does nothing while a tutorial stands in for the button.



		if ( redMotFun() ) { // What: Reduced Motion Guard. Why: A user who prefers reduced motion should get an instant discard instead of an animated close. How: This clears the draft, closes the editor slot, and returns early.


			endAddFun(); // What: End Add Call. Why: "Cancel" discards the in-progress draft and closes the form. How: This clears the draft, hides the form, and releases the editor slot through endAddFun.



			return; // What: Instant Discard Return. Why: The animated close below must not also run. How: This returns early.


		}



		setAddCloBoo( true ); // What: Add Closing Flag Set. Why: The form needs to stay mounted but visually collapsing while the close animation plays. How: This flips addCloBoo true.


		cloTimRef.current = setTimeout( () => { // What: Deferred Discard Call. Why: The actual unmount must wait for the close animation to finish first. How: This schedules the draft clear/editor close, then stores the timeout ID for possible cancellation.


			endAddFun(); // What: End Add Call. Why: "Cancel" discards the in-progress draft and closes the form. How: This clears the draft, hides the form, and releases the editor slot through endAddFun.


		}, durMilFun( 'p01' ) ); // What: Close Animation Delay. Why: The cancelled form must finish its close fade before it unmounts. How: This waits the same p01 duration step its closing keyframes play over. // Duration Base Plus 1 ~= 209.1ms


	};



	const cmtAddFun = () => { // What: Commit Add Function. Why: This is the quick-add form's own "Add" action, creating the real reminder (or updating an existing one, for a re-run mini-tour) from draTasObj. How: This validates the name, resolves a possible existing sample-linked task, then stages a close animation before committing.


		if ( !draTasObj ) return; // What: No Draft Guard. Why: There is nothing to commit while no quick-add draft is open. How: This bails out of the commit when draTasObj is null.



		const tasNamStr = ( draTasObj.name || '' ).trim(); // What: Task Name String. Why: An empty name is not a valid reminder and must not be committed. How: This trims draTasObj's own name, defaulting to an empty string when it has none.


		if ( !tasNamStr || cmtTasRef.current ) return; // What: Blank Or In-Flight Commit Guard. Why: Either the name is blank, or a commit is already in flight. How: This bails out of the whole commit when either condition holds.



		cmtTasRef.current = true; // What: Commit In-Flight Flag Set. Why: This is the guard the check above reads to reject a rapid second click. How: This flips cmtTasRef true for the duration of this commit.
		selCloRef.current = true; // What: Self-Close Flag Set. Why: The forced-close effect above must not also react to the addOpeBoo transition this commit is about to cause. How: This flags selCloRef before the animated close below begins.


		const exiTasObj = draTasObj.createdFromSample // What: Existing Task Object. Why: A reminder mini-tour replayed after already finishing once should update the same real reminder it created before, not spawn a duplicate. How: This looks up staAppObj's own tasks by matching createdFromSample, or null when this draft isn't tour-linked at all.
			? staAppObj.tasks.find( ( curTasObj ) => curTasObj.createdFromSample === draTasObj.createdFromSample ) // What: Sample Link Lookup. Why: A replayed mini-tour must find the reminder it created before. How: This finds the task sharing the draft's own createdFromSample ID.
			: null;                                                                                                // What: No Sample Branch. Why: A draft not started from a sample has nothing to replace. How: This is null.

		const newIdeStr = exiTasObj ? exiTasObj.id : draTasObj.id; // What: New Identifier String. Why: The entrance animation below needs to target whichever ID the committed reminder actually ends up at. How: This picks exiTasObj's own ID when one was found, otherwise draTasObj's own ID.


		const finAddFun = () => { // What: Finish Add Function. Why: The actual commit is deferred behind the collapse animation below (or run immediately under reduced motion), so it's centralized here. How: This calls actStoObj.addTasFun, announces the result, stages the entrance animation, ends the quick-add form, moves focus to the add button, and releases the commit flag after 500ms.


			actStoObj.addTasFun({ // What: Add Task Call. Why: This is the actual commit, creating a new reminder or, for a re-run mini-tour, replacing the existing sample-linked one via replaceId. How: This spreads draTasObj with the trimmed name and an optional replaceId.


				...draTasObj, // What: Draft Task Spread. Why: The committed reminder starts from everything the quick-add form collected. How: This spreads draTasObj in first, so the entries below override it.

				name : tasNamStr, // What: Trimmed Name Override. Why: The committed reminder needs the trimmed name rather than the raw draft text. How: This sets name to tasNamStr, after the spread above.

				...( exiTasObj ? { replaceId : exiTasObj.id } : {} ) // What: Replace Identifier Spread. Why: A re-run mini-tour replaces the existing sample-linked reminder instead of adding a second one. How: This spreads in replaceId only when exiTasObj was found.


			});

			annAddFun( { ...draTasObj, name : tasNamStr } ); // What: Announce Add Call. Why: The user needs to know whether the just-added reminder will actually show up today. How: This calls annAddFun against the same committed shape.

			setInsIdeStr( newIdeStr ); // What: Insert Identifier Stage Call. Why: The committed reminder needs to play its own entrance animation exactly once. How: This sets insIdeStr to newIdeStr.

			endAddFun(); // What: End Add Call. Why: The quick-add form's own draft is fully spent once committed. How: This clears the draft, hides the form, and releases the editor slot through endAddFun.

			document.querySelector< HTMLElement >( '[data-element-name-hook~="remAddBut"]' )?.focus(); // What: Add Button Focus Call. Why: The quick-add form's own "Add" button is about to disappear with the form, so focus must move to the section's "Add a Reminder" button, which stays. How: This focuses that button, found by its hook, which is absent while a tutorial stands in for it.

			setTimeout( () => { cmtTasRef.current = false; }, 500 ); // What: Commit Flag Release Call. Why: A later, genuinely new commit must be allowed once this one has fully settled. How: This clears cmtTasRef back to false after 500ms.


		};



		if ( redMotFun() ) { finAddFun(); return; } // What: Reduced Motion Guard. Why: A user who prefers reduced motion should get an instant commit instead of an animated close-then-commit. How: This calls finAddFun directly and returns early.



		setAddCloBoo( true ); // What: Add Closing Flag Set. Why: The form needs to stay mounted but visually collapsing while the close animation plays before the real commit lands. How: This flips addCloBoo true.


		cloTimRef.current = setTimeout( finAddFun, durMilFun( 'p01' ) ); // What: Deferred Commit Call. Why: The actual commit must wait for the form's close animation to finish first. How: This schedules finAddFun, then stores the timeout ID for possible cancellation. // Duration Base Plus 1 ~= 209.1ms


	};


	useEscCanFun( visForBoo && !addCloBoo, canAddFun ); // What: Use Escape Cancel Function. Why: Escape should discard the quick-add regardless of what's been typed or which of its controls has focus. How: This makes Escape call canAddFun while the form is visible and not already mid-close.

	// #endregion Quick-Add Form



	// #region Header Progress

	const donCouNum = dueTasArr.filter( ( curTasObj ) => TAS_NAM_OBJ.isaDonFun( curTasObj, ancDatObj ) ).length;      // What: Done Count Number. Why: The header's own "N of M" count needs the real completed count among dueTasArr. How: This filters dueTasArr by TAS_NAM_OBJ.isaDonFun and reads the resulting length.
	const tutDonNum = tutTasArr.filter( ( curTasObj ) => !!ONB_CHE_OBJ.entLooFun( staAppObj, curTasObj.id ) ).length; // What: Tutorial Done Number. Why: A mini-tour launcher card resolved any of the 3 ways counts toward the same header total as a real completed card. How: This filters tutTasArr by ONB_CHE_OBJ.entLooFun and reads the resulting length.
	const remTotNum = dueTasArr.length + tutTasArr.length;                                                            // What: Reminder Total Number. Why: The header's own "of M" total must include both real due reminders and any still-offered tutorial cards. How: This sums dueTasArr's own length and tutTasArr's own length.
	const remDonNum = donCouNum + tutDonNum;                                                                          // What: Reminder Done Number. Why: The header's own "N of" count must likewise include both real completions and resolved tutorial cards. How: This sums donCouNum and tutDonNum.

	// #endregion Header Progress



	return (


		<section
			ref={ secCalRef }

			className={ cssModObj.todGroSec }

			data-element-name-hook='todGroSec remGroSec'
		>{ /* What: Today Group Section Element. Why: This is RemSecCom's own root element, matching every other Today group's own outer landmark. How: This renders the header, the optional day-log panel, and the todLisDiv list below. Its data-element-name-hook is read by the tours, help mode, the drag-to-reorder code, and the test suites. */ }


			<GroHeaCom
				donCouNum={ remDonNum }
				ediModBoo={ ediModBoo }
				fixNamBoo
				groNamStr='Reminders'
				logOpeBoo={ logOpeBoo }

				rigSloEle={ ediModBoo ? null : ( // What: Right Slot Element. Why: The add button (or its disabled InfTipCom stand-in) only makes sense outside Edit Mode. How: This passes null while ediModBoo is true, otherwise one of the 2 branches below.


					tutProBoo ? ( // What: Tutorials In Progress Check. Why: The add control must stay disabled with an explanation while the guided checklist is still running. How: This renders the disabled InfTipCom while tutProBoo is true, the real button otherwise.


						<InfTipCom
							className={ cssModObj.remAddSpa }

							data-element-name-hook='remAddSpa'

							actNamStr='Add a Reminder'
							labTexStr='This button is disabled until all tutorials are completed.'
						>{ /* What: Info Tip Component. Why: A disabled add control still needs to explain why it can't be clicked while some other tutorial is in progress. How: This wraps the plus icon, standing in for the real button below. Its data-element-name-hook is read by the tours and help mode. */ }


							<IcoSvgCom
								icoNamStr='pluEle'
								sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
							/>{ /* What: Icon SVG Component. Why: This is the disabled control's own visible glyph, matching the real button's own icon. How: This renders the 'pluEle' icon. */ }


						</InfTipCom>


					) : ( // What: Add Button Branch. Why: Outside the guided checklist, the real working add button belongs here instead. How: This renders the else branch, taken while tutProBoo is false.


						<button
							className={ cssModObj.remAddBut }

							data-element-name-hook='remAddBut'

							aria-label='Add a Reminder'
							title='Add a Reminder'

							onClick={ () => { // What: On Click. Why: The same button opens the quick-add form or cancels it when already open. How: This calls canAddFun while addOpeBoo, staAddFun otherwise.


								if ( addOpeBoo ) canAddFun(); // What: Cancel Add Branch. Why: An open form's button cancels it. How: This calls canAddFun while addOpeBoo is true.

								else staAddFun(); // What: Start Add Branch. Why: A closed form's button opens it. How: This calls staAddFun otherwise.


							} }
						>{ /* What: Reminder Add Button Element. Why: This is the real, clickable entry point into the quick-add form. How: This toggles between canAddFun and staAddFun based on whether the form is already open. Its data-element-name-hook is read by the tours, help mode, this file's own focus handoff, and the test suites. */ }


							<IcoSvgCom
								className={ cssModObj.pluIcoSvg }

								icoNamStr='pluEle'
								sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
							/>{ /* What: Icon SVG Component. Why: This is the add button's own visible glyph. How: This renders the 'pluEle' icon. */ }


						</button>


					)


				) }

				totCouNum={ remTotNum }

				onGriDowFun={ onGriDowFun }
				onTogLogFun={ onTogLogFun }
			/>{ /* What: Group Header Component. Why: The Reminders header shares every group header's chrome, with a fixed title and an add button beside the dashes. How: This renders GroHeaCom with a fixed name, the live done and total counts, and the add button as its right slot. */ }



			{ !ediModBoo && ( // What: Log Panel Visibility Check. Why: The day-log panel only makes sense outside Edit Mode. How: This renders the ColDisCom-wrapped RemLogCom only while ediModBoo is false.


				<ColDisCom
					open={ !!logOpeBoo }
					trgEleFun={ () => document.querySelector< HTMLElement >( '[data-element-name-hook~="remGroSec"] [data-element-name-hook~="logChiBut"]' ) } // What: Trigger Element Function. Why: "Close log" goes with the panel, so focus must land on the chip that opened it. How: This looks up the section's own log chip.
				>{ /* What: Collapse Disclosure Component. Why: The day-log panel needs to animate open/closed rather than snapping. How: This wraps RemLogCom, open only while logOpeBoo is true, and hands focus to the log chip when it closes with focus inside. */ }


					<RemLogCom
						staAppObj={ staAppObj }

						onCloLogFun={ onTogLogFun }
					/>{ /* What: Reminders Log Component. Why: This is the actual "what did the generator do today" audit panel for this group. How: This is passed staAppObj and closes back via onTogLogFun. */ }


				</ColDisCom>


			) }



			<div
				className={ cssModObj.todLisDiv }

				data-element-name-hook='todLisDiv'
			>{ /* What: Today List Div Element. Why: This is the vertical list the cards and forms below stack inside. How: This renders the added-message banner, the quick-add form, the tutorial cards, and the real reminder rows with their inline editors and skip confirms. Its data-element-name-hook is read by the drag-to-reorder code and the test suites. */ }


				<div role='status'>{ /* What: Added Status Div Element. Why: The note after adding a reminder has to reach screen reader users, and a region added at the moment it speaks is often missed. How: This stays in the list from the first render, empty until a reminder is added. */ }


					{ addLeaObj.valAny && ( // What: Added Message Visibility Check. Why: The post-add announcement exists right after a successful commit, and through its leave after that. How: This renders the message paragraph only while addLeaObj holds a value.


						<p
							className={ cssModObj.addMesPar }

							data-banner-leave-active={ addLeaObj.cloBoo || undefined } // What: Banner Leave Active Attribute. Why: The note eases away once addMesObj clears. How: This sets the presence-only attribute while the leave plays.
							data-message-ok-active={ addLeaObj.valAny.okaBoo || undefined } // What: Message Ok Active Attribute. Why: A reminder that lands in today's list reads as a success, anything else as a warning. How: This sets the presence-only attribute while the shown message's okaBoo is true.

							onAnimationEnd={ addLeaObj.onLeaEndFun }
						>{ addLeaObj.valAny.texStr }</p> // What: Added Message Paragraph Element. Why: This is the live-announced confirmation or warning text itself. How: This reads as a success while data-message-ok-active is set, and as a warning otherwise.


					) }


				</div>



				{ visForBoo && draTasObj && ( // What: Quick-Add Visibility Check. Why: The whole quick-add form only exists while it's visible and a draft has actually been built. How: This renders the form only while both conditions hold.


					<div
						className={` ${ cssModObj.remAddDiv }   ${ addCloBoo ? cssModObj.remAddDivClosing : '' } `}

						data-element-name-hook='remAddDiv'
					>{ /* What: Reminder Add Div Element. Why: The name input row and the full schedule editor need to collapse together as one unit. How: This wraps both below, marking itself closing while addCloBoo is true. Its data-element-name-hook is read by the tours, help mode, this file's own focus handoff, and the test suites. */ }


						<div
							className={ cssModObj.remFieDiv }

							data-element-name-hook='remFieDiv'
						>{ /* What: Reminder Field Div Element. Why: The name input needs its own row above the schedule editor. How: This wraps the single name input below. Its data-element-name-hook is read by the tours and help mode. */ }


							<input
								ref={ inpEleRef }

								className={ cssModObj.addNamInp }

								data-element-name-hook='addNamInp'

								maxLength={ 60 }
								placeholder='Add a reminder, e.g. Take out the trash'
								type='text'
								value={ draTasObj.name }

								aria-label='Reminder name'

								onChange={ ( chaEveObj ) => setDraTasObj( ( curDraObj ) => ( { ...curDraObj!, name : chaEveObj.target.value } ) ) } // What: On Change. Why: Typing in the quick-add field fills the draft's name. How: This copies the new value into the draft. // What: Non-Null Note. Why: The quick-add form only renders, and so only edits, while a draft is open. How: The ! tells TypeScript the previous draft is set.
								onKeyDown={ ( keyEveObj ) => { if ( keyEveObj.key === 'Enter' ) cmtAddFun(); } } // What: On Key Down. Why: Pressing Enter in the name field should add the reminder. How: This calls cmtAddFun on Enter.
							/>{ /* What: Add Name Input Element. Why: This is the quick-add form's own primary, first-focused field. How: This commits every keystroke straight into draTasObj, and Enter commits the whole form via cmtAddFun. Its data-element-name-hook is read by help mode and the test suites. */ }


						</div>



						<div
							className={ cssModObj.inlEdiDiv }

							data-element-name-hook='inlEdiDiv'
						>{ /* What: Inline Editor Div Element. Why: The schedule editor and its own footer need to sit together, same layout as InlEdiCom's own root. How: This renders SchEdiCom against draTasObj, then its own "Cancel"/"Add" footer. Its data-element-name-hook is read by help mode and the test suites. */ }


							<SchEdiCom
								layVarStr='stacked' // What: Layout Variant String. Why: Today's editor keeps each label above its control, with dividers between fields. How: SchEdiCom's own module applies its stacked layout class.
								staAppObj={ staAppObj }
								tasRcdObj={ draTasObj }

								onPatTasFun={ patAddFun }
							/>{ /* What: Schedule Editor Component. Why: This is the actual live schedule editor, operating on the in-progress draft before it's ever created. How: This is passed the draft and patAddFun, so every edit stays local until the form is saved. */ }



							<div
								className={ cssModObj.ediFooDiv }

								data-element-name-hook='ediFooDiv'
							>{ /* What: Editor Footer Div Element. Why: "Cancel" and "Add" read as a pair, matching EdiFooCom's own plain-footer shape. How: This wraps both ButBasCom elements below. Its data-element-name-hook is read by help mode and the test suites. */ }


								<ButBasCom
									kinValStr='ghost'
									sizValStr='sm'

									onClick={ canAddFun }
								>Cancel</ButBasCom>{ /* What: Button Base Component. Why: This discards the in-progress draft entirely. How: This calls canAddFun. */ }



								<ButBasCom
									data-element-name-hook='remSavBut'

									disabled={ !draTasObj.name.trim() }
									kinValStr='primary'
									sizValStr='sm'

									onClick={ cmtAddFun }
								>Add</ButBasCom>{ /* What: Button Base Component. Why: This is the form's own actual submit action. How: This calls cmtAddFun, disabled while the name is blank. Its data-element-name-hook is read by the tours and the test suites. */ }


							</div>


						</div>


					</div>


				) }



				{ tutTasArr.map( ( curTasObj ) => ( // What: Tutorial Card List Render. Why: One mini-tour launcher card is needed per still-relevant hidden sample. How: This maps tutTasArr to one RemCarCom per entry, keyed by its own ID.


					<RemCarCom
						key={ curTasObj.id }

						actStoObj={ actStoObj }
						extClaStr={ cheExiBoo ? cssModObj.todCarArtRemoving : '' } // What: Extra Class String. Why: Tutorial cards leave together with the onboarding checklist. How: This applies the removing class while cheExiBoo.
						isaTutBoo
						tasRcdObj={ curTasObj }
						tutDonBoo={ !!ONB_CHE_OBJ.entLooFun( staAppObj, curTasObj.id ) }

						onPlaTutFun={ onPlaTutFun }
						onUncTutFun={ onUncTutFun }
					/> // What: Reminder Card Component. Why: This is one mini-tour launcher card. How: This is flagged isaTutBoo, resolved via ONB_CHE_OBJ.entLooFun, and plays the checklist's own exit class while cheExiBoo.


				))}



				{ dueTasArr.map( ( curTasObj ) => ( // What: Due Card List Render. Why: One real reminder row (plus its own inline editors) is needed per currently-due reminder. How: This maps dueTasArr to one RemCarCom, one skip ColDisCom, and one edit ColDisCom per entry, keyed by its own ID.


					<React.Fragment key={ curTasObj.id }>{ /* What: Due Card Fragment. Why: Each due reminder renders its card plus its inline editors as siblings. How: This groups them per reminder, keyed by the task's own ID. */ }


						<RemCarCom
							actStoObj={ actStoObj }
							cheCalRef={ trgMapObj.setFun( cheKeyFun( curTasObj.id ) ) } // What: Check Callback Reference. Why: A leaving card hands focus to the next or previous card's check button. How: This files the card's check button under its check key in the trigger map.
							cheDatObj={ ancDatObj }
							draNamStr={ carDraFun( curTasObj.id )?.name } // What: Draft Name String. Why: While this card's editor is open, its name input edits the draft's name instead of the real one. How: This passes the draft's name only when the draft belongs to this reminder.
							ediCalRef={ trgMapObj.setFun( ediKeyFun( curTasObj.id ) ) } // What: Edit Callback Reference. Why: The card's inline editor hands focus back to this button when it closes. How: This files the card's "Edit" button under its edit key in the trigger map.
							extClaStr={ insIdeStr === curTasObj.id // What: Extra Class String. Why: A card plays at most one entrance or exit animation, picked by which transition it is currently in. How: This checks each transition in priority order below, falling back to no class.
								? cssModObj.todCarArtInserting                   // What: Just Added Class. Why: A newly added card plays its entrance animation. How: This applies while insIdeStr matches this card.
								: rmvIdeStr === curTasObj.id                     // What: Removing Check. Why: A card being deleted plays its exit animation next in priority. How: This compares rmvIdeStr against this card.
								? cssModObj.todCarArtDeleting                    // What: Removing Class. Why: This is the deletion exit animation. How: This applies while rmvIdeStr matches this card.
								: ( leaTasSet && leaTasSet.has( curTasObj.id ) ) // What: Leaving Check. Why: A card leaving the list for another reason plays the purge animation. How: This checks leaTasSet for this card.
								? cssModObj.todCarArtPurging                     // What: Purging Class. Why: This is the leave-the-list exit animation. How: This applies while leaTasSet holds this card.
								: ( ariTasSet && ariTasSet.has( curTasObj.id ) ) // What: Arriving Check. Why: A card newly arriving in the list (e.g. due again) also plays the entrance animation. How: This checks ariTasSet for this card.
								? cssModObj.todCarArtInserting                   // What: Arriving Class. Why: An arriving card reuses the entrance animation. How: This applies while ariTasSet holds this card.
								: ''                                             // What: No Class. Why: A card in no transition needs no extra class. How: This is an empty string.
							}
							isaOpeBoo={ opeTasStr === curTasObj.id }
							jusCheStr={ jusCheStr }
							skiCalRef={ trgMapObj.setFun( skiKeyFun( curTasObj.id ) ) } // What: Skip Callback Reference. Why: The skip confirm hands focus back to this button when it closes. How: This files the card's "Skip" button under its skip key in the trigger map.
							tasRcdObj={ curTasObj }

							onAniEndFun={ ( aniEveObj ) => { // What: On Animation End Function. Why: This card's own collapse-in/out animations must clear their own staged flags, and only for the card's own outer element, not a bubbled child animation. How: This guards on the real target first, then clears insIdeStr and/or runs the deferred remove/skip action.


								if ( aniEveObj.target !== aniEveObj.currentTarget ) return; // What: Bubbled Animation Guard. Why: A child element's own animation ending must not be mistaken for this card's own outer animation ending. How: This bails out unless the event's own target is this exact element.



								if ( insIdeStr === curTasObj.id ) setInsIdeStr( null ); // What: Insert Flag Clear Guard. Why: The entrance animation must only ever play once. How: This clears insIdeStr only while it still matches curTasObj's own ID.



								if ( rmvIdeStr === curTasObj.id ) { // What: Removal Finish Guard. Why: The card's own collapse-out animation ending is exactly when the deferred delete/skip action should actually run. How: This invokes rmvActRef's own thunk (or a plain delTasFun fallback), then clears both rmvActRef and rmvIdeStr.


									( rmvActRef.current || ( () => actStoObj.delTasFun( curTasObj.id ) ) )(); // What: Deferred Action Call. Why: "Delete" and "Skip" each stage a different thunk here; a missing thunk still falls back to a plain remove. How: This invokes rmvActRef's own current thunk, or a plain delTasFun call when none was staged.


									rmvActRef.current = null; // What: Action Reference Clear. Why: A stale thunk must not accidentally run again on some later animation end. How: This resets rmvActRef back to null.


									setRmvIdeStr( null ); // What: Removing Flag Clear. Why: The card's own collapse-out animation has now fully finished. How: This clears rmvIdeStr back to null.


								}


							} }
							onEdiTasFun={ () => { // What: On Edit Task Function. Why: Tapping "Edit" toggles this card's own inline editor and closes its skip confirm. How: This flips the shared editor slot for this card, then clears skiIdeStr.


								setActEdiStr( ( curEdiStr ) => curEdiStr === remSloFun( curTasObj.id ) ? null : remSloFun( curTasObj.id ) ); // What: Editor Slot Toggle Call. Why: The same tap opens or closes this card's editor. How: This clears the slot when it already holds this card, otherwise claims it.

								setSkiIdeStr( null ); // What: Skip Confirm Close Call. Why: Opening the editor closes this card's skip confirm. How: This clears skiIdeStr.


							} }
							onRenTasFun={ ( renNamStr ) => patDraFun( { name : renNamStr } ) }
							onSkiTasFun={ () => { // What: On Skip Task Function. Why: The row's own "Skip" button needs to toggle its own confirm prompt open/closed and close any open reminder editor at the same time. How: This flips skiIdeStr and clears a matching actEdiStr sentinel.


								setSkiIdeStr( ( curSkiStr ) => curSkiStr === curTasObj.id ? null : curTasObj.id ); // What: Skip Confirm Toggle Call. Why: This is the actual open/close toggle for this card's own skip confirm prompt. How: This flips skiIdeStr between null and curTasObj's own ID.

								setActEdiStr( ( curEdiStr ) => isaSloFun( curEdiStr ) ? null : curEdiStr ); // What: Reminder Editor Close Call. Why: Opening the skip confirm should close any open inline schedule editor, but must not clobber some unrelated other editor. How: This clears actEdiStr only while it's currently any 'reminder:' editor sentinel.


							} }
							onTogTasFun={ onTogDonFun }
						/>{ /* What: Reminder Card Component. Why: This is one real, due reminder's own row. How: This wires the card's animation-end, edit, rename, skip, and toggle callbacks to this section's own handlers. */ }



						<ColDisCom
							open={ opeTasStr === curTasObj.id }
							trgEleFun={ trgMapObj.getFun( ediKeyFun( curTasObj.id ) ) } // What: Trigger Element Function. Why: A closing editor holding focus hands it to the button that opened it. How: This looks up this reminder's "Edit" button in the trigger map.
						>{ /* What: Collapse Disclosure Component. Why: The inline schedule editor opens only while this card's own edit affordance is open. How: This animates InlEdiCom open only while opeTasStr matches curTasObj's own ID, and hands focus to the card's "Edit" button when it closes with focus inside. */ }


							<InlEdiCom
								draTasObj={ carDraFun( curTasObj.id ) ?? curTasObj } // What: Draft Task Object. Why: The open editor shows its draft, while one still collapsing after a close shows the reminder itself. How: This picks the draft only when it belongs to this card's own reminder.
								staAppObj={ staAppObj }

								onCloEdiFun={ () => setActEdiStr( relEdiFun( remSloFun( curTasObj.id ) ) ) } // What: On Close Edit Function. Why: Another editor may already hold the shared slot, which must not be cleared. How: This clears the slot only while it still holds this card's own sentinel.
								onDelTasFun={ () => { // What: On Delete Task Function. Why: Deleting this reminder needs to close its own inline editor and play the card's collapse-then-remove sequence. How: This closes actEdiStr, then either removes immediately (reduced motion) or defers it behind the collapse-out animation.


									setActEdiStr( relEdiFun( remSloFun( curTasObj.id ) ) ); // What: Reminder Editor Close Call. Why: Deleting this reminder must also close its own now-stale inline editor. How: This clears actEdiStr only while it still equals this exact card's own sentinel.

									leaRmvFun( curTasObj, 'Reminder deleted.', () => actStoObj.delTasFun( curTasObj.id ) ); // What: Leave And Remove Call. Why: Deleting this reminder hands focus on, announces it, and plays the card's collapse-then-remove sequence, or removes at once under reduced motion. How: This calls leaRmvFun with the delete announcement and a thunk that calls actStoObj.delTasFun.


								} }
								onPatTasFun={ patDraFun }
								onSavTasFun={ () => { // What: On Save Task Function. Why: "Save" applies the draft, name included, to the real reminder before the editor closes. How: This commits the draft, then releases the editor slot when it still belongs to this card.


									const draTasObj = carDraFun( curTasObj.id );                                                                                            // What: Draft Task Object. Why: Only this card's own draft says where its reminder will sit. How: This picks it, or null.
									const leaDayBoo = !!draTasObj && !TAS_NAM_OBJ.visTodFun( [ draTasObj ], staAppObj.reminderOpts, staAppObj.holidays, ancDatObj ).length; // What: Leaves Day Boolean. Why: A save that takes the reminder off today unmounts its card with the focused "Save". How: This asks the due list about the draft alone.


									if ( leaDayBoo ) leaCarFun( curTasObj ); // What: Leaving Focus Call. Why: Focus must be handed on before the card goes. How: This asks for a neighboring card's control.


									cmtDraFun(); // What: Commit Draft Call. Why: The draft's edits only reach the reminder on "Save". How: This calls cmtDraFun.

									setActEdiStr( relEdiFun( remSloFun( curTasObj.id ) ) ); // What: Editor Close Call. Why: A saved editor has nothing left to show. How: This releases the shared slot only while it still belongs to this card.

									annStaFun( 'Reminder saved.' ); // What: Reminder Saved Announce Call. Why: A screen-reader user needs to hear that the save worked, since the editor closes. How: This announces a fixed confirmation.


								} }
							/>{ /* What: Inline Edit Component. Why: This is the actual schedule editor for this card, editing the section's draft of it. How: This is passed the draft (or the reminder while closing), committing on "Save" and closing back via onCloEdiFun. */ }


						</ColDisCom>



						<ColDisCom
							open={ skiIdeStr === curTasObj.id }
							trgEleFun={ trgMapObj.getFun( skiKeyFun( curTasObj.id ) ) } // What: Trigger Element Function. Why: A closing skip confirm holding focus hands it to the button that opened it. How: This looks up this reminder's "Skip" button in the trigger map.
						>{ /* What: Collapse Disclosure Component. Why: The skip confirm opens only while this card's own skip affordance is open. How: This animates the confirm prompt open only while skiIdeStr matches curTasObj's own ID, and hands focus to the card's "Skip" button when it closes with focus inside. */ }


							{ ( () => { // What: Skip Confirm Content Function. Why: The confirm prompt's own wording depends on curTasObj's own next eligible day, computed once as an IIFE rather than inline in the JSX below. How: This resolves that next day, then returns the confirm/no-day-available markup.


								const nexEliObj = TAS_NAM_OBJ.nexEliFun( curTasObj, staAppObj.reminderOpts, staAppObj.holidays ); // What: Next Eligible Object. Why: This is the actual date the "Skip" action would defer curTasObj to. How: This calls TAS_NAM_OBJ.nexEliFun against curTasObj.
								const tomIsoStr = isoDayFun( new Date( Date.now() + DAY_MIL_NUM ) );                              // What: Tomorrow ISO String. Why: The label below reads "tomorrow" instead of a full date when that's literally what nexEliObj resolves to. How: This computes tomorrow's own ISO string from right now plus one day in milliseconds.
								const nexIsoStr = nexEliObj ? isoDayFun( nexEliObj ) : null;                                      // What: Next ISO String. Why: This is compared against tomIsoStr to decide the label below. How: This calls isoDayFun against nexEliObj, or null when there's no eligible day at all.

								const skiLabStr = !nexEliObj // What: Skip Label String. Why: This is the actual day named in the confirm prompt below, or null when there's nothing to skip to. How: This picks 'tomorrow' when nexIsoStr matches tomIsoStr, otherwise a full locale-formatted date, or null when nexEliObj itself is null.
									? null                                                                                             // What: No Day Branch. Why: With no next eligible day there is nothing to name. How: This is null.
									: nexIsoStr === tomIsoStr                                                                          // What: Tomorrow Check. Why: A next day of tomorrow reads better as the word itself. How: This compares nexIsoStr against tomIsoStr.
									? 'tomorrow'                                                                                       // What: Tomorrow Branch. Why: This is the plain word used when the next day is tomorrow. How: This is the literal 'tomorrow'.
									: lonDatFun( nexEliObj ); // What: Full Date Branch. Why: Any later day needs its real date named. How: This formats nexEliObj as a weekday, short month, and day.



								return (


									<div className={ cssModObj.skiConDiv }>{ /* What: Skip Confirm Div Element. Why: This is the skip prompt's own root, replacing nothing (it renders inline below the card, inside its own ColDisCom). How: This renders one of the 2 branches below depending on whether skiLabStr resolved to a real day. */ }


										{ skiLabStr ? ( // What: Skip Label Check. Why: The confirm prompt's own shape depends on whether a real eligible day was actually found. How: This renders the Skip-until confirm while skiLabStr holds a value, an explanatory no-day message otherwise.


											<>{ /* What: Skip Confirm Fragment. Why: The skip message and its buttons render together as one branch. How: This groups them with no wrapper element. */ }


												<div className={ cssModObj.skiMesDiv }>Skip until <strong className={ cssModObj.skiDatStr }>{ skiLabStr }</strong>?</div>{ /* What: Skip Message Div Element. Why: This names the exact day curTasObj would be deferred to. How: This renders skiLabStr inside the confirm question. */ }



												<div className={ cssModObj.skiActDiv }>{ /* What: Skip Actions Div Element. Why: "Cancel" and "Confirm" read as a pair. How: This wraps both ButBasCom elements below. */ }


													<ButBasCom
														kinValStr='ghost'
														sizValStr='sm'

														onClick={ () => setSkiIdeStr( null ) }
													>Cancel</ButBasCom>{ /* What: Button Base Component. Why: This backs out of the skip confirm without changing anything. How: This closes skiIdeStr, returning to the plain row. */ }



													<ButBasCom
														kinValStr='primary'
														sizValStr='sm'

														onClick={ () => { // What: On Click. Why: Confirming the skip needs to close the prompt and stage the same collapse-then-skip sequence "Delete" uses. How: This closes skiIdeStr, then either skips immediately (reduced motion) or defers it behind the collapse-out animation.


															setSkiIdeStr( null ); // What: Skip Confirm Close Call. Why: The confirm prompt has now been answered, so it must close. How: This clears skiIdeStr back to null.

															leaRmvFun( curTasObj, 'Reminder skipped.', () => actStoObj.skiTasFun( curTasObj.id, nexIsoStr! ) ); // What: Leave And Remove Call. Why: Confirming the skip hands focus on, announces it, and plays the card's collapse-then-skip sequence, or skips at once under reduced motion. How: This calls leaRmvFun with the skip announcement and a thunk that calls actStoObj.skiTasFun. // What: Non-Null Note. Why: The skip confirm only renders when skiLabStr found a next eligible day, which also sets nexIsoStr. How: The ! tells TypeScript nexIsoStr is defined here.


														} }
													>Confirm</ButBasCom>{ /* What: Button Base Component. Why: This is the actual, confirmed skip trigger. How: This stages the deferred actStoObj.skiTasFun call above. */ }


												</div>


											</>


										) : ( // What: No Eligible Day Branch. Why: With nothing to skip to, the prompt just needs a plain explanatory message and "Close" button instead. How: This renders the else branch, taken while skiLabStr is null.


											<>{ /* What: No Day Fragment. Why: The explanation and its "Close" button render together as one branch. How: This groups them with no wrapper element. */ }


												<div className={ cssModObj.skiMesDiv }>No upcoming eligible day to skip to.</div>{ /* What: Skip Message Div Element. Why: curTasObj has no eligible day at all to defer to, e.g. every allowed weekday is excluded. How: This renders the plain explanatory text instead of a real confirm question. */ }



												<div className={ cssModObj.skiActDiv }>{ /* What: Skip Actions Div Element. Why: Even with nothing to confirm, the prompt still needs a way to close. How: This wraps the single "Close" ButBasCom below. */ }


													<ButBasCom
														kinValStr='ghost'
														sizValStr='sm'

														onClick={ () => setSkiIdeStr( null ) }
													>Close</ButBasCom>{ /* What: Button Base Component. Why: This is the only available action when there's no eligible day to skip to. How: This closes skiIdeStr, returning to the plain row. */ }


												</div>


											</>


										) }


									</div>


								);


							})()}


						</ColDisCom>


					</React.Fragment>


				))}


			</div>


		</section>


	);


}

// #endregion RemSecCom

// #endregion Components



// #region Exports

export { RemSecCom }; // What: Named Export. Why: The Reminders section is this file's one public binding. How: This exports RemSecCom by name; RemCarCom and InlEdiCom stay private to this file.

// #endregion Exports


