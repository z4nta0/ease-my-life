


// #region Imports

import { admPosFun   } from './emulator.ts';                 // What: Admin Post Function. Why: Accounts are created and given their claim through the emulator's admin API. How: This posts to it.
import { AUT_EMU_STR } from './emulator.ts';                 // What: Authentication Emulator String. Why: Emailed sign-in links are read back from the auth emulator. How: This is its address.
import { EMU_PRO_STR } from '../../src/emulator-project.ts'; // What: Emulator Project String. Why: Admin calls name the project. How: This is the demo project.
import { expect      } from '@playwright/test';              // What: Expect. Why: Signing in waits for what the page shows. How: This makes the assertions.
import { manUrlFun   } from './emulator.ts';                 // What: Manifest URL Function. Why: The first-sync choice needs a cloud copy. How: This builds its REST address.
import { opeWriFun   } from './app.ts';                      // What: Open Written State Function. Why: A device signing in with data starts from a saved state. How: This writes it and opens the app.
import { ownFetFun   } from './emulator.ts';                 // What: Owner Fetch Function. Why: The cloud copy is written as the emulator's owner. How: This fetches with the owner's rights.
import { reaFixFun   } from './fixture.ts';                  // What: Read Fixture Function. Why: A device signing in with data uploads the real-data backup. How: This reads it.
import { selTabFun   } from './app.ts';                      // What: Select Tab Function. Why: Sign-in happens on the Settings tab. How: This switches to it.
import { subHolFun   } from './app.ts';                      // What: Submit Holiday Function. Why: The change to sync is a holiday added through the real form. How: This names, dates, and adds it.
import { waiStaFun   } from './storage.ts';                  // What: Wait State Function. Why: The holiday must be saved before it can sync. How: This polls the saved state.


import type { AdmRepTyp } from './emulator.ts';                // What: Admin Reply Type. Why: The claim helper hands back the emulator's reply. How: This types claSetFun's result.
import type { Page      } from '@playwright/test';             // What: Page. Why: The helpers drive one device's page. How: This types their page parameter.
import type { StaAppTyp } from '../../src/core/data-model.ts'; // What: State App Type. Why: A device signing in with data starts from a saved state. How: This types the state its helper writes.

// #endregion Imports



/**
 * account.ts = Account
 *
 * @summary
 * Helpers for the suites that sign in against the Firebase Emulator, which
 * their npm scripts start around them. The emulator's admin API creates an
 * account and gives it the paid claim, standing in for the payment webhook,
 * and reads back each emailed sign-in link, which a device then opens the
 * way a person would.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region claSetFun

/**
 * claSetFun = Claim Set Function
 *
 * @summary
 * Sets the paid claim on an emulator account, standing in for the payment
 * webhook.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param uidValStr - UID Value String: The account's ID.
 *
 * @returns A promise that resolves with the emulator's reply.
 *
 * @example
 * ```ts
 * await claSetFun(uidValStr) // => the emulator's reply
 * ```
 *
*/

const claSetFun = ( uidValStr : string ) : Promise< AdmRepTyp > => ( // What: Claim Set Function. Why: Tests stand in for the payment webhook. How: This sets an account's paid claim.


	admPosFun( `/identitytoolkit.googleapis.com/v1/projects/${ EMU_PRO_STR }/accounts:update`, { // What: Account Update Call. Why: The claim is set through the emulator's account update. How: This posts the claim and the account's ID.


		customAttributes : JSON.stringify( { paid : true } ), // What: Custom Attributes Value. Why: The paid claim unlocks sync. How: This serializes the claim.
		localId          : uidValStr                          // What: Local ID Value. Why: The update targets one account. How: This reads the account's ID.


	} )


);

// #endregion claSetFun



// #region creAccFun

/**
 * creAccFun = Create Account Function
 *
 * @summary
 * Creates the account in the auth emulator and, unless told otherwise, gives
 * it the paid claim before anyone signs in, so the first token either device
 * receives already carries it, as it would after a purchase and a token
 * refresh. The account starts with a throwaway password that nothing uses, and
 * the emailed link then signs in to the same account and verifies its address.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param emaAdrStr - Email Address String: The account's address.
 * @param paiValBoo - Paid Value Boolean: Whether it starts paid, defaulting
 *                    to true.
 *
 * @returns A promise that resolves with the account's ID.
 *
 * @example
 * ```ts
 * await creAccFun('sync@example.com') // => the account's ID
 * ```
 *
*/

async function creAccFun ( emaAdrStr : string, paiValBoo : boolean = true ) : Promise< string > {


	const sigNewObj = await admPosFun( '/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-api-key', { email : emaAdrStr, password : 'unused-password', returnSecureToken : true } ); // What: Sign New Object. Why: The account has to exist before its claim is set. How: This creates it.


	if ( paiValBoo ) await claSetFun( sigNewObj.localId ); // What: Paid Claim Call. Why: Only a paid account syncs, and the webhook that sets this doesn't run here. How: This sets the paid claim unless the account starts unpaid.



	return sigNewObj.localId; // What: Identifier Return. Why: The account's ID names it in later admin calls. How: This returns the account's ID.


}

// #endregion creAccFun



// #region holSavFun

/**
 * holSavFun = Holiday Save Function
 *
 * @summary
 * Adds a custom holiday on the Settings tab through the real form, naming it,
 * dating it, and pressing "Add", then waits for it in storage, so the
 * change is saved and waiting to sync. It expects the Settings tab open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param holNamStr - Holiday Name String: The holiday's name.
 * @param holDatStr - Holiday Date String: The holiday's ISO date.
 *
 * @returns A promise that settles once the holiday is saved, with no value.
 *
 * @example
 * ```ts
 * await holSavFun(curPagObj, 'Holiday', '2026-11-03') // => Promise<void>
 * ```
 *
*/

const holSavFun = async ( curPagObj : Page, holNamStr : string, holDatStr : string ) : Promise< void > => { // What: Holiday Save Function. Why: The account specs make a change on one device to sync to another. How: This adds the holiday and waits for it in storage.


	await subHolFun( curPagObj, holNamStr, holDatStr ); // What: Holiday Submit Call. Why: The device makes a change that waits to sync. How: This names, dates, and adds the holiday.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.holidays.custom.some( ( holCusObj ) => holCusObj.name === holNamStr ), 'the holiday saved on the device' ); // What: Holiday Save Wait. Why: The change has to be saved before it can sync. How: This waits for the holiday in the saved state.


};

// #endregion holSavFun



// #region linReqFun

/**
 * linReqFun = Link Request Function
 *
 * @summary
 * Types the address on the Settings tab, asks for a sign-in link, waits for
 * the status to say it went, and reads the link the emulator recorded for the
 * address back, built as the app's own address with the link's code, as the
 * real email's link would land. It leaves the page showing the link-sent
 * state, with the address remembered on the device.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param emaAdrStr - Email Address String: The account's address.
 *
 * @returns A promise that resolves with the link's address inside the app.
 *
 * @example
 * ```ts
 * await linReqFun(curPagObj, 'sync@example.com') // => '/?apiKey=...'
 * ```
 *
*/

async function linReqFun ( curPagObj : Page, emaAdrStr : string ) : Promise< string > {


	await selTabFun( curPagObj, 'settings' ); // What: Tab Switch Call. Why: The sign-in form is on the Settings tab. How: This switches to it.

	await curPagObj.locator( '[data-element-name-hook~="accEmaInp"]' ).fill( emaAdrStr ); // What: Address Fill Call. Why: The link is sent to the account's address. How: This types it.

	await curPagObj.locator( '[data-element-name-hook~="accLinFor"]' ).getByRole( 'button' ).click(); // What: Send Click Call. Why: The link is requested on click. How: This clicks "Email me a link".

	await expect( curPagObj.locator( '[data-element-name-hook~="accStaPar"]' ) ).toHaveText( /Sign-in link sent/ ); // What: Sent Assertion. Why: The link must have gone out before it's read back. How: This waits for the status region's news.



	const oobResObj = await fetch( `${ AUT_EMU_STR }/emulator/v1/projects/${ EMU_PRO_STR }/oobCodes` ).then( ( resCurObj ) => resCurObj.json() );                                                          // What: Out-Of-Band Result Object. Why: The emulator records every sign-in link instead of emailing it. How: This reads them.
	const oobCodStr = oobResObj.oobCodes.filter( ( oobCurObj : { email : string, requestType : string } ) => oobCurObj.email === emaAdrStr && oobCurObj.requestType === 'EMAIL_SIGNIN' ).at( -1 ).oobCode; // What: Out-Of-Band Code String. Why: The newest link for this address is this device's. How: This picks its code.



	return `/?apiKey=fake-api-key&lang=en&mode=signIn&oobCode=${ oobCodStr }`; // What: Link Address Return. Why: Opening it is what finishes signing in. How: This builds the app's address with the link's code.


}

// #endregion linReqFun



// #region opeAppFun

/**
 * opeAppFun = Open App Function
 *
 * @summary
 * Opens the app on a fresh install and skips the welcome modal's tour, so
 * the device lands on the app itself.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 *
 * @returns A promise that settles once the welcome tour is skipped, with no
 *          value.
 *
 * @example
 * ```ts
 * await opeAppFun(curPagObj) // => Promise<void>
 * ```
 *
*/

async function opeAppFun ( curPagObj : Page ) : Promise< void > {


	await curPagObj.goto( '/' ); // What: App Load. Why: The device starts as a fresh install. How: This opens the app.

	await curPagObj.getByRole( 'button', { name : /explore myself/ } ).click(); // What: Welcome Skip Click. Why: A fresh install opens on the welcome modal. How: This skips the tour.


}

// #endregion opeAppFun



// #region linSenFun

/**
 * linSenFun = Link Sent Function
 *
 * @summary
 * Reaches the link-sent state: opens a fresh install with the welcome tour
 * skipped, asks for a sign-in link, and waits for the paste field. It leaves
 * the device signed out.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param emaAdrStr - Email Address String: The address the link goes to.
 *
 * @returns A promise that settles once the paste field shows, with no value.
 *
 * @example
 * ```ts
 * await linSenFun(curPagObj, 'sync@example.com') // => Promise<void>
 * ```
 *
*/

async function linSenFun ( curPagObj : Page, emaAdrStr : string ) : Promise< void > {


	await opeAppFun( curPagObj ); // What: App Open Call. Why: The device starts as a fresh install on the welcome modal. How: This opens the app and skips the tour.

	await linReqFun( curPagObj, emaAdrStr ); // What: Link Request Call. Why: Sending a link shows the paste form. How: This sends one and leaves the page on that state.

	await expect( curPagObj.locator( '[data-element-name-hook~="accPasInp"]' ) ).toBeVisible(); // What: Paste Field Wait. Why: The screen is ready once the paste field shows. How: This waits for it.


}

// #endregion linSenFun



// #region opeLinFun

/**
 * opeLinFun = Open Link Function
 *
 * @summary
 * Opens an emailed sign-in link, then switches back to the Settings tab, where
 * the Account section shows.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param linAdrStr - Link Address String: The sign-in link's address.
 *
 * @returns A promise that settles once the Settings tab is current, with no
 *          value.
 *
 * @example
 * ```ts
 * await opeLinFun(curPagObj, linAdrStr) // => Promise<void>
 * ```
 *
*/

async function opeLinFun ( curPagObj : Page, linAdrStr : string ) : Promise< void > {


	await curPagObj.goto( linAdrStr ); // What: Link Open Call. Why: Opening the link is what starts finishing the sign-in. How: This opens the app's address with the link's code.

	await selTabFun( curPagObj, 'settings' ); // What: Tab Return Call. Why: The account shows on the Settings tab. How: This switches to it.


}

// #endregion opeLinFun



// #region linNeeFun

/**
 * linNeeFun = Link Needs Address Function
 *
 * @summary
 * Reaches the state where a sign-in link was opened on a device that doesn't
 * remember the address it was sent to: it requests a link, forgets the
 * remembered address, opens the link, and waits for the finish form that asks
 * for the address.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param emaAdrStr - Email Address String: The account's address.
 *
 * @returns A promise that settles once the finish form shows, with no value.
 *
 * @example
 * ```ts
 * await linNeeFun(curPagObj, 'sync@example.com') // => Promise<void>
 * ```
 *
*/

async function linNeeFun ( curPagObj : Page, emaAdrStr : string ) : Promise< void > {


	const linAdrStr = await linReqFun( curPagObj, emaAdrStr ); // What: Link Address String. Why: The link is opened once the address is forgotten. How: This requests the link and reads it back.


	await curPagObj.evaluate( () => localStorage.removeItem( 'easemylife.signinemail' ) ); // What: Address Forget Call. Why: A device that never asked for the link has no remembered address. How: This removes the key the request stored.

	await opeLinFun( curPagObj, linAdrStr ); // What: Link Open Call. Why: Opening the link with no remembered address leaves it waiting for one, shown on the Settings tab. How: This opens the link and switches back to Settings.

	await expect( curPagObj.locator( '[data-element-name-hook~="accFinFor"]' ) ).toBeVisible(); // What: Finish Form Wait. Why: The state is ready once the form asking for the address shows. How: This waits for it.


}

// #endregion linNeeFun



// #region pasLinFun

/**
 * pasLinFun = Paste Link Function
 *
 * @summary
 * Signs in by pasting the emailed link into the paste field on the screen
 * showing the link-sent state, then pressing Enter, which finishes without a
 * reload.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param linAdrStr - Link Address String: {@link linReqFun}
 *
 * @returns A promise that settles once the link is submitted, with no value.
 *
 * @example
 * ```ts
 * await pasLinFun(curPagObj, linAdrStr) // => Promise<void>
 * ```
 *
*/

async function pasLinFun ( curPagObj : Page, linAdrStr : string ) : Promise< void > {


	const pasInpLoc = curPagObj.locator( '[data-element-name-hook~="accPasInp"]' ); // What: Paste Input Locator. Why: The link is pasted here. How: This finds the field.


	await pasInpLoc.fill( new URL( linAdrStr, curPagObj.url() ).href ); // What: Link Paste Call. Why: Pasting signs in without a reload. How: This types the link's full address.

	await pasInpLoc.press( 'Enter' ); // What: Paste Submit Call. Why: The form finishes the sign-in. How: This presses Enter.


}

// #endregion pasLinFun



// #region resOpeFun

/**
 * resOpeFun = Reset Open Function
 *
 * @summary
 * Opens the reset confirm on a signed-in device's Settings tab and waits for
 * the cloud option it offers.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 *
 * @returns A promise that settles once the cloud option shows, with no value.
 *
 * @example
 * ```ts
 * await resOpeFun(curPagObj) // => Promise<void>
 * ```
 *
*/

async function resOpeFun ( curPagObj : Page ) : Promise< void > {


	await curPagObj.locator( '[data-element-name-hook~="resRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Reset' } ).click(); // What: Reset Open Click. Why: The signed-in confirm has its cloud option. How: This opens it.

	await expect( curPagObj.locator( '[data-element-name-hook~="resCldBut"]' ) ).toBeVisible(); // What: Confirm Wait. Why: The screen is ready once the cloud option shows. How: This waits for it.


}

// #endregion resOpeFun



// #region sigLinFun

/**
 * sigLinFun = Sign-In Link Function
 *
 * @summary
 * Signs a device in the way a person does: types the address on the
 * Settings tab and asks for a link, then opens the link the emulator
 * recorded for it (built as the app's own address with the link's code, as
 * the real email's link would land), and waits for the account to show as
 * signed in. The address stays remembered on this device, so the link
 * finishes without being typed again.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param emaAdrStr - Email Address String: The account's address.
 *
 * @returns A promise that settles once the device is signed in, with no
 *          value.
 *
 * @example
 * ```ts
 * await sigLinFun(curPagObj, 'sync@example.com') // => Promise<void>
 * ```
 *
*/

async function sigLinFun ( curPagObj : Page, emaAdrStr : string ) : Promise< void > {


	const linAdrStr = await linReqFun( curPagObj, emaAdrStr ); // What: Link Address String. Why: Opening the emailed link is what finishes signing in. How: This requests the link and reads it back.


	await opeLinFun( curPagObj, linAdrStr ); // What: Link Open Call. Why: Opening the emailed link is what finishes signing in, and the account shows on the Settings tab. How: This opens the link and switches back to Settings.

	await expect( curPagObj.locator( '[data-element-name-hook~="accOutBut"]' ) ).toBeVisible( { timeout : 30000 } ); // What: Signed-In Assertion. Why: The link must have signed the device in. How: This waits for the sign-out button. // What: Sign-In Timeout. Why: WebKit's emulator sign-in sometimes takes longer than the 10 seconds an assertion waits by default (3 to 5 of 15 runs failed). How: This waits up to 30 seconds.


}

// #endregion sigLinFun



// #region freSigFun

/**
 * freSigFun = Fresh Sign-In Function
 *
 * @summary
 * Signs a fresh install in: opens the app, skips the welcome modal's tour,
 * and signs in through the emailed link. It leaves waiting for a sync to
 * the caller, since an unpaid account has no sync to wait for.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param emaAdrStr - Email Address String: The account's address.
 *
 * @returns A promise that settles once the device is signed in, with no
 *          value.
 *
 * @example
 * ```ts
 * await freSigFun(curPagObj, 'sync@example.com') // => Promise<void>
 * ```
 *
*/

async function freSigFun ( curPagObj : Page, emaAdrStr : string ) : Promise< void > {


	await opeAppFun( curPagObj ); // What: App Open Call. Why: The device starts as a fresh install on the welcome modal. How: This opens the app and skips the tour.

	await sigLinFun( curPagObj, emaAdrStr ); // What: Sign-In Call. Why: The device joins the account. How: This signs it in through the emailed link.


}

// #endregion freSigFun



// #region opeUnpFun

/**
 * opeUnpFun = Open Unpaid Function
 *
 * @summary
 * Reaches the unpaid screen: creates an account without the paid claim, signs
 * a fresh install in to it, and waits for "Unlock sync".
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param emaAdrStr - Email Address String: The new account's address.
 *
 * @returns A promise that settles once "Unlock sync" shows, with no value.
 *
 * @example
 * ```ts
 * await opeUnpFun(curPagObj, 'unpaid@example.com') // => Promise<void>
 * ```
 *
*/

async function opeUnpFun ( curPagObj : Page, emaAdrStr : string ) : Promise< void > {


	await creAccFun( emaAdrStr, false ); // What: Unpaid Account Call. Why: The unpaid screen shows "Unlock sync". How: This creates the account without the claim.

	await freSigFun( curPagObj, emaAdrStr ); // What: Unpaid Sign-In Call. Why: The screen is signed in, starting on a fresh install. How: This opens the app, skips the welcome tour, and signs in the unpaid account.

	await expect( curPagObj.locator( '[data-element-name-hook~="accBuyBut"]' ) ).toBeVisible(); // What: Unlock Row Wait. Why: The screen is ready once "Unlock sync" shows. How: This waits for it.


}

// #endregion opeUnpFun



// #region synWaiFun

/**
 * synWaiFun = Sync Wait Function
 *
 * @summary
 * Waits up to 30 seconds for the account status to read "Synced".
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 *
 * @returns A promise that settles once the status reads "Synced", with no
 *          value.
 *
 * @example
 * ```ts
 * await synWaiFun(curPagObj) // => Promise<void>
 * ```
 *
*/

const synWaiFun = ( curPagObj : Page ) : Promise< void > => expect( curPagObj.locator( '[data-element-name-hook~="accStaSpa"]' ) ).toHaveText( /^Synced at/, { timeout : 30000 } ); // What: Sync Wait Function. Why: A flow that syncs has to finish before its next step. How: This waits for the status to read "Synced".

// #endregion synWaiFun



// #region sigSynFun

/**
 * sigSynFun = Sign-In Sync Function
 *
 * @summary
 * Signs the device in through the emailed link and waits for the sync to
 * finish. It expects a paid account and the Settings tab's Account section
 * within reach.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param emaAdrStr - Email Address String: The account's address.
 *
 * @returns A promise that settles once the status reads "Synced", with no
 *          value.
 *
 * @example
 * ```ts
 * await sigSynFun(curPagObj, 'sync@example.com') // => Promise<void>
 * ```
 *
*/

async function sigSynFun ( curPagObj : Page, emaAdrStr : string ) : Promise< void > {


	await sigLinFun( curPagObj, emaAdrStr ); // What: Sign-In Call. Why: Only a signed-in device syncs. How: This signs it in through the emailed link.

	await synWaiFun( curPagObj ); // What: Sync Wait Call. Why: Later steps read what the sync did. How: This waits for the sync to finish.


}

// #endregion sigSynFun



// #region bacUplFun

/**
 * bacUplFun = Backup Upload Function
 *
 * @summary
 * Readies a signed-in device holding data: writes the given state into its
 * storage, opens the app on it, signs in through the emailed link, and
 * waits for the sync that follows, which uploads the state to an empty
 * account. It expects the account already created.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param emaAdrStr - Email Address String: The account's address.
 * @param staAppObj - State App Object: The saved state the device starts on.
 *
 * @returns A promise that settles once the sync has finished, with no value.
 *
 * @example
 * ```ts
 * await bacUplFun(curPagObj, 'a@example.com', reaFixFun()) // => Promise<void>
 * ```
 *
*/

async function bacUplFun ( curPagObj : Page, emaAdrStr : string, staAppObj : StaAppTyp ) : Promise< void > {


	await opeWriFun( curPagObj, staAppObj ); // What: State Open Call. Why: The device holds data to upload, and the app boots on it. How: This writes the state into its storage and opens the app.

	await sigSynFun( curPagObj, emaAdrStr ); // What: Sign-In Sync Call. Why: The device's copy has to reach the cloud before the flow goes on. How: This signs in and waits for the sync.


}

// #endregion bacUplFun



// #region creUplFun

/**
 * creUplFun = Create Upload Function
 *
 * @summary
 * Creates a paid account in the auth emulator, then readies a device on the
 * real-data backup against it: the device signs in through the emailed link
 * and uploads the backup to the empty account.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param emaAdrStr - Email Address String: The account's address.
 *
 * @returns A promise that resolves with the account's ID.
 * @see {@link uidValStr}
 *
 * @example
 * ```ts
 * await creUplFun(curPagObj, 'a@example.com') // => the account's ID
 * ```
 *
*/

async function creUplFun ( curPagObj : Page, emaAdrStr : string ) : Promise< string > {


	const uidValStr = await creAccFun( emaAdrStr ); // What: UID Value String. Why: Only a paid account syncs, and the caller may read the cloud copy by this ID. How: This creates the paid account.


	await bacUplFun( curPagObj, emaAdrStr, reaFixFun() ); // What: Backup Upload Call. Why: The device's copy has to reach the account before the flow goes on. How: This writes the backup, opens the app, signs in, and waits for the sync.



	return uidValStr; // What: UID Return. Why: Later admin calls and cloud reads name the account by its ID. How: This returns the account's ID.


}

// #endregion creUplFun



// #region swiPaiFun

/**
 * swiPaiFun = Switch Paid Function
 *
 * @summary
 * Moves a signed-in device to a new paid account: signs out, creates the
 * account with the claim, signs in, and waits for the sync.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param emaAdrStr - Email Address String: The paid account's address.
 *
 * @returns A promise that settles once the status reads "Synced", with no
 *          value.
 *
 * @example
 * ```ts
 * await swiPaiFun(curPagObj, 'paid@example.com') // => Promise<void>
 * ```
 *
*/

async function swiPaiFun ( curPagObj : Page, emaAdrStr : string ) : Promise< void > {


	await curPagObj.locator( '[data-element-name-hook~="accOutBut"]' ).click(); // What: Sign-Out Click. Why: The paid account signs in next on the same device. How: This signs out.

	await creAccFun( emaAdrStr ); // What: Paid Account Call. Why: The paid screens show sync. How: This creates the account with the claim.

	await sigSynFun( curPagObj, emaAdrStr ); // What: Sign-In Sync Call. Why: The paid screen is read once signed in and synced. How: This signs in and waits for the sync.


}

// #endregion swiPaiFun



// #region uniEmaFun

/**
 * uniEmaFun = Unique Email Function
 *
 * @summary
 * Builds an email address no earlier run has used, from a prefix naming the
 * flow and the current time in milliseconds, on the reserved example.com
 * domain, so each run signs up its own account in the emulator.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param emaPrfStr - Email Prefix String: The flow's name, such as `signout`.
 *
 * @returns The address.
 *
 * @example
 * ```ts
 * uniEmaFun('signout') // => 'signout-1760000000000@example.com'
 * ```
 *
*/

const uniEmaFun = ( emaPrfStr : string ) : string => `${ emaPrfStr }-${ Date.now() }@example.com`; // What: Unique Email Function. Why: Each run needs its own account. How: This joins the prefix and the time into an example.com address.

// #endregion uniEmaFun



// #region setChoFun

/**
 * setChoFun = Set Choice Function
 *
 * @summary
 * Prepares a sign-in that stops at the first-sync choice: creates a paid
 * account whose cloud copy already exists, loads the real-data backup on the
 * device, and opens the app, still signed out.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param emaPrfStr - Email Prefix String: The start of the account's address.
 *
 * @returns A promise that resolves with the account's email address.
 *
 * @example
 * ```ts
 * await setChoFun(curPagObj, 'choice') // => the account's address
 * ```
 *
*/

async function setChoFun ( curPagObj : Page, emaPrfStr : string ) : Promise< string > {


	const emaAdrStr = uniEmaFun( emaPrfStr );       // What: Email Address String. Why: The screen needs its own account. How: This builds a unique address.
	const uidValStr = await creAccFun( emaAdrStr ); // What: UID Value String. Why: The cloud copy is written under the account's ID. How: This creates the paid account.


	await ownFetFun( manUrlFun( uidValStr ), { // What: Cloud Copy Write. Why: The choice only appears when the account already has a copy. How: This writes an empty manifest into the emulator as its owner.


		method : 'PATCH', // What: Request Method. Why: The document is patched into place. How: This names the patch verb.

		body : JSON.stringify( { fields : { docs : { mapValue : { fields : {} } }, prior : { mapValue : { fields : {} } }, rev : { integerValue : '1' }, savedAt : { integerValue : '1' }, v : { integerValue : '1' } } } ) // What: Request Body. Why: The manifest has to exist for the choice to appear. How: This serializes an empty manifest.


	} );

	await opeWriFun( curPagObj, reaFixFun() ); // What: Backup Open Call. Why: The device has data of its own. How: This writes the backup and opens the app.



	return emaAdrStr; // What: Email Address Return. Why: The caller signs in with it. How: This hands it back.


}

// #endregion setChoFun



// #region opeChoFun

/**
 * opeChoFun = Open Choice Function
 *
 * @summary
 * Reaches the first-sync choice: sets up an account with a cloud copy and a
 * device with its own data, signs in, and waits for the choice to show.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 * @param emaPrfStr - Email Prefix String: The start of the account's address.
 *
 * @returns A promise that settles once the choice shows, with no value.
 *
 * @example
 * ```ts
 * await opeChoFun(curPagObj, 'a11y-choice') // => Promise<void>
 * ```
 *
*/

async function opeChoFun ( curPagObj : Page, emaPrfStr : string ) : Promise< void > {


	const emaAdrStr = await setChoFun( curPagObj, emaPrfStr ); // What: Email Address String. Why: The sign-in needs the account set up for the choice. How: This prepares it and holds its address.


	await sigLinFun( curPagObj, emaAdrStr ); // What: Sign-In Call. Why: The first sync starts on sign-in. How: This signs in.

	await expect( curPagObj.locator( '[data-element-name-hook~="accChoBut"]' ) ).toBeVisible(); // What: Choice Wait. Why: The screen is ready once the choice shows. How: This waits for it.


}

// #endregion opeChoFun

// #endregion Helpers



// #region Exports

export { bacUplFun, claSetFun, creAccFun, creUplFun, freSigFun, holSavFun, linNeeFun, linReqFun, linSenFun, opeAppFun, opeChoFun, opeLinFun, opeUnpFun, pasLinFun, resOpeFun, setChoFun, sigLinFun, swiPaiFun, synWaiFun, uniEmaFun }; // What: Named Exports. Why: The account specs set up accounts, devices, and syncs in the emulator through these helpers. How: This exports them by name.

// #endregion Exports


