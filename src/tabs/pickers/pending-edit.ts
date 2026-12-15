


/**
 * pending-edit.ts = Pending Edit
 *
 * @summary
 * The pending-editor switching shared by the Pickers tab's pool and the
 * create form's item list. penFacFun builds the pair of functions that open
 * an item's editor from any state: when another editor or the new-item draft
 * is open, it is closed first, and the requested editor is staged in a
 * reference to open once the closing animation ends.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

type PffArgTyp = {                                  // What: Pending Factory Function Argument Type. Why: Switching editors needs the open editor's state and the callbacks that change it. How: This lists the state and callbacks the factory reads.
	cloNewFun : () => void;                         // What: Close New Function. Why: Switching away from an in-progress new item discards it rather than saving it. How: This starts the new item's closing animation in its 'cancel' shape.
	curEdiStr : string | null;                      // What: Current Edit String. Why: Re-clicking the row already open must do nothing, and another open editor must close first. How: This is the ID of the item whose editor is open, or null.
	hasNewBoo : boolean;                            // What: Has New Boolean. Why: An in-progress new item must close before another editor opens. How: This is true while the new-item form or draft is open.
	opeEdiFun : ( tarIdeStr : string ) => void;     // What: Open Edit Function. Why: Once nothing is in the way, the requested editor opens. How: This opens the editor for the given item ID.
	penEdiRef : React.RefObject< string | null >;   // What: Pending Edit Reference. Why: The requested edit must survive until the closing animation ends. How: This holds the item ID to reopen, consumed by opePenFun.
	setEdiCloFun : ( ediCloBoo : boolean ) => void; // What: Set Edit Closing Function. Why: Closing the open editor plays its own out-animation. How: This flips the editor's closing flag.
};

type PffResTyp = {                                 // What: Pending Factory Function Result Type. Why: The factory hands back two functions that together switch editors. How: This lists the pair the factory returns.
	opePenFun : () => void;                        // What: Open Pending Function. Why: A closing editor slot finishes by opening the edit requested meanwhile. How: This opens and clears the staged item ID.
	staEdiFun : ( tarIdeStr : string ) => void;    // What: Start Edit Function. Why: A row's "Edit" button starts an edit from any state. How: This opens the editor directly or closes whatever is in the way first.
};

// #region penFacFun

/**
 * penFacFun = Pending Factory Function
 *
 * @summary
 * Builds opePenFun and staEdiFun over one list's own state. staEdiFun opens
 * an item's editor from any state: it does nothing when that editor is
 * already open, closes another open editor or the new-item draft first
 * (dropping its unsaved draft) while staging the item ID in penEdiRef, and
 * otherwise opens the editor directly. opePenFun then opens the staged item
 * once the closing animation ends, clearing the request so it runs once.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.cloNewFun    - Close New Function: Starts the new item's
 *                             closing animation in its 'cancel' shape.
 * @param props.curEdiStr    - Current Edit String: The ID of the item whose
 *                             editor is open, or null.
 * @param props.hasNewBoo    - Has New Boolean: Whether the new-item form or
 *                             draft is open.
 * @param props.opeEdiFun    - Open Edit Function: Opens an item's editor.
 * @param props.penEdiRef    - Pending Edit Reference: Holds the item ID to
 *                             reopen once a closing editor ends.
 * @param props.setEdiCloFun - Set Edit Closing Function: Flips the open
 *                             editor's closing flag.
 *
 * @returns The staged-editor opener and the edit starter.
 *
 * @example
 * ```ts
 * penFacFun({ cloNewFun, curEdiStr, ... }) // => { opePenFun, staEdiFun }
 * ```
 *
*/

const penFacFun = ( { cloNewFun, curEdiStr, hasNewBoo, opeEdiFun, penEdiRef, setEdiCloFun } : PffArgTyp ) : PffResTyp => { // What: Pending Factory Function. Why: Editor switching is written once, over whatever state the factory is given. How: This closes over the caller's state and callbacks and returns the pair.



	// #region opePenFun

	/**
	 * opePenFun = Open Pending Function
	 *
	 * @summary
	 * Opens the editor staEdiFun staged in penEdiRef while another item's
	 * editor or the new-item draft was closing, clearing the request first so
	 * it runs once. It does nothing when no editor is pending.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param void - This function takes no parameters.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * opePenFun() // => void
	 * ```
	 *
	*/

	const opePenFun = () => { // What: Open Pending Function. Why: Both closing editor slots finish by opening whatever edit was requested meanwhile. How: This reads and clears penEdiRef, then opens that editor through opeEdiFun.


		const tarIdeStr = penEdiRef.current; // What: Target Identifier String. Why: The pending editor request must be read before it's cleared. How: This copies penEdiRef.current.


		if ( !tarIdeStr ) return; // What: No Pending Guard. Why: A close with no editor waiting has nothing to open. How: This bails out when penEdiRef held nothing.



		penEdiRef.current = null; // What: Pending Clear. Why: The request is being handled now, so it must not run twice. How: This resets penEdiRef to null.


		opeEdiFun( tarIdeStr ); // What: Open Editor Call. Why: The editor the user asked for opens once the previous one has closed. How: This calls opeEdiFun with tarIdeStr.


	};

	// #endregion opePenFun



	// #region staEdiFun

	/**
	 * staEdiFun = Start Edit Function
	 *
	 * @summary
	 * Starts editing an item from any state. When another item's editor or the
	 * new-item draft is open, it closes that one first (dropping its unsaved
	 * draft) and stages tarIdeStr so the requested editor opens once the
	 * closing animation finishes; otherwise it opens the editor directly.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param tarIdeStr - Target Identifier String: The ID of the item to edit.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * staEdiFun(tarIdeStr) // => void
	 * ```
	 *
	*/

	const staEdiFun = ( tarIdeStr : string ) => { // What: Start Edit Function. Why: Switching straight from one open editor to another (or from the new-item draft) needs to close whatever's currently open first, dropping its unsaved draft, before this edit can actually open. How: This closes an existing editor or the new-item draft, staging tarIdeStr to reopen once that closing animation finishes, or opens directly when nothing is in the way.


		if ( curEdiStr === tarIdeStr ) return; // What: Already Open Guard. Why: Re-clicking "Edit" on the exact same row that's already open should do nothing. How: This bails out when tarIdeStr matches the currently-open editor.



		if ( curEdiStr ) { // What: Other Editor Open Branch. Why: Another item's editor is already open and must be closed, dropping its unsaved draft, before this one can open. How: This stages tarIdeStr and starts that editor's own closing animation.


			penEdiRef.current = tarIdeStr; // What: Stage Reopen Call. Why: The requested edit must still open once the current one finishes closing. How: This stores tarIdeStr for opePenFun to pick up once the closing editor ends.


			setEdiCloFun( true ); // What: Start Closing Call. Why: This is what actually plays the current editor's own out-animation. How: This flips the editor's closing flag.



			return; // What: Early Return. Why: The requested edit must wait for the closing animation, not open immediately. How: This exits staEdiFun without calling opeEdiFun yet.


		}



		if ( hasNewBoo ) { // What: New Draft Open Branch. Why: A new item is in progress and must be closed (without saving) instead of silently no-oping. How: This stages tarIdeStr and starts the new item's own closing animation.


			penEdiRef.current = tarIdeStr; // What: Stage Reopen Call. Why: The requested edit must still open once the new item finishes closing. How: This stores tarIdeStr for opePenFun to pick up once the new item ends.


			cloNewFun(); // What: Cancel New Call. Why: Switching away from an in-progress new item discards it rather than silently saving it. How: This starts the new item's own closing animation in its 'cancel' shape.



			return; // What: Early Return. Why: The requested edit must wait for the closing animation, not open immediately. How: This exits staEdiFun without calling opeEdiFun yet.


		}



		opeEdiFun( tarIdeStr ); // What: Direct Open Call. Why: Neither another editor nor a new item was in the way, so the requested edit can open immediately. How: This calls opeEdiFun with the same tarIdeStr.


	};

	// #endregion staEdiFun



	return { opePenFun, staEdiFun }; // What: Pair Return. Why: The two functions work together, so both are handed back. How: This returns the two functions built above.


};

// #endregion penFacFun

// #endregion Helpers



// #region Exports

export { penFacFun }; // What: Named Export. Why: Pending-edit switching is built by one factory. How: This exports penFacFun by name.

// #endregion Exports


