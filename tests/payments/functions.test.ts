


// #region Imports

import cheModObj from 'node:assert/strict';                       // What: Check Module Object. Why: The cases assert on what the handlers return, change, or send. How: This makes strict assertions.
import cheSerFun from '../../netlify/handlers/checkout.mts';      // What: Checkout Serve Function. Why: The checkout function is tested directly. How: This is its handler.
import webSerFun from '../../netlify/handlers/polar-webhook.mts'; // What: Webhook Serve Function. Why: The webhook function is tested directly. How: This is its handler.


import { admPosFun   } from '../support/emulator.ts';        // What: Admin Post Function. Why: The emulator's admin API creates and reads test accounts. How: This posts JSON as the emulator's owner and parses the reply.
import { AUT_HOS_STR } from '../support/emulator.ts';        // What: Authentication Host String. Why: The admin SDK is pointed at the auth emulator. How: This is its host and port.
import { before      } from 'node:test';                     // What: Before. Why: The handlers' setup is set once for every case. How: This runs it first.
import { createHmac  } from 'node:crypto';                   // What: Create HMAC. Why: Test webhooks are signed the way Polar signs them. How: This computes their signatures.
import { EMU_PRO_STR } from '../../src/emulator-project.ts'; // What: Emulator Project String. Why: Admin calls name the project. How: This is the demo project.
import { PRO_LIV_STR } from '../../netlify/lib/polar.mts';   // What: Product Live String. Why: Test orders are for the sync product. How: This is its ID.
import { PRO_SAN_STR } from '../../netlify/lib/polar.mts';   // What: Product Sandbox String. Why: A preview's checkout sells the sandbox product. How: This is its ID.
import { test        } from 'node:test';                     // What: Test. Why: Each case is its own test. How: This declares them.

// #endregion Imports



/**
 * functions.test.ts = Payment Functions Test
 *
 * @summary
 * Checks the two Netlify Functions behind the paid sync purchase, in Node's
 * own test runner (Playwright's loader can't load firebase-admin), against
 * the local auth emulator that npm run test:payments starts around the
 * suite. Each handler is called directly with a Request and a stand-in
 * for Netlify's context, with Polar's API stubbed out so no real checkout
 * is made. The cases cover the webhook's signature and claim handling,
 * such as refusing an unsigned webhook, and the checkout's sign-in and
 * setup checks.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const CHE_URL_STR = 'https://polar.sh/checkout/test';                          // What: Checkout URL String. Why: The stubbed Polar answers with this address and the function must pass it on. How: This is it.
const LIV_COT_OBJ = { deploy : { context : 'production' } };                   // What: Live Context Object. Why: Most cases run as the production site. How: This stands in for Netlify's context there.
const POL_TOK_STR = 'test-polar-token';                                        // What: Polar Token String. Why: The checkout needs a token to call Polar. How: This is the fake one the stub is given.
const PRE_COT_OBJ = { deploy : { context : 'deploy-preview' } };               // What: Preview Context Object. Why: A preview deploy sells from the sandbox and needs its own Polar token. How: This stands in for Netlify's context there.
const WEB_SEC_STR = 'test-webhook-secret';                                     // What: Webhook Secret String. Why: Test webhooks are signed with a known secret. How: This is it.
const WEB_URL_STR = 'https://easemylife.app/.netlify/functions/polar-webhook'; // What: Webhook URL String. Why: The webhook handler is called with a Request for this address. How: This is the address both webhook requests are built for.

// #endregion Constants



// #region Helpers

// #region accNewFun

/**
 * accNewFun = Account New Function
 *
 * @summary
 * Creates a test account in the auth emulator, optionally with a verified
 * email and starting claims, and signs it in to get an ID token.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param verEmaBoo - Verified Email Boolean: Whether the email counts as
 *                    verified.
 * @param staClaObj - Start Claims Object: Claims the account starts with,
 *                    defaulting to none.
 *
 * @returns A promise that resolves with the account's email, ID, and token.
 *
 * @example
 * ```ts
 * await accNewFun(true, { beta: true }) // => { emaStr, tokStr, uidStr }
 * ```
 *
*/

async function accNewFun ( verEmaBoo : boolean, staClaObj : object = {} ) : Promise< { emaStr : string, tokStr : string, uidStr : string } > {


	const emaAdrStr = `pay-${ Date.now() }-${ Math.random().toString( 36 ).slice( 2 ) }@example.com`;                      // What: Email Address String. Why: Each case needs its own account. How: This builds a unique address.
	const creBodObj = { email : emaAdrStr, password : 'unused-password', returnSecureToken : true };                       // What: Credentials Body Object. Why: The sign-up and the sign-in have to send the same values. How: Both calls post this one body. // What: Email Value. Why: The account is found by its address. How: This sends emaAdrStr. // What: Password Value. Why: The emulator's password accounts need one, and nothing reads it. How: This sends a fixed placeholder. // What: Return Secure Token Value. Why: The replies have to carry the account's token and ID. How: This asks for them.
	const sigNewObj = await admPosFun( '/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-api-key', creBodObj ); // What: Sign New Object. Why: The account has to exist. How: This creates it.


	await admPosFun( `/identitytoolkit.googleapis.com/v1/projects/${ EMU_PRO_STR }/accounts:update`, { // What: Account Setup Call. Why: Cases need a chosen verification and starting claims. How: This sets both.


		customAttributes : JSON.stringify( staClaObj ), // What: Custom Attributes Value. Why: The account starts with chosen claims. How: This serializes the claims object.
		emailVerified    : verEmaBoo,                   // What: Email Verified Value. Why: Cases need a chosen verification state. How: This passes the flag.
		localId          : sigNewObj.localId            // What: Local ID Value. Why: The update targets one account. How: This reads the new account's ID.


	} );


	const sigExiObj = await admPosFun( '/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key', creBodObj ); // What: Sign Existing Object. Why: A fresh token carries the new verification. How: This signs in again.



	return { emaStr : emaAdrStr, tokStr : sigExiObj.idToken, uidStr : sigNewObj.localId }; // What: Account Return. Why: Cases use the email, token, and ID. How: This returns them.


}

// #endregion accNewFun



// #region cheReqFun

/**
 * cheReqFun = Checkout Request Function
 *
 * @summary
 * Builds a checkout request the way the app sends one: a post carrying the
 * buyer's ID token as a bearer token, to the live site's checkout address or
 * to another site's.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param ideTokStr - Identifier Token String: The buyer's ID token, or an
 *                    empty one for someone not signed in.
 * @param cheUrlStr - Checkout URL String: The checkout address, defaulting to
 *                    the live site's.
 *
 * @returns The request.
 *
 * @example
 * ```ts
 * cheReqFun(accNewObj.tokStr) // => Request
 * ```
 *
*/

function cheReqFun ( ideTokStr : string, cheUrlStr : string = 'https://easemylife.app/.netlify/functions/checkout' ) : Request {


	return new Request( cheUrlStr, { // What: Checkout Request Return. Why: The handler takes a Request. How: This builds a post carrying the token.


		headers : { 'Authorization' : `Bearer ${ ideTokStr }` }, // What: Authorization Headers Value. Why: The handler verifies the buyer's token. How: This sends it as a bearer token.
		method  : 'POST'                                         // What: Method Value. Why: The checkout takes posts. How: This sets POST.


	} );


}

// #endregion cheReqFun



// #region claReaFun

/**
 * claReaFun = Claim Read Function
 *
 * @summary
 * Looks an account up in the auth emulator and returns its custom claims
 * parsed from JSON, or an empty object when it has none.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param uidValStr - UID Value String: The account's UID.
 *
 * @returns A promise that resolves with the account's custom claims.
 *
 * @example
 * ```ts
 * await claReaFun(uidValStr) // => { paid: true }
 * ```
 *
*/

const claReaFun = async ( uidValStr : string ) => JSON.parse( ( await admPosFun( `/identitytoolkit.googleapis.com/v1/projects/${ EMU_PRO_STR }/accounts:lookup`, { localId : [ uidValStr ] } ) ).users[ 0 ].customAttributes || '{}' ); // What: Claim Read Function. Why: Each webhook case checks the account's claims afterwards. How: This looks the account up and parses its custom claims.

// #endregion claReaFun



// #region ordEveFun

/**
 * ordEveFun = Order Event Function
 *
 * @summary
 * Builds a Polar order event for one account's order: the order's ID, the
 * product bought, and its status, as a paid order of the sync product unless
 * told otherwise.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param uidValStr - UID Value String: The buyer's account ID.
 * @param ordIdeStr - Order Identifier String: The order's ID.
 * @param proIdeStr - Product Identifier String: The product bought,
 *                    defaulting to the live sync product.
 * @param staValStr - Status Value String: The order's status, defaulting to
 *                    `paid`.
 * @param typValStr - Type Value String: The event's type, defaulting to
 *                    `order.paid`.
 *
 * @returns The event.
 *
 * @example
 * ```ts
 * ordEveFun(uidValStr, 'ord1') // => { data, type: 'order.paid' }
 * ```
 *
*/

function ordEveFun ( uidValStr : string, ordIdeStr : string, proIdeStr : string = PRO_LIV_STR, staValStr : string = 'paid', typValStr : string = 'order.paid' ) : object {


	return { data : { customer : { external_id : uidValStr }, id : ordIdeStr, product_id : proIdeStr, status : staValStr }, type : typValStr }; // What: Order Event Return. Why: This is how a webhook case delivers an order for the account. How: This builds the event Polar would send.


}

// #endregion ordEveFun



// #region webReqFun

/**
 * webReqFun = Webhook Request Function
 *
 * @summary
 * Builds a webhook request the way Polar sends one: the event as JSON,
 * signed with WEB_SEC_STR (or a wrong secret), stamped with a timestamp
 * (now, or a chosen number of seconds ago).
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param webEveObj - Webhook Event Object: The event to send.
 * @param sigSecAny - Signing Secret Any: The secret to sign with, or the
 *                    raw key bytes, defaulting to the real one.
 * @param ageSecNum - Age Seconds Number: How old the timestamp is,
 *                    defaulting to 0.
 *
 * @returns The request.
 *
 * @example
 * ```ts
 * webReqFun({ data, type: 'order.paid' }) // => Request
 * ```
 *
*/

function webReqFun ( webEveObj : object, sigSecAny : string | Buffer = WEB_SEC_STR, ageSecNum : number = 0 ) : Request {


	const bodTexStr = JSON.stringify( webEveObj );                           // What: Body Text String. Why: The signature covers the exact text. How: This serializes the event.
	const mesIdeStr = `msg_${ Date.now() }`;                                 // What: Message Identifier String. Why: Each webhook has an ID. How: This builds one.
	const mesTimStr = String( Math.floor( Date.now() / 1000 ) - ageSecNum ); // What: Message Timestamp String. Why: The timestamp is signed and checked. How: This is now, minus the chosen age.
	const sigValStr = createHmac( 'sha256', typeof sigSecAny === 'string' ? Buffer.from( sigSecAny, 'utf8' ) : sigSecAny ).update( `${ mesIdeStr }.${ mesTimStr }.${ bodTexStr }` ).digest( 'base64' ); // What: Signature Value String. Why: The webhook is signed as Polar signs it. How: This signs the ID, timestamp, and body.



	return new Request( WEB_URL_STR, { // What: Request Return. Why: The handler takes a Request. How: This builds it with Polar's three headers.


		body   : bodTexStr, // What: Body Value. Why: The handler reads the event text. How: This passes the signed text.
		method : 'POST',    // What: Method Value. Why: Webhooks arrive as posts. How: This sets POST.

		headers : { // What: Webhook Headers Object. Why: Polar sends three headers. How: This lists them.


			'webhook-id'        : mesIdeStr,           // What: Webhook ID Value. Why: The signature covers the message ID. How: This passes it.
			'webhook-signature' : `v1,${ sigValStr }`, // What: Webhook Signature Value. Why: The handler checks the signature. How: This prefixes the signature with its version.
			'webhook-timestamp' : mesTimStr            // What: Webhook Timestamp Value. Why: The handler refuses stale events. How: This passes the timestamp.


		}


	} );


}

// #endregion webReqFun

// #endregion Helpers



// #region Module Init

before( () => { // What: Setup Hook. Why: The handlers read their setup from the environment. How: This points Firebase at the emulator and sets test secrets.


	process.env.FIREBASE_AUTH_EMULATOR_HOST = AUT_HOS_STR;      // What: Emulator Host Setting. Why: The admin SDK must reach the emulator, never the real project. How: This names its host.
	process.env.POLAR_ACCESS_TOKEN          = POL_TOK_STR;      // What: Polar Token Setting. Why: The checkout needs a token to call Polar. How: This sets a fake one for the stub.
	process.env.POLAR_WEBHOOK_SECRET        = WEB_SEC_STR;      // What: Webhook Secret Setting. Why: The webhook checks signatures against it. How: This sets the test secret.


} );



test( 'a signed order.paid for the sync product sets the paid claim and keeps other claims', async () => { // What: Paid Order Test. Why: A purchase must unlock its account. How: This sends a tagged order and reads the claims.


	const accNewObj = await accNewFun( true, { beta : true } );                                           // What: Account New Object. Why: This is the buyer's account, with another claim to keep. How: This creates it.
	const webResObj = await webSerFun( webReqFun( ordEveFun( accNewObj.uidStr, 'ord1' ) ), LIV_COT_OBJ ); // What: Webhook Response Object. Why: The order is delivered. How: This calls the handler.


	cheModObj.equal( webResObj.status, 200 );                                                 // What: Status Assertion. Why: The order was handled. How: This expects 200.
	cheModObj.deepEqual( await claReaFun( accNewObj.uidStr ), { beta : true, paid : true } ); // What: Claim Assertion. Why: The account is paid and keeps its other claim. How: This reads both.


} );



test( 'the same signed event delivered twice inside the timestamp window leaves the claim as the first delivery did', async () => { // What: Repeated Delivery Test. Why: The five-minute timestamp window is the replay guard, so a repeated event must only set the same claim again. How: This sends one signed order.paid twice, then one signed full refund twice, and reads the claims.


	// #region Repeated Paid Delivery

	const accNewObj = await accNewFun( true, { beta : true } );           // What: Account New Object. Why: This is the buyer's account, with another claim to keep. How: This creates it.
	const paiReqObj = webReqFun( ordEveFun( accNewObj.uidStr, 'ord5' ) ); // What: Paid Request Object. Why: One signed request is delivered twice, the way a replay would arrive. How: This signs one order.paid.


	const firResObj = await webSerFun( paiReqObj.clone(), LIV_COT_OBJ ); // What: First Response Object. Why: The first delivery sets the claim. How: This sends a copy of the request.


	cheModObj.equal( firResObj.status, 200 );                                                 // What: First Status Assertion. Why: The first delivery was handled. How: This expects 200.
	cheModObj.deepEqual( await claReaFun( accNewObj.uidStr ), { beta : true, paid : true } ); // What: First Claim Assertion. Why: The account is paid. How: This reads both claims.


	const repResObj = await webSerFun( paiReqObj.clone(), LIV_COT_OBJ ); // What: Repeat Response Object. Why: The same event arrives again inside the window. How: This sends another copy of the request.


	cheModObj.equal( repResObj.status, 200 );                                                 // What: Repeat Status Assertion. Why: The repeat raises no error. How: This expects 200.
	cheModObj.deepEqual( await claReaFun( accNewObj.uidStr ), { beta : true, paid : true } ); // What: Repeat Claim Assertion. Why: The claim is the same as after the first delivery. How: This reads both claims.

	// #endregion Repeated Paid Delivery



	// #region Repeated Full Refund

	const refReqObj = webReqFun( ordEveFun( accNewObj.uidStr, 'ord5', PRO_LIV_STR, 'refunded', 'order.refunded' ) ); // What: Refund Request Object. Why: One signed refund is delivered twice. How: This signs one full refund.


	cheModObj.equal( ( await webSerFun( refReqObj.clone(), LIV_COT_OBJ ) ).status, 200 );      // What: First Refund Status Assertion. Why: The first refund was handled. How: This sends a copy and expects 200.
	cheModObj.deepEqual( await claReaFun( accNewObj.uidStr ), { beta : true, paid : false } ); // What: First Refund Claim Assertion. Why: The claim is cleared. How: This reads both claims.

	cheModObj.equal( ( await webSerFun( refReqObj.clone(), LIV_COT_OBJ ) ).status, 200 );      // What: Repeat Refund Status Assertion. Why: The repeat raises no error. How: This sends another copy and expects 200.
	cheModObj.deepEqual( await claReaFun( accNewObj.uidStr ), { beta : true, paid : false } ); // What: Repeat Refund Claim Assertion. Why: The claim stays cleared. How: This reads both claims.

	// #endregion Repeated Full Refund


} );



test( 'a webhook with a bad signature or an old timestamp is refused and changes nothing', async () => { // What: Signature Test. Why: Nobody but Polar may unlock an account. How: This sends forged and stale orders.


	const accNewObj = await accNewFun( true );               // What: Account New Object. Why: This is the target of the forged order. How: This creates it.
	const ordEveObj = ordEveFun( accNewObj.uidStr, 'ord2' ); // What: Order Event Object. Why: Both attempts send the same order. How: This builds it.


	cheModObj.equal( ( await webSerFun( webReqFun( ordEveObj, 'wrong-secret' ), LIV_COT_OBJ ) ).status, 403 );   // What: Forged Assertion. Why: A wrong secret's signature is refused. How: This expects 403.
	cheModObj.equal( ( await webSerFun( webReqFun( ordEveObj, WEB_SEC_STR, 600 ), LIV_COT_OBJ ) ).status, 403 ); // What: Stale Assertion. Why: A ten-minute-old webhook is refused. How: This expects 403.
	cheModObj.deepEqual( await claReaFun( accNewObj.uidStr ), {} );                                              // What: Unchanged Assertion. Why: Neither attempt unlocked anything. How: This expects no claims.


} );



test( 'an unsigned webhook with none of the signature headers is refused and changes nothing', async () => { // What: Unsigned Test. Why: A request that skips the signature headers altogether must never unlock an account. How: This posts a valid-looking order with no webhook headers and reads the claims.


	const accNewObj = await accNewFun( true );               // What: Account New Object. Why: This is the target of the unsigned order. How: This creates it.
	const ordEveObj = ordEveFun( accNewObj.uidStr, 'ord3' ); // What: Order Event Object. Why: The unsigned post carries an order that would unlock the account if it were trusted. How: This builds it.

	const unsReqObj = new Request( WEB_URL_STR, { // What: Unsigned Request Object. Why: The handler takes a Request, and this one has no webhook-id, webhook-signature, or webhook-timestamp header. How: This builds a plain post with the order as its body.


		body   : JSON.stringify( ordEveObj ), // What: Body String. Why: The unsigned post carries the order as its body. How: This serializes the order event.
		method : 'POST'                       // What: Method String. Why: The handler expects a post. How: This names the post method.


	} );


	cheModObj.equal( ( await webSerFun( unsReqObj, LIV_COT_OBJ ) ).status, 403 ); // What: Unsigned Assertion. Why: A post with no signature is refused. How: This expects 403.
	cheModObj.deepEqual( await claReaFun( accNewObj.uidStr ), {} );               // What: Unchanged Assertion. Why: The unsigned order unlocked nothing. How: This expects no claims.


} );



test( 'a whsec_ secret signs with its decoded key, as Polar signs', async () => { // What: Base64 Secret Test. Why: Polar's current secrets are base64 keys, which the first version of the check missed, refusing real deliveries. How: This sets a whsec_ secret and signs with its decoded bytes.


	// #region Signed Delivery Setup

	const keyRawObj = Buffer.from( 'polar-test-signing-key-bytes-0001' ); // What: Key Raw Object. Why: The signature is made with the raw key. How: This is a known key.
	const accNewObj = await accNewFun( true );                            // What: Account New Object. Why: This is the buyer's account. How: This creates it.


	process.env.POLAR_WEBHOOK_SECRET = `whsec_${ keyRawObj.toString( 'base64' ) }`; // What: Base64 Secret Setting. Why: This is the shape of a Polar secret. How: This writes the key as whsec_ plus base64.

	// #endregion Signed Delivery Setup



	// #region Webhook Delivery

	const webResObj = await webSerFun( webReqFun( ordEveFun( accNewObj.uidStr, 'ord5' ), keyRawObj ), LIV_COT_OBJ ); // What: Webhook Response Object. Why: The order is signed with the decoded key. How: This delivers it.


	process.env.POLAR_WEBHOOK_SECRET = WEB_SEC_STR; // What: Secret Restore. Why: Later cases sign with the plain secret. How: This puts it back.

	// #endregion Webhook Delivery



	// #region Claim Assertions

	cheModObj.equal( webResObj.status, 200 );                                    // What: Status Assertion. Why: The decoded key's signature is genuine. How: This expects 200.
	cheModObj.deepEqual( await claReaFun( accNewObj.uidStr ), { paid : true } ); // What: Claim Assertion. Why: The account is unlocked. How: This expects it paid.

	// #endregion Claim Assertions


} );



test( 'an untagged order finds its account by email, and only a full refund clears the claim', async () => { // What: Email And Refund Test. Why: A checkout-link purchase still unlocks, and a partial refund keeps sync. How: This pays by email, then refunds partly and fully.


	// #region Paid Delivery

	const accNewObj = await accNewFun( true );                                                                                // What: Account New Object. Why: This is the buyer's account. How: This creates it.
	const ordDatObj = { customer : { email : accNewObj.emaStr, external_id : null }, id : 'ord3', product_id : PRO_LIV_STR }; // What: Order Data Object. Why: The order names its buyer by email alone. How: This builds it.


	await webSerFun( webReqFun( { data : { ...ordDatObj, status : 'paid' }, type : 'order.paid' } ), LIV_COT_OBJ ); // What: Paid Delivery. Why: The purchase arrives. How: This sends order.paid.

	cheModObj.deepEqual( await claReaFun( accNewObj.uidStr ), { paid : true } ); // What: Email Match Assertion. Why: The email found the account. How: This expects it paid.

	// #endregion Paid Delivery



	// #region Partial Refund

	await webSerFun( webReqFun( { data : { ...ordDatObj, status : 'partially_refunded' }, type : 'order.refunded' } ), LIV_COT_OBJ ); // What: Partial Refund Delivery. Why: A partial refund keeps sync. How: This sends one.

	cheModObj.deepEqual( await claReaFun( accNewObj.uidStr ), { paid : true } ); // What: Partial Refund Assertion. Why: Sync stays unlocked. How: This expects it still paid.

	// #endregion Partial Refund



	// #region Full Refund

	await webSerFun( webReqFun( { data : { ...ordDatObj, status : 'refunded' }, type : 'order.refunded' } ), LIV_COT_OBJ ); // What: Full Refund Delivery. Why: A full refund takes sync away. How: This sends one.

	cheModObj.deepEqual( await claReaFun( accNewObj.uidStr ), { paid : false } ); // What: Full Refund Assertion. Why: Sync is locked again. How: This expects it unpaid.

	// #endregion Full Refund


} );



test( 'an order for another product is acknowledged and unlocks nothing', async () => { // What: Other Product Test. Why: Only the sync product unlocks sync. How: This sends an order for another product.


	const accNewObj = await accNewFun( true );                                                                               // What: Account New Object. Why: This is the buyer's account. How: This creates it.
	const webResObj = await webSerFun( webReqFun( ordEveFun( accNewObj.uidStr, 'ord4', 'another-product' ) ), LIV_COT_OBJ ); // What: Webhook Response Object. Why: The order is delivered. How: This calls the handler.


	cheModObj.equal( webResObj.status, 202 );                       // What: Acknowledged Assertion. Why: Polar shouldn't retry it. How: This expects 202.
	cheModObj.deepEqual( await claReaFun( accNewObj.uidStr ), {} ); // What: Unchanged Assertion. Why: Nothing was unlocked. How: This expects no claims.


} );



test( 'the checkout refuses a missing or unverified sign-in and a deploy without its Polar token', async () => { // What: Checkout Refusal Test. Why: Only a verified account may buy, and only where checkout is set up. How: This posts without a token, with an unverified one, and to a preview.


	// #region Test Accounts

	const unvAccObj = await accNewFun( false ); // What: Unverified Account Object. Why: This is an account without a verified email. How: This creates it.
	const verAccObj = await accNewFun( true );  // What: Verified Account Object. Why: This is a verified account, refused only where the token is missing. How: This creates it.

	// #endregion Test Accounts



	// #region Sign-In Refusals

	cheModObj.equal( ( await cheSerFun( cheReqFun( '' ), LIV_COT_OBJ ) ).status, 401 );               // What: No Token Assertion. Why: Someone who isn't signed in can't buy. How: This expects 401.
	cheModObj.equal( ( await cheSerFun( cheReqFun( unvAccObj.tokStr ), LIV_COT_OBJ ) ).status, 403 ); // What: Unverified Assertion. Why: An unverified email couldn't sync anyway. How: This expects 403.

	// #endregion Sign-In Refusals



	// #region Missing Token Refusal

	delete process.env.POLAR_ACCESS_TOKEN; // What: Token Removal. Why: A deploy context without its token must say checkout isn't set up. How: This removes it for the next check.


	cheModObj.equal( ( await cheSerFun( cheReqFun( verAccObj.tokStr ), PRE_COT_OBJ ) ).status, 503 ); // What: Missing Token Assertion. Why: A deploy without its token can't sell. How: This expects 503.


	process.env.POLAR_ACCESS_TOKEN = POL_TOK_STR; // What: Token Restore. Why: Later cases need it. How: This puts the fake token back.

	// #endregion Missing Token Refusal


} );



test( "the checkout asks Polar for the sync product tagged with the buyer's account, and a preview asks the sandbox", async () => { // What: Checkout Request Test. Why: The webhook relies on the checkout's tags. How: This stubs Polar's API and reads what the function sent.


	const accNewObj = await accNewFun( true ); // What: Account New Object. Why: This is the buyer's account. How: This creates it.
	const oriFetFun = globalThis.fetch;        // What: Original Fetch Function. Why: The stub must hand everything but Polar back to the real fetch. How: This keeps it.

	let polReqObj : { bodStr : string, urlStr : string } | null = null; // What: Polar Request Object. Why: The test reads what the function sent Polar. How: The stub stores it.


	globalThis.fetch = async ( reqAdrAny, reqOptObj ) => { // What: Fetch Stub. Why: No real checkout may be created. How: This answers Polar's API itself and passes other calls through.


		if ( !/^https:\/\/(sandbox-)?api\.polar\.sh/.test( String( reqAdrAny ) ) ) return oriFetFun( reqAdrAny, reqOptObj ); // What: Pass Through Guard. Why: The emulator calls must still work. How: This hands them to the real fetch.



		polReqObj = { // What: Polar Request Record. Why: The test checks it. How: This stores the address and body.


			bodStr : String( reqOptObj?.body ), // What: Body String Value. Why: The test checks what Polar was sent. How: This reads the request's body as text.
			urlStr : String( reqAdrAny )        // What: URL String Value. Why: The test checks where it was sent. How: This reads the address as text.


		};



		return Response.json( { url : CHE_URL_STR } ); // What: Stub Reply. Why: The function expects a checkout back. How: This returns a fake one.


	};



	try { // What: Checkout Call Try. Why: The real fetch has to come back even if the checkout fails. How: This calls the function and restores fetch after.


		const cheResObj = await cheSerFun( cheReqFun( accNewObj.tokStr ), LIV_COT_OBJ ); // What: Checkout Response Object. Why: The checkout is started. How: This calls the handler.


		cheModObj.deepEqual( await cheResObj.json(), { url : CHE_URL_STR } );       // What: Address Assertion. Why: The app sends the buyer to Polar's address. How: This expects it returned.
		cheModObj.equal( polReqObj!.urlStr, 'https://api.polar.sh/v1/checkouts/' ); // What: Endpoint Assertion. Why: Production uses live Polar. How: This checks the address. // What: Non-Null Note. Why: The stub stored the request. How: The ! tells TypeScript it exists.
		cheModObj.deepEqual( JSON.parse( polReqObj!.bodStr ), { customer_email : accNewObj.emaStr, external_customer_id : accNewObj.uidStr, metadata : { firebaseUid : accNewObj.uidStr }, products : [ PRO_LIV_STR ], success_url : 'https://easemylife.app/?purchase=sync' } ); // What: Body Assertion. Why: The webhook finds the account from these tags. How: This checks every field. // What: Non-Null Note. Why: The stub stored the request. How: The ! tells TypeScript it exists.

		await cheSerFun( cheReqFun( accNewObj.tokStr, 'https://paid-sync-accounts--ease-my-life.netlify.app/.netlify/functions/checkout' ), PRE_COT_OBJ ); // What: Preview Checkout Call. Why: A preview must never reach live Polar. How: This starts a checkout as a preview.

		cheModObj.equal( polReqObj!.urlStr, 'https://sandbox-api.polar.sh/v1/checkouts/' ); // What: Sandbox Endpoint Assertion. Why: Previews use the sandbox. How: This checks the address. // What: Non-Null Note. Why: The stub stored the request. How: The ! tells TypeScript it exists.
		cheModObj.deepEqual( JSON.parse( polReqObj!.bodStr ).products, [ PRO_SAN_STR ] );   // What: Sandbox Product Assertion. Why: Previews sell the sandbox product. How: This checks it. // What: Non-Null Note. Why: The stub stored the request. How: The ! tells TypeScript it exists.


	}

	finally { globalThis.fetch = oriFetFun; } // What: Fetch Restore. Why: The stub must not outlast this test, even when it fails. How: This puts the real fetch back.


} );

// #endregion Module Init


