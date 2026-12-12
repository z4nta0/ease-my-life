


/**
 * editor-slot.ts = Editor Slot
 *
 * @summary
 * The shared active-editor slot's release helper. The Today tab and the
 * Reminders section each keep one string slot naming the inline editor that
 * is open, and relEdiFun builds the updater that closes an editor without
 * clearing a slot a different editor has since claimed.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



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

export { relEdiFun }; // What: Named Export. Why: Both the Today tab and the Reminders section release the slot the same way. How: This exports relEdiFun by name.

// #endregion Exports


