


// #region Imports

import { admPosFun   } from '../support/emulator.ts';        // What: Admin Post Function. Why: The revoked-session test deletes its account through the emulator. How: This posts to the admin API.
import { bacUplFun   } from '../support/account.ts';         // What: Backup Upload Function. Why: Devices holding data sign in and upload. How: This writes the state, opens the app, signs in, and waits for the sync.
import { CHE_BUT_STR } from '../support/today.ts';           // What: Check Button String. Why: The entry check-off lands on a card's check button. How: This selects it.
import { claSetFun   } from '../support/account.ts';         // What: Claim Set Function. Why: The purchase test sets the paid claim as the webhook would. How: This sets it.
import { creAccFun   } from '../support/account.ts';         // What: Create Account Function. Why: A flow that signs in needs its own account in the emulator. How: This creates one.
import { creUplFun   } from '../support/account.ts';         // What: Create Upload Function. Why: Signed-in flows start on a paid account holding the backup. How: This creates the account and uploads the backup from a device.
import { donCouFun   } from '../support/today.ts';           // What: Done Count Function. Why: The new-day check-off has to raise the done count. How: This counts done entries.
import { EMU_PRO_STR } from '../../src/emulator-project.ts'; // What: Emulator Project String. Why: The emulator's addresses name the project. How: This is the demo project.
import { expect      } from '@playwright/test';              // What: Expect. Why: The flows assert what synced. How: This makes the assertions.
import { FIX_DAY_STR } from '../support/app.ts';             // What: Fixture Day String. Why: Both devices share a list on the first day of the new-day flow. How: This is that Chicago date.
import { freSigFun   } from '../support/account.ts';         // What: Fresh Sign-In Function. Why: Fresh installs sign in the way a person does. How: This opens the app, skips the welcome tour, and signs in.
import { holSavFun   } from '../support/account.ts';         // What: Holiday Save Function. Why: The change to sync is a holiday saved through the real form. How: This adds it and waits for it in storage.
import { insClcFun   } from '../support/clock.ts';           // What: Install Clock Function. Why: The new-day flow runs both devices on chosen days. How: This fakes a page's clock before it loads.
import { linReqFun   } from '../support/account.ts';         // What: Link Request Function. Why: The announcement test asks for a sign-in link and reads the emulator's copy back. How: This types the address, sends the link, and builds the link's address.
import { LIV_LOC_STR } from '../support/app.ts';             // What: Live Locator String. Why: Results are announced through the app's shared live region. How: This matches it.
import { locDayFun   } from '../support/clock.ts';           // What: Local Day Function. Why: The new-day flow checks which day a list was built on. How: This reads a timestamp's Chicago date.
import { manUrlFun   } from '../support/emulator.ts';        // What: Manifest URL Function. Why: The test reads the cloud copy's manifest directly. How: This builds its REST address.
import { opeAppFun   } from '../support/account.ts';         // What: Open App Function. Why: A flow that starts on a fresh install opens the app with the welcome tour skipped. How: This opens the app and skips the tour.
import { opeLinFun   } from '../support/account.ts';         // What: Open Link Function. Why: The announcement test opens the emailed link in the page. How: This opens it and returns to Settings.
import { ownFetFun   } from '../support/emulator.ts';        // What: Owner Fetch Function. Why: The cloud copy is read and written as the emulator's owner. How: This fetches with the owner token.
import { pasLinFun   } from '../support/account.ts';         // What: Paste Link Function. Why: The pasted link signs in the same way in more than one account spec. How: This fills the paste field and presses Enter.
import { reaFixFun   } from '../support/fixture.ts';         // What: Read Fixture Function. Why: The first device starts on real data. How: This reads the backup.
import { reaStaFun   } from '../support/storage.ts';         // What: Read State Function. Why: The new-day flow compares what each device saved. How: This reads a device's state.
import { selTabFun   } from '../support/app.ts';             // What: Select Tab Function. Why: Sign-in and holidays are on the Settings tab. How: This switches to it.
import { synWaiFun   } from '../support/account.ts';         // What: Sync Wait Function. Why: Steps wait for a finished sync. How: This waits for the status to read "Synced".
import { test        } from '@playwright/test';              // What: Test. Why: The flow is its own test. How: This declares it.
import { uniEmaFun   } from '../support/account.ts';         // What: Unique Email Function. Why: Each run needs its own account. How: This builds an example.com address from a prefix and the time.
import { waiStaFun   } from '../support/storage.ts';         // What: Wait State Function. Why: A synced change lands in IndexedDB a moment later. How: This waits for it.
import { watErrFun   } from '../support/watch.ts';           // What: Watch Errors Function. Why: A flow fails on an unexpected page error. How: This collects them.


import type { Browser        } from '@playwright/test';             // What: Browser. Why: The two-device setup opens its contexts on the test's browser. How: This types its browser parameter.
import type { BrowserContext } from '@playwright/test';             // What: Browser Context. Why: Each device is its own context. How: This types the contexts the setup hands back.
import type { Page           } from '@playwright/test';             // What: Page. Why: Each device's app runs on a page. How: This types the pages the setup hands back.
import type { StaAppTyp      } from '../../src/core/data-model.ts'; // What: State App Type. Why: The setup hands back the backup the first device starts on. How: This types it.

// #endregion Imports



/**
 * sync.spec.ts = Account Sync Spec
 *
 * @summary
 * Runs paid sync end to end against the Firebase Emulator, which npm run
 * test:account starts and stops around this suite. Two browser contexts stand
 * in for two devices. The emulator's admin API creates the account and gives
 * it the paid claim, standing in for the payment webhook, and reads back each
 * emailed sign-in link. The flows drive the account across those devices, from
 * buying and signing in to syncing and signing out, such as a holiday added on
 * one device syncing to the other.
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

const CHE_ROU_STR = '**/.netlify/functions/checkout'; // What: Checkout Route String. Why: Both purchase flows stub the checkout function. How: This is the address pattern they match.
const DAY_TWO_STR = '2026-10-06';                     // What: Day Two String. Why: The second device opens on the next day with the first day's list. How: This is that Chicago date.
const ENT_CHE_STR = `[data-element-name-hook~="todCarArt"]:not( [data-element-name-hook~="chrCarArt"], [data-element-name-hook~="daoCarArt"], [data-element-name-hook~="remCarArt"], [data-element-name-hook~="tutCarArt"] ) ${ CHE_BUT_STR }`; // What: Entry Check String. Why: The check-off has to land on a picked entry, not a reminder, a charging card, a day off, or a tutorial card. How: This finds the check button of a plain Today card.
const HOL_NAM_STR = 'Synced Holiday';                 // What: Holiday Name String. Why: The second device's change must be found on the first. How: This names the holiday it adds.

// #endregion Constants



// #region Helpers

// #region cliSynFun

/**
 * cliSynFun = Click Sync Function
 *
 * @summary
 * Presses "Sync now" on a signed-in device and waits for the sync to finish.
 * It expects the Settings tab open.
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
 * await cliSynFun(curPagObj) // => Promise<void>
 * ```
 *
*/

async function cliSynFun ( curPagObj : Page ) : Promise< void > {


	await curPagObj.locator( '[data-element-name-hook~="accNowBut"]' ).click(); // What: Sync Click. Why: The sync runs without waiting two minutes. How: This clicks "Sync now".

	await synWaiFun( curPagObj ); // What: Sync Finish Wait. Why: Later steps read what the sync did. How: This waits for the sync to finish.


}

// #endregion cliSynFun



// #region cloDevFun

/**
 * cloDevFun = Close Devices Function
 *
 * @summary
 * Closes both device contexts of a two-device test.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param oneCotObj - One Context Object: The first device's context.
 * @param twoCotObj - Two Context Object: The second device's context.
 *
 * @returns A promise that settles once both contexts are closed, with no
 *          value.
 *
 * @example
 * ```ts
 * await cloDevFun(oneCotObj, twoCotObj) // => Promise<void>
 * ```
 *
*/

async function cloDevFun ( oneCotObj : BrowserContext, twoCotObj : BrowserContext ) : Promise< void > {


	await oneCotObj.close(); // What: First Context Close. Why: The devices end with the test. How: This closes the first.
	await twoCotObj.close(); // What: Second Context Close. Why: The devices end with the test. How: This closes the second.


}

// #endregion cloDevFun



// #region seeOutFun

/**
 * seeOutFun = See Signed-Out Function
 *
 * @summary
 * Switches to the Settings tab and checks its Account section offers sign-in
 * again.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The device's page.
 *
 * @returns A promise that settles once the sign-in button shows, with no
 *          value.
 *
 * @example
 * ```ts
 * await seeOutFun(curPagObj) // => Promise<void>
 * ```
 *
*/

async function seeOutFun ( curPagObj : Page ) : Promise< void > {


	await selTabFun( curPagObj, 'settings' ); // What: Tab Switch Call. Why: The account shows on the Settings tab. How: This switches to it.

	await expect( curPagObj.locator( '[data-element-name-hook~="accGooBut"]' ) ).toBeVisible(); // What: Signed Out Assertion. Why: A signed-out device has to be offered sign-in again. How: This expects the sign-in button.


}

// #endregion seeOutFun



type TwoDevTyp = { // What: Two Device Type. Why: Both two-device tests read the same set of contexts, pages, and error lists. How: This is the shape twoDevFun hands back.


	emaAdrStr : string;         // What: Email Address String. Why: Both devices sign in to the one account. How: This is its address.
	fixStaObj : StaAppTyp;      // What: Fixture State Object. Why: The first device starts on real data. How: This is the backup.
	oneCotObj : BrowserContext; // What: One Context Object. Why: The first device has its own storage. How: This is its context.
	oneErrArr : string[];       // What: One Error Array. Why: The first device is watched for errors. How: This is the list collecting them.
	onePagObj : Page;           // What: One Page Object. Why: The first device's app runs here. How: This is its page.
	twoCotObj : BrowserContext; // What: Two Context Object. Why: The second device has separate storage. How: This is its context.
	twoErrArr : string[];       // What: Two Error Array. Why: The second device is watched for errors. How: This is the list collecting them.
	twoPagObj : Page;           // What: Two Page Object. Why: The second device's app runs here. How: This is its page.


};

// #region twoDevFun

/**
 * twoDevFun = Two Device Function
 *
 * @summary
 * Readies two devices on one paid account: builds a unique address from the
 * given prefix, reads the backup, opens a context and a page for each device
 * with service workers blocked, as every suite does, starts watching each
 * page for errors, and creates the account with the paid claim. Neither page
 * has loaded the app yet.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param broCurObj - Browser Current Object: The test's browser.
 * @param emaPrfStr - Email Prefix String: The start of the account's address.
 *
 * @returns A promise that resolves with the address, the backup, and each
 *          device's context, page, and error list.
 *
 * @example
 * ```ts
 * await twoDevFun(browser, 'sync') // => { emaAdrStr, fixStaObj, ... }
 * ```
 *
*/

async function twoDevFun ( broCurObj : Browser, emaPrfStr : string ) : Promise< TwoDevTyp > {


	const emaAdrStr = uniEmaFun( emaPrfStr );                                     // What: Email Address String. Why: Each run needs its own account. How: This builds a unique address from the prefix.
	const fixStaObj = reaFixFun();                                                // What: Fixture State Object. Why: The first device starts on real data. How: This reads the backup.
	const oneCotObj = await broCurObj.newContext( { serviceWorkers : 'block' } ); // What: One Context Object. Why: The first device has its own storage. How: This opens a context, blocking the service worker as every suite does.
	const twoCotObj = await broCurObj.newContext( { serviceWorkers : 'block' } ); // What: Two Context Object. Why: The second device has separate storage. How: This opens another context.
	const onePagObj = await oneCotObj.newPage();                                  // What: One Page Object. Why: The first device's app runs here. How: This opens its page.
	const twoPagObj = await twoCotObj.newPage();                                  // What: Two Page Object. Why: The second device's app runs here. How: This opens its page.
	const oneErrArr = watErrFun( onePagObj );                                     // What: One Error Array. Why: The first device is watched for errors. How: This starts watching it.
	const twoErrArr = watErrFun( twoPagObj );                                     // What: Two Error Array. Why: The second device is watched for errors. How: This starts watching it.


	await creAccFun( emaAdrStr ); // What: Account Creation Call. Why: The paid account exists before either device signs in. How: This creates it with the paid claim.



	return { emaAdrStr, fixStaObj, oneCotObj, oneErrArr, onePagObj, twoCotObj, twoErrArr, twoPagObj }; // What: Setup Return. Why: Each test drives both devices and checks their errors. How: This hands back everything it opened.


}

// #endregion twoDevFun

// #endregion Helpers



// #region Module Init

test( 'two devices sign in to one paid account and sync each other', async ( { browser : broCurObj } ) => { // What: Two Device Test. Why: Paid sync has to carry one device's data and changes to another. How: This signs two contexts in to one account, syncs each way, and waits for each device to hold the other's changes, with no page errors.


	// #region First Device Setup

	const { emaAdrStr, fixStaObj, oneCotObj, oneErrArr, onePagObj, twoCotObj, twoErrArr, twoPagObj } = await twoDevFun( broCurObj, 'sync' ); // What: Email Address String. Why: Both devices sign in to one account. How: This is its unique address. // What: Fixture State Object. Why: The first device starts on real data, which the second must receive. How: This is the backup. // What: One Context Object. Why: The first device has its own storage. How: This is its context. // What: One Error Array. Why: The first device is watched for errors. How: This is its list. // What: One Page Object. Why: The first device's app runs here. How: This is its page. // What: Two Context Object. Why: The second device has separate storage. How: This is its context. // What: Two Error Array. Why: The second device is watched for errors. How: This is its list. // What: Two Page Object. Why: The second device's app runs here. How: This is its page.


	await bacUplFun( onePagObj, emaAdrStr, fixStaObj ); // What: First Device Upload Call. Why: An empty account takes the first device's real data. How: This writes the backup, opens the app, signs in, and waits for the upload.

	// #endregion First Device Setup



	// #region Second Device Adopt

	await freSigFun( twoPagObj, emaAdrStr ); // What: Second Sign-In Call. Why: The second device, a fresh install, joins the same account. How: This opens the app, skips the welcome tour, and signs it in.

	await synWaiFun( twoPagObj ); // What: Adopt Wait. Why: A fresh device takes the account's data. How: This waits for the sync to finish.

	await waiStaFun( twoPagObj, ( staAppObj ) => staAppObj.pickers.length === fixStaObj.pickers.length, 'the account adopted on the second device' ); // What: Adopted State Wait. Why: The second device must now hold the first's pickers. How: This waits until its count matches the backup's.

	// #endregion Second Device Adopt



	// #region Holiday Change Upload

	await holSavFun( twoPagObj, HOL_NAM_STR, '2026-11-03' ); // What: Holiday Save Call. Why: The second device makes a change to carry back. How: This names, dates, and adds a holiday, then waits for it in storage.

	await cliSynFun( twoPagObj ); // What: Sync Call. Why: The change goes up without waiting two minutes. How: This clicks "Sync now" and waits for the sync.

	// #endregion Holiday Change Upload



	// #region Holiday Pull

	await onePagObj.locator( '[data-element-name-hook~="accNowBut"]' ).click(); // What: First Sync Click. Why: The first device pulls the change. How: This clicks "Sync now".

	await waiStaFun( onePagObj, ( staAppObj ) => staAppObj.holidays.custom.some( ( holCusObj ) => holCusObj.name === HOL_NAM_STR ), 'the holiday synced to the first device' ); // What: Holiday Arrival Wait. Why: The second device's change has to reach the first. How: This waits for the holiday in its storage.

	// #endregion Holiday Pull



	// #region Sync Result Handoff

	await expect( onePagObj.locator( LIV_LOC_STR ) ).toHaveText( /^Synced at / );               // What: Result Announcement Assertion. Why: The sentence after "Sync now" has to reach screen readers through the live region. How: This checks the shared region holds the "Synced at" sentence.
	await expect( onePagObj.locator( '[data-element-name-hook~="accNowBut"]' ) ).toBeFocused(); // What: Button Focus Assertion. Why: The button disabled while syncing, and the press held focus, so focus must be back on it. How: This checks "Sync now" holds focus.

	// #endregion Sync Result Handoff



	expect( [ ...oneErrArr, ...twoErrArr ], [ ...oneErrArr, ...twoErrArr ].join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A flow that logged an error failed even if it finished. How: This expects no errors on either device.



	await cloDevFun( oneCotObj, twoCotObj ); // What: Devices Close Call. Why: The devices end with the test. How: This closes both contexts.


} );



test( "a device opened with yesterday's list takes the day's list another device already checked off", async ( { browser : broCurObj } ) => { // What: New Day Test. Why: A device opened on a new day used to build its own list before its launch sync, then win the sync and replace the list another device had already checked off. How: This shares one day's list between two devices, builds and checks off the next day's on the first, opens the second on that day, and checks both keep the first device's list.


	const { emaAdrStr, fixStaObj, oneCotObj, oneErrArr, onePagObj, twoCotObj, twoErrArr, twoPagObj } = await twoDevFun( broCurObj, 'newday' ); // What: Email Address String. Why: Both devices sign in to one account. How: This is its unique address. // What: Fixture State Object. Why: The first device starts on real data with its Daily Generator. How: This is the backup. // What: One Context Object. Why: The first device has its own storage. How: This is its context. // What: One Error Array. Why: The first device is watched for errors. How: This is its list. // What: One Page Object. Why: The first device's app runs here. How: This is its page. // What: Two Context Object. Why: The second device has separate storage, kept between its two launches. How: This is its context. // What: Two Error Array. Why: The second device is watched for errors. How: This is its list. // What: Two Page Object. Why: The second device's app runs here. How: This is its page.



	// #region Day One Upload And Adopt

	await insClcFun( onePagObj, FIX_DAY_STR, 12 ); // What: First Clock Install. Why: The first device starts on day one, after the backup's daily run time. How: This fakes its clock before anything loads.
	await insClcFun( twoPagObj, FIX_DAY_STR, 12 ); // What: Second Clock Install. Why: The second device joins on the same day. How: This fakes its clock before anything loads.

	await bacUplFun( onePagObj, emaAdrStr, fixStaObj ); // What: First Device Upload Call. Why: The account takes the first device's data and the day one list it builds on boot. How: This writes the backup, opens the app, signs in, and waits for the upload.

	await freSigFun( twoPagObj, emaAdrStr ); // What: Second Sign-In Call. Why: The second device, a fresh install, joins the same account. How: This opens the app, skips the welcome tour, and signs it in.

	await synWaiFun( twoPagObj ); // What: Adopt Wait. Why: The second device takes the account's data, day one's list included. How: This waits for the sync to finish.

	await twoPagObj.close(); // What: Second Device Close. Why: The second device sits closed while the first moves on a day. How: This closes its page, keeping its storage.

	// #endregion Day One Upload And Adopt



	// #region Day Two Check-Off

	await onePagObj.close(); // What: First Device Close. Why: The first device is opened again on day two, as a person would the next morning. How: This closes its page, keeping its storage.


	const fouPagObj = await oneCotObj.newPage(); // What: Fourth Page Object. Why: The first device opens again on its own storage. How: This opens a new page in its context.
	const fouErrArr = watErrFun( fouPagObj );    // What: Fourth Error Array. Why: The first device's second launch is watched for errors. How: This starts watching it.


	await insClcFun( fouPagObj, DAY_TWO_STR, 12 ); // What: Fourth Clock Install. Why: The first device moves on to day two. How: This fakes its clock before it loads.

	await fouPagObj.goto( '/' ); // What: First Device Reopen. Why: Opening the app on day two builds day two's list. How: This opens it.


	const oneDayObj = await waiStaFun( fouPagObj, ( staAppObj ) => !!staAppObj.today.generatedAt && locDayFun( staAppObj.today.generatedAt ) === DAY_TWO_STR, "day two's list built on the first device" ); // What: One Day Object. Why: The check-off below needs day two's list in place. How: This waits for a list generated on day two.
	const donCouNum = donCouFun( oneDayObj ); // What: Done Count Number. Why: The check-off has to add one. How: This counts the entries already done.


	await fouPagObj.locator( ENT_CHE_STR ).first().click(); // What: Check-Off Click. Why: The list another device mustn't replace holds real progress. How: This checks off the first picked entry.


	const oneDonObj = await waiStaFun( fouPagObj, ( staAppObj ) => donCouFun( staAppObj ) > donCouNum, 'the check-off saved on the first device' ); // What: One Done Object. Why: The second device has to end up with this exact list. How: This waits for the check-off in storage.


	await selTabFun( fouPagObj, 'settings' ); // What: Tab Switch Call. Why: "Sync now" is on the Settings tab. How: This switches to it.

	await cliSynFun( fouPagObj ); // What: Sync Call. Why: Day two's checked-off list goes up without waiting two minutes. How: This clicks "Sync now" and waits for the sync.

	// #endregion Day Two Check-Off



	// #region Second Device Day Two Launch

	const thrPagObj = await twoCotObj.newPage(); // What: Third Page Object. Why: The second device opens again, on its own storage still holding day one's list. How: This opens a new page in its context.
	const thrErrArr = watErrFun( thrPagObj );    // What: Third Error Array. Why: The second device's second launch is watched for errors. How: This starts watching it.


	await insClcFun( thrPagObj, DAY_TWO_STR, 13 ); // What: Third Clock Install. Why: The second device opens on day two, after the first device's check-off. How: This fakes its clock before it loads.

	await thrPagObj.goto( '/' ); // What: Second Device Reopen. Why: Opening on day two with day one's list is the moment the bug struck. How: This opens the app.

	await waiStaFun( thrPagObj, ( staAppObj ) => staAppObj.today.generatedAt === oneDonObj.today.generatedAt, "the first device's list on the second device" ); // What: Adopted List Wait. Why: The second device has to take day two's list rather than build its own. How: This waits for the first device's generation stamp.

	await thrPagObj.waitForTimeout( 3000 ); // What: Settle Wait. Why: A list built late would replace the adopted one after the wait above. How: This gives any late generation time to happen.


	const thrStaObj = await reaStaFun( thrPagObj ); // What: Third State Object. Why: The second device's settled list is compared with the first's. How: This reads it.


	expect( thrStaObj!.today ).toEqual( oneDonObj.today ); // What: Second Device List Assertion. Why: The second device must hold the first device's list, check-off included. How: This compares the two lists. // What: Non-Null Note. Why: The wait above just read a saved state from this device. How: The ! tells TypeScript the read found one.

	// #endregion Second Device Day Two Launch



	// #region First Device Final Check

	await cliSynFun( fouPagObj ); // What: Sync Call. Why: Anything the second device uploaded would land on the first now. How: This clicks "Sync now" and waits for the sync.


	const oneEndObj = await reaStaFun( fouPagObj ); // What: One End Object. Why: The first device's list must survive the second device's launch. How: This reads it after the final sync.


	expect( oneEndObj!.today ).toEqual( oneDonObj.today ); // What: First Device List Assertion. Why: The checked-off list must still be the first device's own. How: This compares it with the list before the second device opened. // What: Non-Null Note. Why: The first device has saved state throughout the flow. How: The ! tells TypeScript the read found one.

	// #endregion First Device Final Check



	expect( [ ...oneErrArr, ...twoErrArr, ...thrErrArr, ...fouErrArr ], [ ...oneErrArr, ...twoErrArr, ...thrErrArr, ...fouErrArr ].join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A flow that logged an error failed even if it finished. How: This expects no errors on either device.



	await cloDevFun( oneCotObj, twoCotObj ); // What: Devices Close Call. Why: The devices end with the test. How: This closes both contexts.


} );



test( 'an unpaid account buys sync, and the app picks up the paid claim on its own', async ( { page : curPagObj } ) => { // What: Purchase Test. Why: Returning from the checkout must unlock sync without a reload or a sign-in. How: This stubs the checkout, sets the claim as the webhook would, and waits for the app to sync.


	// #region Buyer Setup

	const emaAdrStr = uniEmaFun( 'buy' );                  // What: Email Address String. Why: Each run needs its own account. How: This builds a unique address.
	const errMesArr = watErrFun( curPagObj );              // What: Error Message Array. Why: The flow fails on any page error. How: This starts watching.
	const uidValStr = await creAccFun( emaAdrStr, false ); // What: UID Value String. Why: The claim is set on this account mid-flow. How: This creates it unpaid.


	await curPagObj.route( CHE_ROU_STR, async ( rouCurObj ) => { // What: Checkout Stub. Why: The dev server has no functions, and no real checkout may be made. How: This sets the claim, as Polar's webhook would, and answers with the app's own return address.


		await claSetFun( uidValStr ); // What: Webhook Stand-In. Why: The purchase lands while the buyer is away. How: This sets the paid claim.

		await rouCurObj.fulfill( { json : { url : '/?purchase=sync' } } ); // What: Stub Reply. Why: The app sends the buyer to the checkout's address, here the return itself. How: This answers with it.


	} );

	// #endregion Buyer Setup



	await freSigFun( curPagObj, emaAdrStr ); // What: Sign-In Call. Why: Only a signed-in account can buy, and the buyer starts on a fresh install. How: This opens the app, skips the welcome tour, and signs in.



	// #region Purchase

	await curPagObj.locator( '[data-element-name-hook~="accBuyBut"]' ).click(); // What: Unlock Click. Why: This is the purchase. How: This clicks "Unlock sync".

	await selTabFun( curPagObj, 'settings' ); // What: Tab Return Call. Why: The account shows on the Settings tab after the return. How: This switches to it.

	await synWaiFun( curPagObj ); // What: Unlock Wait. Why: The app must notice the claim and sync. How: This waits for the status to read "Synced".

	// #endregion Purchase



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A flow that logged an error failed even if it finished. How: This expects no errors.


} );



test( 'a checkout that fails to start explains itself and hands focus back to "Unlock sync"', async ( { page : curPagObj } ) => { // What: Failed Checkout Test. Why: "Unlock sync" disables while the checkout opens, so a failure must be told and focus must not fall to the page. How: This stubs a checkout reply with no address, presses the button from the keyboard, and checks the message and focus.


	// #region Unpaid Account Setup

	const emaAdrStr = uniEmaFun( 'buy-fail' ); // What: Email Address String. Why: Each run needs its own account. How: This builds a unique address.
	const errMesArr = watErrFun( curPagObj );  // What: Error Message Array. Why: The flow fails on any page error. How: This starts watching.


	await creAccFun( emaAdrStr, false ); // What: Account Create Call. Why: Only an unpaid account is offered the purchase. How: This creates it with no paid claim.

	await curPagObj.route( CHE_ROU_STR, ( rouCurObj ) => rouCurObj.fulfill( { json : {} } ) ); // What: Checkout Stub. Why: The failure is staged, and an error status would itself log a page error. How: This answers with no checkout address.

	await freSigFun( curPagObj, emaAdrStr ); // What: Sign-In Call. Why: Only a signed-in account can buy. How: This opens the app, skips the welcome tour, and signs in.

	// #endregion Unpaid Account Setup



	// #region Failed Checkout

	const buyButLoc = curPagObj.locator( '[data-element-name-hook~="accBuyBut"]' ); // What: Buy Button Locator. Why: The press and the focus check use the same button. How: This finds "Unlock sync".


	await buyButLoc.press( 'Enter' ); // What: Unlock Press Call. Why: A keyboard user starts the purchase. How: This presses Enter on the button.

	await expect( curPagObj.locator( '[data-element-name-hook~="accErrPar"]' ) ).toHaveText( 'The checkout couldn’t be started. Try again in a moment.' ); // What: Failure Message Assertion. Why: The person has to be told. How: This checks the alert region's sentence.
	await expect( buyButLoc ).toBeFocused();                                                                                                                // What: Focus Return Assertion. Why: The button re-enabled and the person was on it. How: This checks it holds focus again.

	// #endregion Failed Checkout



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A flow that logged an error failed even if it finished. How: This expects no errors.


} );



test( "a returning user skips onboarding and lands on Settings' Account section", async ( { page : curPagObj } ) => { // What: Returning User Test. Why: Someone restoring a backup or signing in to sync shouldn't sit through onboarding. How: This picks the returning-user option on a fresh install and checks where it lands.


	const errMesArr = watErrFun( curPagObj ); // What: Error Message Array. Why: The flow fails on any page error. How: This starts watching.



	// #region Returning Option

	await curPagObj.goto( '/' ); // What: App Load. Why: The option is on a fresh install's welcome modal. How: This opens the app.

	await curPagObj.locator( '[data-element-name-hook~="intRetBut"]' ).click(); // What: Returning Click. Why: This is the option under test. How: This clicks it.

	// #endregion Returning Option



	// #region Landing Checks

	await expect( curPagObj.locator( '[data-tab-button-key="settings"]' ) ).toHaveAttribute( 'aria-current', 'page' ); // What: Settings Assertion. Why: Signing in and importing live there. How: This expects the Settings tab current.
	await expect( curPagObj.locator( '[data-element-name-hook~="setAccSec"]' ) ).toBeInViewport();                     // What: Account Section Assertion. Why: The person lands on "Sign in". How: This expects the section on screen.
	await expect( curPagObj.getByRole( 'dialog', { name : 'Welcome to Ease My Life' } ) ).toHaveCount( 0 );            // What: Modal Gone Assertion. Why: Onboarding is out of the way. How: This expects no welcome modal.

	await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.onboarding.welcomed === true, 'the welcome modal marked done' ); // What: Welcomed Wait. Why: The modal must not come back on the next launch. How: This waits for the saved flag.

	// #endregion Landing Checks



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A flow that logged an error failed even if it finished. How: This expects no errors.


} );



test( 'sending the sign-in link again and signing in are announced', async ( { page : curPagObj } ) => { // What: Sign-In Announcement Test. Why: A repeat send leaves the status paragraph's text unchanged and the sign-in swaps the account rows, so a screen reader user hears of each only through the shared live region. How: This asks for a link, sends another to the same address, checks the region, opens the link, and checks the region again.


	// #region Sign-In Link Setup

	const emaAdrStr = uniEmaFun( 'announce' ); // What: Email Address String. Why: Each run needs its own account. How: This builds a unique address.
	const errMesArr = watErrFun( curPagObj );  // What: Error Message Array. Why: The flow fails on any page error. How: This starts watching.


	await creAccFun( emaAdrStr, false ); // What: Account Create Call. Why: The account must exist before a link can sign in to it, and an unpaid one has no sync to announce over the sign-in. How: This creates the account in the emulator with no paid claim.

	await opeAppFun( curPagObj ); // What: App Open Call. Why: The device starts as a fresh install on the welcome modal. How: This opens the app and skips the tour.


	const linAdrStr = await linReqFun( curPagObj, emaAdrStr ); // What: Link Address String. Why: Opening the first link finishes signing in. How: This sends the first link and reads it back.

	// #endregion Sign-In Link Setup



	// #region Resend Announcement

	await curPagObj.locator( '[data-element-name-hook~="accLinFor"]' ).getByRole( 'button', { exact : true, name : 'Send another link' } ).click(); // What: Resend Click. Why: This is the repeat send under test. How: This clicks "Send another link".

	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( `Sign-in link sent to ${ emaAdrStr }.` ); // What: Resend Announcement Assertion. Why: The status paragraph reads the same after a repeat send, so only the live region tells a screen reader user. How: This expects the region's message.

	// #endregion Resend Announcement



	// #region Link Sign-In Announcement

	await curPagObj.evaluate( () => localStorage.removeItem( 'easemylife.signinemail' ) ); // What: Address Forget Call. Why: A link opened where it wasn't requested leaves the sign-in to finish in the page, which announces it, while a link finished at launch is part of loading the account. How: This removes the key the request stored.

	await opeLinFun( curPagObj, linAdrStr ); // What: Link Open Call. Why: Opening the emailed link is what starts finishing the sign-in, and the finish form shows on the Settings tab. How: This opens the link and switches back to Settings.


	const finForLoc = curPagObj.locator( '[data-element-name-hook~="accFinFor"]' ); // What: Finish Form Locator. Why: The form asks for the address the link was sent to. How: This finds it by its hook.


	await finForLoc.locator( 'input' ).fill( emaAdrStr ); // What: Address Fill Call. Why: The link finishes for the address it was sent to. How: This types it.

	await finForLoc.getByRole( 'button', { exact : true, name : 'Finish sign-in' } ).click(); // What: Finish Click Call. Why: This is the in-page sign-in under test. How: This clicks "Finish sign-in".

	await expect( curPagObj.locator( '[data-element-name-hook~="accOutBut"]' ) ).toBeVisible( { timeout : 30000 } ); // What: Signed-In Assertion. Why: The link must have signed the device in. How: This waits for the sign-out button.
	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Signed in.' );                                     // What: Sign-In Announcement Assertion. Why: The account rows were replaced, and a screen reader user has to hear it. How: This expects the region's message.

	// #endregion Link Sign-In Announcement



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A flow that logged an error failed even if it finished. How: This expects no errors.


} );



test( "the Account section's error alert and status regions are in the page and empty, and hold their sentences once staged", async ( { page : curPagObj } ) => { // What: Account Regions Test. Why: A live region added at the moment it speaks is often missed, and a failed sign-in or a sent link is told to a screen reader user only through these two. How: This checks both regions empty on load, sends a link and checks the status, then opens a link with a bad code and checks the alert.


	// #region Region Setup

	const emaAdrStr = uniEmaFun( 'regions' ); // What: Email Address String. Why: Each run needs its own account. How: This builds a unique address.
	const errMesArr = watErrFun( curPagObj ); // What: Error Message Array. Why: The flow fails on any page error but the expected 400, which its own filter below drops. How: This starts watching.


	await opeAppFun( curPagObj ); // What: App Open Call. Why: The device starts as a fresh install on the welcome modal. How: This opens the app and skips the tour.

	await selTabFun( curPagObj, 'settings' ); // What: Tab Switch Call. Why: The Account section is on the Settings tab. How: This switches to it.


	const aleLoc = curPagObj.locator( '[data-element-name-hook~="accErrPar"]' ); // What: Alert Locator. Why: The section's failure sentences go to this paragraph. How: This finds it by its hook.
	const staLoc = curPagObj.locator( '[data-element-name-hook~="accStaPar"]' ); // What: Status Locator. Why: The section's sent-link and signed-in sentences go to this paragraph. How: This finds it by its hook.

	// #endregion Region Setup



	// #region Empty Regions Check

	await expect( aleLoc ).toHaveAttribute( 'role', 'alert' );  // What: Alert Role Assertion. Why: A failed sign-in is an error. How: This checks the region's role.
	await expect( aleLoc ).toBeEmpty();                         // What: Empty Alert Assertion. Why: Nothing has failed yet. How: This checks the region holds no text.
	await expect( staLoc ).toHaveAttribute( 'role', 'status' ); // What: Status Role Assertion. Why: A sent link has to be announced politely. How: This checks the region's role.
	await expect( staLoc ).toBeEmpty();                         // What: Empty Status Assertion. Why: Nothing has been sent yet. How: This checks the region holds no text.

	// #endregion Empty Regions Check



	// #region Sent Announcement

	await creAccFun( emaAdrStr, false ); // What: Account Create Call. Why: The link is sent to an address the emulator knows. How: This creates the account with no paid claim.

	await curPagObj.locator( '[data-element-name-hook~="accEmaInp"]' ).fill( emaAdrStr ); // What: Address Fill Call. Why: The link is sent to the account's address. How: This types it.

	await curPagObj.locator( '[data-element-name-hook~="accLinFor"]' ).getByRole( 'button' ).click(); // What: Send Click Call. Why: The link is requested on click. How: This clicks "Email me a link".

	await expect( staLoc ).toHaveText( `Sign-in link sent to ${ emaAdrStr }.` ); // What: Sent Assertion. Why: The sentence must reach the region that was in the page all along. How: This checks the region holds it.

	// #endregion Sent Announcement



	// #region Failure Announcement

	await curPagObj.goto( '/?apiKey=fake-api-key&lang=en&mode=signIn&oobCode=not-a-real-code' ); // What: Bad Link Open Call. Why: A link the server refuses is the failure to stage. How: This opens the app's address with a code the emulator never issued.

	await selTabFun( curPagObj, 'settings' ); // What: Tab Return Call. Why: The Account section is on the Settings tab. How: This switches back to it.

	await expect( aleLoc ).not.toBeEmpty(); // What: Failure Assertion. Why: The failure's sentence must reach the region that was in the page all along. How: This checks the region now holds text.

	// #endregion Failure Announcement



	expect( errMesArr.filter( ( errCurStr ) => !/400 \(Bad Request\)/.test( errCurStr ) ), errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A flow that logged an unexpected error failed even if it finished, while the emulator's 400 answer to the refused code is expected. How: This expects no errors but the emulator's 400 answer to the refused link.


} );



test( 'a failure that repeats is shown anew', async ( { page : curPagObj } ) => { // What: Repeat Failure Test. Why: The same message staying on screen would say nothing to a screen reader user on a second failure. How: This fails the same way twice and checks the second message is a new element.


	// #region Link Sent Setup

	const emaAdrStr = uniEmaFun( 'repeat-fail' ); // What: Email Address String. Why: The link needs an address the emulator can record it for. How: This builds a unique address.
	const errMesArr = watErrFun( curPagObj );     // What: Error Message Array. Why: The flow fails on any page error. How: This starts watching.


	await opeAppFun( curPagObj ); // What: App Open Call. Why: The device starts as a fresh install on the welcome modal. How: This opens the app and skips the tour.

	await linReqFun( curPagObj, emaAdrStr ); // What: Link Request Call. Why: Sending a link shows the paste form. How: This sends one and leaves the page on that state.

	// #endregion Link Sent Setup



	// #region First Failure

	const pasInpLoc = curPagObj.locator( '[data-element-name-hook~="accPasInp"]' );     // What: Paste Input Locator. Why: Both failures are typed here. How: This finds the field.
	const errSpaLoc = curPagObj.locator( '[data-element-name-hook~="accErrPar"] span' ); // What: Error Span Locator. Why: Each failure is its own span. How: This finds the alert region's span.


	await pasInpLoc.fill( 'https://example.com/' ); // What: Wrong Link Fill Call. Why: An address that isn't a sign-in link fails without a request. How: This types it.
	await pasInpLoc.press( 'Enter' );               // What: First Submit Call. Why: This is the first failure. How: This presses Enter.

	await expect( errSpaLoc ).toHaveText( 'That isn’t a sign-in link from Ease My Life.' ); // What: First Error Assertion. Why: The first failure must show. How: This checks the sentence.

	// #endregion First Failure



	// #region Repeat Failure

	await errSpaLoc.evaluate( ( spaCurEle ) => spaCurEle.setAttribute( 'data-test-seen', '' ) ); // What: First Span Mark Call. Why: A new element is told apart from the old by this mark. How: This marks the first span.

	await pasInpLoc.press( 'Enter' ); // What: Second Submit Call. Why: The same failure happens again. How: This presses Enter.

	await expect( errSpaLoc.and( curPagObj.locator( ':not([data-test-seen])' ) ) ).toHaveText( 'That isn’t a sign-in link from Ease My Life.' ); // What: New Error Assertion. Why: A screen reader only announces content added anew. How: This checks an unmarked span holds the sentence.

	// #endregion Repeat Failure



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A flow that logged an error failed even if it finished. How: This expects no errors.


} );



test( 'signing out after a pasted link clears the link-sent sentence', async ( { page : curPagObj } ) => { // What: Sent Sentence Clear Test. Why: A link sent before signing in belongs to the session that was left, so signing out mustn't say it was sent again. How: This sends a link, signs in by pasting it without a reload, signs out, and checks the status paragraph no longer names a sent link.


	// #region Link Request Setup

	const emaAdrStr = uniEmaFun( 'pastesignout' ); // What: Email Address String. Why: Each run needs its own account. How: This builds a unique address.
	const errMesArr = watErrFun( curPagObj );      // What: Error Message Array. Why: The flow fails on any page error. How: This starts watching.


	await creAccFun( emaAdrStr, false ); // What: Account Create Call. Why: The link is sent to an address the emulator knows. How: This creates the account with no paid claim.

	await opeAppFun( curPagObj ); // What: App Open Call. Why: The flow starts on a fresh install past the welcome modal. How: This opens the app and skips the tour.


	const linAdrStr = await linReqFun( curPagObj, emaAdrStr ); // What: Link Address String. Why: The paste field takes the emailed link. How: This requests a link and reads it back.

	// #endregion Link Request Setup



	// #region Paste Sign-Out Check

	await pasLinFun( curPagObj, linAdrStr ); // What: Link Sign-In Call. Why: Pasting the link signs in without a reload. How: This pastes it and submits.

	await curPagObj.locator( '[data-element-name-hook~="accOutBut"]' ).click(); // What: Sign Out Click. Why: This is the action under test. How: This clicks "Sign out".

	await expect( curPagObj.locator( '[data-element-name-hook~="accGooBut"]' ) ).toBeVisible();                       // What: Signed Out Assertion. Why: The check reads the signed-out screen. How: This expects the sign-in button back.
	await expect( curPagObj.locator( '[data-element-name-hook~="accStaPar"]' ) ).not.toContainText( 'Sign-in link' ); // What: Sentence Gone Assertion. Why: The sent link was used up by the session that ended. How: This checks the status says nothing of it.

	// #endregion Paste Sign-Out Check



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A flow that logged an error failed even if it finished. How: This expects no errors.


} );



test( 'signing out ends the session and leaves nothing of it in storage', async ( { page : curPagObj } ) => { // What: Sign Out Test. Why: Signing out has to end the session for real, and a signed-in device should keep nothing secret in local storage, the sign-in library's own session aside. How: This signs in and syncs, checks local storage holds only the app's keys and the sign-in library's, signs out, and checks the sign-in button is back, the app's account flags are gone, and a reload stays signed out.


	// #region Signed In Setup

	const emaAdrStr = uniEmaFun( 'signout' ); // What: Email Address String. Why: Each run needs its own account. How: This builds a unique address.
	const errMesArr = watErrFun( curPagObj ); // What: Error Message Array. Why: The flow fails on any page error. How: This starts watching.


	await creUplFun( curPagObj, emaAdrStr ); // What: Signed-In Upload Call. Why: Only a paid, signed-in device has a session to end, and a synced one has written the flags it keeps. How: This creates the paid account, writes the backup, opens the app, signs in, and waits for the sync.

	// #endregion Signed In Setup



	// #region Signed In Storage Check

	const sigEntArr = await curPagObj.evaluate( () => Object.entries( localStorage ) ); // What: Signed-In Entry Array. Why: Local storage is readable by any script on the page, so it's checked while the session is live. How: This reads its pairs.


	expect( sigEntArr.filter( ( [ stoKeyStr ] ) => !stoKeyStr.startsWith( 'easemylife.' ) && !stoKeyStr.startsWith( 'firebase:' ) ).map( ( [ stoKeyStr ] ) => stoKeyStr ) ).toEqual( [] );     // What: Own Keys Assertion. Why: Only keys under the app's own prefix and the Firebase SDK's own belong there. How: This lists any other key.
	expect( sigEntArr.filter( ( [ , stoValStr ] ) => /eyJ[0-9A-Za-z_-]{10,}\.|"(refreshToken|accessToken|idToken)"/.test( stoValStr ) ).map( ( [ stoKeyStr ] ) => stoKeyStr ) ).toEqual( [] ); // What: No Token Assertion. Why: Firebase keeps its tokens in its own IndexedDB store, so none should be in local storage. How: This lists any key whose value holds a token.

	// #endregion Signed In Storage Check



	// #region Sign Out Check

	await curPagObj.locator( '[data-element-name-hook~="accOutBut"]' ).click(); // What: Sign Out Click. Why: This is the action under test. How: This clicks "Sign out".

	await expect( curPagObj.locator( '[data-element-name-hook~="accGooBut"]' ) ).toBeVisible(); // What: Signed Out Assertion. Why: The account screen has to offer sign-in again. How: This expects the sign-in button back.
	await expect( curPagObj.locator( '[data-element-name-hook~="accGooBut"]' ) ).toBeFocused(); // What: Focus Assertion. Why: The "Sign out" button left the page, and focus must land on the row that replaced it, not on the page. How: This expects the sign-in button focused.
	await expect( curPagObj.locator( LIV_LOC_STR ) ).toHaveText( 'Signed out.' );               // What: Announcement Assertion. Why: A screen-reader user has to hear the account changed. How: This expects the live region's message.


	const outKeyArr = await curPagObj.evaluate( () => Object.keys( localStorage ) ); // What: Out Key Array. Why: The app's account flags must go with the session. How: This reads local storage's keys.


	expect( outKeyArr ).not.toContain( 'easemylife.signedin' ); // What: Signed-In Flag Assertion. Why: A signed-out device shouldn't load Firebase at launch. How: This checks the flag is gone.
	expect( outKeyArr ).not.toContain( 'easemylife.syncmeta' ); // What: Sync Record Assertion. Why: The record belongs to the account left behind. How: This checks it's gone.

	// #endregion Sign Out Check



	// #region Reload Check

	await curPagObj.reload(); // What: Reload Call. Why: A session Firebase still held would sign the device back in as the app loads. How: This reloads the app.

	await seeOutFun( curPagObj ); // What: Signed-Out Check Call. Why: The session has to be gone, not just hidden until the next load. How: This opens the Settings tab and expects the sign-in button.

	// #endregion Reload Check



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A flow that logged an error failed even if it finished. How: This expects no errors.


} );



test( 'a deleted account sends the visitor back to sign in', async ( { page : curPagObj } ) => { // What: Revoked Session Test. Why: A session the server no longer honors has to end on the device too, or the visitor would sit in a signed-in screen that can't sync. How: This signs in and syncs, deletes the account in the emulator, reloads, and checks the Account section is signed out with the sign-in button back and no "Sign out" button.


	// #region Signed In Setup

	const emaAdrStr = uniEmaFun( 'revoked' );                  // What: Email Address String. Why: Each run needs its own account. How: This builds a unique address.
	const errMesArr = watErrFun( curPagObj );                  // What: Error Message Array. Why: The flow tolerates the expected sign-in failure only through its own filter below. How: This starts watching.
	const uidValStr = await creUplFun( curPagObj, emaAdrStr ); // What: Signed-In Upload Call. Why: Only a paid account syncs, and the device needs a live session to lose. How: This creates the paid account, writes the backup, opens the app, signs in, waits for the sync, and keeps the account's ID for the deletion.

	// #endregion Signed In Setup



	// #region Revoked Session Check

	await admPosFun( `/identitytoolkit.googleapis.com/v1/projects/${ EMU_PRO_STR }/accounts:delete`, { localId : uidValStr } ); // What: Account Delete Call. Why: This ends the session on the server, as a revoked or deleted account would. How: This deletes the account through the emulator's admin API.

	await curPagObj.reload(); // What: Reload Call. Why: The sign-in library checks its saved user with the server as the app loads. How: This reloads the app.

	await seeOutFun( curPagObj ); // What: Signed-Out Check Call. Why: The visitor has to be offered sign-in again. How: This opens the Settings tab and expects the sign-in button.

	await expect( curPagObj.locator( '[data-element-name-hook~="accOutBut"]' ) ).toHaveCount( 0 ); // What: No Sign-Out Assertion. Why: The signed-in rows must be gone. How: This expects no "Sign out" button.

	// #endregion Revoked Session Check



	expect( errMesArr.filter( ( errMesStr ) => !/auth\/|400|user-not-found|user-token-expired|\/google\.firestore\.v1\.Firestore\/(Listen|Write)\/channel.* due to access control checks\./i.test( errMesStr ) ), errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: The rejected session logs the library's own failure, and the reload aborts Firestore's Listen and Write long-polling requests, which WebKit reports as page errors ending "due to access control checks." (measured 2026-11-19), and nothing else may fail. How: This expects no other errors.


} );



test( 'resetting a signed-in device can delete the cloud copy too, and signs the device out', async ( { page : curPagObj } ) => { // What: Cloud Reset Test. Why: Someone must be able to remove their cloud copy along with the device's data. How: This syncs a copy, resets with the cloud option, and checks both.


	// #region Cloud Copy Setup

	const emaAdrStr = uniEmaFun( 'wipe' );                     // What: Email Address String. Why: Each run needs its own account. How: This builds a unique address.
	const errMesArr = watErrFun( curPagObj );                  // What: Error Message Array. Why: The flow fails on any page error. How: This starts watching.
	const uidValStr = await creUplFun( curPagObj, emaAdrStr ); // What: Cloud Copy Upload Call. Why: Only a signed-in paid device has a cloud copy, it must exist before it's deleted, and the copy is checked by the account's ID. How: This creates the paid account, writes the backup, opens the app, signs in, and waits for the upload.
	const manUrlStr = manUrlFun( uidValStr );                  // What: Manifest URL String. Why: The test reads the emulator's copy directly. How: This is the manifest's REST address.


	expect( ( await ownFetFun( manUrlStr ) ).status ).toBe( 200 ); // What: Copy Exists Assertion. Why: The deletion has something to delete. How: This expects the manifest found.

	// #endregion Cloud Copy Setup



	// #region Cloud Reset

	await curPagObj.locator( '[data-element-name-hook~="resRowDiv"]' ).getByRole( 'button', { exact : true, name : 'Reset' } ).click(); // What: Reset Open Click. Why: The reset asks for confirmation first. How: This opens it.
	await curPagObj.locator( '[data-element-name-hook~="resCldBut"]' ).click();                                                         // What: Cloud Reset Click. Why: This is the option under test. How: This resets and deletes the cloud copy.

	await curPagObj.getByRole( 'dialog', { name : 'Welcome to Ease My Life' } ).waitFor(); // What: Reload Wait. Why: A reset reloads the app onto its welcome modal. How: This waits for it.

	expect( ( await ownFetFun( manUrlStr ) ).status ).toBe( 404 ); // What: Copy Gone Assertion. Why: The cloud copy was deleted. How: This expects the manifest missing.

	// #endregion Cloud Reset



	// #region Reset Device Check

	await curPagObj.getByRole( 'button', { name : /explore myself/ } ).click(); // What: Welcome Skip Click. Why: The reset device opens on the welcome modal. How: This skips it.

	await seeOutFun( curPagObj ); // What: Signed-Out Check Call. Why: The reset signed the device out. How: This opens the Settings tab and expects the sign-in button.

	// #endregion Reset Device Check



	expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); // What: Error Assertion. Why: A flow that logged an error failed even if it finished. How: This expects no errors.


} );

// #endregion Module Init


