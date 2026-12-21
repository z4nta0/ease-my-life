


// #region Imports

import React from 'react'; // What: React. Why: The hook calls React.useState for the tour phase. How: This supplies the useState call.


import type { StaAppTyp } from '../core/data-model.ts'; // What: State App Type. Why: The hook reads the persisted onboarding state. How: This types the hook's staAppObj and its resumed tour.

// #endregion Imports



/**
 * tour-phase.ts = Tour Phase
 *
 * @summary
 * The phase setup the app feature, picker, page, and reminder mini-tours
 * share: whether a tour a reload interrupted resumes, and the tour's own
 * intro or running phase.
 *
 * Sections:
 *  - Hooks
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Hooks

// #region useTouPhaFun

/**
 * useTouPhaFun = Use Tour Phase Function
 *
 * @summary
 * Reads the persisted active tour and keeps the mini-tour's own top-level
 * phase, 'intro' while the modal shows and 'tour' while the guided tour runs.
 * The phase starts on 'tour' whenever the persisted active tour carries this
 * tour's own ID, since a reload then resumes it instead of showing the intro
 * again. The resumed tour is a checkpoint, not necessarily the exact step the
 * visitor was last on (see resBoo in onboarding/tour-runner.tsx).
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param staAppObj - State App Object: {@link useAppStaFun}
 * @param touIdeStr - Tour Identifier String: The ID this tour is persisted
 *                    under, such as `page-${ pagIdeStr }`.
 *
 * @returns The resumed tour (or null), the phase, and the phase's setter.
 *
 * @example
 * ```ts
 * useTouPhaFun(staAppObj, 'page-pickers')
 * // => { resTouObj, setTouPhaStr, touPhaStr }
 * ```
 *
*/

function useTouPhaFun ( staAppObj : StaAppTyp, touIdeStr : string ) : { resTouObj : StaAppTyp[ 'onboarding' ][ 'activeTour' ], setTouPhaStr : React.Dispatch< React.SetStateAction< string > >, touPhaStr : string } {


	const onbStaObj = staAppObj.onboarding;                                                                        // What: Onboarding State Object. Why: A reload restores the persisted activeTour, so this decides whether to skip the intro modal and which step to land on. How: This reads staAppObj.onboarding, which migStaFun guarantees on every state.
	const resTouObj = onbStaObj.activeTour && onbStaObj.activeTour.id === touIdeStr ? onbStaObj.activeTour : null; // What: Resume Tour Object. Why: A reload resumes from the persisted checkpoint rather than the intro. How: This reads onbStaObj.activeTour back out only when its own ID matches touIdeStr.

	const [ touPhaStr, setTouPhaStr ] = React.useState( resTouObj ? 'tour' : 'intro' ); // What: Tour Phase String And Setter. Why: This is the mini-tour's own top-level position, 'intro' (the modal showing) or 'tour' (the guided tour running). How: This starts on 'tour' whenever resTouObj says a tour was left running, otherwise 'intro'.



	return { resTouObj, setTouPhaStr, touPhaStr }; // What: Tour Phase Return. Why: Each mini-tour reads the resumed tour and sets or reads the phase. How: This returns resTouObj, setTouPhaStr, and touPhaStr.


}

// #endregion useTouPhaFun

// #endregion Hooks



// #region Exports

export { useTouPhaFun }; // What: Named Export. Why: The four mini-tours share this hook. How: This exports useTouPhaFun by name.

// #endregion Exports


