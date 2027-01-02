


// #region Imports

import { SED_NAM_OBJ } from './seed.ts'; // What: Seed Namespace Object. Why: The modes sort by their own display label, which its mode table holds. How: This is read through its MOD_DEF_OBJ in exiModFun below.


import type { ModNamTyp } from '../core/data-model.ts'; // What: Mode Name Type. Why: The result lists picker modes. How: This types exiModFun's return.
import type { PicRcdTyp } from '../core/data-model.ts'; // What: Picker Record Type. Why: Each helper reads a list of pickers. How: This types each helper's picker array.

// #endregion Imports



/**
 * filter-values.ts = Filter Values
 *
 * @summary
 * The distinct groups and modes a list of pickers actually uses, how many of
 * those pickers are visible, and which a conditional is attached to. A hidden
 * picker adds to none of them.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region attPicFun

/**
 * attPicFun = Attached Picker Function
 *
 * @summary
 * The visible pickers a conditional is attached to, in the order given. A
 * hidden picker is left out.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picLisArr - Picker List Array: The pickers to search.
 * @param conIdeStr - Conditional Identifier String: The conditional's ID.
 *
 * @returns The non-hidden pickers whose conditionalId matches.
 *
 * @example
 * ```ts
 * attPicFun(picLisArr, conIdeStr) // => [ picRcdObj ]
 * ```
 *
*/

const attPicFun = ( picLisArr : PicRcdTyp[], conIdeStr : string ) : PicRcdTyp[] => picLisArr.filter( ( picCurObj ) => picCurObj.conditionalId === conIdeStr && !picCurObj.hidden ); // What: Attached Picker Function. Why: Each conditional's picker list and count are worked out the same way. How: This keeps the non-hidden pickers whose conditionalId matches conIdeStr.

// #endregion attPicFun



// #region exiGroFun

/**
 * exiGroFun = Existing Group Function
 *
 * @summary
 * Collects each distinct group name the given pickers carry, once, skipping
 * a picker with no group and a hidden picker, and returns them in
 * alphabetical order.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picLisArr - Picker List Array: The pickers whose groups are
 *                    collected.
 *
 * @returns The distinct group names, sorted alphabetically.
 *
 * @example
 * ```ts
 * exiGroFun(picLisArr) // => [ 'Chores', 'Meals' ]
 * ```
 *
*/

const exiGroFun = ( picLisArr : PicRcdTyp[] ) : string[] => { // What: Existing Group Function. Why: Every filter row and form chip list needs the groups in use, collected the same way. How: This walks picLisArr once, collecting each group the first time it's seen, then sorts them.


	const seeGroArr : string[] = []; // What: Seen Group Array. Why: The walk below needs to track which group names have already been collected, preserving nothing about order (the final sort handles that). How: This starts empty and is pushed to below.


	for ( const picCurObj of picLisArr ) { // What: Group Collect Loop. Why: Each distinct group name among the non-hidden pickers needs collecting once. How: This pushes picCurObj.group whenever it's set, the picker isn't hidden, and it isn't already collected.


		const hasGroBoo = Boolean( picCurObj.group );             // What: Has Group Boolean. Why: A picker with no group adds nothing to the list. How: This coerces picCurObj.group to a boolean.
		const notHidBoo = !picCurObj.hidden;                      // What: Not Hidden Boolean. Why: A hidden picker's group shouldn't surface. How: This negates picCurObj.hidden.
		const unsGroBoo = !seeGroArr.includes( picCurObj.group ); // What: Unseen Group Boolean. Why: Each group name is collected once. How: This checks seeGroArr doesn't hold it yet.

		const addGroBoo = hasGroBoo && notHidBoo && unsGroBoo; // What: Add Group Boolean. Why: Only a real, visible, not-yet-collected group is added. How: This ANDs the 3 checks above.


		if ( addGroBoo ) seeGroArr.push( picCurObj.group ); // What: Group Push Guard. Why: This is the actual collection step. How: This pushes the group name when addGroBoo is true.


	}



	return seeGroArr.sort( ( groOneStr, groTwoStr ) => groOneStr.localeCompare( groTwoStr ) ); // What: Seen Array Return. Why: The filter rows need these alphabetized. How: This sorts seeGroArr via localeCompare.


};

// #endregion exiGroFun



// #region exiModFun

/**
 * exiModFun = Existing Mode Function
 *
 * @summary
 * Collects each distinct mode the given pickers use, once, skipping a hidden
 * picker, and returns them sorted by each mode's own display label rather
 * than its key.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picLisArr - Picker List Array: The pickers whose modes are
 *                    collected.
 *
 * @returns The distinct modes, sorted by display label.
 *
 * @example
 * ```ts
 * exiModFun(picLisArr) // => [ 'dynamic', 'random' ]
 * ```
 *
*/

const exiModFun = ( picLisArr : PicRcdTyp[] ) : ModNamTyp[] => { // What: Existing Mode Function. Why: Every Type filter row needs the modes in use, collected the same way. How: This walks picLisArr once, collecting each non-hidden mode, then sorts them by display label.


	const seeModSet = new Set< ModNamTyp >(); // What: Seen Mode Set. Why: A Set naturally de-duplicates modes without a manual includes() check. How: This starts empty and is added to below.


	for ( const picCurObj of picLisArr ) if ( !picCurObj.hidden ) seeModSet.add( picCurObj.mode ); // What: Mode Collect Loop. Why: Every non-hidden picker's own mode needs collecting. How: This adds picCurObj.mode to seeModSet whenever the picker isn't hidden.



	return [ ...seeModSet ].sort( ( modOneStr, modTwoStr ) => SED_NAM_OBJ.MOD_DEF_OBJ[ modOneStr ].labStr.localeCompare( SED_NAM_OBJ.MOD_DEF_OBJ[ modTwoStr ].labStr ) ); // What: Seen Set Return. Why: The filter rows need these alphabetized by their own display label, not their raw key. How: This spreads seeModSet into an array and sorts by each mode's own SED_NAM_OBJ.MOD_DEF_OBJ label.


};

// #endregion exiModFun



// #region visCouFun

/**
 * visCouFun = Visible Count Function
 *
 * @summary
 * Counts the pickers that aren't hidden, which is the total a filter row's
 * "All" pill shows, such as the Group row's.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picLisArr - Picker List Array: The pickers to count, hidden ones
 *                    included.
 *
 * @returns How many of picLisArr's pickers aren't hidden.
 *
 * @example
 * ```ts
 * visCouFun(picLisArr) // => 4
 * ```
 *
*/

const visCouFun = ( picLisArr : PicRcdTyp[] ) : number => picLisArr.filter( ( picCurObj ) => !picCurObj.hidden ).length; // What: Visible Count Function. Why: A filter row's "All" pill, such as the Group row's, needs the total of visible pickers. How: This keeps the pickers whose hidden flag is unset and returns how many remain.

// #endregion visCouFun

// #endregion Helpers



// #region Exports

export { attPicFun, exiGroFun, exiModFun, visCouFun }; // What: Named Exports. Why: These are the module's collectors, its visible count, and its attached picker list. How: This exports each by name.

// #endregion Exports


