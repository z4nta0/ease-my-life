


/**
 * storage-read.ts = Storage Read
 *
 * @summary
 * Reads browser storage without knowing anything about the app: stoGetFun
 * reads one localStorage key and treats a browser that blocks or breaks
 * storage as an empty key instead of letting the read throw.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region stoGetFun

/**
 * stoGetFun = Storage Get Function
 *
 * @summary
 * Reads one localStorage value without throwing. A browser that blocks or
 * breaks localStorage gives null, the same as a key that was never written, so
 * callers treat both as not set.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param stoKeyStr - Storage Key String: The localStorage key to read.
 *
 * @returns The stored text, or null when the key is unset or the read failed.
 *
 * @example
 * ```ts
 * stoGetFun(stoKeyStr) // => '2026-11-21'
 * ```
 *
*/

const stoGetFun = ( stoKeyStr : string ) => { // What: Storage Get Function. Why: localStorage can throw when a browser blocks or breaks it, and a failed read should never crash the caller. How: This wraps getItem in a try/catch, returning null on any failure instead of throwing.


	try { return localStorage.getItem( stoKeyStr ); } // What: Storage Get Try. Why: This is the actual read this function exists to perform. How: This returns whatever getItem resolves to for stoKeyStr, including null when the key isn't set.

	catch { return null; } // What: Storage Get Guard. Why: A browser that blocks or breaks localStorage can throw on read. How: This returns null instead of letting the error propagate.


};

// #endregion stoGetFun

// #endregion Helpers



// #region Exports

export { stoGetFun }; // What: Named Export. Why: Both the notifier and the sync runner read storage safely. How: This exports stoGetFun by name.

// #endregion Exports


