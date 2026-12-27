


// #region Imports

import { admAutFun } from '../lib/admin-auth.mts'; // What: Admin Authentication Function. Why: The webhook sets and clears the paid claim. How: This returns Firebase's admin auth service.
import { ordUidFun } from '../lib/polar.mts';      // What: Order UID Function. Why: An order names its account through the checkout's tags. How: This reads them.
import { proIdeFun } from '../lib/polar.mts';      // What: Product Identifier Function. Why: Only the sync product unlocks sync, and each Polar has its own copy. How: This picks this deploy's product ID.
import { verWebFun } from '../lib/polar.mts';      // What: Verify Webhook Function. Why: Only Polar may mark an account paid. How: This checks the signature.


import type { NetCotTyp } from '../lib/polar.mts'; // What: Netlify Context Type. Why: The webhook reads which deploy it runs in. How: This types the one field of Netlify's context it uses.
import type { PolOrdTyp } from '../lib/polar.mts'; // What: Polar Order Type. Why: The webhook reads an order's fields. How: This types it.

// #endregion Imports



/**
 * polar-webhook.mts = Polar Webhook Function
 *
 * @summary
 * Receives Polar's order events and keeps each account's paid claim in step
 * with them. After checking the signature (anything unsigned or stale is
 * refused), an order.paid event for the sync product sets the claim, and an
 * order.refunded event that refunds the whole order clears it. The account
 * comes from the checkout's tags (ordUidFun), or else from the buyer's email,
 * so a purchase through a plain checkout link still unlocks the account the
 * buyer signs in with. An order whose account can't be found is logged and
 * acknowledged, so Polar doesn't retry it forever. Other events, and orders
 * for other products, are acknowledged and ignored.
 *
 * Setting the claim keeps any other claims the account has.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region ordAccFun

/**
 * ordAccFun = Order Account Function
 *
 * @summary
 * Finds the Firebase account an order belongs to: the one its checkout
 * tagged it with, or the one whose email matches the buyer's.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param ordCurObj - Order Current Object: The webhook's order.
 *
 * @returns A promise that resolves with the account's ID, or null when no
 *          account matches.
 * @see {@link tagUidStr}
 *
 * @example
 * ```ts
 * await ordAccFun(ordCurObj) // => 'k3j...'
 * ```
 *
*/

async function ordAccFun ( ordCurObj : PolOrdTyp ) : Promise< string | null > {


	const tagUidStr = ordUidFun( ordCurObj ); // What: Tagged UID String. Why: A checkout from the app tags its account. How: This reads the tag.


	if ( tagUidStr ) return tagUidStr; // What: Tagged Guard. Why: The tag names the account directly. How: This returns it.



	const buyEmaStr = ordCurObj.customer?.email; // What: Buyer Email String. Why: An untagged order can still be matched by its email. How: This reads it.


	if ( !buyEmaStr ) return null; // What: No Email Guard. Why: Without a tag or an email, nothing names the account. How: This returns null.



	try { return ( await admAutFun().getUserByEmail( buyEmaStr ) ).uid; } // What: Email Lookup Try. Why: The buyer may have an account under that email. How: This looks it up.

	catch { return null; } // What: Email Lookup Catch. Why: No account has that email yet. How: This returns null.


}

// #endregion ordAccFun



// #region webSerFun

/**
 * webSerFun = Webhook Serve Function
 *
 * @summary
 * Handles one webhook (see the file summary). It answers 405 for anything
 * but a POST, 503 when this deploy has no webhook secret, 403 for a bad
 * signature, 202 for an event it acknowledges without acting on, and 200
 * once the claim is set or cleared.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param reqCurObj - Request Current Object: Polar's request.
 * @param netCotObj - Netlify Context Object: Netlify's details of the
 *                    deploy running the function.
 *
 * @returns A promise that resolves with the response.
 *
 * @example
 * ```ts
 * await webSerFun(reqCurObj, netCotObj) // => Response
 * ```
 *
*/

async function webSerFun ( reqCurObj : Request, netCotObj : NetCotTyp ) : Promise< Response > {


	if ( reqCurObj.method !== 'POST' ) return new Response( 'Use POST.', { status : 405 } ); // What: Method Guard. Why: Polar only posts. How: This refuses any other method.



	// #region Signature Verification

	const webSecStr = process.env.POLAR_WEBHOOK_SECRET; // What: Webhook Secret String. Why: Signatures are checked against this deploy's secret. How: This reads it.


	if ( !webSecStr ) return new Response( 'Webhook not set up.', { status : 503 } ); // What: Setup Guard. Why: Without a secret, nothing can be trusted. How: This refuses.



	const bodTexStr = await reqCurObj.text();                               // What: Body Text String. Why: The signature covers the exact text. How: This reads it before parsing.
	const verFaiStr = verWebFun( bodTexStr, reqCurObj.headers, webSecStr ); // What: Verify Failure String. Why: Only Polar may change an account's claim. How: This checks the signature, giving the reason it failed or null.


	if ( verFaiStr ) { // What: Signature Check. Why: A refused webhook should say why. How: This logs the reason with the secret's length, never the secret, and refuses.


		console.warn( `Webhook refused: ${ verFaiStr } (secret length ${ webSecStr.length })` ); // What: Refusal Log. Why: The length helps spot a wrong or padded secret without exposing it. How: This logs the reason and length.



		return new Response( `Webhook refused: ${ verFaiStr }.`, { status : 403 } ); // What: Refusal Return. Why: The reason goes back to the sender with the status. How: This answers 403 with the reason.


	}

	// #endregion Signature Verification



	// #region Event Classification

	const proIdeStr = proIdeFun( netCotObj.deploy.context ); // What: Product Identifier String. Why: Only the sync product unlocks sync. How: This picks this deploy's product.

	const webEveObj : { data : PolOrdTyp, type : string } = JSON.parse( bodTexStr ); // What: Webhook Event Object. Why: The event's type and order decide what happens. How: This parses the body.

	const paiNowBoo = webEveObj.type === 'order.paid';                                             // What: Paid Now Boolean. Why: A payment sets the claim. How: This is true for order.paid.
	const proMatBoo = ( webEveObj.data.product_id || webEveObj.data.product?.id ) === proIdeStr;   // What: Product Match Boolean. Why: Only the sync product unlocks sync. How: This compares the order's product, read from product_id or, when that's missing, product.id, with this deploy's product ID.
	const refAllBoo = webEveObj.type === 'order.refunded' && webEveObj.data.status === 'refunded'; // What: Refunded All Boolean. Why: Only a full refund takes sync away. How: This is true for a refund that left the order fully refunded.


	if ( paiNowBoo && !proMatBoo ) console.warn( `Polar order ${ webEveObj.data.id } is for another product` ); // What: Product Mismatch Log. Why: A paid order that unlocks nothing is worth noticing, in case its product was misread. How: This logs the order's ID.



	const notPaiBoo = !paiNowBoo; // What: Not Paid Boolean. Why: An event that isn't a payment grants nothing. How: This negates paiNowBoo.
	const notRefBoo = !refAllBoo; // What: Not Refunded Boolean. Why: An event that isn't a full refund takes nothing away. How: This negates refAllBoo.
	const proMisBoo = !proMatBoo; // What: Product Mismatch Boolean. Why: Another product's order doesn't touch sync. How: This negates proMatBoo.

	const ignEveBoo = ( notPaiBoo && notRefBoo ) || proMisBoo; // What: Ignored Event Boolean. Why: Only a payment or full refund of the sync product changes a claim. How: This combines the three checks.


	if ( ignEveBoo ) return new Response( null, { status : 202 } ); // What: Ignored Event Guard. Why: Other events and products change nothing. How: This acknowledges them.

	// #endregion Event Classification



	// #region Account Lookup

	const accUidStr = await ordAccFun( webEveObj.data ); // What: Account UID String. Why: The claim belongs on the buyer's account. How: This finds it.


	if ( !accUidStr ) { // What: No Account Check. Why: A purchase whose account can't be found needs a person's attention, not endless retries. How: This logs the order and acknowledges it.


		console.warn( `No Firebase account for Polar order ${ webEveObj.data.id }` ); // What: Unmatched Log. Why: The order can be matched by hand from the log. How: This logs its ID.



		return new Response( null, { status : 202 } ); // What: Unmatched Return. Why: Polar should stop retrying. How: This acknowledges it.


	}

	// #endregion Account Lookup



	// #region Claim Write

	const admAutObj = admAutFun();                          // What: Admin Authentication Object. Why: The claim is set through it. How: This gets the service.
	const accRcdObj = await admAutObj.getUser( accUidStr ); // What: Account Record Object. Why: Other claims must survive. How: This reads the account's current claims.


	await admAutObj.setCustomUserClaims( accUidStr, { ...accRcdObj.customClaims, paid : paiNowBoo } ); // What: Claim Write Call. Why: The paid claim follows the order. How: This sets it true on payment and false on a full refund, keeping other claims.

	// #endregion Claim Write



	return new Response( null, { status : 200 } ); // What: Done Return. Why: Polar should know it landed. How: This answers 200.


}

// #endregion webSerFun

// #endregion Helpers



// #region Exports

export default webSerFun; // What: Default Export. Why: Netlify runs a function file's default export. How: This exports webSerFun as the handler.

// #endregion Exports


