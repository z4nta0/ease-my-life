


// #region Imports

import cssModObj from './account-section.module.css'; // What: CSS Module Object. Why: AccSecCom's own styles live in its module. How: Each className reads its class from this object.
import React     from 'react';                        // What: React. Why: The section keeps its own form state. How: This is used directly (React.useState).


import { annStaFun   } from '../../ui/announce.ts';      // What: Announce Status Function. Why: A sign-in or sign-out needs to tell screen reader users the account changed. How: This is called once the signed-in state flips.
import { ButBasCom   } from '../../ui/button.tsx';       // What: Button Base Component. Why: Every action here is a shared button. How: This renders them.
import { CarSurCom   } from '../../ui/card-surface.tsx'; // What: Card Surface Component. Why: The section's rows sit on a card like every other section's. How: This wraps them.
import { FadLabCom   } from '../../ui/fade-label.tsx';   // What: Fade Label Component. Why: Buttons whose words change cross-fade them. How: This is rendered as such a button's label.
import { locTimFun   } from '../../utils/date.ts';       // What: Locale Time Function. Why: A time of day reads the same everywhere it's shown. How: This formats the Date shown.
import { neaUsaFun   } from '../../ui/focus-handoff.ts'; // What: Nearest Usable Function. Why: A choice button that unmounts must hand focus to a control that still works. How: This finds the control nearest the choice row.
import { pagFocFun   } from '../../ui/focus-handoff.ts'; // What: Page Focus Function. Why: A finished sign-in must not take focus from a visitor working elsewhere. How: This checks focus rests on no control.
import { SYN_PRI_STR } from '../../constants.ts';        // What: Sync Price String. Why: The upgrade row names its price. How: This is the one-time price.


import type { AccSynTyp } from '../../state/sync-run.ts'; // What: Account Sync Type. Why: The section shows and acts on the account and its sync. How: This types its prop.

// #endregion Imports



/**
 * account-section.tsx = Account Section
 *
 * @summary
 * The Settings tab's Account section. Signed out, it offers Google sign-in and
 * an emailed sign-in link, with a box to paste the link into, for a link that
 * opened in a browser instead of the app. A link opened where it wasn't
 * requested asks for the address it was sent to. Signed in, it names the
 * account and offers sign-out, then either the paid sync upgrade or, once
 * bought, how sync is going and a "Sync now" button. A device's first sync
 * onto an account that already holds data asks which copy to keep. Failures
 * are announced through an alert region, and sign-in, link-sent, and purchase
 * news through a status region, both in the page from the first render. The
 * alert region is empty until a failure, while the status region already holds
 * its sentence when the section opens signed in.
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

// #region synTexFun

/**
 * synTexFun = Sync Text Function
 *
 * @summary
 * Turns the sync status into the sentence the section shows. Being offline
 * reads as normal, since changes stay safe on the device and sync later.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param accSynObj - Account Sync Object: {@link useSynRunFun}'s result.
 *
 * @returns The sentence.
 *
 * @example
 * ```ts
 * synTexFun(accSynObj) // => 'Synced at 3:42 PM.'
 * ```
 *
*/

function synTexFun ( accSynObj : AccSynTyp ) : string {


	const lasTimStr = accSynObj.synLasNum ? locTimFun( new Date( accSynObj.synLasNum ) ) : ''; // What: Last Time String. Why: A finished sync says when. How: This formats the last sync's time of day.



	if ( accSynObj.synStaStr === 'syncing' ) return 'Syncing…'; // What: Syncing Return. Why: A sync is running. How: This says so.



	if ( accSynObj.synStaStr === 'synced' && lasTimStr ) return `Synced at ${ lasTimStr }.`; // What: Synced Return. Why: The last sync finished. How: This says when.



	if ( accSynObj.synStaStr === 'synced' ) return 'Syncing…'; // What: Untimed Synced Return. Why: A first sync that found the cloud busy has no time to show while its retry waits. How: This says the sync is still under way.



	if ( accSynObj.synStaStr === 'offline' ) return 'You’re offline. Changes are saved on this device and will sync when you’re back online.'; // What: Offline Return. Why: Being offline loses nothing. How: This reassures.



	if ( accSynObj.synStaStr === 'error' ) return 'The last sync didn’t finish. It will try again the next time something changes, or you can sync now.'; // What: Error Return. Why: A failed sync retries. How: This explains when.



	if ( accSynObj.synStaStr === 'newer' ) return 'Your account was last synced by a newer version of Ease My Life. Reload the app to update it, and sync will continue.'; // What: Newer Return. Why: An older app can't merge a newer copy. How: This says how to update.



	return 'Waiting to sync.'; // What: Waiting Return. Why: Nothing has synced yet this session. How: This says so.


}

// #endregion synTexFun

// #endregion Helpers



// #region Components

type AocProTyp = { butKinStr : 'primary' | 'secondary', butLabStr : string, 'data-element-name-hook' : string, fieAutStr? : string, fieHooStr? : string, fieIdeStr : string, fieKeyStr? : string, fieTypStr : 'email' | 'url', fieValStr : string, forClaStr : string, inpClaStr : string, inpPlaStr : string, labTexStr : string, onChaFieFun : ( chaValStr : string ) => void, onSubForFun : ( subEveObj : React.FormEvent ) => void, spaFadBoo? : boolean, spaIdeStr : string, spaTexStr : string }; // What: Account-Form-Component Props Type. Why: Each sign-in form names itself, describes its field, and holds a field and a button. How: This types AccForCom's props, named Aoc since Afc already belongs to another component.

// #region AccForCom

/**
 * AccForCom = Account Form Component
 *
 * @summary
 * Renders one of the Account section's sign-in forms: a name label, a
 * sentence that describes the field, and the field beside its submit button,
 * which wraps under the field at about 550px wide and below, and briefly at
 * about 770px, for the longest button label.
 * The three forms (finishing a link that waits for its address, emailing a
 * link, and pasting a link) take their IDs, class names, text, button, field
 * attributes, value, and handlers as props.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.butKinStr              - Button Kind String: The submit
 *                                       button's look.
 * @param props.butLabStr              - Button Label String: The submit
 *                                       button's text.
 * @param props.data-element-name-hook - Data Element Name Hook: The form's
 *                                       identity hook, forwarded onto it.
 * @param props.fieAutStr              - Field Autocomplete String: The
 *                                       field's autocomplete value, left off
 *                                       when not given.
 * @param props.fieHooStr              - Field Hook String: The field's
 *                                       identity hook, left off when not
 *                                       given.
 * @param props.fieIdeStr              - Field Identifier String: The field's
 *                                       ID, which the label points at.
 * @param props.fieKeyStr              - Field Key String: A key that
 *                                       remounts the sentence when it
 *                                       changes, left off when not given.
 * @param props.fieTypStr              - Field Type String: The field's input
 *                                       type.
 * @param props.fieValStr              - Field Value String: The field's
 *                                       current text.
 * @param props.forClaStr              - Form Class String: The form's own
 *                                       class.
 * @param props.inpClaStr              - Input Class String: The field's own
 *                                       class.
 * @param props.inpPlaStr              - Input Placeholder String: The
 *                                       field's placeholder.
 * @param props.labTexStr              - Label Text String: The form's name.
 * @param props.onChaFieFun            - On Change Field Function: Called with
 *                                       the field's text as it changes.
 * @param props.onSubForFun            - On Submit Form Function: Called when
 *                                       the form is submitted.
 * @param props.spaFadBoo              - Span Fade Boolean: Whether the
 *                                       sentence fades in as it changes.
 *                                       Defaults to false.
 * @param props.spaIdeStr              - Span Identifier String: The
 *                                       sentence's ID, which the field
 *                                       points at.
 * @param props.spaTexStr              - Span Text String: The sentence
 *                                       describing the field.
 *
 * @returns The sign-in form.
 *
 * @example
 * ```tsx
 * AccForCom({ butKinStr, butLabStr, ... }) // => <AccForCom />
 * ```
 *
*/

function AccForCom ( { butKinStr, butLabStr, 'data-element-name-hook' : hooNamStr, fieAutStr, fieHooStr, fieIdeStr, fieKeyStr, fieTypStr, fieValStr, forClaStr, inpClaStr, inpPlaStr, labTexStr, onChaFieFun, onSubForFun, spaFadBoo = false, spaIdeStr, spaTexStr } : AocProTyp ) : React.JSX.Element {


	return (


		<form
			className={ forClaStr }

			data-element-name-hook={ hooNamStr }

			onSubmit={ onSubForFun }
		>{ /* What: Account Form Element. Why: Each sign-in way is a form of its own. How: This holds the name, the sentence, and the field with its button. Its data-element-name-hook is read by the test suites. */ }


			<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's name, description, and field stack together. How: This wraps them. */ }


				<label
					className={ cssModObj.setNamLab }

					htmlFor={ fieIdeStr }
				>{ labTexStr }</label>{ /* What: Settings Name Label Element. Why: The field needs a short name of its own. How: This renders labTexStr. */ }

				<span
					key={ fieKeyStr } // What: Sentence Key. Why: A sentence that fades in must replay as it changes. How: A new key remounts the span, replaying its fade, and no key is given for a sentence that never changes.

					id={ spaIdeStr }

					className={ spaFadBoo ? ` ${ cssModObj.setSubSpa }   ${ cssModObj.setSubSpaFade } ` : cssModObj.setSubSpa } // What: Sentence Class. Why: Only a sentence that changes fades in. How: This adds the fade class while spaFadBoo is true.
				>{ spaTexStr }</span>{ /* What: Settings Sub Span Element. Why: The form explains itself, and the field is described by it. How: This renders spaTexStr. */ }



				<div className={ cssModObj.accFieDiv }>{ /* What: Account Field Div Element. Why: A field and its button belong on one line, so the button lines up with the field rather than with the whole row. How: This holds them side by side, wrapping the button under the field at about 550px wide and below, and briefly at about 770px, for the longest button label. */ }


					<input
						id={ fieIdeStr }

						className={ inpClaStr }

						data-element-name-hook={ fieHooStr }

						autoComplete={ fieAutStr }
						placeholder={ inpPlaStr }
						required
						type={ fieTypStr }
						value={ fieValStr }

						aria-describedby={ spaIdeStr }

						onChange={ ( chaEveObj ) => onChaFieFun( chaEveObj.target.value ) }
					/>{ /* What: Account Input Element. Why: The form needs its one field. How: This holds fieValStr and reports each change. Its data-element-name-hook is read by the test suites where one is given. */ }



					<ButBasCom
						kinValStr={ butKinStr }
						sizValStr='sm'
						type='submit'
					>{ /* What: Button Base Component. Why: The form needs its action. How: This submits it. */ }


						<FadLabCom labTexStr={ butLabStr } />{ /* What: Fade Label Component. Why: The label cross-fades when a form's button takes new words. How: This shows butLabStr, fading in whenever it changes. */ }


					</ButBasCom>


				</div>


			</div>


		</form>


	);


}

// #endregion AccForCom



type AscProTyp = { accSynObj : AccSynTyp }; // What: Account-Section-Component Props Type. Why: The section needs the account and its sync. How: This types AccSecCom's one prop.

// #region AccSecCom

/**
 * AccSecCom = Account Section Component
 *
 * @summary
 * Renders the Account section's intro, its card of rows for the current
 * account state (see the file summary), and its two announcement regions. A
 * button row's text sits beside its button, or above it when the app is 500px
 * wide or less, except the first-sync choice row, which always stacks its text
 * above its two buttons. A sign-in form's text sits above its field at every
 * width.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.accSynObj - Account Sync Object: {@link useSynRunFun}'s
 *                          result.
 *
 * @returns The section's intro, card, and announcement regions.
 *
 * @example
 * ```tsx
 * AccSecCom({ accSynObj }) // => <AccSecCom />
 * ```
 *
*/

function AccSecCom ( { accSynObj } : AscProTyp ) : React.JSX.Element {


	// #region Form State

	const [ emaAdrStr, setEmaAdrStr ] = React.useState( '' );    // What: Email Address String And Setter. Why: The email field is controlled. How: This holds its text.
	const [ buyActBoo, setBuyActBoo ] = React.useState( false ); // What: Buy Active Boolean And Setter. Why: The "Unlock sync" button waits while the checkout opens. How: This is true from the click until the checkout opens or fails.
	const [ linSenStr, setLinSenStr ] = React.useState( '' );    // What: Link Sent String And Setter. Why: After sending, the section says where the link went. How: This holds that address.
	const [ pasUrlStr, setPasUrlStr ] = React.useState( '' );    // What: Pasted URL String And Setter. Why: The paste field is controlled. How: This holds its text.

	const linSenRef = React.useRef( '' );  // What: Link Sent Reference. Why: A send that resolves later must compare against the address confirmed now, not the one its render saw. How: This mirrors linSenStr, set whenever a sent address is kept.
	const accUsrObj = accSynObj.accUsrObj; // What: Account User Object. Why: Most rows depend on who is signed in. How: This reads the account.

	// #endregion Form State



	// #region Form Actions

	const senLinFun = ( subEveObj : React.FormEvent ) => { // What: Send Link Function. Why: The email form sends a sign-in link. How: This stops the page reload, sends the link, and remembers where it went once it's sent.


		subEveObj.preventDefault(); // What: Submit Prevent Call. Why: The form must not reload the page. How: This cancels the default submit.



		if ( !emaAdrStr.trim() ) return; // What: Empty Address Guard. Why: There's nowhere to send a link. How: This returns.



		const senAdrStr = emaAdrStr.trim(); // What: Sent Address String. Why: The confirmation names the address as sent, even if the field changes meanwhile. How: This keeps it.


		void accSynObj.senLinFun( senAdrStr ).then( ( senOkaBoo ) => { // What: Link Send Call. Why: The section confirms only a link that went out. How: This sends it and keeps the address once it's sent.


			if ( !senOkaBoo ) return; // What: Unsent Guard. Why: A link that didn't go out is confirmed nowhere. How: This returns.



			const repSenBoo = linSenRef.current === senAdrStr; // What: Repeat Send Boolean. Why: A repeat send to the confirmed address leaves the status paragraph's text unchanged, so it announces nothing. How: This is true when the address equals the one already confirmed.


			linSenRef.current = senAdrStr; // What: Sent Address Reference Write. Why: The next send compares against this address. How: This stores it.


			setLinSenStr( senAdrStr ); // What: Link Sent Set Call. Why: The section says where the link went. How: This keeps the address.



			if ( repSenBoo ) annStaFun( `Sign-in link sent to ${ senAdrStr }.` ); // What: Repeat Send Announce Call. Why: A repeat send must still reach screen reader users. How: This announces the same sentence the status paragraph shows, only for a repeat.


		} );


	};



	const finPasFun = ( subEveObj : React.FormEvent ) => { // What: Finish Paste Function. Why: The paste form finishes a sign-in with a link copied from the email. How: This stops the page reload and finishes with the address the link was sent to.


		subEveObj.preventDefault(); // What: Submit Prevent Call. Why: The form must not reload the page. How: This cancels the default submit.



		if ( pasUrlStr.trim() ) accSynObj.finLinFun( linSenStr || emaAdrStr, pasUrlStr.trim() ); // What: Paste Finish Call. Why: The pasted link signs in the address it was sent to. How: This finishes it.


	};



	const finNeeFun = ( subEveObj : React.FormEvent ) => { // What: Finish Needed Function. Why: A link opened where it wasn't requested needs its address. How: This stops the page reload and finishes with the typed address.


		subEveObj.preventDefault(); // What: Submit Prevent Call. Why: The form must not reload the page. How: This cancels the default submit.



		if ( emaAdrStr.trim() ) accSynObj.finLinFun( emaAdrStr ); // What: Needed Finish Call. Why: The waiting link signs in this address. How: This finishes it.


	};

	// #endregion Form Actions



	// #region Account Change Focus

	const hasUsrBoo = !!accUsrObj;                                                    // What: Has User Boolean. Why: The focus effect below only cares whether someone is signed in, not who. How: This coerces the account to a boolean.
	const preUsrRef = React.useRef( { accLoaBoo : accSynObj.accLoaBoo, hasUsrBoo } ); // What: Previous User Reference. Why: The effect below must tell a real sign-in or sign-out from the first load of the account. How: This holds the loading and signed-in values the last run saw.


	React.useEffect( () => { // What: Account Change Focus Effect. Why: Signing in or out swaps the signed-out rows for the signed-in ones, and the focused control goes with them, so focus must land on what replaces it instead of falling to the page. How: This announces the change, then focuses the replacing rows' first control when focus had fallen to the page.


		const preValObj = preUsrRef.current; // What: Previous Values Object. Why: This run compares the current values with the last run's. How: This reads the reference before it is updated.


		preUsrRef.current = { accLoaBoo : accSynObj.accLoaBoo, hasUsrBoo }; // What: Previous Values Update. Why: The next run needs this run's values. How: This stores them.



		const curLoaBoo = accSynObj.accLoaBoo;               // What: Current Loading Boolean. Why: A run while the account loads isn't a sign-in or sign-out. How: This reads the account's loading flag.
		const preLoaBoo = preValObj.accLoaBoo;               // What: Previous Loading Boolean. Why: The first load of the account isn't a sign-in. How: This reads the last run's loading flag.
		const samUsrBoo = preValObj.hasUsrBoo === hasUsrBoo; // What: Same User Boolean. Why: A run where nobody signed in or out changes nothing. How: This compares the last run's signed-in flag with this one's.

		const noChaBoo = curLoaBoo || preLoaBoo || samUsrBoo; // What: No Change Boolean. Why: Any of the three means the account rows were not swapped. How: This combines them.


		if ( noChaBoo ) return; // What: No Change Guard. Why: Loading the account at launch, or any run where nobody signed in or out, moves nothing. How: This returns unless the account just changed after loading finished.



		annStaFun( hasUsrBoo ? 'Signed in.' : 'Signed out.' ); // What: Account Change Announce Call. Why: A screen-reader user needs to hear the account changed, since the rows were replaced. How: This announces a fixed message for the new state.



		if ( !pagFocFun() ) return; // What: Focus Kept Guard. Why: A visitor working elsewhere, such as when another tab finishes the sign-in, shouldn't have focus taken. How: This returns unless focus fell to the page when the replaced control left.



		document.querySelector< HTMLElement >( hasUsrBoo ? '[data-element-name-hook~="accOutBut"]' : '[data-element-name-hook~="accGooBut"]' )?.focus(); // What: Replacement Focus Call. Why: The first control of the replacing rows is where the visitor continues. How: This focuses "Sign out" once signed in, or "Sign in with Google" once signed out, found by their hooks.


	}, [ accSynObj.accLoaBoo, hasUsrBoo ] ); // What: Effect Dependency Array. Why: This effect must check again whenever the account finishes loading or someone signs in or out. How: accLoaBoo and hasUsrBoo are the two values it compares.

	// #endregion Account Change Focus



	// #region Choice Question Announcement

	const preStaRef = React.useRef( accSynObj.synStaStr ); // What: Previous Status Reference. Why: The question is announced only when the choice row appears, not when the section mounts with it showing. How: This holds the sync status the last run saw.


	React.useEffect( () => { // What: Choice Question Effect. Why: A sign-in or first sync that stops to ask which data to keep would otherwise leave a screen reader user hearing only "Signed in.". How: This announces the choice row's question once the status turns to `choose`.


		const preStaStr = preStaRef.current; // What: Previous Status String. Why: A run with the row already showing isn't an arrival. How: This reads the reference before it is updated.


		preStaRef.current = accSynObj.synStaStr; // What: Previous Status Update. Why: The next run needs this run's status. How: This stores it.


		if ( accSynObj.synStaStr !== 'choose' || preStaStr === 'choose' ) return; // What: No Arrival Guard. Why: Only the row's arrival is news. How: This returns unless the status just turned to `choose`.



		annStaFun( 'Which data should this account keep?' ); // What: Question Announce Call. Why: Sync waits on this answer. How: This announces the row's own question.


	}, [ accSynObj.synStaStr ] ); // What: Effect Dependency Array. Why: This effect must check again whenever the sync status changes. How: synStaStr is the value it compares.

	// #endregion Choice Question Announcement



	// #region Button Result Handoff

	const buyButRef = React.useRef< HTMLButtonElement | null >( null );                                 // What: Buy Button Reference. Why: "Unlock sync" must get focus back once it re-enables. How: This is attached to that button.
	const buyFocRef = React.useRef( false );                                                            // What: Buy Focus Reference. Why: Only a press that held focus gives it back. How: This holds whether "Unlock sync" held focus when pressed.
	const nowButRef = React.useRef< HTMLButtonElement | null >( null );                                 // What: Now Button Reference. Why: "Sync now" must get focus back once it re-enables. How: This is attached to that button.
	const nowPenRef = React.useRef< { focBoo : boolean, seeBoo : boolean } | null >( null );            // What: Now Pending Reference. Why: The result is announced only for a sync a person asked for, not for each background one. How: This holds whether "Sync now" held focus when pressed and whether the run has been seen, or null when none was asked for.
	const choFocRef = React.useRef< { falEle : HTMLElement | null, movBoo : boolean } | null >( null ); // What: Choice Focus Reference. Why: The first-sync choice row unmounts once a choice is made, and a press that held focus must hand it on. How: This holds the nearest usable control outside the row and whether focus has been moved to that stand-in, or null when no press held focus.


	const buySynFun = () => { // What: Buy Sync Function. Why: The "Unlock sync" button starts the purchase. How: This marks the button busy and starts the checkout, clearing the mark if it fails to open.


		buyFocRef.current = document.activeElement === buyButRef.current; // What: Buy Focus Record. Why: The button disables while the checkout opens, which drops focus, so a press that held it must give it back. How: This records whether the button held focus when pressed.


		setBuyActBoo( true ); // What: Busy Mark. Why: A second click mustn't open a second checkout. How: This disables the button.

		void accSynObj.buySynFun().finally( () => setBuyActBoo( false ) ); // What: Checkout Start Call. Why: The checkout opens on Polar's page, or fails with a message. How: This starts it and clears the mark once it settles.


	};



	const nowSynFun = () => { // What: Now Sync Function. Why: "Sync now" starts a sync a person asked for, whose result must be announced and whose button must get focus back. How: This records the press, then runs the sync.


		nowPenRef.current = { focBoo : document.activeElement === nowButRef.current, seeBoo : false }; // What: Press Record. Why: The effect below needs to know a sync was asked for and whether the button held focus. How: This stores both.


		accSynObj.synNowFun(); // What: Sync Call. Why: The press syncs at once. How: This runs one.


	};



	// #region choCliFun

	/**
	 * choCliFun = Choice Click Function
	 *
	 * @summary
	 * Builds the click handler for a first-sync choice button. The handler
	 * records where focus can land outside the choice row, when the pressed
	 * button held focus, marks a sync result as waited for, and runs
	 * choRunFun.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param choRunFun - Choice Run Function: Runs the first sync the chosen
	 *                    way.
	 *
	 * @returns The button's click handler.
	 *
	 * @example
	 * ```ts
	 * choCliFun(accSynObj.choAccFun) // => click handler
	 * ```
	 *
	*/

	const choCliFun = ( choRunFun : () => void ) => ( cliEveObj : React.MouseEvent< HTMLButtonElement > ) => { // What: Choice Click Function. Why: A first-sync choice removes its own row, so a press that held focus must record where focus can land. How: This records the nearest usable control outside the row when the pressed button held focus and marks a sync result as waited for, then runs the choice.


		const rowCurEle = cliEveObj.currentTarget.parentElement; // What: Row Current Element. Why: The nearest control must lie outside the row, which unmounts. How: This reads the div holding both choices.

		let falCurEle : HTMLElement | null = neaUsaFun( cliEveObj.currentTarget ); // What: Fallback Current Element. Why: Focus needs a landing place when "Sync now" is disabled or missing. How: This starts with the control nearest the pressed button.


		if ( falCurEle && rowCurEle?.contains( falCurEle ) ) falCurEle = neaUsaFun( falCurEle ); // What: Outside Row Branch. Why: The other choice unmounts too, so it can't be the landing place. How: This looks again from the other choice, which gives the control after the row.



		if ( falCurEle && rowCurEle?.contains( falCurEle ) ) falCurEle = null; // What: Outside Row Guard. Why: A control still inside the row would unmount. How: This drops it.



		choFocRef.current = document.activeElement === cliEveObj.currentTarget ? { falEle : falCurEle, movBoo : false } : null; // What: Choice Focus Record. Why: Only a press that held focus hands it on. How: This stores the fallback when the button held focus, else null.

		nowPenRef.current = { focBoo : false, seeBoo : false }; // What: Sync Press Record. Why: The choice starts a sync a person asked for, whose result has to be announced, while focus is handed on by the choice's own effect. How: This marks a result as waited for.


		choRunFun(); // What: Choice Run Call. Why: The press still makes its choice. How: This runs the first sync the chosen way.


	};

	// #endregion choCliFun



	React.useEffect( () => { // What: Buy Focus Effect. Why: "Unlock sync" disables while the checkout opens, and a press that held focus must find it back on the button. How: This focuses the button once it re-enables.


		if ( buyActBoo || !buyFocRef.current ) return; // What: Not Ready Guard. Why: Only a finished press that held focus hands it back. How: This returns while the checkout is opening or when focus was elsewhere.



		buyFocRef.current = false; // What: Focus Record Clear. Why: One press hands focus back once. How: This clears the record.


		buyButRef.current?.focus( { preventScroll : true } ); // What: Button Focus Call. Why: The button re-enabled and the person was on it. How: This focuses it.


	}, [ buyActBoo ] ); // What: Effect Dependency Array. Why: This effect must check again when the checkout finishes opening. How: buyActBoo changes when the button disables and re-enables.



	React.useEffect( () => { // What: Sync Result Effect. Why: A sync a person asked for ends in a sentence that screen readers must hear, or in the first-sync question, and focus must not be lost. How: This announces the sentence and focuses "Sync now" once the run ends, or focuses the first choice when the run ends asking.


		const penReqObj = nowPenRef.current; // What: Pending Request Object. Why: The effect only acts on a sync a person asked for. How: This reads the record.


		if ( !penReqObj ) return; // What: No Request Guard. Why: Background syncs announce nothing. How: This returns.



		if ( accSynObj.synStaStr === 'choose' && penReqObj.seeBoo ) { // What: Choice Result Branch. Why: A retried first sync can end by asking which data to keep, which the question's own announcement covers, and "Sync now" unmounts. How: This clears the record, announces nothing, and hands a held focus to the first choice.


			nowPenRef.current = null; // What: Request Clear. Why: One press is handled once. How: This clears the record.


			if ( penReqObj.focBoo ) document.querySelector< HTMLElement >( '[data-element-name-hook~="accChoBut"]' )?.focus( { preventScroll : true } ); // What: Choice Button Focus Call. Why: "Sync now" left the page while it held focus. How: This focuses the first choice, found by its hook.



			return; // What: Choice Return. Why: There is no result to announce yet. How: This ends the effect.


		}



		if ( accSynObj.synStaStr === 'syncing' ) { penReqObj.seeBoo = true; return; } // What: Run Seen Branch. Why: The result comes once the run that was asked for has been seen ending. How: This marks the run seen and waits.



		if ( !penReqObj.seeBoo ) return; // What: Not Started Guard. Why: A status from before the press isn't the result. How: This returns until the run has started.



		nowPenRef.current = null; // What: Request Clear. Why: One press is announced once. How: This clears the record.


		annStaFun( synTexFun( accSynObj ) ); // What: Result Announce Call. Why: The sentence that follows the press must reach screen readers. How: This announces the status sentence.



		if ( penReqObj.focBoo ) nowButRef.current?.focus( { preventScroll : true } ); // What: Button Focus Call. Why: The button disabled while syncing, so focus must come back to it. How: This focuses it when it held focus at the press.


	}, [ accSynObj ] ); // What: Effect Dependency Array. Why: This effect must run for each status change. How: accSynObj holds the status and the sync time.



	React.useEffect( () => { // What: Choice Focus Effect. Why: The choice row unmounts once sync leaves `choose`, and focus would fall to the page. How: This focuses "Sync now" once it is usable, else the nearest control outside the row, and moves from that control to "Sync now" when the sync ends.


		const focRcdObj = choFocRef.current; // What: Focus Record Object. Why: The effect only acts after a press that held focus. How: This reads the record.


		if ( !focRcdObj || accSynObj.synStaStr === 'choose' ) return; // What: Not Ready Guard. Why: The row is still showing, or no press held focus. How: This returns until the row is gone.



		const nowCurEle = nowButRef.current; // What: Now Current Element. Why: "Sync now" is the control that takes the row's place. How: This reads the button, null while it is unmounted.


		if ( nowCurEle && !nowCurEle.disabled ) { // What: Now Usable Branch. Why: "Sync now" can take focus once its sync ends. How: This clears the record, then focuses it unless focus has moved elsewhere.


			choFocRef.current = null; // What: Record Clear. Why: One press hands focus on once. How: This empties the record.



			const actCurEle = document.activeElement; // What: Active Current Element. Why: A person who moved focus elsewhere during the sync must not have it taken. How: This reads the focused element.

			const actBodBoo = actCurEle === document.body;    // What: Active Body Boolean. Why: Focus on the page itself was not moved there by the person. How: This checks for the body.
			const actFalBoo = actCurEle === focRcdObj.falEle; // What: Active Fallback Boolean. Why: Focus still on the stand-in hasn't been moved. How: This compares it with the recorded stand-in.
			const actMisBoo = !actCurEle;                     // What: Active Missing Boolean. Why: No focused element leaves focus free to take. How: This is true when there is none.

			const focFreBoo = actMisBoo || actBodBoo || actFalBoo; // What: Focus Free Boolean. Why: Focus is only handed on while the person has not moved it. How: This combines the three places.


			if ( focFreBoo ) nowCurEle.focus( { preventScroll : true } ); // What: Now Focus Call. Why: This is the handoff. How: This focuses the button when focus sits on the page or on the stand-in.


		}

		else if ( !focRcdObj.movBoo ) { // What: Fallback Branch. Why: "Sync now" is disabled while the sync runs, so focus needs a stand-in. How: This focuses the nearest control outside the row once.


			focRcdObj.movBoo = true; // What: Moved Mark. Why: The stand-in is focused once. How: This sets the flag.


			if ( focRcdObj.falEle?.isConnected ) focRcdObj.falEle.focus( { preventScroll : true } ); // What: Fallback Focus Call. Why: Focus must not sit on the page while the sync runs. How: This focuses the control when it is still mounted.



			if ( !nowCurEle ) choFocRef.current = null; // What: No Now Button Clear. Why: With no "Sync now" to move to, the stand-in is final. How: This empties the record.


		}


	}, [ accSynObj ] ); // What: Effect Dependency Array. Why: This effect must run for each status change. How: accSynObj holds the status and the sync time.

	// #endregion Button Result Handoff



	// #region Finish Form Visibility

	const accReaBoo = !accSynObj.accLoaBoo; // What: Account Ready Boolean. Why: The finish form and the signed-out rows wait until the account is known. How: This negates the loading flag.
	const linWaiBoo = accSynObj.linNeeBoo;  // What: Link Waiting Boolean. Why: An opened link may still need its address. How: This reads that flag.
	const usrMisBoo = !accUsrObj;           // What: User Missing Boolean. Why: Only a signed-out visitor finishes a sign-in. How: This is true without a user.

	const sigOutBoo = accReaBoo && usrMisBoo; // What: Signed Out Boolean. Why: The finish form and the signed-out rows both need a known account with nobody signed in. How: This combines the two checks.

	const finShoBoo = sigOutBoo && linWaiBoo; // What: Finish Show Boolean. Why: The finish form shows for a link still waiting on its address. How: This adds the waiting check to sigOutBoo.

	// #endregion Finish Form Visibility



	return (


		<>{ /* What: Account Section Fragment. Why: The intro, card, and regions sit directly in the section the Settings tab renders. How: This groups them without a wrapper. */ }


			<p className={ cssModObj.secSubPar }>Ease My Life runs entirely on this device, with no account needed. Sync across devices is a one-time purchase that keeps your data the same on every device you sign in to. Your theme and display settings stay separate on each device. Restoring from a backup file instead? Use “Import” in Data control, just above.</p>{ /* What: Section Sub Paragraph Element. Why: The section explains what an account is for before offering one. How: This states that accounts are optional and what sync does, and points a returning person without an account at "Import". */ }



			<CarSurCom>{ /* What: Card Surface Component. Why: The account rows need the same bordered container as every other section's. How: This wraps whichever rows apply. */ }


				{ accSynObj.accLoaBoo && ( // What: Loading Check. Why: The account isn't known yet. How: This shows a waiting row.


					<div className={ cssModObj.setRowDiv }>{ /* What: Settings Row Div Element. Why: Loading takes the place of the account rows. How: This holds the loading text. */ }


						<span className={ cssModObj.setSubSpa }>Checking your account…</span>{ /* What: Settings Sub Span Element. Why: The wait should say what it's for. How: This names it. */ }


					</div>


				) }



				{ finShoBoo && ( // What: Link Needs Address Check. Why: A link opened where it wasn't requested needs its address before anything else. How: This shows the finish form.


					<AccForCom
						fieIdeStr='accFinInp'
						spaIdeStr='accFinSpa'

						data-element-name-hook='accFinFor'

						butKinStr='primary'
						butLabStr='Finish sign-in'
						fieAutStr='email'
						fieTypStr='email'
						fieValStr={ emaAdrStr }
						forClaStr={ cssModObj.accFinFor }
						inpClaStr={ cssModObj.accEmaInp }
						inpPlaStr='you@example.com'
						labTexStr='Finish signing in'
						spaTexStr='Enter the email address the sign-in link was sent to.'

						onChaFieFun={ setEmaAdrStr }
						onSubForFun={ finNeeFun }
					/> // What: Account Form Component. Why: A link opened where it wasn't requested needs its address before anything else. How: This renders the finish form with the address field and its "Finish sign-in" button.


				) }



				{ sigOutBoo && ( // What: Signed Out Check. Why: Nobody is signed in. How: This shows the Google row, the email form unless a link is waiting for its address, and the paste form once a link was sent.


					<>{ /* What: Signed Out Fragment. Why: The sign-in rows for a signed-out visitor belong together. How: This groups them. */ }


						<div className={ cssModObj.setRowDiv }>{ /* What: Settings Row Div Element. Why: Google sign-in sits in the tab's usual text-and-control row. How: This holds its text and button. */ }


							<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's name and description stack together. How: This wraps them. */ }


								<span className={ cssModObj.setNamSpa }>Sign in</span>{ /* What: Settings Name Span Element. Why: The row names its job. How: This renders its name. */ }

								<span className={ cssModObj.setSubSpa }>Use your Google account, or get a sign-in link by email below. Signing in on its own changes nothing on this device. This site is protected by reCAPTCHA, and the Google <a className={ cssModObj.gooLinAnc } href='https://policies.google.com/privacy' rel='noopener noreferrer' target='_blank'>Privacy Policy<span data-new-tab-note> (opens in a new tab)</span></a> and <a className={ cssModObj.gooLinAnc } href='https://policies.google.com/terms' rel='noopener noreferrer' target='_blank'>Terms of Service<span data-new-tab-note> (opens in a new tab)</span></a> apply.</span>{ /* What: Settings Sub Span Element. Why: Someone deciding whether to sign in should know it's harmless, and Google's reCAPTCHA terms ask for this notice wherever its badge is hidden, as App Check hides it. How: This says both, linking Google's privacy policy and terms in new tabs. */ }


							</div>



							<ButBasCom
								data-element-name-hook='accGooBut'

								kinValStr='secondary'
								sizValStr='sm'

								onClick={ accSynObj.sigGooFun }
							>Sign in with Google</ButBasCom>{ /* What: Button Base Component. Why: Google is one way in. How: This opens Google's sign-in window. Its data-element-name-hook is read by the test suites and this file's own focus handoff. */ }


						</div>



						{ !accSynObj.linNeeBoo && ( // What: Link Form Check. Why: While a link waits for its address, its own form asks for it, and a second address field would confuse. How: This shows the email form otherwise.


							<AccForCom
								fieIdeStr='accEmaInp'
								spaIdeStr='accEmaSpa'

								data-element-name-hook='accLinFor'

								butKinStr='secondary'
								butLabStr={ linSenStr ? 'Send another link' : 'Email me a link' } // What: Button Label String. Why: The button says whether a link already went. How: This reads "Send another link" once linSenStr holds an address, otherwise "Email me a link".
								fieAutStr='email'
								fieHooStr='accEmaInp'
								fieKeyStr={ linSenStr }
								fieTypStr='email'
								fieValStr={ emaAdrStr }
								forClaStr={ cssModObj.accLinFor }
								inpClaStr={ cssModObj.accEmaInp }
								inpPlaStr='you@example.com'
								labTexStr='Email address'
								spaFadBoo
								spaTexStr={ linSenStr ? `A sign-in link is on its way to ${ linSenStr }. Open it on this device to finish.` : 'We’ll email you a link that signs you in, with no password to remember.' } // What: Span Text String. Why: The sentence beside the field says whether a link was sent. How: This names the address the link went to once linSenStr is set, otherwise says what the emailed link does.

								onChaFieFun={ setEmaAdrStr }
								onSubForFun={ senLinFun }
							/> // What: Account Form Component. Why: An emailed link is the other way in. How: This renders the email form, whose sentence and button label say whether a link already went. Its data-element-name-hook is read by the test suites.


						) }



						{ linSenStr && ( // What: Link Sent Check. Why: A link that opened in a browser instead of this app can still finish the sign-in here. How: This offers a box to paste it into.


							<AccForCom
								fieIdeStr='accPasInp'
								spaIdeStr='accPasSpa'

								data-element-name-hook='accPasFor'

								butKinStr='secondary'
								butLabStr='Finish sign-in'
								fieHooStr='accPasInp'
								fieTypStr='url'
								fieValStr={ pasUrlStr }
								forClaStr={ cssModObj.accPasFor }
								inpClaStr={ cssModObj.accPasInp }
								inpPlaStr='Paste the link here'
								labTexStr='Paste the link'
								spaTexStr='Using the installed app? If the link opened in your browser instead, copy that page’s address and paste it here.'

								onChaFieFun={ setPasUrlStr }
								onSubForFun={ finPasFun }
							/> // What: Account Form Component. Why: A copied link can finish the sign-in here. How: This renders the paste form with the link field and its "Finish sign-in" button.


						) }


					</>


				) }



				{ accUsrObj && ( // What: Signed In Check. Why: An account is signed in. How: This shows it, then the upgrade or the sync rows.


					<>{ /* What: Signed In Fragment. Why: The account row and the sync rows show together. How: This groups them. */ }


						<div className={ cssModObj.setRowDiv }>{ /* What: Settings Row Div Element. Why: The account sits in the tab's usual text-and-control row. How: This holds its text and the sign-out button. */ }


							<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's name and description stack together. How: This wraps them. */ }


								<span className={ cssModObj.setNamSpa }>Signed in</span>{ /* What: Settings Name Span Element. Why: The row says who is signed in. How: This renders its name. */ }

								<span className={ cssModObj.setSubSpa }>{ accUsrObj.emaStr || 'Your account' }. Signing out keeps everything on this device.</span>{ /* What: Settings Sub Span Element. Why: Signing out should feel safe. How: This names the account and says nothing is lost. */ }


							</div>



							<ButBasCom
								data-element-name-hook='accOutBut'

								kinValStr='secondary'
								sizValStr='sm'

								onClick={ () => { // What: On Click. Why: A sent link belongs to the session being left, so its sentence mustn't show again once signed out. How: This forgets the sent and pasted links, then signs out.


									linSenRef.current = ''; // What: Sent Reference Clear. Why: The next send compares against no address. How: This empties it.


									setLinSenStr( '' ); // What: Link Sent Clear Call. Why: The signed-out screen starts fresh. How: This forgets the address.
									setPasUrlStr( '' ); // What: Pasted Link Clear Call. Why: A used link can't sign in again. How: This empties the field.

									accSynObj.sigOutFun(); // What: Sign Out Call. Why: This is the button's job. How: This signs out.


								} }
							>Sign out</ButBasCom>{ /* What: Button Base Component. Why: A device can leave its account. How: This signs out. Its data-element-name-hook is read by the test suites and this file's own focus handoff. */ }


						</div>



						{ accSynObj.synStaStr === 'unpaid' && ( // What: Unpaid Check. Why: Sync waits for its purchase. How: This shows the upgrade row.


							<div className={ cssModObj.setRowDiv }>{ /* What: Settings Row Div Element. Why: The upgrade sits in the tab's usual text-and-control row. How: This holds its text and button. */ }


								<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's name and description stack together. How: This wraps them. */ }


									<span className={ cssModObj.setNamSpa }>Sync across devices</span>{ /* What: Settings Name Span Element. Why: The row names the upgrade. How: This renders its name. */ }

									<span
										key={ String( accSynObj.purPenBoo ) } // What: Pending Key. Why: The swap between the price and the wait should fade. How: A new key remounts the span when the purchase starts or ends, replaying its fade.

										className={` ${ cssModObj.setSubSpa }   ${ cssModObj.setSubSpaFade } `}
									>{ accSynObj.purPenBoo ? 'Finishing your purchase. This usually takes a few seconds.' : `A one-time purchase of ${ SYN_PRI_STR }, not a subscription. Once it’s unlocked, this account keeps your data the same on every device you sign in to.` }</span>{ /* What: Settings Sub Span Element. Why: The price model matters to the decision, and a returning buyer should know the unlock is on its way. How: This states the price and model, or the wait, fading between them through its second class, setSubSpaFade. */ }


								</div>



								<ButBasCom
									ref={ buyButRef }

									data-element-name-hook='accBuyBut'

									disabled={ buyActBoo || accSynObj.purPenBoo } // What: Disabled. Why: A second press mustn't start another checkout. How: This disables the button while buyActBoo shows the checkout opening, and while purPenBoo waits for the purchase to land.
									kinValStr='primary'
									sizValStr='sm'

									onClick={ buySynFun }
								>{ /* What: Button Base Component. Why: This starts the purchase. How: This opens Polar's checkout, disabled while it opens or while a purchase finishes, and relabeled while it opens. Its data-element-name-hook is read by the test suites. */ }


									<FadLabCom labTexStr={ buyActBoo ? 'Opening checkout…' : 'Unlock sync' } />{ /* What: Fade Label Component. Why: The label cross-fades as the checkout starts opening. How: This shows the busy or idle words, fading in whichever is new. */ }


								</ButBasCom>


							</div>


						) }



						{ accSynObj.synStaStr === 'choose' && ( // What: Choice Check. Why: A first sync onto an account that has data needs the person's choice. How: This shows the two options.


							<div className={` ${ cssModObj.setRowDiv }   ${ cssModObj.setRowDivStack } `}>{ /* What: Settings Row Div Element. Why: The choice needs room to explain both options. How: This stacks the text above the two buttons through its second class, setRowDivStack. */ }


								<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's name and description stack together. How: This wraps them. */ }


									<span className={ cssModObj.setNamSpa }>Which data should this account keep?</span>{ /* What: Settings Name Span Element. Why: The row asks its question. How: This renders it. */ }

									<span className={ cssModObj.setSubSpa }>Your account already holds data from another device, and this device has its own. Keeping the account’s data replaces this device’s pickers and reminders, though its past history is kept. Keeping this device’s data replaces the account’s copy on every device.</span>{ /* What: Settings Sub Span Element. Why: Either choice replaces something, so each consequence is spelled out. How: This explains both. */ }


								</div>



								<div className={ cssModObj.accChoDiv }>{ /* What: Account Choice Div Element. Why: The two choices sit side by side, wrapping onto two lines at about 455px wide and below. How: This holds both buttons. */ }


									<ButBasCom
										data-element-name-hook='accChoBut'

										kinValStr='primary'
										sizValStr='sm'

										onClick={ choCliFun( accSynObj.choAccFun ) }
									>Keep the account’s data</ButBasCom>{ /* What: Button Base Component. Why: This is one of the two first-sync choices, and the one set as the primary button. How: This runs the first sync keeping the account's data. Its data-element-name-hook is read by the test suites and this file's own focus handoff. */ }



									<ButBasCom
										kinValStr='secondary'
										sizValStr='sm'

										onClick={ choCliFun( accSynObj.choDevFun ) }
									>Keep this device’s data</ButBasCom>{ /* What: Button Base Component. Why: This device's data may be the newer one. How: This runs the first sync keeping it. */ }


								</div>


							</div>


						) }



						{ accUsrObj.paiBoo && accSynObj.synStaStr !== 'choose' && ( // What: Sync Status Check. Why: A paid account shows how sync is going. How: This shows the status row.


							<div className={ cssModObj.setRowDiv }>{ /* What: Settings Row Div Element. Why: The status sits in the tab's usual text-and-control row. How: This holds its text and the "Sync now" button. */ }


								<div className={ cssModObj.setInfDiv }>{ /* What: Settings Info Div Element. Why: The row's name and description stack together. How: This wraps them. */ }


									<span className={ cssModObj.setNamSpa }>Sync</span>{ /* What: Settings Name Span Element. Why: The row names its job. How: This renders its name. */ }

									<span
										key={ accSynObj.synStaStr }

										className={ cssModObj.accStaSpa }

										data-element-name-hook='accStaSpa'
									>{ synTexFun( accSynObj ) }</span>{ /* What: Account Status Span Element. Why: The status explains itself, fading in each new one. How: This renders the status sentence, keyed by the status so a change remounts it. Its data-element-name-hook is read by the test suites. */ }


								</div>



								<ButBasCom
									ref={ nowButRef }

									data-element-name-hook='accNowBut'

									disabled={ accSynObj.synStaStr === 'syncing' }
									kinValStr='secondary'
									sizValStr='sm'

									onClick={ nowSynFun }
								>Sync now</ButBasCom>{ /* What: Button Base Component. Why: Someone may not want to wait. How: This syncs at once, disabled while a sync runs. Its data-element-name-hook is read by the test suites. */ }


							</div>


						) }


					</>


				) }


			</CarSurCom>



			<p
				className={ cssModObj.accErrPar }

				data-element-name-hook='accErrPar'

				role='alert'
			>{ /* What: Account Error Paragraph Element. Why: A failed sign-in or sync has to reach screen readers too. How: This alert region is in the page and empty from the first render, gaining the failure's sentence in a span keyed by it, so each new failure pops in. Its data-element-name-hook is read by the test suites. */ }


				{ accSynObj.accErrStr && ( // What: Account Error Visibility Check. Why: The alert region has to stay empty until a failure exists. How: This renders the span only while accErrStr holds a sentence.


					<span
						key={ accSynObj.accErrStr }

						className={ cssModObj.accErrSpa }
					>{ accSynObj.accErrStr }</span> // What: Account Error Span Element. Why: Each new failure needs to pop in as its own element. How: This shows the failure's sentence, keyed by it so a new failure remounts the span.


				) }


			</p>

			<p
				className={ cssModObj.accStaPar }

				data-element-name-hook='accStaPar'

				role='status'
			>{ accSynObj.purPenBoo ? 'Finishing your purchase.' : accUsrObj ? `Signed in as ${ accUsrObj.emaStr || 'your account' }.` : linSenStr ? `Sign-in link sent to ${ linSenStr }.` : '' }</p>{ /* What: Account Status Paragraph Element. Why: Signing in and sending a link change the section without moving focus, so screen readers need to hear it. How: This visually hidden status region is in the page from the first render and holds the sentence for the state the section is in: "Finishing your purchase." while a purchase finishes, otherwise "Signed in as" the address when signed in (already so when the section opens signed in), or "Sign-in link sent to" the address once a link went, and empty while signed out with nothing pending. Its data-element-name-hook is read by the test suites. */ }


		</>


	);


}

// #endregion AccSecCom

// #endregion Components



// #region Exports

export { AccSecCom }; // What: Named Export. Why: The Account section is this file's one public binding. How: This exports AccSecCom by name.

// #endregion Exports


