


// #region Imports

import { emlTouObj    } from '../state/tour-bus.ts';             // What: Ease-My-Life Tour Object. Why: This publishes the running tour's prefill data for the real reminder form and clears it again when the tour ends. How: This is written to via .set() in buiAddFun's runFun and cloTouFun below.
import { GuiTouCom    } from './tour-runner.tsx';                // What: Guided Tour Component. Why: This is the generic spotlight-tour engine that actually drives each reminder mini-tour once its own intro modal is accepted. How: This is rendered while touPhaStr is 'tour', passed this file's own per-varKeyStr step array.
import { IcoSvgCom    } from '../ui/icon.tsx';                   // What: Icon SVG Component. Why: The intro modal needs a recognizable glyph matching the current varKeyStr. How: This is rendered as the intro modal's icon below.
import { IntModCom    } from './intro-modal.tsx';                // What: Intro Modal Component. Why: Each reminder mini-tour opens on this generic intro modal before its spotlight steps, unless a reload resumes it mid-tour. How: This is rendered while touPhaStr is 'intro', passed this file's own per-varKeyStr copy.
import { ONB_TAS_ARR  } from '../state/onboarding-seed-data.ts'; // What: Onboarding Task Array. Why: A reload can land on this tour before the live sample task has been re-derived from state.tasks. How: This is searched as the fallback template lookup in buiAddFun's runFun below.
import { REM_TOU_STR  } from '../state/tour-bus.ts';             // What: Reminder Tour String. Why: A reminder mini-tour ID opens with this prefix. How: This is joined or matched against a tour ID.
import { useEmlTouFun } from '../state/tour-bus.ts';             // What: Use Ease-My-Life Tour Function. Why: The recurring tour's own Step 4 needs to read the live draft's current schedule type off the shared bus. How: This is called once to subscribe to the bus and read its own draRepStr field.
import { useTouPhaFun } from './tour-phase.ts';                  // What: Use Tour Phase Function. Why: This mini-tour's resume and phase setup is shared with the other mini-tours. How: This is called once near the top of the tour component.


import type { ActStoTyp } from '../state/store.ts';     // What: Action Store Type. Why: The tour changes state through the store's actions. How: This types its actStoObj.
import type { CheStaTyp } from '../core/data-model.ts'; // What: Checklist Status Type. Why: A closing tour records how it ended. How: This types cloTouFun's staValStr.
import type { StaAppTyp } from '../core/data-model.ts'; // What: State App Type. Why: The tour reads the current app state. How: This types its staAppObj.
import type { TouSteTyp } from './tour-runner.tsx';     // What: Tour Step Type. Why: The tour's steps run on GuiTouCom. How: This types the steps it builds.

// #endregion Imports



/**
 * reminder-tours.tsx = Reminder Tours
 *
 * @summary
 * Content for the two Reminders mini-tours ("Set up a one-time reminder" and
 * "Set up a recurring reminder"), launched by Play on their sample launcher
 * cards on Today (see reminders-section.tsx's own RemCarCom, whose tutorial
 * card calls onPlaTutFun). Both share the same intro-modal structure and first
 * paragraph (FIR_PAR_ELE below); only the icon, title, and second paragraph
 * differ by varKeyStr (VAR_COP_OBJ below), matching the two sample reminders
 * seeded by the Welcome Tour (onboarding-seed-data.ts's ONB_TAS_ARR:
 * `tk_ob_meds` is the one-time sample, `tk_ob_trash` the recurring one).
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

const ADD_INS_ELE = <>We’re all done creating this reminder item. Go ahead and click the “Add” button now to <b>add it to your todo list</b>.</>; // What: Add Instruction Element. Why: Both tours' closing step says the same thing about the "Add" button. How: This is the shared body buiSubFun renders, with a note after it for a recurring reminder.



const FIR_PAR_ELE = <>Reminders can be thought of as <b>what a normal task would be in a typical todo list app</b>, since not all tasks can be randomly selected. Taking out the trash for pickup is one example, since it must be done on a set day every week.</>; // What: First Paragraph Element. Why: This is the intro modal's shared opening paragraph, identical for both tour variants. How: This is passed as the first entry of IntModCom's own parEleArr prop in the render below.



const NAM_STE_OBJ = { // What: Name Step Object. Why: Both tour variants share this exact step, highlighting the real name input right after Step 1's click opens the form. How: This is included as-is in both variants' own steObjArr below; resBoo stays false since its own target only exists once the add-reminder form is already open, which a reload does not survive.


	bacBoo : true,                                          // What: Back Boolean. Why: The user should always be able to return to the previous, "click the +" step. How: GuiTouCom shows its own "Back" button whenever this is true.
	priStr : 'Next',                                        // What: Primary String. Why: This step's own coach card needs a label for its main action button. How: GuiTouCom renders this as the button's own visible text.
	resBoo : false,                                         // What: Resumable Boolean. Why: This step's own target only exists because Step 1's click already opened the form, which a reload does not survive. How: GuiTouCom's own resume-persist effect never checkpoints a step whose resBoo is false.
	selStr : '[data-element-name-hook~="remFieDiv"] input', // What: Selector String. Why: This step highlights the real name input inside the now-open add-reminder form. How: GuiTouCom spotlights whatever this selector matches.
	tabStr : 'today',                                       // What: Tab String. Why: GuiTouCom needs to know which app tab this step's own target lives on. How: This is read by GuiTouCom's own tab-sync effect.
	titStr : 'Give it a name',                              // What: Title String. Why: This step's own coach card needs a heading naming what it does. How: GuiTouCom renders this as the step's own heading text.

	bodEle : <>This is the name of the reminder and is what will be <b>shown in your todo list on the Today page</b>. We’ve already filled this out for you, but feel free to customize it to whatever you’d prefer.</> // What: Body Element. Why: This step's own coach card needs a plain description of what the name field is for. How: GuiTouCom renders this as the step's own descriptive paragraph, written as JSX so specific phrases can be bolded.


};



// #region REP_COP_OBJ

/**
 * REP_COP_OBJ = Repeat Copy Object
 *
 * @summary
 * Step 4 highlights whichever schedule control Step 3's own pill choice
 * reveals below it, the same container ('.remExtDiv') regardless of which one
 * that is, since schedule-editor.tsx's own SchEdiCom only ever renders one at
 * a time. Only the copy needs to track the live selection, keyed by
 * schedule-editor.tsx's own REP_OPT_ARR keys (interval/weekly/monthly/annual;
 * "Once" never reaches this tour at all).
 *
 * Every entry shares this exact shape, and none of the entries below repeat
 * these same fields' own boilerplate comments on their own lines (see the
 * "Repeated-shape object literals" comment exception in CLAUDE.md):
 *
 * - `leaStr` (String): Lead String is the shared, kind-specific middle clause
 *   of the step's own bodEle copy; interpolated into buiFreFun's own bodEle
 *   below.
 *
 * - `pluBoo` (Boolean, optional): Plural Boolean is read by buiFreFun to pick
 *   between "this selection"/"these selections"; only present on the interval
 *   entry, since that is the one kind whose own body copy needs the plural
 *   phrasing.
 *
 * - `taiStr` (String): Tail String is appended after leaStr in buiFreFun's own
 *   bodEle below. Each entry's own comment explains why its specific tail text
 *   was chosen, since that reasoning genuinely differs per kind.
 *
 * - `titStr` (String): Title String is this kind's own coach-card heading,
 *   rendered by GuiTouCom as the step's own heading text.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const REP_COP_OBJ : Record< string, { leaStr : string, pluBoo? : boolean, taiStr : string, titStr : string } > = { // What: Repeat Copy Object. Why: Step 4's own copy differs by which schedule control Step 3's pill choice revealed. How: This is looked up by buiFreFun below, keyed by the live draft's own repeat kind.


	annual : { // What: Annual Entry. Why: This is the copy content descriptor for the annual recurring-schedule control. How: This is looked up in REP_COP_OBJ by the live draft's own 'annual' repeat kind.


		taiStr : '.',                      // What: Tail String. Why: An annual schedule's own lead clause already reads as a complete sentence. How: This is appended after leaStr in buiFreFun's own bodEle below.
		titStr : 'Select day of the year',

		leaStr : 'how often and which day or weekday of the year a recurring reminder will show up in your todo list'


	},

	interval : { // What: Interval Entry. Why: This is the copy content descriptor for the interval recurring-schedule control. How: This is looked up in REP_COP_OBJ by the live draft's own 'interval' repeat kind.


		pluBoo : true,
		taiStr : ', with an additional selector control for the start date.', // What: Tail String. Why: An interval-based schedule always shows its start date selector, while the other 3 kinds show theirs only once the interval is above 1. How: This is appended after leaStr in buiFreFun's own bodEle below.
		titStr : 'Select recurring frequency',

		leaStr : 'how frequently a recurring reminder will show up in your todo list'


	},

	monthly : { // What: Monthly Entry. Why: This is the copy content descriptor for the monthly recurring-schedule control. How: This is looked up in REP_COP_OBJ by the live draft's own 'monthly' repeat kind.


		taiStr : '.',                       // What: Tail String. Why: A monthly schedule's own lead clause already reads as a complete sentence. How: This is appended after leaStr in buiFreFun's own bodEle below.
		titStr : 'Select day of the month',

		leaStr : 'how often and which day or weekday of the month a recurring reminder will show up in your todo list'


	},

	weekly : { // What: Weekly Entry. Why: This is the copy content descriptor for the weekly recurring-schedule control. How: This is looked up in REP_COP_OBJ by the live draft's own 'weekly' repeat kind.


		taiStr : ' (multiple days may be selected).', // What: Tail String. Why: A weekly schedule can select more than one day. How: This is appended after leaStr in buiFreFun's own bodEle below.
		titStr : 'Select day of the week',

		leaStr : 'how often and which day(s) of the week a recurring reminder will show up in your todo list'


	}


};

// #endregion REP_COP_OBJ



// #region REP_STE_OBJ

/**
 * REP_STE_OBJ = Repeat Step Object
 *
 * @summary
 * The recurring tour's own Step 3: all 4 non-"Once" pills of the Repeat
 * segmented control, highlighted together as one combined region. The
 * segConBut ~ segConBut hook pair matches every pill after the first, that is
 * every option except "Once", since schedule-editor.tsx's own REP_OPT_ARR
 * always lists "Once" first.
 *
 * Also scoped to the segConDiv hook with aria-label="Repeat" specifically, not
 * just 'remAddDiv', since the "Monthly" and "Yearly" options' own
 * "Date"/"Weekday" toggle below is a second, nested SegConCom control
 * ('aria-label="Day selection"'); without that extra scoping, finTarFun's own
 * querySelectorAll would match its pills too the moment one of those repeat
 * kinds is selected, unioning the highlight down to include that whole control
 * as well.
 *
 * No cirBoo: there is no single correct pill to click; the prefilled "Weekly"
 * is just a starting point the user is free to change.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const REP_STE_OBJ = { // What: Repeat Step Object. Why: The recurring tour's own Step 3 needs a single combined highlight over every non-"Once" Repeat pill. How: This is included as-is in the recurring varKeyStr's own steObjArr below.


	bacBoo : true,                        // What: Back Boolean. Why: The user should always be able to return to the previous, name-input step. How: GuiTouCom shows its own "Back" button whenever this is true.
	priStr : 'Next',                      // What: Primary String. Why: This step's own coach card needs a label for its main action button. How: GuiTouCom renders this as the button's own visible text.
	resBoo : false,                       // What: Resumable Boolean. Why: This step's own target only exists because the add-reminder form is already open, which a reload does not survive. How: GuiTouCom's own resume-persist effect never checkpoints a step whose resBoo is false.
	tabStr : 'today',                     // What: Tab String. Why: GuiTouCom needs to know which app tab this step's own target lives on. How: This is read by GuiTouCom's own tab-sync effect.
	titStr : 'Select recurring schedule', // What: Title String. Why: This step's own coach card needs a heading naming what it does. How: GuiTouCom renders this as the step's own heading text.

	bodEle : <>Recurring reminders have multiple options for <b>how often they should show up in your todo list</b>. We’ve already selected “Weekly” for you, but feel free to select whichever one you’d prefer.</>, // What: Body Element. Why: This step's own coach card needs a plain description of what the Repeat pills control. How: GuiTouCom renders this as the step's own descriptive paragraph, written as JSX so specific phrases can be bolded.
	selStr : '[data-element-name-hook~="remAddDiv"] [data-element-name-hook~="segConDiv"][aria-label="Repeat"] [data-element-name-hook~="segConBut"] ~ [data-element-name-hook~="segConBut"]'                         // What: Selector String. Why: This step highlights every Repeat pill except "Once", scoped narrowly enough to exclude the "Monthly"/"Yearly" "Date"/"Weekday" toggle below it. How: GuiTouCom spotlights every element this combined selector matches.


};

// #endregion REP_STE_OBJ



const VAR_COP_OBJ : Record< string, { bodStr : string, icoStr : string, ideStr : string, titStr : string } > = { // What: Variant Copy Object. Why: Each tour varKeyStr needs its own sample task ID, icon, title, and second intro paragraph. How: This is looked up by varKeyStr ('once'/'recurring') where a step or the intro modal needs this variant's sample ID, icon, title, or second paragraph.


	once : { // What: Once Entry. Why: This is the copy content descriptor for the one-time reminder tour variant. How: This is looked up in VAR_COP_OBJ by the real 'once' varKeyStr.


		icoStr : 'pinEle',             // What: Icon String. Why: The intro modal needs a glyph matching this varKeyStr. How: This is passed to IcoSvgCom's own icoNamStr prop in the render below.
		ideStr : 'tk_ob_meds',         // What: Identifier String. Why: This ties the 'once' varKeyStr to its own sample reminder. How: This is read back against state.tasks/ONB_TAS_ARR by buiAddFun's runFun below and against the checklist by endStaFun.
		titStr : 'One-Time Reminders', // What: Title String. Why: The intro modal needs a heading naming this varKeyStr. How: This is rendered as IntModCom's own titHeaStr prop.

		bodStr : 'One-time reminders are simple one-off things that need to get done and will never show up again once they are marked as completed in your todo list, such as picking up a prescription or dry cleaning. Let’s create one of these now.' // What: Body String. Why: This varKeyStr's own second intro paragraph explains what a one-time reminder is. How: This is rendered as the second entry of IntModCom's own parEleArr prop.


	},

	recurring : { // What: Recurring Entry. Why: This is the copy content descriptor for the recurring reminder tour variant. How: This is looked up in VAR_COP_OBJ by the real 'recurring' varKeyStr.


		icoStr : 'calEle',              // What: Icon String. Why: The intro modal needs a glyph matching this varKeyStr. How: This is passed to IcoSvgCom's own icoNamStr prop in the render below.
		ideStr : 'tk_ob_trash',         // What: Identifier String. Why: This ties the 'recurring' varKeyStr to its own sample reminder. How: This is read back against state.tasks/ONB_TAS_ARR by buiAddFun's runFun below and against the checklist by endStaFun.
		titStr : 'Recurring Reminders', // What: Title String. Why: The intro modal needs a heading naming this varKeyStr. How: This is rendered as IntModCom's own titHeaStr prop.

		bodStr : 'Recurring reminders are things that need to get done on a set schedule, such as taking the trash out for pickup (weekly) or getting the mail (daily). Let’s create one of these now.' // What: Body String. Why: This varKeyStr's own second intro paragraph explains what a recurring reminder is. How: This is rendered as the second entry of IntModCom's own parEleArr prop.


	}


};

// #endregion Constants



// #region Helpers

// #region buiAddFun

/**
 * buiAddFun = Build Add Function
 *
 * @summary
 * Requires the user to actually click the "+" button themselves ("Next" stays
 * disabled): the click is not just a gate, it is the thing being taught, and
 * it also opens the real add-reminder form. runFun publishes the sample's
 * prefill data onto the emlTouObj bus (read by reminders-section.tsx's own
 * staAddFun) in the click-guard's capture phase, ahead of staAddFun's own
 * bubble-phase handler, using the same ordering trick as the Picker tour's own
 * Step 2.
 *
 * This is deliberately not set any earlier (for example the intro modal's
 * onBegTouFun, where an earlier version of this tour published it), since
 * resuming skips the intro modal entirely (see RemTouCom's own resTouObj
 * handling below), and a resumed session still reaches this step via a real
 * click, so publishing here instead of there is the one place that fires on
 * every path. Resumable stays at its default (no flag needed) since this
 * button always exists on Today regardless of any form being open, so it
 * survives a reload fine.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param varKeyStr - Variant Key String: Which tour variant this step is for,
 *                    'once' or 'recurring'.
 * @param staAppObj - State App Object: {@link useAppStaFun}
 *
 * @returns A GuiTouCom step object for this tour's own steObjArr.
 *
 * @example
 * ```ts
 * buiAddFun(varKeyStr, staAppObj) // => step object
 * ```
 *
*/

const buiAddFun = ( varKeyStr : string, staAppObj : StaAppTyp ) : TouSteTyp => { // What: Build Add Function. Why: This builds both tours' shared step that highlights the real "+" button. How: This returns a step object whose runFun stages the live sample's prefill data onto the bus before the real click opens the add-reminder form.


	const varCopObj = VAR_COP_OBJ[ varKeyStr ]; // What: Variant Copy Object. Why: The step's own runFun needs this varKeyStr's own sample task ID to look up the live sample. How: This looks up VAR_COP_OBJ by varKeyStr.



	return { // What: Step Object Return. Why: GuiTouCom needs this step's own selector, copy, and side effect. How: This returns the plain step object read by RemTouCom's own steObjArr below.


		bacBoo : false,                                                                               // What: Back Boolean. Why: This is the tour's very first step, so there is nothing to go back to. How: GuiTouCom hides its own "Back" button whenever this is false.
		cirBoo : true,                                                                                // What: Click-Is-Required Boolean. Why: The click itself is the thing being taught, not just a gate. How: GuiTouCom disables "Next" and only advances once the real target is clicked.
		priStr : 'Next',                                                                              // What: Primary String. Why: This step's own coach card needs a label for its main action button. How: GuiTouCom renders this as the button's own visible text.
		selStr : ':is([data-element-name-hook~="remAddBut"], [data-element-name-hook~="remAddSpa"])', // What: Selector String. Why: This step highlights the real "+" button that opens the add-reminder form. How: GuiTouCom spotlights whatever this selector matches.
		tabStr : 'today',                                                                             // What: Tab String. Why: GuiTouCom needs to know which app tab this step's own target lives on. How: This is read by GuiTouCom's own tab-sync effect.
		titStr : 'Create a Reminder',                                                                 // What: Title String. Why: This step's own coach card needs a heading naming what it does. How: GuiTouCom renders this as the step's own heading text.

		bodEle : <>The “+” button is always present on the Today page and will <b>open the interface for creating a reminder</b>. Go ahead and click the “+” button now.</>, // What: Body Element. Why: This step's own coach card needs a plain description of what the "+" button does. How: GuiTouCom renders this as the step's own descriptive paragraph, written as JSX so specific phrases can be bolded.

		runFun : () => { // What: Run Function. Why: The live sample's own prefill data needs staging onto the bus before the real click opens the form. How: This looks up the live sample task, falling back to ONB_TAS_ARR's own static template, then publishes the sample's ID as createdFromSample, its name, its repeat, and (when it has them) its days of the week onto the bus.


			const samTasObj = ( staAppObj.tasks || [] ).find( ( curTasObj ) => curTasObj.id === varCopObj.ideStr ) || ONB_TAS_ARR.find( ( curTasObj ) => curTasObj.id === varCopObj.ideStr )!; // What: Sample Task Object. Why: The Welcome Tour seeds the recurring sample with today's real weekday (see onboarding/welcome-tour.tsx's own Generate step), which the static ONB_TAS_ARR template does not know, so the live one must win whenever it exists. How: This reads the live sample off staAppObj.tasks first, falling back to ONB_TAS_ARR only when no live one exists yet. // What: Non-Null Note. Why: Every reminder tour's ID names a sample in ONB_TAS_ARR, so the fallback always finds it. How: The ! tells TypeScript the find returns its record.


			emlTouObj.set({ // What: Prefill Publish Call. Why: reminders-section.tsx's own staAddFun reads this to prefill the real add-reminder form. How: This builds the prefill shape from the resolved samTasObj above.


				prePayObj : { // What: Prefill Payload Object. Why: reminders-section.tsx's own staAddFun reads this nested shape directly as the real form's own prefill payload. How: This is built from samTasObj's own resolved fields below.


					createdFromSample : varCopObj.ideStr, // What: Created From Sample Field. Why: A future Replay needs to find and update this same reminder instead of creating a duplicate. How: This tags the prefill with the sample task's own ID.
					name              : samTasObj.name,   // What: Name Field. Why: The real form's own name input needs the sample's own name. How: This reads samTasObj.name straight through.
					repeat            : samTasObj.repeat, // What: Repeat Field. Why: The real form's own Repeat control needs the sample's own schedule kind. How: This reads samTasObj.repeat straight through.

					...( samTasObj.daysOfWeek ? { daysOfWeek : samTasObj.daysOfWeek } : {} ) // What: Days Of Week Spread. Why: Only a weekly sample actually has this field, and the real form should not receive an explicit undefined for the others. How: This spreads daysOfWeek in only when samTasObj itself has one.


				}


			});


		}


	};


};

// #endregion buiAddFun



// #region buiFreFun

/**
 * buiFreFun = Build Frequency Function
 *
 * @summary
 * Builds the recurring tour's own Step 4, highlighting whichever schedule
 * control the draft's repeat kind reveals below the Repeat pills (.remExtDiv,
 * the same container for every kind). Its title and body come from REP_COP_OBJ
 * for that kind, falling back to the weekly copy while the bus holds no
 * repeat kind yet.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param repValStr - Repeat Value String: {@link draRepStr}
 *
 * @returns A GuiTouCom step object for this tour's own steObjArr.
 *
 * @example
 * ```ts
 * buiFreFun(draRepStr) // => step object
 * ```
 *
*/

const buiFreFun = ( repValStr : string | null | undefined ) : TouSteTyp => { // What: Build Frequency Function. Why: Step 4 highlights whichever schedule control the recurring draft's own repeat kind reveals, with copy that tracks it. How: This looks up REP_COP_OBJ by repValStr, falling back to 'weekly' while the bus holds no repeat kind yet.


	const repCopObj = ( repValStr && REP_COP_OBJ[ repValStr ] ) || REP_COP_OBJ.weekly; // What: Repeat Copy Object. Why: The step's own titStr/bodEle below need this repeat kind's own copy. How: This looks up REP_COP_OBJ by repValStr, falling back to weekly.



	return { // What: Step Object Return. Why: GuiTouCom needs this step's own selector, copy, and flags. How: This returns the plain step object read by RemTouCom's own steObjArr below.


		bacBoo : true,                                                                          // What: Back Boolean. Why: The user should always be able to return to the previous, Repeat-pills step. How: GuiTouCom shows its own "Back" button whenever this is true.
		catBoo : true,                                                                          // What: Coach-At-Top Boolean. Why: A revealed schedule control (the monthly or yearly one especially) can be tall enough to rival a short mobile viewport's whole height. How: GuiTouCom skips its own reserve-space math for this step and gives it a precise initial scroll target instead.
		priStr : 'Next',                                                                        // What: Primary String. Why: This step's own coach card needs a label for its main action button. How: GuiTouCom renders this as the button's own visible text.
		resBoo : false,                                                                         // What: Resumable Boolean. Why: This step's own target only exists because the add-reminder form is already open, which a reload does not survive. How: GuiTouCom's own resume-persist effect never checkpoints a step whose resBoo is false.
		selStr : '[data-element-name-hook~="remAddDiv"] [data-element-name-hook~="remExtDiv"]', // What: Selector String. Why: This step highlights whichever schedule control the recurring draft's own repeat kind reveals below the Repeat pills. How: GuiTouCom spotlights whatever this selector matches.
		tabStr : 'today',                                                                       // What: Tab String. Why: GuiTouCom needs to know which app tab this step's own target lives on. How: This is read by GuiTouCom's own tab-sync effect.
		titStr : repCopObj.titStr,                                                              // What: Title String. Why: This step's own coach card needs a heading naming what this repeat kind's own control does. How: GuiTouCom renders repCopObj.titStr as the step's own heading text.

		bodEle : <>This option controls <b>{ repCopObj.leaStr }</b>{ repCopObj.taiStr } We’ve already made { repCopObj.pluBoo ? 'these selections' : 'this selection' } for you, but feel free to customize { repCopObj.pluBoo ? 'them' : 'it' } to whatever you’d prefer.</> // What: Body Element. Why: This step's own coach card needs a plain description of what this repeat kind's own control does. How: GuiTouCom renders this as the step's own descriptive paragraph, written as JSX so specific phrases can be bolded.


	};


};

// #endregion buiFreFun



// #region buiSubFun

/**
 * buiSubFun = Build Submit Function
 *
 * @summary
 * Both tours' closing step: the real "Add" button. cirBoo plus priStr:'Done'
 * together mean "Next" stays disabled and clicking the button itself both
 * saves the reminder and ends the tour (GuiTouCom's own finTouFun, not just an
 * advance, see onboarding/tour-runner.tsx's own priActFun). The recurring
 * varKeyStr gets one extra sentence about the recurrence date.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param varKeyStr - Variant Key String: Which tour variant this step is for,
 *                    'once' or 'recurring'.
 *
 * @returns A GuiTouCom step object for this tour's own steObjArr.
 *
 * @example
 * ```ts
 * buiSubFun('once') // => step object
 * ```
 *
*/

const buiSubFun = ( varKeyStr : string ) : TouSteTyp => ({ // What: Build Submit Function. Why: This builds both tours' shared closing step on the real "Add" button. How: This returns a step object whose body adds a recurrence-date note for the recurring varKeyStr.


	bacBoo : true,                                                                          // What: Back Boolean. Why: The user should always be able to return to the previous step. How: GuiTouCom shows its own "Back" button whenever this is true.
	cirBoo : true,                                                                          // What: Click-Is-Required Boolean. Why: The real click both saves the reminder and ends the tour, so the tour must not advance on its own before that click happens. How: GuiTouCom disables "Next" and only advances once the real target is clicked.
	priStr : 'Done',                                                                        // What: Primary String. Why: This is both tours' own last step, so its main action finishes the tour instead of advancing. How: GuiTouCom reads a 'Done' priStr as the signal to call onFinTouFun instead of moving to a next step.
	resBoo : false,                                                                         // What: Resumable Boolean. Why: This step's own target only exists because the add-reminder form is already open, which a reload does not survive. How: GuiTouCom's own resume-persist effect never checkpoints a step whose resBoo is false.
	selStr : '[data-element-name-hook~="remAddDiv"] [data-element-name-hook~="remSavBut"]', // What: Selector String. Why: This step highlights the real "Add" button that both saves the reminder and ends the tour. How: GuiTouCom spotlights whatever this selector matches.
	tabStr : 'today',                                                                       // What: Tab String. Why: GuiTouCom needs to know which app tab this step's own target lives on. How: This is read by GuiTouCom's own tab-sync effect.
	titStr : 'Add your new Reminder',                                                       // What: Title String. Why: This step's own coach card needs a heading naming what it does. How: GuiTouCom renders this as the step's own heading text.

	bodEle : varKeyStr === 'recurring' // What: Body Element. Why: The recurring varKeyStr needs an extra sentence about the recurrence date the one-time varKeyStr does not. How: This ternary adds that note to the shared instruction for the recurring varKeyStr.
		? <>{ ADD_INS_ELE } Note: if you selected a day other than today as the recurrence date, this item won’t show up in your todo list until it is due.</> // What: Recurring Body Branch. Why: A recurring reminder dated later than today will not show up until it is due. How: This adds a note saying so after the shared instruction.
		: ADD_INS_ELE // What: One-Time Body Branch. Why: A one-time reminder needs only the shared instruction. How: This renders the instruction alone.


});

// #endregion buiSubFun



// #region samIdeFun

/**
 * samIdeFun = Sample Identifier Function
 *
 * @summary
 * The ID of the sample reminder a mini-tour variant teaches with, read from
 * VAR_COP_OBJ so the pairing lives in one place. 'once' gives the one-time
 * sample's ID, and any other variant key gives the recurring one's.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param varKeyStr - Variant Key String: The tour variant, 'once' or
 *                    'recurring'.
 *
 * @returns The sample task ID paired with varKeyStr.
 *
 * @example
 * ```ts
 * samIdeFun('once') // => 'tk_ob_meds'
 * ```
 *
*/

const samIdeFun = ( varKeyStr : string ) : string => varKeyStr === 'once' ? VAR_COP_OBJ.once.ideStr : VAR_COP_OBJ.recurring.ideStr; // What: Sample Identifier Function. Why: A resumed tour needs the sample task its variant teaches with. How: This returns the once entry's ideStr for 'once' and the recurring entry's for every other key.

// #endregion samIdeFun



// #region varKeyFun

/**
 * varKeyFun = Variant Key Function
 *
 * @summary
 * The mini-tour variant a sample reminder belongs to, the reverse of
 * samIdeFun, read from VAR_COP_OBJ. The one-time sample's ID gives 'once',
 * and any other ID gives 'recurring'.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param samIdeStr - Sample Identifier String: The sample task ID a tour
 *                    runs against.
 *
 * @returns The tour variant key paired with samIdeStr.
 *
 * @example
 * ```ts
 * varKeyFun('tk_ob_trash') // => 'recurring'
 * ```
 *
*/

const varKeyFun = ( samIdeStr : string ) : string => samIdeStr === VAR_COP_OBJ.once.ideStr ? 'once' : 'recurring'; // What: Variant Key Function. Why: A tour started from a sample task needs the variant that sample belongs to. How: This returns 'once' when samIdeStr is the once entry's ideStr and 'recurring' otherwise.

// #endregion varKeyFun

// #endregion Helpers



// #region Components

type RtcProTyp = { actStoObj : ActStoTyp, onCloForFun : () => void, onCloTouFun : () => void, staAppObj : StaAppTyp, varKeyStr : string }; // What: Reminder-Tour-Component Props Type. Why: A reminder tour needs the app's actions and state, a way to close the real reminder form and itself, and which sample variant it teaches. How: This types RemTouCom's props.

// #region RemTouCom

/**
 * RemTouCom = Reminder Tour Component
 *
 * @summary
 * Renders whichever piece of one varKeyStr's own reminder mini-tour is
 * currently relevant: the intro modal, or the running GuiTouCom. Both variants
 * ('once' and 'recurring') share the same 2 opening steps (buiAddFun,
 * NAM_STE_OBJ) and the same closing step (buiSubFun), each built for its own
 * varKeyStr; only the recurring varKeyStr adds 2 extra steps in between
 * (REP_STE_OBJ, buiFreFun) for its own Repeat schedule.
 *
 * Every step stays on Today, so actIdeStr and selTabFun are hardcoded and
 * stubbed below rather than threaded all the way up; a step on another tab
 * would need them lifted the way WelTouCom (onboarding/welcome-tour.tsx) is.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj   - Action Store Object: {@link useAppStaFun}
 * @param props.onCloForFun - On Close Form Function: Closes the real
 *                            add-reminder form on Today, like its own
 *                            "Cancel" button would.
 * @param props.onCloTouFun - On Close Tour Function: Clears tab-today.tsx's
 *                            own minTouObj, ending this mount.
 * @param props.staAppObj   - State App Object: {@link useAppStaFun}
 * @param props.varKeyStr   - Variant Key String: Which sample reminder this
 *                            mounts for, 'once' or 'recurring'.
 *
 * @returns Either the intro modal (touPhaStr 'intro') or the running guided
 *          tour (touPhaStr 'tour'), depending on this varKeyStr's own phase.
 *
 * @example
 * ```tsx
 * RemTouCom({ actStoObj, onCloForFun, onCloTouFun, staAppObj, varKeyStr })
 * // => <RemTouCom />
 * ```
 *
*/

function RemTouCom ( { actStoObj, onCloForFun, onCloTouFun, staAppObj, varKeyStr } : RtcProTyp ) : React.JSX.Element {


	const varCopObj = VAR_COP_OBJ[ varKeyStr ];         // What: Variant Copy Object. Why: Both the intro modal and endStaFun below need this varKeyStr's own sample task ID, icon, title, and second paragraph. How: This looks up VAR_COP_OBJ by the varKeyStr prop.
	const touIdeStr = `${ REM_TOU_STR }${ varKeyStr }`; // What: Tour Identifier String. Why: The resume lookup and the running tour must name the same tour. How: This joins the 'reminder-' prefix and varKeyStr.

	const { draRepStr }                          = useEmlTouFun();                       // What: Draft Repeat String. Why: Only the recurring tour's own Step 4 actually depends on this, but the hook itself has to run unconditionally either way. How: This subscribes to the shared bus and reads its own draRepStr field, harmless to read up front even when unused.
	const { resTouObj, setTouPhaStr, touPhaStr } = useTouPhaFun( staAppObj, touIdeStr ); // What: Resume Tour Object. Why: A reload resumes an interrupted run on its saved checkpoint. How: This is the persisted tour matching this tour's ID, or null. // What: Tour Phase String And Setter. Why: This mini-tour shows either its intro modal or its running tour. How: These hold 'intro' or 'tour' and write it.



	// #region endStaFun

	/**
	 * endStaFun = End Status Function
	 *
	 * @summary
	 * Records how this mini-tour ended in the sample's own checklist entry,
	 * then calls onCloTouFun so tab-today.tsx unmounts the tour. It never
	 * touches the sample task itself.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param staValStr - Status Value String: How the tour ended, 'skipped',
	 *                    'finished', or 'cancelled'.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * endStaFun('cancelled') // => void
	 * ```
	 *
	*/

	const endStaFun = ( staValStr : CheStaTyp ) : void => { // What: End Status Function. Why: Every way of ending this tour records a status and closes the tour. How: This writes the checklist status, then calls onCloTouFun.


		actStoObj.setCarFun( varCopObj.ideStr, { status : staValStr } ); // What: Checklist Status Update Call. Why: The launcher card on Today reads this to know whether to keep showing itself. How: This updates this varKeyStr's own sample task's checklist entry to staValStr.

		onCloTouFun(); // What: On Close Call. Why: tab-today.tsx's own minTouObj must be cleared however this tour ends. How: This calls the onCloTouFun prop passed down from tab-today.tsx.


	};

	// #endregion endStaFun



	// #region cloTouFun

	/**
	 * cloTouFun = Close Tour Function
	 *
	 * @summary
	 * Ends this reminder mini-tour however it ends after the intro modal,
	 * recording how in the sample's own checklist entry. It clears the prefill
	 * this tour published on the shared bus, updates this varKeyStr's own
	 * launcher card status, then calls onCloTouFun so tab-today.tsx unmounts
	 * the tour. It never touches the sample task itself.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param staValStr - Status Value String: How the tour ended, 'skipped'
	 *                    (the coach card's "Skip" or the not-found watchdog)
	 *                    or 'finished'.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * cloTouFun('finished') // => void
	 * ```
	 *
	*/

	const cloTouFun = ( staValStr : CheStaTyp ) : void => { // What: Close Tour Function. Why: This ends the tour by clearing the shared bus's prefill and recording how it ended in the checklist. How: This clears the bus prefill, then records staValStr and closes the tour through endStaFun.


		emlTouObj.set( { prePayObj : null } ); // What: Prefill Clear Call. Why: A stale prefill left over from Step 1 must not leak into whatever the add-reminder form shows next. How: This clears the shared bus's own prePayObj field.

		endStaFun( staValStr ); // What: End Status Call. Why: The checklist and the tour's unmounting follow how the tour ended. How: This records staValStr and closes the tour.


	};

	// #endregion cloTouFun



	if ( touPhaStr === 'intro' ) { // What: Intro Phase Check. Why: The intro modal shows before the spotlight steps, unless a reload resumed the tour into them. How: This returns IntModCom below whenever touPhaStr is 'intro'.


		const intIcoEle = ( // What: Intro Icon Element. Why: The intro modal's own icon matches this varKeyStr. How: This renders varCopObj's own icon at the p05 rhythm step, passed as IntModCom's own icoTopEle prop below.


			<IcoSvgCom
				icoNamStr={ varCopObj.icoStr }
				sizSteStr='p05' // Vertical Rhythm Base Plus 5 ~= 59.447px
			/> // What: Icon SVG Component. Why: This is the glyph identifying which kind of reminder this tour creates. How: This renders varCopObj.icoStr's own icon.


		);



		return (


			<IntModCom
				icoTopEle={ intIcoEle }
				parEleArr={ [ FIR_PAR_ELE, varCopObj.bodStr ] }
				pilLabArr={ [ 'reminders', 'one-time', 'recurring' ] }
				titHeaStr={ varCopObj.titStr }

				onBegTouFun={ () => setTouPhaStr( 'tour' ) }
				onSkiTouFun={ () => { // What: On Skip Tour Function. Why: This mirrors the launcher card's own X button, marking the card cancelled without touching the underlying sample reminder. How: This never sets the prefill at this point, so there is nothing to clear.


					endStaFun( 'cancelled' ); // What: Cancel Status Call. Why: Skipping the intro modal still needs the launcher card to stop showing itself. How: This records 'cancelled' and closes the tour.


				} }
			/> // What: Intro Modal Component. Why: This is this varKeyStr's own opening screen, shown before the spotlight steps unless a reload resumes the tour. How: This is passed the icon element built above, the shared first paragraph and this varKeyStr's own second one, the pill labels, this varKeyStr's own title, and the onBegTouFun and onSkiTouFun handlers.


		);


	}



	const steObjArr = varKeyStr === 'recurring' // What: Step Object Array. Why: The recurring varKeyStr has 2 extra steps (the Repeat pills and the schedule-detail step) the one-time varKeyStr skips entirely. How: This ternary picks between the 2 full step lists, both starting with buiAddFun and NAM_STE_OBJ and ending with buiSubFun.
		? [ buiAddFun( varKeyStr, staAppObj ), NAM_STE_OBJ, REP_STE_OBJ, buiFreFun( draRepStr ), buiSubFun( varKeyStr ) ] // What: Recurring Steps Branch. Why: A recurring reminder also needs its Repeat pills and schedule control taught. How: This lists all 5 steps.
		: [ buiAddFun( varKeyStr, staAppObj ), NAM_STE_OBJ, buiSubFun( varKeyStr ) ];                                     // What: One-Time Steps Branch. Why: A one-time reminder has no schedule to set. How: This lists only the shared 3 steps.



	return (


		<GuiTouCom
			actIdeStr='today'
			actStoObj={ actStoObj }
			resSteNum={ resTouObj ? resTouObj.step : 0 } // What: Resume Step Number. Why: A tour a reload interrupted should reopen on its own checkpoint step. How: This passes resTouObj's own step when there is one, otherwise 0.
			selTabFun={ () => {} } // What: Select Tab Function. Why: Every step of this tour stays on Today, so there is never a tab to switch to. How: This passes a no-op in place of the app-wide selTabFun, which this mount never receives.
			steObjArr={ steObjArr }
			touIdeStr={ touIdeStr }

			onBacTouFun={ ( tarSteNum ) => { if ( tarSteNum === 0 ) onCloForFun(); } } // What: On Back Tour Function. Why: "Back" to Step 1 re-highlights the "+" button, which toggles the add form open or closed. How: Closing it here keeps Step 1's own click meaning "open the form", instead of closing an already-open one.
			onFinTouFun={ () => cloTouFun( 'finished' ) } // What: On Finish Tour Function. Why: This only fires from buiSubFun's own cirBoo, after the real click that saves the reminder has already reached the button's own handler. How: This deliberately does not touch the form, since closing it here would discard the save instead of letting it happen.
			onSkiTouFun={ () => { // What: On Skip Tour Function. Why: "Skip" discards the in-progress form like its own "Cancel" button would. How: onCloForFun is a no-op if the form is not even open, for example "Skip" from Step 1.


				onCloForFun(); // What: Close Reminder Form Call. Why: A half-created reminder should not survive behind the scenes just because the user backed out via the tour instead of the form itself. How: This closes the add-reminder form like its own "Cancel" button would.

				cloTouFun( 'skipped' ); // What: Close Tour Call. Why: This funnels "Skip" through the same cleanup the tour's finish uses. How: This clears the bus prefill, updates the checklist to 'skipped', and calls onCloTouFun.


			} }
		/> // What: Guided Tour Component. Why: This is the actual running spotlight walkthrough for this varKeyStr, mounted once its own intro modal has been accepted or resumed into. How: This is passed this varKeyStr's own touIdeStr, steObjArr, and the resume/lifecycle plumbing above.


	);


}

// #endregion RemTouCom

// #endregion Components



// #region Exports

export { RemTouCom, samIdeFun, varKeyFun }; // What: Named Exports. Why: The Reminders section's guided tour and the sample pairing helpers are this file's public bindings. How: This exports RemTouCom, samIdeFun, and varKeyFun; every other binding in this file is internal-only.

// #endregion Exports


