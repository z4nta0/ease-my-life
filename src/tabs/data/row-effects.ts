


// #region Imports

import React from 'react'; // What: React. Why: The hooks here are built on React's effect hook. How: This is used directly (React.useEffect) instead of importing individual named hooks.


import { durMilFun } from '../../utils/rhythm.ts'; // What: Duration Millisecond Function. Why: The timer that waits on the editor's open animation must end with it. How: This returns a duration step's length in milliseconds, matching the stylesheet's own --dur-* tokens.
import { redMotFun } from '../../utils/motion.ts'; // What: Reduced Motion Function. Why: A user who prefers reduced motion should see the scroll happen instantly. How: This is checked before the timed, smooth scroll.

// #endregion Imports



/**
 * row-effects.ts = Row Effects
 *
 * @summary
 * Two effects for the Data tab's lists of rows: replaying a row's insert
 * entrance once its editor closes, and scrolling a brand-new row's editor
 * into view once it has finished opening. A list uses whichever it needs,
 * passing in its own open ID, refs, and setter.
 *
 * Sections:
 *  - Hooks
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Hooks

// #region useInsRepFun

/**
 * useInsRepFun = Use Insert Replay Function
 *
 * @summary
 * Whenever the open row changes away from a real ID (the row's editor was
 * saved, cancelled, deleted, or collapsed), stages that ID for the insert
 * entrance, so the row replays it as it settles into its new sorted
 * position instead of snapping there. The previous open ID lives in the
 * caller's own ref, which this hook reads and then overwrites.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param opeIdeStr    - Open Identifier String: The ID of the currently open
 *                       row, or null when none is open.
 * @param preOpeRef    - Previous Open Reference: Holds the open ID from the
 *                       previous run of this effect.
 * @param setInsIdeFun - Set Insert Identifier Function: Stages the ID of the
 *                       row that should play its insert entrance.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * useInsRepFun(opeIdeStr, preOpeRef, setInsIdeStr) // => void
 * ```
 *
*/

function useInsRepFun ( opeIdeStr : string | null, preOpeRef : React.RefObject< string | null >, setInsIdeFun : ( insIdeStr : string ) => void ) : void {


	React.useEffect( () => { // What: Insert Replay Effect. Why: A row whose editor just closed should replay its insert entrance instead of silently snapping into its new sorted position. How: This detects a transition away from a real ID, then stages that ID for the entrance.


		const preOpeStr = preOpeRef.current; // What: Previous Open String. Why: Detecting an actual close requires comparing against what was open before this run. How: This reads preOpeRef's own remembered value once.


		if ( preOpeStr != null && preOpeStr !== opeIdeStr ) setInsIdeFun( preOpeStr ); // What: Close Transition Guard. Why: Only a row that was open and no longer is should replay its own entrance. How: This stages preOpeStr only when both conditions hold.



		preOpeRef.current = opeIdeStr; // What: Previous Open Update. Why: The next run of this effect needs to compare against whatever is open now. How: This overwrites preOpeRef with opeIdeStr.


	}, [ opeIdeStr, preOpeRef, setInsIdeFun ] ); // What: Effect Dependency Array. Why: This only needs to reconsider itself when which row is open actually changes. How: opeIdeStr is the value the guard above is built around; the ref and setter are listed too, so the effect re-runs only if a caller passes a different one.


}

// #endregion useInsRepFun



// #region useNewScrFun

/**
 * useNewScrFun = Use New Scroll Function
 *
 * @summary
 * Scrolls the open row into view once, but only when it's a brand-new row
 * whose editor just opened, so reopening an existing row never yanks the
 * viewport. The scroll waits for the editor's open animation to finish,
 * and happens at once under reduced motion. The caller says what counts as
 * new, and passes the value that decides it so the effect re-runs when it
 * changes.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param opeIdeStr - Open Identifier String: The ID of the currently open
 *                    row, or null when none is open.
 * @param opeRowRef - Open Row Reference: Attached to the open row's own
 *                    element.
 * @param isaNewFun - Is-A New Function: Returns whether the open row is a
 *                    brand-new one, read when the effect runs.
 * @param newDepAny - New Dependency Any: A value the new-row check reads,
 *                    so the effect re-runs when it changes, or undefined
 *                    when the check reads only a ref.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * useNewScrFun(opeIdeStr, opeRowRef, isaNewFun, newDepAny) // => void
 * ```
 *
*/

function useNewScrFun ( opeIdeStr : string | null, opeRowRef : React.RefObject< HTMLDivElement | null >, isaNewFun : () => boolean, newDepAny : unknown ) : void {


	React.useEffect( () => { // What: Scroll Into View Effect. Why: A freshly-created row's own form should scroll into view once its ColDisCom has actually finished opening. How: This waits one p02 duration step, the ColDisCom open animation's own length, before a smooth scroll, or scrolls instantly under reduced motion.


		const notNewBoo = !isaNewFun();       // What: Not New Boolean. Why: Only a brand-new row needs this scroll. How: This negates the caller's own new-row check.
		const notOpeBoo = !opeIdeStr;         // What: Not Open Boolean. Why: No row is open, so there is nothing to scroll to. How: This negates opeIdeStr.
		const notRowBoo = !opeRowRef.current; // What: Not Row Boolean. Why: The row's node must be mounted before it can scroll. How: This negates opeRowRef.current.

		const skiScrBoo = notOpeBoo || notNewBoo || notRowBoo; // What: Skip Scroll Boolean. Why: Any one missing piece means this effect has nothing to do. How: This ORs the 3 checks above.


		if ( skiScrBoo ) return; // What: Not Applicable Guard. Why: Only a brand-new, currently-open row with a mounted ref needs this scroll. How: This bails out whenever any of the 3 conditions isn't met.



		const rowCurEle = opeRowRef.current!; // What: Row Current Element. Why: The scroll call below needs a stable local reference to the live row node. How: This reads opeRowRef.current once and reuses it. // What: Non-Null Note. Why: The skip guard above already returned when the row wasn't mounted. How: The ! tells TypeScript the row is set here.



		if ( redMotFun() ) { rowCurEle.scrollIntoView( { behavior : 'auto', block : 'nearest' } ); return; } // What: Reduced Motion Guard. Why: A user who prefers reduced motion should see this scroll happen instantly, not after a delay. How: This scrolls immediately and returns early.



		const scrTimNum = setTimeout( () => rowCurEle.scrollIntoView( { behavior : 'smooth', block : 'nearest' } ), durMilFun( 'p02' ) ); // What: Scroll Timeout Number. Why: The ColDisCom open animation needs to finish growing the editor before the scroll starts, or the scroll target would still be moving. How: This schedules the smooth scroll after that animation's own p02 duration step. // Duration Base Plus 2 ~= 277.0ms



		return () => clearTimeout( scrTimNum ); // What: Effect Cleanup Return. Why: A stale scroll must not fire after this effect re-runs or the component unmounts. How: This cancels scrTimNum.


	// eslint-disable-next-line react-hooks/exhaustive-deps -- What: Deliberate Dependency Omission. Why: The new-row check is a fresh closure on every render, and listing it would re-run the scroll on every render. How: The effect re-runs on opeIdeStr and newDepAny, the values the caller supplies to say when the check's answer can change.
	}, [ opeIdeStr, newDepAny ] ); // What: Effect Dependency Array. Why: This scroll only ever needs to reconsider itself when which row is open, or the value deciding whether it's new, actually changes. How: opeIdeStr is read in the skip guard and newDepAny is whatever the caller's own new-row check reads.


}

// #endregion useNewScrFun

// #endregion Hooks



// #region Exports

export { useInsRepFun, useNewScrFun }; // What: Named Exports. Why: These are the two hooks this file offers. How: Both hooks are exported in one statement.

// #endregion Exports


