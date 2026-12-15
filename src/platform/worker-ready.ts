


/**
 * worker-ready.ts = Worker Ready
 *
 * @summary
 * The wait for the service worker to become ready, with a time limit.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region waiWorFun

/**
 * waiWorFun = Wait Worker Function
 *
 * @summary
 * Waits for the service worker to become ready, giving up after 3,000ms so a
 * page whose worker never activates isn't held back forever. It expects
 * navigator.serviceWorker and its ready promise to exist. The 3,000ms is a
 * behavior timeout, long enough for a worker still activating to finish. A
 * ready promise that rejects rejects this promise too.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns A promise that resolves with the live registration, or with null
 *          once the timeout wins.
 *
 * @example
 * ```ts
 * await waiWorFun() // => a ServiceWorkerRegistration, or null after 3,000ms
 * ```
 *
*/

function waiWorFun () : Promise< ServiceWorkerRegistration | null > {


	const worTimPro = new Promise< null >( ( resProFun ) => setTimeout( () => resProFun( null ), 3000 ) ); // What: Worker Timeout Promise. Why: The ready promise never settles on a page whose worker never becomes active. How: This resolves with null after 3,000ms.



	return Promise.race( [ navigator.serviceWorker.ready, worTimPro ] ); // What: Worker Wait Return. Why: The caller needs the registration, or null once the wait is cut short. How: This races the ready promise against worTimPro and hands back whichever settles first.


}

// #endregion waiWorFun

// #endregion Helpers



// #region Exports

export { waiWorFun }; // What: Named Export. Why: The worker wait is this file's one public binding. How: This exports waiWorFun by name at the very end of the file.

// #endregion Exports


