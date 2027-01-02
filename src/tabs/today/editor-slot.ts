


/**
 * editor-slot.ts = Editor Slot
 *
 * @summary
 * The shared active-editor slot's quick-add reminder value and its release
 * helper. relEdiFun builds the updater that closes an editor without clearing
 * a slot a different editor has since claimed.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const ADD_REM_STR = 'reminder-add'; // What: Add Reminder String. Why: The reminders section and the reminder tour must claim and release the quick-add form under one slot value. How: This is the value the active-editor slot holds while the form is open.

// #endregion Constants



// #region Helpers

// #region relEdiFun

/**
 * relEdiFun = Release Editor Function
 *
 * @summary
 * Builds the updater that releases the shared active-editor slot, but only
 * while it still holds the given value. The slot may have moved on to a
 * different editor by the time a close runs, and that editor must stay open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param relSloStr - Release Slot String: The slot value this editor claimed,
 *                    such as 'reminder-add'.
 *
 * @returns An updater for the slot's setter that clears it only while it still
 *          equals the given value.
 *
 * @example
 * ```ts
 * setActEdiStr(relEdiFun('reminder-add')) // => void
 * ```
 *
*/

const relEdiFun = ( relSloStr : string ) => ( curEdiStr : string | null ) => curEdiStr === relSloStr ? null : curEdiStr; // What: Release Editor Function. Why: Closing an editor must never clear a slot a different editor has since claimed. How: This returns an updater that gives back null only while the slot still equals relSloStr, and the slot's current value otherwise.

// #endregion relEdiFun

// #endregion Helpers



// #region Exports

export { ADD_REM_STR, relEdiFun }; // What: Named Exports. Why: The quick-add slot value and the slot release helper are this file's public bindings. How: This exports both by name.

// #endregion Exports


