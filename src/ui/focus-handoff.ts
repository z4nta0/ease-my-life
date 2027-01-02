


// #region Imports

import React from 'react'; // What: React. Why: useFocHanFun is built on React's own ref and layout-effect hooks. How: This is used directly (React.useRef, for one) instead of importing individual named hooks.

// #endregion Imports



/**
 * focus-handoff.ts = Focus Handoff
 *
 * @summary
 * Keeps keyboard focus on the page when a control closes its own footer, row,
 * or inline editor. The control asks for focus on the control that takes its
 * place, or on the one that opened what it closed, and the hook gives it
 * there as soon as that control is mounted, so focus has a place to land when
 * the focused control unmounts.
 *
 * Sections:
 *  - Types
 *  - Helpers
 *  - Hooks
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type FocTarTyp = React.RefObject< HTMLElement | null > | ( () => HTMLElement | null ); // What: Focus Target Type. Why: A request names its control either by a reference or by a lookup function, which also covers a control in a list. How: This types both forms useFocHanFun accepts.

type TrgMapTyp = { getFun : ( rowKeyStr : string ) => () => HTMLElement | null, setFun : ( rowKeyStr : string ) => ( curRefEle : HTMLElement | null ) => void }; // What: Trigger Map Type. Why: A list of rows needs a callback ref and a lookup per row key. How: This types what useTrgMapFun returns.

// #endregion Types



// #region Helpers

// #region ediKeyFun

/**
 * ediKeyFun = Edit Key Function
 *
 * @summary
 * The trigger map key a row's "Edit" button is filed and looked up under. A
 * missing ID gives a key nothing is filed under.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param rowIdeStr - Row Identifier String: The row's ID.
 *
 * @returns The key, the ID behind "edi:".
 *
 * @example
 * ```ts
 * ediKeyFun(rowIdeStr) // => 'edi:it_1'
 * ```
 *
*/

const ediKeyFun = ( rowIdeStr : string | undefined ) : string => `edi:${ rowIdeStr }`; // What: Edit Key Function. Why: A row's "Edit" button is filed and looked up in the trigger map under one key. How: This prefixes the row ID with "edi:".

// #endregion ediKeyFun



// #region firTarFun

/**
 * firTarFun = First Target Function
 *
 * @summary
 * Combines several candidate controls into one lookup for a focus request.
 * The lookup tries each candidate in order and returns the first one that is
 * mounted and not disabled, or null when none is, so a closing control can
 * name its first choice and the fallbacks behind it (the next row's button,
 * then the section's add button).
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param ...canFunArr - Candidate Function Array: The lookups to try, most
 *                       wanted first, each returning a control or null.
 *
 * @returns A lookup returning the first usable candidate, or null.
 *
 * @example
 * ```ts
 * firTarFun(getNexFun, getAddFun) // => () => HTMLElement | null
 * ```
 *
*/

const firTarFun = ( ...canFunArr : Array< () => HTMLElement | null > ) : ( () => HTMLElement | null ) => () => { // What: First Target Function. Why: See the doc comment just above. How: This returns a lookup that walks the candidates in order and stops at the first mounted, enabled control.


	for ( const curCanFun of canFunArr ) { // What: Candidate Loop. Why: Each candidate is tried in order of preference. How: This visits each lookup in canFunArr.


		const canCurEle = curCanFun(); // What: Candidate Current Element. Why: The usability check below needs the control itself. How: This calls the lookup, which gives null while its control is unmounted.


		if ( canCurEle && !canCurEle.matches( ':disabled' ) ) return canCurEle; // What: Usable Candidate Guard. Why: A disabled control cannot take focus, so the next choice must be tried. How: This returns the first control that is mounted and not disabled.


	}



	return null; // What: No Candidate Return. Why: A request with nothing usable should simply find nothing. How: This returns null when every candidate was missing or disabled.


};

// #endregion firTarFun



// #region neaUsaFun

/**
 * neaUsaFun = Nearest Usable Function
 *
 * @summary
 * Finds the usable control nearest a control that is about to disable or
 * remove itself: the next focusable control after it in page order, or the
 * one before it when it is the last. A control counts as usable when it is
 * drawn, enabled, not inert, and still in the Tab order (its tabindex is not
 * -1). It returns null when the page has no other one.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param oriCurEle - Origin Current Element: The control that is about to go.
 *
 * @returns The nearest usable control, or null.
 *
 * @example
 * ```ts
 * neaUsaFun(butEle) // => HTMLElement | null
 * ```
 *
*/

const neaUsaFun = ( oriCurEle : HTMLElement ) : HTMLElement | null => { // What: Nearest Usable Function. Why: See the doc comment just above. How: This lists the page's focusable, enabled, drawn controls in order and picks the one after oriCurEle, else the one before it.


	const usaEleArr = [ ...document.querySelectorAll< HTMLElement >( 'a[href], button, input, select, textarea, [tabindex]' ) ].filter( ( curUsaEle ) => { // What: Usable Element Array. Why: Only a control that can take focus now is a landing place. How: This keeps the controls that are enabled, drawn, outside an inert part, and not removed from the Tab order, plus oriCurEle itself as the place to count from.


		if ( curUsaEle === oriCurEle ) return true; // What: Origin Guard. Why: oriCurEle may itself fail the checks below, but it marks where to count from. How: This keeps it in the list.



		const hasBoxBoo = curUsaEle.getClientRects().length > 0;         // What: Has Box Boolean. Why: A hidden control cannot take focus. How: This checks the control has a box on the page.
		const notDisBoo = !curUsaEle.matches( ':disabled' );             // What: Not Disabled Boolean. Why: A disabled control cannot take focus. How: This checks the control is not disabled.
		const notIneBoo = !curUsaEle.closest( '[inert]' );               // What: Not Inert Boolean. Why: An inert part of the page cannot take focus. How: This checks no inert ancestor holds the control.
		const tabOrdBoo = curUsaEle.getAttribute( 'tabindex' ) !== '-1'; // What: Tab Order Boolean. Why: A control taken out of the Tab order is not a neighbor. How: This checks its tabindex is not -1.



		return notDisBoo && notIneBoo && tabOrdBoo && hasBoxBoo; // What: Usable Return. Why: The filter needs the final keep decision. How: This combines the four checks above.


	} );


	const oriIndNum = usaEleArr.indexOf( oriCurEle ); // What: Origin Index Number. Why: The neighbors are counted from oriCurEle's own place. How: This reads oriCurEle's position in usaEleArr.



	return usaEleArr[ oriIndNum + 1 ] ?? usaEleArr[ oriIndNum - 1 ] ?? null; // What: Nearest Return. Why: Focus prefers the control after oriCurEle, then the one before it. How: This returns the next control, else the previous, else null.


};

// #endregion neaUsaFun



// #region pagFocFun

/**
 * pagFocFun = Page Focus Function
 *
 * @summary
 * Tells whether focus rests on the page itself, with no control holding it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns True when nothing holds focus or the body does.
 *
 * @example
 * ```ts
 * pagFocFun() // => true
 * ```
 *
*/

const pagFocFun = () : boolean => !document.activeElement || document.activeElement === document.body; // What: Page Focus Function. Why: A focus handoff must not take focus from a control that holds it. How: This checks that nothing, or only the body, holds focus.

// #endregion pagFocFun



// #region latFocFun

/**
 * latFocFun = Later Focus Function
 *
 * @summary
 * Hands focus on from a part of the page that is about to unmount along with
 * the component that would ask for it, so no hook is left to do it. It checks
 * each frame and focuses the control the lookup names once that control is
 * mounted, enabled, and outside any inert part, but only while focus sits on
 * the page itself, so it never takes focus from a control that holds it. It
 * stops after the given time.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param tarCanFun - Target Candidate Function: Looks up the control that
 *                    should take focus, or null while there is none.
 * @param waiMilNum - Wait Milliseconds Number: How long to keep checking.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * latFocFun(getOpeFun, 600) // => void
 * ```
 *
*/

const latFocFun = ( tarCanFun : () => HTMLElement | null, waiMilNum : number ) : void => { // What: Later Focus Function. Why: See the doc comment just above. How: This retries on each animation frame until the control takes focus or the time runs out.


	const staTimNum = performance.now(); // What: Start Time Number. Why: The retries need a limit. How: This reads the clock once.


	const tryFocFun = () => { // What: Try Focus Function. Why: The control may mount frames after the call. How: This focuses it when both the control and the page are ready, else schedules another try.


		const tarCurEle = tarCanFun(); // What: Target Current Element. Why: The checks below need the control itself. How: This calls the lookup.


		const notIneBoo = !tarCurEle?.closest( '[inert]' );                                   // What: Not Inert Boolean. Why: An inert part of the page can't take focus. How: This checks no inert ancestor holds it.
		const pagFocBoo = pagFocFun();                                      // What: Page Focus Boolean. Why: Focus is only handed on from the page itself. How: This checks nothing else holds it.
		const reaTarBoo = !!tarCurEle && !tarCurEle.matches( ':disabled' );                   // What: Ready Target Boolean. Why: A missing or disabled control can't take focus. How: This checks the control is there and enabled.

		const canFocBoo = pagFocBoo && reaTarBoo && notIneBoo; // What: Can Focus Boolean. Why: The handoff waits for all three. How: This combines the checks above.


		if ( canFocBoo ) tarCurEle!.focus( { preventScroll : true } ); // What: Focus Call. Why: This is the handoff itself. How: This focuses the control without moving the page. // What: Non-Null Note. Why: canFocBoo is true only while the control exists. How: The ! tells TypeScript it is set.

		else if ( performance.now() - staTimNum < waiMilNum ) requestAnimationFrame( tryFocFun ); // What: Retry Branch. Why: The page may not be ready yet. How: This tries again on the next frame until the time runs out.


	};


	requestAnimationFrame( tryFocFun ); // What: First Try Call. Why: The unmounting part is still in the page now. How: This starts on the next frame.


};

// #endregion latFocFun



// #region undTarFun

/**
 * undTarFun = Undo Target Function
 *
 * @summary
 * Builds the focus lookup for a tutorial card's "Cancel tutorial" button,
 * which unmounts with its actions area once the card turns cancelled. The
 * lookup returns the card's own undo check once it mounts, else the control
 * nearest the button, found before the press changes anything and returned
 * only while it is still mounted.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param canButEle - Cancel Button Element: The "Cancel tutorial" button
 *                    being pressed.
 *
 * @returns A lookup for a focus request, returning null while neither choice
 *          is usable.
 *
 * @example
 * ```ts
 * reqFocFun(undTarFun(canButEle)) // => the card's undo check takes focus
 * ```
 *
*/

const undTarFun = ( canButEle : HTMLElement ) : ( () => HTMLElement | null ) => { // What: Undo Target Function. Why: See the doc comment just above. How: This reads the card and the nearest usable control now, then returns a lookup trying the card's undo check before that control.


	const artCurEle = canButEle.closest( 'article' ); // What: Article Current Element. Why: The undo check is found inside the same card, never another one's. How: This reads the card holding the button.
	const falCurEle = neaUsaFun( canButEle );         // What: Fallback Current Element. Why: Focus needs a landing place if the card goes away. How: This reads the control nearest the button before it unmounts.



	return firTarFun( // What: Lookup Return. Why: The request tries the undo check first and the fallback second. How: This combines both candidates in that order.


		() => artCurEle?.querySelector< HTMLElement >( 'button[aria-label^="Undo "]' ) ?? null, // What: Undo Check Lookup. Why: The cancelled card mounts an undo check where the play check was. How: This finds a button named "Undo ..." in the card.
		() => falCurEle?.isConnected ? falCurEle : null                                         // What: Fallback Lookup. Why: A card that left the page has no undo check. How: This returns the fallback control while it is still mounted.


	);


};

// #endregion undTarFun

// #endregion Helpers



// #region Hooks

type FocPenTyp = { staNum : number, tarAny : FocTarTyp }; // What: Focus Pending Type. Why: A pending request needs the control to focus and when it was made. How: This types the one request useFocHanFun holds.

// #region useFocHanFun

/**
 * useFocHanFun = Use Focus Handoff Function
 *
 * @summary
 * Returns the function a closing control calls, in its own click or key
 * handler, to name the control that should take focus. The hook then focuses
 * that control after the render that mounts it, trying again on later renders
 * for up to 600ms, since a control inside a disclosure only mounts once the
 * disclosure has opened. A request still unmet after that is dropped, so a
 * late render never takes focus from where the person has moved on to. A new
 * request replaces an older one.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns The request function: it takes a reference to the control that
 *          should take focus, or a function that looks it up.
 *
 * @example
 * ```ts
 * useFocHanFun() // => reqFocFun( focTarAny )
 * ```
 *
*/

function useFocHanFun () : ( focTarAny : FocTarTyp ) => void {


	const penObjRef = React.useRef< FocPenTyp | null >( null ); // What: Pending Object Reference. Why: The request must survive until the render that mounts its control. How: This holds the one pending request, or null when nothing waits.


	React.useLayoutEffect( () => { // What: Focus Handoff Effect. Why: A requested control can only take focus once it is mounted. How: This runs after every render, focusing the pending control when it exists and dropping the request once it is met or 600ms old, without focusing in the latter case.


		const penCurObj = penObjRef.current; // What: Pending Current Object. Why: The checks below read the request more than once. How: This is read once from penObjRef.


		if ( !penCurObj ) return; // What: Nothing Pending Guard. Why: Most renders carry no request. How: This skips the rest of the effect while nothing waits.



		if ( performance.now() - penCurObj.staNum > 600 ) { // What: Stale Request Branch. Why: A request that waited past 600ms means the person has moved on, so a late render must not take focus from them. How: This drops the request without focusing anything.


			penObjRef.current = null; // What: Request Clear. Why: A stale request must not linger. How: This empties penObjRef.



			return; // What: Stale Return. Why: A dropped request has nothing left to focus. How: This exits the effect.


		}



		const tarCurEle = typeof penCurObj.tarAny === 'function' ? penCurObj.tarAny() : penCurObj.tarAny.current; // What: Target Current Element. Why: The control is only there once its render has mounted it. How: This calls the requested lookup, or reads the requested reference's own current element.


		if ( tarCurEle ) { // What: Mounted Branch. Why: A mounted control can take focus now. How: This focuses it without scrolling and drops the request.


			penObjRef.current = null; // What: Request Clear. Why: A met request must not focus again on a later render. How: This empties penObjRef.


			tarCurEle.focus( { preventScroll : true } ); // What: Focus Call. Why: This is the handoff itself. How: This focuses the control without moving the page.


		}


	} );



	return ( focTarAny ) => { penObjRef.current = { staNum : performance.now(), tarAny : focTarAny }; }; // What: Request Function Return. Why: A closing control needs one call to name where focus goes next. How: This stores the control's reference or lookup with the time of the request, replacing any older one.


}

// #endregion useFocHanFun



// #region useTrgMapFun

/**
 * useTrgMapFun = Use Trigger Map Function
 *
 * @summary
 * Tracks the controls that open each row of a list, keyed by the row's own
 * ID, for a disclosure per row that hands focus back to its row's control
 * when it closes. setFun(rowKeyStr) is the callback ref for a row's control,
 * and getFun(rowKeyStr) is the lookup the row's ColDisCom takes as trgEleFun.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns { getFun, setFun }: the lookup and the callback ref, each taking
 *          a row's key.
 *
 * @example
 * ```ts
 * useTrgMapFun() // => { getFun, setFun }
 * ```
 *
*/

function useTrgMapFun () : TrgMapTyp {


	const [ trgRowMap ] = React.useState( () => new Map< string, HTMLElement | null >() ); // What: Trigger Row Map. Why: Each row's control must be found again when its disclosure closes. How: This holds the controls by row key, created once and never replaced.



	return { // What: Trigger Map Return. Why: A row needs a way to record its control and a way to look it up. How: This returns both functions over the same map.


		getFun : ( rowKeyStr ) => () => trgRowMap.get( rowKeyStr ) ?? null,                   // What: Get Function. Why: A row's ColDisCom reads its control only when it closes. How: This returns the lookup for one key.
		setFun : ( rowKeyStr ) => ( curRefEle ) => { trgRowMap.set( rowKeyStr, curRefEle ); } // What: Set Function. Why: React reports a control's element, or null once it unmounts, through its callback ref. How: This returns the callback ref for one key.


	};


}

// #endregion useTrgMapFun

// #endregion Hooks



// #region Exports

export { ediKeyFun, firTarFun, latFocFun, neaUsaFun, pagFocFun, undTarFun, useFocHanFun, useTrgMapFun, type FocTarTyp, type TrgMapTyp }; // What: Named Exports. Why: These helpers, hooks, and types are this file's public bindings. How: This exports the functions and the FocTarTyp and TrgMapTyp types by name.

// #endregion Exports


