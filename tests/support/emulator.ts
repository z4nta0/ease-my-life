


// #region Imports

import { EMU_PRO_STR } from '../../src/emulator-project.ts'; // What: Emulator Project String. Why: The cloud copy's address names the demo project. How: This is its ID.

// #endregion Imports



/**
 * emulator.ts = Emulator
 *
 * @summary
 * The Firebase Emulator's auth and Firestore addresses and the helpers that
 * post to its admin API and read or write a cloud copy as its owner, shared
 * by the Playwright suites that sign in and the payments test that runs under
 * Node's own test runner. It imports only the dependency-free project ID, so
 * Node can load it without Playwright.
 *
 * Sections:
 *  - Types
 *  - Constants
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type AdmRepTyp = { idToken : string, localId : string, users : { customAttributes? : string }[] }; // What: Admin Reply Type. Why: The emulator's admin replies carry a new account's ID and token, and a looked-up account's claims. How: This types the fields of the emulator's JSON reply that they read.

// #endregion Types



// #region Constants

const AUT_HOS_STR = '127.0.0.1:9099';                                                          // What: Authentication Host String. Why: The admin SDK and the admin calls reach the auth emulator at one address. How: This is its default host and port.
const AUT_EMU_STR = `http://${ AUT_HOS_STR }`;                                                 // What: Authentication Emulator String. Why: The admin calls reach the auth emulator. How: This is its host as a web address.
const FIR_EMU_STR = 'http://127.0.0.1:8080';                                                   // What: Firestore Emulator String. Why: The cloud copy in tests lives in the Firestore emulator. How: This is its default address.
const OWN_HEA_OBJ = { 'Authorization' : 'Bearer owner', 'Content-Type' : 'application/json' }; // What: Owner Headers Object. Why: The emulator treats the owner token as admin, and the admin and cloud copy requests send it with a JSON type. How: This holds the owner bearer token and the JSON content type.

// #endregion Constants



// #region Helpers

// #region admPosFun

/**
 * admPosFun = Admin Post Function
 *
 * @summary
 * Posts a JSON body to a path on the auth emulator's admin API as the
 * emulator's owner and parses the reply.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param adrPatStr - Address Path String: The path after the emulator's
 *                    address.
 * @param posBodObj - Post Body Object: The object sent as the JSON body.
 *
 * @returns A promise that resolves with the parsed reply.
 *
 * @example
 * ```ts
 * await admPosFun(adrPatStr, posBodObj) // => the emulator's JSON reply
 * ```
 *
*/

const admPosFun = ( adrPatStr : string, posBodObj : object ) : Promise< AdmRepTyp > => { // What: Admin Post Function. Why: The emulator's admin API creates, reads, and updates test accounts. How: This posts JSON as the emulator's owner and parses the reply.


	return fetch( `${ AUT_EMU_STR }${ adrPatStr }`, { // What: Emulator Post Call. Why: Each admin request is a JSON post to the emulator. How: This sends the options below to the admin address and parses the reply's JSON.


		body    : JSON.stringify( posBodObj ), // What: Request Body. Why: The emulator reads its input as JSON. How: This serializes posBodObj.
		headers : OWN_HEA_OBJ,                 // What: Request Headers. Why: The emulator's owner token grants admin access. How: This sends the owner bearer token and marks the body as JSON.
		method  : 'POST'                       // What: Request Method. Why: The admin API takes its input in a post. How: This posts.


	} ).then( ( resCurObj ) => resCurObj.json() ); // What: Reply JSON Parse. Why: The caller reads the emulator's reply as an object. How: This parses the response body as JSON.


};

// #endregion admPosFun



// #region manUrlFun

/**
 * manUrlFun = Manifest URL Function
 *
 * @summary
 * The REST address of an account's cloud copy manifest in the Firestore
 * emulator, which the specs read and write directly.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param uidValStr - UID Value String: The account's ID.
 *
 * @returns The manifest's address.
 *
 * @example
 * ```ts
 * manUrlFun('abc123') // => 'http://127.0.0.1:8080/.../users/abc123'
 * ```
 *
*/

const manUrlFun = ( uidValStr : string ) : string => `${ FIR_EMU_STR }/v1/projects/${ EMU_PRO_STR }/databases/(default)/documents/users/${ uidValStr }`; // What: Manifest URL Function. Why: The tests read and write the emulator's copy directly. How: This builds the manifest's REST address from the account's ID.

// #endregion manUrlFun



// #region ownFetFun

/**
 * ownFetFun = Owner Fetch Function
 *
 * @summary
 * Fetches an address on the Firestore emulator as its owner, whose bearer
 * token the emulator treats as full access, marking the body as JSON.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param fetAdrStr - Fetch Address String: The emulator address to fetch.
 * @param inpOptObj - Input Option Object: The fetch options besides the
 *                    headers, such as the method and body. It defaults to
 *                    none.
 *
 * @returns A promise that resolves with the response.
 *
 * @example
 * ```ts
 * await ownFetFun(manUrlFun(uidValStr)) // => the manifest's response
 * ```
 *
*/

const ownFetFun = ( fetAdrStr : string, inpOptObj : RequestInit = {} ) : Promise< Response > => fetch( fetAdrStr, { ...inpOptObj, headers : OWN_HEA_OBJ } ); // What: Owner Fetch Function. Why: The tests read and write the cloud copy as the emulator's owner. How: This fetches with the owner token and the JSON type.

// #endregion ownFetFun

// #endregion Helpers



// #region Exports

export { admPosFun, type AdmRepTyp, AUT_EMU_STR, AUT_HOS_STR, FIR_EMU_STR, manUrlFun, ownFetFun }; // What: Named Exports. Why: The emulator is reached through these. How: This exports them by name.

// #endregion Exports


