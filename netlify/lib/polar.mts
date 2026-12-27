


// #region Imports

import { createHmac      } from 'node:crypto'; // What: Create HMAC. Why: Polar signs its webhooks with a shared secret. How: This computes the expected signature.
import { timingSafeEqual } from 'node:crypto'; // What: Timing Safe Equal. Why: A signature compared byte by byte at varying speed can leak it. How: This compares in constant time.

// #endregion Imports



/**
 * polar.mts = Polar
 *
 * @summary
 * What the Netlify Functions need to know about Polar, which sells the paid
 * sync upgrade. The production site talks to live Polar and every other
 * deploy (a preview, a branch) to Polar's sandbox, so a preview talks only
 * to the sandbox. Each has its own product, API address, and secrets.
 *
 * Polar signs each webhook the Standard Webhooks way: an HMAC-SHA256 of the
 * message ID, its timestamp, and its body, keyed by the endpoint's secret
 * (its base64-decoded bytes, for a secret written that way),
 * sent base64-encoded in the webhook-signature header. A webhook whose
 * signature doesn't match, or whose timestamp is more than five minutes
 * off, is refused, which keeps a forged webhook from marking an account as
 * paid.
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

type NetCotTyp = { deploy : { context : string } }; // What: Netlify Context Type. Why: The deploy context is the one field of Netlify's context the handlers read. How: This types that field.
type PolOrdTyp = { customer? : { email? : string, external_id? : string | null }, id : string, metadata? : Record< string, unknown >, product? : { id? : string }, product_id? : string, status? : string }; // What: Polar Order Type. Why: The webhook reads only a few fields of an order. How: This types those, marking optional the ones Polar may leave out.

// #endregion Types



// #region Constants

const API_LIV_STR = 'https://api.polar.sh';                 // What: API Live String. Why: Production checkouts are created on live Polar. How: This is its API address.
const API_SAN_STR = 'https://sandbox-api.polar.sh';         // What: API Sandbox String. Why: Previews create checkouts in Polar's sandbox. How: This is its API address.
const PRO_LIV_STR = '84f9df3f-576a-49be-a989-f7a75fb6b91e'; // What: Product Live String. Why: Production sells the live Ease My Life Sync product. How: This is its ID.
const PRO_SAN_STR = '16fd9863-be3a-4968-8423-53002acaba2f'; // What: Product Sandbox String. Why: Previews sell the sandbox copy of the product. How: This is its ID.
const TIM_TOL_NUM = 300;                                    // What: Time Tolerance Number. Why: A replayed old webhook must be refused. How: This allows five minutes, in seconds, between Polar's timestamp and now.

// #endregion Constants



// #region Helpers

// #region isaLivFun

/**
 * isaLivFun = Is-A Live Function
 *
 * @summary
 * Says whether a deploy talks to live Polar: Netlify's production deploy
 * context does, and every other context uses the sandbox.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param depCotStr - Deploy Context String: Netlify's deploy context.
 *
 * @returns True for the production context, false for any other.
 *
 * @example
 * ```ts
 * isaLivFun(netCotObj.deploy.context) // => true
 * ```
 *
*/

const isaLivFun = ( depCotStr : string ) : boolean => depCotStr === 'production'; // What: Is-A Live Function. Why: Production is the one deploy context that counts as live Polar. How: This is true for Netlify's production deploy context.

// #endregion isaLivFun



// #region ordUidFun

/**
 * ordUidFun = Order UID Function
 *
 * @summary
 * Reads which Firebase account an order belongs to, from the customer's
 * external ID or the order's firebaseUid metadata. It returns null for an
 * order that carries neither (a plain checkout link).
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param ordCurObj - Order Current Object: The webhook's order.
 *
 * @returns The account's ID, or null.
 *
 * @example
 * ```ts
 * ordUidFun(ordCurObj) // => 'k3j...'
 * ```
 *
*/

function ordUidFun ( ordCurObj : PolOrdTyp ) : string | null {


	const extIdeStr = ordCurObj.customer?.external_id; // What: External Identifier String. Why: The checkout tags its customer with the account's ID. How: This reads it.
	const metUidAny = ordCurObj.metadata?.firebaseUid; // What: Metadata UID Any. Why: The checkout also copies the ID into the order's metadata. How: This reads it.



	return extIdeStr || ( typeof metUidAny === 'string' && metUidAny ) || null; // What: Identifier Return. Why: Either tag names the account. How: This returns the first present, or null.


}

// #endregion ordUidFun



// #region proIdeFun

/**
 * proIdeFun = Product Identifier Function
 *
 * @summary
 * Picks the Polar product a deploy sells: the live product for the
 * production context and the sandbox copy for every other context, so a
 * deploy's product is chosen in one place.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param depCotStr - Deploy Context String: Netlify's deploy context.
 *
 * @returns The deploy's product ID.
 *
 * @example
 * ```ts
 * proIdeFun(netCotObj.deploy.context) // => 'a1b2c3d4-...'
 * ```
 *
*/

const proIdeFun = ( depCotStr : string ) : string => isaLivFun( depCotStr ) ? PRO_LIV_STR : PRO_SAN_STR; // What: Product Identifier Function. Why: Each Polar has its own copy of the product. How: This returns the live product ID for the production context and the sandbox ID otherwise.

// #endregion proIdeFun



// #region verWebFun

/**
 * verWebFun = Verify Webhook Function
 *
 * @summary
 * Checks a webhook's signature and timestamp the Standard Webhooks way (see
 * the file summary). The HMAC key is tried both as the secret's own bytes
 * and, when the secret (minus any whsec_ prefix) is valid base64, as the
 * bytes it decodes to. The signature header can list several v1 signatures,
 * and any one matching either key is enough.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param bodTexStr - Body Text String: The request body's raw text, exactly as
 *                    received.
 * @param reqHeaObj - Request Headers Object: The request's headers.
 * @param webSecStr - Webhook Secret String: The webhook signing secret, with
 *                    or without its whsec_ prefix.
 * @param nowSecNum - Now Seconds Number: The current time in seconds,
 *                    defaulting to the clock.
 *
 * @returns Null for a genuine, fresh webhook, or else which check failed:
 *          'missing headers', 'stale timestamp', or 'signature mismatch'.
 *
 * @example
 * ```ts
 * verWebFun(bodTexStr, reqCurObj.headers, webSecStr) // => null
 * ```
 *
*/

function verWebFun ( bodTexStr : string, reqHeaObj : Headers, webSecStr : string, nowSecNum : number = Math.floor( Date.now() / 1000 ) ) : string | null {


	// #region Header Validation

	const mesIdeStr = reqHeaObj.get( 'webhook-id' );        // What: Message Identifier String. Why: The ID is part of what's signed. How: This reads its header.
	const mesSigStr = reqHeaObj.get( 'webhook-signature' ); // What: Message Signature String. Why: These are the signatures to check. How: This reads their header.
	const mesTimStr = reqHeaObj.get( 'webhook-timestamp' ); // What: Message Timestamp String. Why: The time is signed and checked for freshness. How: This reads its header.

	const ideMisBoo = !mesIdeStr; // What: Identifier Missing Boolean. Why: The signature covers the ID. How: This is true without one.
	const sigMisBoo = !mesSigStr; // What: Signature Missing Boolean. Why: A request without a signature proves nothing. How: This is true without one.
	const timMisBoo = !mesTimStr; // What: Timestamp Missing Boolean. Why: The signature covers the time. How: This is true without one.

	const heaMisBoo = ideMisBoo || sigMisBoo || timMisBoo; // What: Header Missing Boolean. Why: Any missing header refuses the request. How: This combines them.


	if ( heaMisBoo ) return 'missing headers'; // What: Missing Header Guard. Why: An unsigned request isn't from Polar. How: This refuses it.



	if ( !( Math.abs( nowSecNum - Number( mesTimStr ) ) <= TIM_TOL_NUM ) ) return 'stale timestamp'; // What: Stale Timestamp Guard. Why: An old webhook could be replayed, and a timestamp that isn't a number is no better. How: This refuses one more than five minutes off, or unreadable.

	// #endregion Header Validation



	// #region Expected Signatures

	const b64KeyStr = webSecStr.startsWith( 'whsec_' ) ? webSecStr.slice( 6 ) : webSecStr; // What: Base64 Key String. Why: A Standard Webhooks secret may carry a whsec_ prefix before its base64 key. How: This drops it.

	const keyAliBoo = b64KeyStr.length % 4 === 0;                 // What: Key Aligned Boolean. Why: Base64 text comes in groups of four. How: This checks the length divides by four.
	const keyChaBoo = /^[A-Za-z0-9+/]*={0,2}$/.test( b64KeyStr ); // What: Key Character Boolean. Why: Base64 uses a fixed alphabet with optional padding. How: This tests every character.
	const keyFilBoo = b64KeyStr.length > 0;                       // What: Key Filled Boolean. Why: An empty key has nothing to decode. How: This checks for any characters.

	const b64ValBoo = keyFilBoo && keyAliBoo && keyChaBoo; // What: Base64 Valid Boolean. Why: Only a valid base64 string is also tried as a decoded key. How: This checks its length and characters.


	const keyBufArr = [ Buffer.from( webSecStr, 'utf8' ), ...( b64ValBoo ? [ Buffer.from( b64KeyStr, 'base64' ) ] : [] ) ]; // What: Key Buffer Array. Why: A signature may have been made with either key. How: This lists the secret's own bytes and, when valid, its decoded bytes.
	const sigConStr = `${ mesIdeStr }.${ Math.floor( Number( mesTimStr ) ) }.${ bodTexStr }`;                               // What: Signed Content String. Why: Polar signs the ID, the timestamp, and the body joined by dots. How: This builds the same text.
	const expSigArr = keyBufArr.map( ( keyBufObj ) => createHmac( 'sha256', keyBufObj ).update( sigConStr ).digest() );     // What: Expected Signature Array. Why: A genuine signature matches one of these. How: This signs the content with each key.

	// #endregion Expected Signatures



	const sigMatBoo = mesSigStr.split( ' ' ).some( ( sigEntStr ) => { // What: Signature Match Boolean. Why: Any listed v1 signature matching proves the webhook genuine. How: This compares each against every expected one in constant time.


		const [ sigVerStr, sigB64Str ] = sigEntStr.split( ',', 2 ); // What: Signature Version String. Why: Each entry starts with a version before its comma. How: This keeps the part before the first comma. // What: Signature Base64 String. Why: The base64 signature follows the comma. How: This keeps the part between the first comma and the next one, or the end.


		if ( sigVerStr !== 'v1' || !sigB64Str ) return false; // What: Unknown Version Guard. Why: Only v1 signatures are HMAC-SHA256. How: This skips any other entry.



		const sigBufObj = Buffer.from( sigB64Str, 'base64' ); // What: Signature Buffer Object. Why: The signature is compared as bytes. How: This decodes it.



		return expSigArr.some( ( expBufObj ) => sigBufObj.length === expBufObj.length && timingSafeEqual( sigBufObj, expBufObj ) ); // What: Entry Match Return. Why: Lengths must match before a constant-time compare. How: This checks each expected signature.


	} );



	return sigMatBoo ? null : 'signature mismatch'; // What: Result Return. Why: The result names why a webhook failed, or is null when it's genuine. How: This returns null for a match, or the reason.


}

// #endregion verWebFun

// #endregion Helpers



// #region Exports

export { API_LIV_STR, API_SAN_STR, isaLivFun, type NetCotTyp, ordUidFun, type PolOrdTyp, PRO_LIV_STR, PRO_SAN_STR, proIdeFun, verWebFun }; // What: Named Exports. Why: Polar's addresses, products, checks, and order and context types are kept in one place. How: This exports them by name.

// #endregion Exports


