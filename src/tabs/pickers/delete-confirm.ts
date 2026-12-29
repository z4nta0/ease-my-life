


// #region Imports

import React from 'react'; // What: React. Why: The confirm state is held in React state so the pool rows re-render as it changes. How: This is used directly (React.useState).


import { leaCloFun } from '../../ui/leave-close.ts'; // What: Leave Close Function. Why: Cancelling a delete closes its confirm with the shared leave animation handling. How: This is called with a finish function and a start-leaving function.

// #endregion Imports



/**
 * delete-confirm.ts = Delete Confirm
 *
 * @summary
 * The inline delete confirmation state for a pool row: which row is asking
 * to be deleted, which one is playing its leaving animation after "Cancel",
 * and the "Cancel" handler that plays it.
 *
 * Sections:
 *  - Hooks
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Hooks

// #region useDelConFun

/**
 * useDelConFun = Use Delete Confirm Function
 *
 * @summary
 * Holds a pool's delete confirmation. conDelStr is the ID of the row showing
 * its confirm row, set through setConDelStr. conLeaStr is the ID of the
 * row playing its leaving animation after "Cancel". canConFun backs out of the
 * pending delete: under reduced motion it clears the confirm state at once,
 * and otherwise it marks the row as leaving, then clears both once the
 * leaving animation's base duration step has passed. conRetStr is the ID of
 * the row that last came back that way, so its content can ease back in.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns The confirming, leaving, and returned IDs, the confirming ID's
 *          setter, and the "Cancel" handler.
 *
 * @example
 * ```ts
 * useDelConFun() // => { canConFun, conDelStr, conLeaStr, conRetStr, ... }
 * ```
 *
*/

function useDelConFun () : { canConFun : () => void, conDelStr : string | null, conLeaStr : string | null, conRetStr : string | null, setConDelStr : ( nexIdeStr : string | null ) => void } {


	const [ conDelStr, setConDelStr ] = React.useState< string | null >( null ); // What: Confirm Delete String And Setter. Why: Deleting a pool item asks for confirmation inline, in place of that row's own normal content. How: This holds the ID currently showing its own delete-confirm row.
	const [ conLeaStr, setConLeaStr ] = React.useState< string | null >( null ); // What: Confirm Leaving String And Setter. Why: Cancelling a delete confirmation needs its own out-animation before the row reverts to normal. How: This holds the ID currently playing that leaving animation, cleared once it finishes.
	const [ conRetStr, setConRetStr ] = React.useState< string | null >( null ); // What: Confirm Returned String And Setter. Why: A row's content that comes back after "Cancel" should ease in, which a row drawn for the first time shouldn't. How: This holds the ID of the row last cancelled.



	// #region canConFun

	/**
	 * canConFun = Cancel Confirm Function
	 *
	 * @summary
	 * Backs out of a pending item delete. Under reduced motion it clears the
	 * confirm state at once; otherwise it flags the confirm row as leaving so
	 * it plays its exit animation, then clears both once its exit's base
	 * duration step has passed.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * canConFun() // => void
	 * ```
	 *
	*/

	const canConFun = () => { // What: Cancel Confirm Function. Why: Cancelling a pending delete needs to play the row's leaving animation, unless reduced motion applies. How: This either clears conDelStr immediately, or stages conLeaStr for the base duration step first.


		leaCloFun( () => { // What: Leave Close Call. Why: Cancelling a pending delete plays the row's leaving animation, unless reduced motion applies. How: This passes leaCloFun a finish function that clears both IDs, and a start function that copies the current conDelStr into conLeaStr.


			setConLeaStr( null ); // What: Leaving Clear Call. Why: The confirm row has finished its exit animation, or reduced motion skipped it. How: This resets conLeaStr to null.

			setConDelStr( null ); // What: Confirm Clear Call. Why: No row stays in its delete-confirm state. How: This resets conDelStr to null.

			setConRetStr( conDelStr ); // What: Returned Record Call. Why: This row's content is about to come back. How: This records the cancelled ID.


		}, () => setConLeaStr( conDelStr ) ); // What: Leaving Stage Call. Why: The confirm row needs to actually play its own out-animation now. How: This copies the current conDelStr into conLeaStr.


	};

	// #endregion canConFun



	return { canConFun, conDelStr, conLeaStr, conRetStr, setConDelStr }; // What: Delete Confirm Return. Why: The caller needs the confirm state, its setter, and the "Cancel" handler. How: This returns canConFun, the three IDs, and setConDelStr.


}

// #endregion useDelConFun

// #endregion Hooks



// #region Exports

export { useDelConFun }; // What: Named Export. Why: The delete confirmation is one shared hook. How: This exports useDelConFun by name.

// #endregion Exports


