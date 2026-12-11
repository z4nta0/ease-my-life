


/**
 * storage-read.ts = Storage Read
 *
 * @summary
 * Reads and writes browser storage without knowing anything about the app:
 * stoGetFun reads one localStorage key and treats a browser that blocks or
 * breaks storage as an empty key instead of letting the read throw, and
 * stoSetFun writes one key and ignores a write the browser refuses.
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



// #region stoSetFun

/**
 * stoSetFun = Storage Set Function
 *
 * @summary
 * Writes one localStorage value without throwing. A browser that blocks
 * localStorage, or one whose quota is full, silently keeps nothing, so a
 * caller that only records a flag never crashes over it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param stoKeyStr - Storage Key String: The localStorage key to write.
 * @param stoValStr - Storage Value String: The text to store under that key.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * stoSetFun(stoKeyStr, '1') // => void
 * ```
 *
*/

const stoSetFun = ( stoKeyStr : string, stoValStr : string ) => { // What: Storage Set Function. Why: A failed write should never crash the caller, the same as a failed read in stoGetFun. How: This wraps setItem in a try/catch, silently doing nothing on any failure.


	try { localStorage.setItem( stoKeyStr, stoValStr ); } // What: Storage Set Try. Why: This is the actual write this function exists to perform. How: This calls setItem with stoKeyStr and stoValStr.

	catch {} // What: Storage Set Guard. Why: A private-mode or full-quota localStorage can throw on write. How: This silently does nothing instead of letting the error propagate.


};

// #endregion stoSetFun

// #endregion Helpers



// #region Exports

export { stoGetFun, stoSetFun }; // What: Named Exports. Why: The notifier, the sync runner, and the persistence request read and write storage safely. How: This exports stoGetFun and stoSetFun by name.

// #endregion Exports


