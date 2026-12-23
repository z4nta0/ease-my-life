


// #region Imports

import { expect } from '@playwright/test'; // What: Expect. Why: The registered check asserts the page stayed free of errors. How: This makes the assertion.
import { test   } from '@playwright/test'; // What: Test. Why: The error check registers as a hook after each test. How: This declares the hook.


import type { Page } from '@playwright/test'; // What: Page. Why: Every watcher attaches to a page. How: This types the page parameters.

// #endregion Imports



/**
 * watch.ts = Watch
 *
 * @summary
 * Watches a page for the things a click can't report on its own, such as every
 * uncaught page error and console error, the ones React reports through
 * console.error included, so a suite can fail on any of them. An animation is
 * confirmed by recording the class tokens and attributes added to elements
 * already in the page and asking whether one matching a name appeared since,
 * because most animations switch on a class or a data attribute for a moment
 * and then remove it, too quickly to catch by looking. Module class names are
 * hashed but keep their local name, so a class is matched by the name inside
 * it (proRinDiv--pulsing matches _proRinDiv--pulsing_x1).
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region rcdAniFun

/**
 * rcdAniFun = Record Animations Function
 *
 * @summary
 * Starts recording, in the page, each class token added to an element
 * already in the page and each attribute set on one, from now on, into
 * window.__aniRcdArr. A later
 * seeAniFun call reads it. Calling it again clears the record.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to record.
 *
 * @returns A promise that settles once recording has started, with no value.
 *
 * @example
 * ```ts
 * await rcdAniFun(curPagObj) // => Promise<void>
 * ```
 *
*/

const rcdAniFun = async ( curPagObj : Page ) : Promise< void > => curPagObj.evaluate( () => { // What: Record Animations Function. Why: Animations switch classes on and off too fast to catch by looking. How: This records the classes and attributes added to elements in the page.


	const winAnyObj = window as unknown as { __aniObsObj? : MutationObserver, __aniRcdArr : string[] }; // What: Window Any Object. Why: The record lives on the page's window. How: This reads the window with the recorder's fields. // What: Type Assertion Note. Why: These test-only fields aren't on the app's Window type. How: The window is read as holding them, since this script sets them.


	if ( winAnyObj.__aniObsObj ) winAnyObj.__aniObsObj.disconnect(); // What: Old Observer Disconnect. Why: Recording again starts fresh. How: This stops any earlier recorder.



	winAnyObj.__aniRcdArr = []; // What: Record Reset. Why: Only additions from now on count. How: This empties the record.


	winAnyObj.__aniObsObj = new MutationObserver( ( mutRcdArr ) => { // What: Mutation Observer. Why: Every class and attribute change passes through it. How: This records added classes and set attributes.


		for ( const mutRcdObj of mutRcdArr ) { // What: Mutation Loop. Why: Each change in the batch is checked for something to record. How: This walks the batch.


			if ( mutRcdObj.type !== 'attributes' || !( mutRcdObj.target instanceof Element ) ) continue; // What: Attribute Guard. Why: Only attribute changes on elements matter. How: This skips the rest.



			if ( mutRcdObj.attributeName === 'class' ) winAnyObj.__aniRcdArr.push( ...Array.from( mutRcdObj.target.classList ).filter( ( claNamStr ) => !( mutRcdObj.oldValue || '' ).split( ' ' ).includes( claNamStr ) ) ); // What: Added Class Record. Why: An animation class appears once added. How: This records classes not present before.

			else if ( mutRcdObj.target.hasAttribute( mutRcdObj.attributeName || '' ) ) winAnyObj.__aniRcdArr.push( `[${ mutRcdObj.attributeName }]` ); // What: Set Attribute Record. Why: Some animations switch on a data attribute. How: This records the attribute's name in brackets.


		}


	} );


	winAnyObj.__aniObsObj.observe( document.documentElement, { attributeOldValue : true, attributes : true, subtree : true } ); // What: Observe Call. Why: Every element's class and attribute changes must be seen. How: This observes the whole document's attributes.


} );

// #endregion rcdAniFun



// #region seeAniFun

/**
 * seeAniFun = Seen Animation Function
 *
 * @summary
 * Waits up to five seconds for a recorded class or attribute containing a
 * name, and returns whether one appeared. Attributes are recorded in
 * brackets, so asking for [data-pick-sent-active] matches the attribute.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page recording.
 * @param aniNamStr - Animation Name String: The class or bracketed attribute
 *                    name to look for.
 *
 * @returns A promise that resolves with whether a matching recorded name
 *          appeared.
 *
 * @example
 * ```ts
 * await seeAniFun(curPagObj, 'proRinDiv--pulsing') // => true
 * ```
 *
*/

const seeAniFun = async ( curPagObj : Page, aniNamStr : string ) : Promise< boolean > => curPagObj.waitForFunction( ( wanNamStr ) => ( ( window as unknown as { __aniRcdArr? : string[] } ).__aniRcdArr || [] ).some( ( rcdNamStr ) => rcdNamStr.includes( wanNamStr ) ), aniNamStr, { timeout : 5000 } ).then( () => true, () => false ); // What: Seen Animation Function. Why: A test confirms an animation played. How: This waits for a matching recorded name and returns whether it came. // What: Type Assertion Note. Why: The record is a test-only window field. How: The window is read as holding it, since rcdAniFun sets it.

// #endregion seeAniFun



// #region watErrFun

/**
 * watErrFun = Watch Errors Function
 *
 * @summary
 * Starts collecting a page's uncaught errors and console errors into an
 * array the caller keeps, so the test can assert it stayed empty. Only
 * console messages of type error are kept, so warnings never land here.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to watch.
 *
 * @returns The array the errors collect into.
 * @see {@link errMesArr}
 *
 * @example
 * ```ts
 * const errMesArr = watErrFun(curPagObj) // => [] until something goes wrong
 * ```
 *
*/

const watErrFun = ( curPagObj : Page ) : string[] => { // What: Watch Errors Function. Why: A page error during a flow is a failure even when the flow finishes. How: This collects page and console errors.


	const errMesArr : string[] = []; // What: Error Message Array. Why: The caller asserts it stays empty. How: This collects the errors.


	curPagObj.on( 'pageerror', ( errPagObj ) => errMesArr.push( `page error: ${ errPagObj.message }` ) );                                                          // What: Page Error Listener. Why: An uncaught exception breaks the app. How: This records its message.
	curPagObj.on( 'console', ( conMesObj ) => { if ( conMesObj.type() === 'error' ) errMesArr.push( `console error: ${ conMesObj.text().slice( 0, 300 ) }` ); } ); // What: Console Error Listener. Why: React reports problems like duplicate keys as console errors. How: This records every console error.



	return errMesArr; // What: Errors Return. Why: The caller asserts on it later. How: This returns the live array.


};

// #endregion watErrFun



// #region regErrFun

/**
 * regErrFun = Register Errors Function
 *
 * @summary
 * Sets a spec up to fail any test that logs a page or console error: it
 * registers a hook after each test that asserts the errors collected for that
 * test stayed empty, and returns the function that starts each test's
 * collection. It expects its returned function to be called from a
 * beforeEach with the test's page, so the watch begins before anything loads,
 * and it must be called once at the top level of a spec file.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns The function that starts watching a page for the current test.
 *
 * @example
 * ```ts
 * const staErrFun = regErrFun() // => (curPagObj) => void
 * ```
 *
*/

const regErrFun = () : ( ( curPagObj : Page ) => void ) => { // What: Register Errors Function. Why: Several specs repeat the same error array and after-each check. How: This registers the check and hands back the starter.


	let errMesArr : string[] = []; // What: Error Message Array. Why: Each test's page errors are checked when it ends. How: This holds the current test's list.


	test.afterEach( () => { expect( errMesArr, errMesArr.join( '\n' ) ).toEqual( [] ); } ); // What: Error Check Hook. Why: A flow that logged an error failed even if it finished. How: This expects no errors.



	return ( curPagObj : Page ) => { errMesArr = watErrFun( curPagObj ); }; // What: Error Watch Return. Why: Errors are collected from the start of each test. How: This returns a function that attaches the watcher and keeps its array.


};

// #endregion regErrFun

// #endregion Helpers



// #region Exports

export { rcdAniFun, regErrFun, seeAniFun, watErrFun }; // What: Named Exports. Why: Errors and animations are watched for through these, and a spec registers its error check with one. How: This exports them by name.

// #endregion Exports


