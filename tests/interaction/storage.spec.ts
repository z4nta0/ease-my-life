


// #region Imports

import { expect    } from '@playwright/test';      // What: Expect. Why: Every flow asserts what survived. How: This makes the assertions.
import { opeFixFun } from '../support/app.ts';     // What: Open Fixture Function. Why: Each flow starts from real data. How: This opens the backup on a fixed day.
import { reaStaFun } from '../support/storage.ts'; // What: Read State Function. Why: Flows check what IndexedDB holds. How: This reads it.
import { selTabFun } from '../support/app.ts';     // What: Select Tab Function. Why: Holidays are added on the Settings tab. How: This switches to it.
import { subHolFun } from '../support/app.ts';     // What: Submit Holiday Function. Why: A custom holiday is added through the Settings form. How: This names, dates, and adds it.
import { test      } from '@playwright/test';      // What: Test. Why: Each flow is its own test. How: This declares them.
import { waiStaFun } from '../support/storage.ts'; // What: Wait State Function. Why: The recovered state lands in IndexedDB a moment after boot. How: This waits for it.
import { watErrFun } from '../support/watch.ts';   // What: Watch Errors Function. Why: A flow fails on any page error. How: This collects them.


import type { Page } from '@playwright/test'; // What: Page. Why: The helpers drive one page. How: This types their page parameter.

// #endregion Imports



/**
 * storage.spec.ts = Storage Spec
 *
 * @summary
 * Checks that nothing saved during a launch where IndexedDB was slow or hung
 * is lost on the next normal launch. When IndexedDB misses the boot deadline,
 * a whole session runs on the localStorage mirror; custom holidays added in
 * such a session used to vanish once IndexedDB answered again, since its older
 * copy won. Its flows check what has to survive such a launch or the boot
 * sweep of old storage, such as a custom holiday added while IndexedDB hangs,
 * still listed after two normal relaunches. An init script slows or hangs
 * IndexedDB while the emlTesIdbMod key is set, a name the app's own key sweep
 * never matches.
 *
 * Sections:
 *  - Constants
 *  - Module State
 *  - Helpers
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const IDB_MOD_STR = 'emlTesIdbMod';  // What: IndexedDB Mode String. Why: The init script reads which IndexedDB fault to fake on the next load. How: This is the localStorage key holding 'hang' or 'slow'.
const MIR_KEY_STR = 'easemylife.v2'; // What: Mirror Key String. Why: A fallback session saves only to the localStorage mirror. How: This is the key the app writes it under.

// #endregion Constants



// #region Module State

let errMesArr : string[] = []; // What: Error Message Array. Why: Each test's page errors are checked when it ends. How: This holds the current test's list.

// #endregion Module State



// #region Helpers

// #region addHolFun

/**
 * addHolFun = Add Holiday Function
 *
 * @summary
 * Adds a custom holiday on the Settings tab and waits until the app has
 * saved it to the localStorage mirror, which every engine writes to: on
 * every save in a fallback session, and when the tab hides otherwise.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param holNamStr - Holiday Name String: The custom holiday's name.
 *
 * @returns A promise that settles once the mirror holds the holiday, with
 *          no value.
 *
 * @example
 * ```ts
 * await addHolFun(curPagObj, 'Fallback Holiday') // => Promise<void>
 * ```
 *
*/

const addHolFun = async ( curPagObj : Page, holNamStr : string ) : Promise< void > => { // What: Add Holiday Function. Why: Both flows add a holiday during a faulty launch. How: This fills the add form, clicks "Add", and waits for the mirror.


	await selTabFun( curPagObj, 'settings' ); // What: Tab Switch Call. Why: The holiday form is on the Settings tab. How: This switches to it.

	await subHolFun( curPagObj, holNamStr, '2026-11-03' ); // What: Holiday Submit Call. Why: A custom holiday is the change the relaunch must keep. How: This names, dates, and adds it.

	await curPagObj.waitForFunction( ( [ mirKeyStr, wanNamStr ] ) => ( localStorage.getItem( mirKeyStr ) || '' ).includes( wanNamStr ), [ MIR_KEY_STR, holNamStr ] ); // What: Mirror Save Wait. Why: The relaunch must come after the holiday was saved. How: This waits until the mirror's text holds the name.


};

// #endregion addHolFun



// #region relAppFun

/**
 * relAppFun = Relaunch App Function
 *
 * @summary
 * Relaunches the app with the given IndexedDB fault, or none, and waits for
 * the Today tab to mount. The fault is set on a plain same-origin page
 * first, so the app's own pagehide flush always runs without it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param fauModStr - Fault Mode String: 'hang', 'slow', or null for a
 *                    healthy IndexedDB.
 *
 * @returns A promise that settles once Today has mounted, with no value.
 *
 * @example
 * ```ts
 * await relAppFun(curPagObj, 'hang') // => Promise<void>
 * ```
 *
*/

const relAppFun = async ( curPagObj : Page, fauModStr : string | null ) : Promise< void > => { // What: Relaunch App Function. Why: Flows relaunch with a fault or without one. How: This sets or clears the fault, reloads the app, and waits for Today.


	await curPagObj.goto( '/robots.txt' ); // What: Plain Page Navigation. Why: Leaving the app fires its pagehide flush, and the fault must be set while no app code runs. How: This opens a same-origin file that runs no app code.


	await curPagObj.evaluate( ( { modKeyStr, modValStr } ) => { // What: Fault Set Call. Why: The init script reads the fault on the next load. How: This writes fauModStr under IDB_MOD_STR, or removes the key for none, passing both in one object since the script can't see this file's variables.


		if ( modValStr ) localStorage.setItem( modKeyStr, modValStr ); // What: Fault Write Branch. Why: A fault launch records its mode for the init script. How: This stores modValStr under modKeyStr when one is given.

		else localStorage.removeItem( modKeyStr ); // What: Fault Clear Branch. Why: A healthy launch must carry no fault. How: This removes the key when there is no mode.


	}, { modKeyStr : IDB_MOD_STR, modValStr : fauModStr } );


	await curPagObj.goto( '/' ); // What: App Load Call. Why: The app boots its storage on load. How: This opens the app's root.

	await curPagObj.locator( '[data-element-name-hook~="todTabDiv"]' ).waitFor(); // What: Today Mount Wait. Why: The app has booted once Today mounts. How: This waits for the Today tab's root.


};

// #endregion relAppFun



// #region cheSurFun

/**
 * cheSurFun = Check Survival Function
 *
 * @summary
 * Relaunches the app normally twice and checks after each launch that the
 * custom holiday is still listed on the Settings tab and saved in IndexedDB,
 * and that IndexedDB still holds at least the pick log rows the backup
 * started with. Two launches, since the old bug also rewrote the mirror with
 * IndexedDB's older copy, so a holiday lost once stayed lost.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page running the app.
 * @param holNamStr - Holiday Name String: The holiday that must survive.
 * @param logCouNum - Log Count Number: The pick log rows the backup started
 *                    with.
 *
 * @returns A promise that settles once both launches pass, with no value.
 *
 * @example
 * ```ts
 * await cheSurFun(curPagObj, 'Fallback Holiday', 1200) // => Promise<void>
 * ```
 *
*/

const cheSurFun = async ( curPagObj : Page, holNamStr : string, logCouNum : number ) : Promise< void > => { // What: Check Survival Function. Why: Both flows check the same outcome. How: This relaunches twice, checking the holiday and the pick log each time.


	for ( const lauIndNum of [ 1, 2 ] ) { // What: Launch Loop. Why: The holiday must survive the first normal launch and the one after it. How: This runs the checks after two launches.


		await relAppFun( curPagObj, null ); // What: Healthy Relaunch Call. Why: The lost data used to vanish on a normal launch. How: This relaunches without a fault.


		const savStaObj = await waiStaFun( curPagObj, ( staAppObj ) => staAppObj.holidays.custom.some( ( cusHolObj ) => cusHolObj.name === holNamStr ), `holiday kept in IndexedDB, launch ${ lauIndNum }` ); // What: Saved State Object. Why: IndexedDB must hold the holiday. How: This waits until its custom list includes holNamStr.


		expect( savStaObj.pickLog.length, `pick log kept, launch ${ lauIndNum }` ).toBeGreaterThanOrEqual( logCouNum ); // What: Pick Log Assertion. Why: Recovering the holiday must not cost any Stats history. How: This expects at least the backup's rows.

		await selTabFun( curPagObj, 'settings' ); // What: Tab Switch Call. Why: The holiday is listed on the Settings tab. How: This switches to it.

		await expect( curPagObj.getByRole( 'button', { // What: Listed Holiday Assertion. Why: The holiday must show, not just be stored. How: This expects its Remove button.


			exact : true,                   // What: Exact Flag. Why: The name must match whole. How: This turns on exact matching.
			name  : `Remove ${ holNamStr }` // What: Remove Name Value. Why: The button is named for its holiday. How: This builds the name from the holiday's.


		} ) ).toBeVisible();


	}


};

// #endregion cheSurFun

// #endregion Helpers



// #region Module Init

test.beforeEach( async ( { page : curPagObj } ) => { // What: Setup Hook. Why: Every flow can fake an IndexedDB fault and starts on real data. How: This installs the fault script, starts the watcher, and opens the backup.


	await curPagObj.addInitScript( () => { // What: Fault Script. Why: A slow or hung IndexedDB can't be produced on demand otherwise. How: This wraps IDBFactory.prototype.open, and IDBObjectStore.prototype.get for a slow launch, while emlTesIdbMod is set.


		const modValStr = localStorage.getItem( 'emlTesIdbMod' ); // What: Mode Value String. Why: Only a launch with a fault set is changed. How: This reads 'hang', 'slow', or null.


		if ( !modValStr ) return; // What: Healthy Launch Guard. Why: A launch without a fault runs IndexedDB as is. How: This returns early.



		// #region Original IDB Handles

		const sucSetFun = Object.getOwnPropertyDescriptor( IDBRequest.prototype, 'onsuccess' )!.set!; // What: Success Setter Function. Why: A delayed request still has to deliver its success to the real handler. How: This is the native onsuccess setter. // What: Non-Null Note. Why: Chromium, Firefox, and WebKit each define onsuccess as an accessor on IDBRequest.prototype. How: The two ! tell TypeScript the descriptor and its setter exist.
		const oriOpeFun = IDBFactory.prototype.open;                                                  // What: Original Open Function. Why: The wrapper still opens the real database. How: This is the native open, read from IDBFactory's prototype.
		const oriGetFun = IDBObjectStore.prototype.get;                                               // What: Original Get Function. Why: The slow wrapper still reads the real store. How: This is the native get.


		const delSucFun = ( idbReqObj : IDBRequest, delMilNum : number ) => Object.defineProperty( idbReqObj, 'onsuccess', { // What: Delay Success Function. Why: A slow IndexedDB answers, just late. How: This makes the request's onsuccess handler run delMilNum milliseconds after the real success.


			configurable : true, // What: Configurable Flag. Why: The request already has an onsuccess property that must be redefined. How: This lets defineProperty replace it.

			set ( hanSucFun ) { // What: Delayed Success Setter. Why: The app's own assignment of its handler must be the one that waits. How: This wraps the handler in a timeout of delMilNum milliseconds before the real setter stores it.


				sucSetFun.call( idbReqObj, ( sucEveObj : Event ) => setTimeout( () => hanSucFun.call( idbReqObj, sucEveObj ), delMilNum ) ); // What: Delayed Handler Install. Why: The real success should reach the handler late. How: This passes the real setter a function that calls the handler after the delay.


			}


		} );



		let opeCouNum = 0; // What: Open Count Number. Why: Only the app's own boot open is faulty, so the test can still read IndexedDB later. How: This counts opens on this page.

		// #endregion Original IDB Handles



		// #region Fault Wrappers

		IDBFactory.prototype.open = function ( this : IDBFactory, datNamStr : string, datVerNum? : number ) { // What: Open Wrapper. Why: The app's first open is the one that hangs or answers late, and an open assigned onto indexedDB itself never ran in WebKit, so the prototype is patched (measured 2026-11-18). How: This opens the real database, then hides or delays the first open's success.


			const opeReqObj = oriOpeFun.call( this, datNamStr, datVerNum ); // What: Open Request Object. Why: The real database still opens underneath. How: This calls the native open.



			opeCouNum += 1; // What: Open Count Increment. Why: Only the first open is faulty. How: This counts this open.



			if ( opeCouNum > 1 ) return opeReqObj; // What: Later Open Guard. Why: The test's own reads must work. How: This returns later opens untouched.



			if ( modValStr === 'hang' ) { // What: Hang Check. Why: A hung open never reports success. How: This discards the handler the app sets.


				Object.defineProperty( opeReqObj, 'onsuccess', { // What: Success Handler Block. Why: A hung open never reports success. How: This swaps in a setter that discards the handler.


					configurable : true, // What: Configurable Flag. Why: The test must swap the property in. How: This lets it be redefined.
					set () {}            // What: Discarding Setter. Why: The app's handler must never run. How: This ignores what the app assigns.


				} );


			}

			else delSucFun( opeReqObj, 2900 ); // What: Slow Open Branch. Why: A slow open succeeds just inside the app's own 3-second open timeout. How: This delays its success by 2,900ms.



			return opeReqObj; // What: Open Request Return. Why: The app reads the request this call hands back, hung or delayed. How: This returns the first open's request once its fault was applied.


		};



		if ( modValStr === 'slow' ) IDBObjectStore.prototype.get = function ( this : IDBObjectStore, ...getArgArr : Parameters< IDBObjectStore[ 'get' ] > ) { // What: Slow Read Check. Why: A slow open plus slow reads runs the whole boot past its 3.5-second deadline. How: This delays each store read's success by 400ms.


			const getReqObj = oriGetFun.apply( this, getArgArr ); // What: Read Request Object. Why: The real read still runs underneath. How: This calls the native get with the app's own arguments.


			delSucFun( getReqObj, 400 ); // What: Read Delay Call. Why: A slow store answers each read late. How: This delays the request's success by 400ms.



			return getReqObj; // What: Read Request Return. Why: The app reads the request this call hands back. How: This returns the delayed request.


		};

		// #endregion Fault Wrappers


	} );



	errMesArr = watErrFun( curPagObj ); // What: Error Watch Call. Why: Errors are collected from the start. How: This attaches the watcher.


	await opeFixFun( curPagObj ); // What: App Open Call. Why: Flows start on the fixed day. How: This opens the backup.


} );


test.afterEach( () => { expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); } ); // What: Error Check Hook. Why: A flow that logged an error failed even if it finished. How: This expects no errors.


test( 'a holiday added while IndexedDB hangs survives the next launches', async ( { page : curPagObj } ) => { // What: Hung Boot Test. Why: A session that ran on localStorage must not lose its changes. How: This adds a holiday in a hung launch, relaunches normally, and checks the holiday and the pick log survive.


	const logCouNum = ( await reaStaFun( curPagObj ) )!.pickLog.length; // What: Log Count Number. Why: The recovery must keep every Stats row. How: This counts the backup's pick log rows. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.


	await relAppFun( curPagObj, 'hang' ); // What: Hung Relaunch Call. Why: IndexedDB's open never answers, so the session runs on localStorage. How: This relaunches with the hang fault.

	await addHolFun( curPagObj, 'Hung Boot Holiday' ); // What: Holiday Add Call. Why: This is the change that used to be lost. How: This adds the holiday and waits for the mirror.

	await cheSurFun( curPagObj, 'Hung Boot Holiday', logCouNum ); // What: Survival Check Call. Why: The holiday and the history must both survive. How: This relaunches normally twice and checks both.


} );



test( 'a holiday added while IndexedDB is slow survives the next launches', async ( { page : curPagObj } ) => { // What: Slow Boot Test. Why: A boot that runs past the deadline must not mount on the mirror and then save as IndexedDB. How: This adds a holiday in a slow launch, relaunches normally, and checks the holiday and the pick log survive.


	const logCouNum = ( await reaStaFun( curPagObj ) )!.pickLog.length; // What: Log Count Number. Why: The slow launch must not save an empty pick log over the history. How: This counts the backup's pick log rows. // What: Non-Null Note. Why: The day's list was already saved. How: The ! tells TypeScript a state exists.


	await relAppFun( curPagObj, 'slow' ); // What: Slow Relaunch Call. Why: IndexedDB answers after the boot deadline. How: This relaunches with the slow fault.

	await addHolFun( curPagObj, 'Slow Boot Holiday' ); // What: Holiday Add Call. Why: This is the change that used to be lost. How: This adds the holiday and waits for the mirror.

	expect( ( await reaStaFun( curPagObj ) )!.pickLog.length, 'pick log kept during the slow launch' ).toBeGreaterThanOrEqual( logCouNum ); // What: Mid-Session Log Assertion. Why: The late IndexedDB boot used to save the mirror's empty pick log over the history. How: This expects IndexedDB to still hold the backup's rows. // What: Non-Null Note. Why: IndexedDB already holds the backup. How: The ! tells TypeScript a state exists.

	await cheSurFun( curPagObj, 'Slow Boot Holiday', logCouNum ); // What: Survival Check Call. Why: The holiday and the history must both survive. How: This relaunches normally twice and checks both.


} );



test( 'the persistence prompt key survives the boot sweep of old storage', async ( { page : curPagObj } ) => { // What: Sweep Survival Test. Why: The sweep of dead storage keys used to delete the key recording that the app asked for persistent storage, so it asked again. How: This sets the key and a dead one, relaunches past the sweep's boot count, and checks which remain.


	await curPagObj.evaluate( () => { // What: Key Seed Call. Why: The sweep runs once enough clean boots have passed, and needs a dead key to prove it ran. How: This sets the prompt key, a dead pre-IndexedDB copy, and a boot count past the threshold.


		localStorage.setItem( 'easemylife.idbboots', '5' );     // What: Boot Count Seed. Why: The sweep only runs after three clean boots. How: This starts the count past them.
		localStorage.setItem( 'easemylife.persistasked', '1' ); // What: Prompt Key Seed. Why: This is the key that must survive. How: This marks the prompt as asked.
		localStorage.setItem( 'easemylife.v1', '{}' );          // What: Dead Key Seed. Why: The sweep has to be seen removing something. How: This writes an old generation's key.


	} );


	await relAppFun( curPagObj, null ); // What: Healthy Relaunch Call. Why: The sweep runs on a clean IndexedDB boot. How: This relaunches with no fault.


	const keyValArr = await curPagObj.evaluate( () => [ localStorage.getItem( 'easemylife.persistasked' ), localStorage.getItem( 'easemylife.v1' ) ] ); // What: Key Value Array. Why: Both keys are checked after the sweep. How: This reads the prompt key and the dead key.


	expect( keyValArr ).toEqual( [ '1', null ] ); // What: Sweep Assertion. Why: The sweep must remove the dead key and keep the prompt key. How: This expects the prompt key kept and the dead key gone.


} );



test( 'the notification keys survive the boot sweep of old storage', async ( { page : curPagObj } ) => { // What: Notification Key Survival Test. Why: The sweep of dead storage keys used to delete the keys recording that notification permission was asked for and which day last notified, so the app asked again and notified again. How: This sets both keys and a dead one, relaunches past the sweep's boot count, and checks which remain.


	await curPagObj.evaluate( () => { // What: Key Seed Call. Why: The sweep runs once enough clean boots have passed, and needs a dead key to prove it ran. How: This sets both notification keys, a dead pre-IndexedDB copy, and a boot count past the threshold.


		localStorage.setItem( 'easemylife.idbboots', '5' );             // What: Boot Count Seed. Why: The sweep only runs after three clean boots. How: This starts the count past them.
		localStorage.setItem( 'easemylife.notifyasked', '1' );          // What: Asked Key Seed. Why: This is one key that must survive. How: This marks notification permission as asked.
		localStorage.setItem( 'easemylife.notifiedday', '2026-11-21' ); // What: Day Key Seed. Why: This is the other key that must survive. How: This records a last-notified day.
		localStorage.setItem( 'easemylife.v1', '{}' );                  // What: Dead Key Seed. Why: The sweep has to be seen removing something. How: This writes an old generation's key.


	} );


	await relAppFun( curPagObj, null ); // What: Healthy Relaunch Call. Why: The sweep runs on a clean IndexedDB boot. How: This relaunches with no fault.


	const keyValArr = await curPagObj.evaluate( () => [ localStorage.getItem( 'easemylife.notifyasked' ), localStorage.getItem( 'easemylife.notifiedday' ), localStorage.getItem( 'easemylife.v1' ) ] ); // What: Key Value Array. Why: All three keys are checked after the sweep. How: This reads both notification keys and the dead key.


	expect( keyValArr ).toEqual( [ '1', '2026-11-21', null ] ); // What: Sweep Assertion. Why: The sweep must remove the dead key and keep both notification keys. How: This expects both kept and the dead key gone.


} );

// #endregion Module Init


