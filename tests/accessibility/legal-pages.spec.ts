


// #region Imports

import { expect      } from '@playwright/test';            // What: Expect. Why: Each check asserts on what it reads from the page. How: This compares each reading with what the page should show.
import { keyProFun   } from '../support/scripted.ts';      // What: Keyboard Problems Function. Why: The pages have to be usable without a mouse, as the app is. How: This walks the page with Tab and returns the problems it meets.
import { LEG_PAT_ARR } from '../support/states.ts';        // What: Legal Path Array. Why: Both legal pages get the same checks. How: This lists their addresses.
import { namProFun   } from '../support/scripted.ts';      // What: Name Problems Function. Why: Every link must be announced by a clean name, a new tab link's note included. How: This reads the accessibility tree and returns the badly named links and buttons.
import { opeLegFun   } from '../support/states.ts';        // What: Open Legal Function. Why: Each check reads a legal page opened and settled. How: This sizes the viewport, opens the page, and waits for it to be still.
import { REF_WID_NUM } from '../support/accessibility.ts'; // What: Reflow Width Number. Why: WCAG's reflow criterion asks for no sideways scrolling at 320 CSS pixels. How: This is the width the reflow check opens each page at.
import { SCA_WID_ARR } from '../support/app.ts';           // What: Scan Width Array. Why: Each legal page is scanned at a phone and a desktop width. How: This lists the two viewport widths.
import { scaAxeFun   } from '../support/accessibility.ts'; // What: Scan Axe Function. Why: Each legal page gets the shared axe-core scan. How: This runs it on the page.
import { skiLinFun   } from '../support/accessibility.ts'; // What: Skip Link Function. Why: Each legal page's skip link is walked the same way. How: This tabs to it, checks it sits on screen, and clicks it.
import { test        } from '@playwright/test';            // What: Test. Why: Each check of each legal page is its own test. How: This declares them.
import { vioLinFun   } from '../support/accessibility.ts'; // What: Violation Lines Function. Why: A failure should say what broke and where. How: This names each violation with its help text and the elements it found.

// #endregion Imports



/**
 * legal-pages.spec.ts = Legal Pages Spec
 *
 * @summary
 * Checks the standalone /privacy and /terms pages, which the app's own state
 * list can't reach since they aren't tabs of the app. Each page is scanned at
 * a phone and a desktop width and gets the kinds of accessibility check the
 * app's own states get, such as a Tab walk by the checks in
 * tests/support/scripted.ts, and its skip link is checked too. Anything axe
 * can't decide is printed as needing review. Every test opens its own page, so
 * they run in parallel.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



test.describe.configure( { mode : 'parallel' } ); // What: Parallel Mode Call. Why: Each test opens its own page, so none waits on another. How: This lets the file's tests run in parallel across the available workers.


for ( const legPatStr of LEG_PAT_ARR ) { // What: Legal Page Loop. Why: Both pages get the same checks. How: This declares each page's tests.


	for ( const vieWidNum of SCA_WID_ARR ) { // What: Width Loop. Why: Each page is scanned, named, and walked at a phone and a desktop width. How: This declares the scan, the names check, and the keyboard walk once per width.


		test( `${ legPatStr } at ${ vieWidNum.toLocaleString( 'en-US' ) }px has no axe violations`, async ( { page : curPagObj }, tesInfObj ) => { // What: Axe Test. Why: The page passes only with zero axe violations. How: This opens the page, scans it, reports anything needing review, and fails on any violation.


			await opeLegFun( curPagObj, legPatStr, vieWidNum ); // What: Page Open Call. Why: The scan should see the page settled. How: This opens and settles it.



			// #region Axe Scan

			const axeResObj = await scaAxeFun( curPagObj );                                                          // What: Axe Result Object. Why: Both the violations and the undecided results come from one scan. How: This scans the page with the chosen rule sets.
			const revLinArr = axeResObj.incomplete.map( ( resCurObj ) => `${ resCurObj.id }: ${ resCurObj.help }` ); // What: Review Line Array. Why: Results axe couldn't decide need a person's look. How: This names each one with its help text.
			const vioLinArr = vioLinFun( axeResObj.violations );                                                     // What: Violation Line Array. Why: A failure should say what broke and where. How: This names each violation with its help text and the elements it found.

			// #endregion Axe Scan



			// #region Result Reporting

			if ( revLinArr.length ) console.log( `[${ tesInfObj.project.name }] ${ legPatStr } at ${ vieWidNum.toLocaleString( 'en-US' ) }px needs review:\n  ${ revLinArr.join( '\n  ' ) }` ); // What: Review Log Call. Why: The run should show what needs a look. How: This prints the page's review lines under its project, address, and width.



			expect( vioLinArr ).toEqual( [] ); // What: No Violations Assertion. Why: The page passes only with zero violations. How: This compares the violation lines with an empty list, so a failure prints each one.

			// #endregion Result Reporting


		} );



		test( `${ legPatStr } at ${ vieWidNum.toLocaleString( 'en-US' ) }px names every link cleanly`, async ( { page : curPagObj } ) => { // What: Names Test. Why: Every link must be announced by a clean name, and a new tab link has to say so. How: This opens the page and checks its accessibility tree.


			await opeLegFun( curPagObj, legPatStr, vieWidNum ); // What: Page Open Call. Why: The tree should be read with the page settled. How: This opens and settles it.



			expect( await namProFun( curPagObj ) ).toEqual( [] ); // What: No Name Problems Assertion. Why: The page passes only with clean names. How: This compares the problems with an empty list, so a failure prints each one.


		} );



		test( `${ legPatStr } at ${ vieWidNum.toLocaleString( 'en-US' ) }px walks cleanly with the keyboard`, async ( { browserName : engNamStr, page : curPagObj } ) => { // What: Keyboard Test. Why: The page has to be usable without a mouse. How: This opens the page under reduced motion and walks it with Tab.


			await curPagObj.emulateMedia( { reducedMotion : 'reduce' } ); // What: Reduced Motion Emulation. Why: A smooth scroll or a focus transition still running would be measured halfway. How: This makes the page match prefers-reduced-motion, which turns both off.

			await opeLegFun( curPagObj, legPatStr, vieWidNum ); // What: Page Open Call. Why: The walk should start from the page settled. How: This opens and settles it.



			expect( await keyProFun( curPagObj, engNamStr, null ) ).toEqual( [] ); // What: No Keyboard Problems Assertion. Why: The page passes only when its keyboard walk finds no problems. How: This compares the walk's problems with an empty list, so a failure prints each one, the null saying the page has no pop-up open.


		} );


	}



	test( `${ legPatStr } opens with a skip link to its main content`, async ( { page : curPagObj } ) => { // What: Skip Link Test. Why: A keyboard user's first stop should lead straight to the document. How: This presses Tab, checks the skip link has focus on screen, clicks it, and checks the main has focus with the address unchanged.


		await opeLegFun( curPagObj, legPatStr, 375 ); // What: Page Open Call. Why: The link is checked at a phone width, where room is tightest. How: This opens and settles the page at 375px.



		await skiLinFun( curPagObj ); // What: Skip Link Call. Why: The first Tab, the link's place on screen, and a plain click on it are checked the same way on every page. How: This walks the link.

		await expect( curPagObj ).toHaveURL( new RegExp( `${ legPatStr }$` ) ); // What: Unchanged Address Assertion. Why: The skip link should leave no hash in the address. How: This checks the address still ends with the page's own path.


	} );



	test( `${ legPatStr } reflows at ${ REF_WID_NUM }px without scrolling sideways`, async ( { page : curPagObj } ) => { // What: Reflow Test. Why: Zoomed-in visitors read in one column without scrolling sideways. How: This opens the page at the reflow width and compares the root's and the body's content widths with their visible widths.


		await opeLegFun( curPagObj, legPatStr, REF_WID_NUM ); // What: Page Open Call. Why: The check reads the page at the reflow width. How: This opens and settles it at 320px.



		const oveWidArr = await curPagObj.evaluate( () => [ document.documentElement, document.body ].map( ( rooCurEle ) => rooCurEle.scrollWidth - rooCurEle.clientWidth ) ); // What: Overflow Width Array. Why: Sideways overflow could show on the root or on the body. How: This reads how far each one's content reaches past its visible width.


		expect( oveWidArr ).toEqual( [ 0, 0 ] ); // What: No Sideways Scroll Assertion. Why: Neither box may scroll sideways. How: This checks both overflow by nothing.


	} );



	test( `${ legPatStr } plays no motion under reduced motion`, async ( { page : curPagObj } ) => { // What: Reduced Motion Test. Why: Visitors who ask for less motion shouldn't see the skip link slide or its ring ease. How: This requests reduced motion, focuses the skip link, and checks no animation is running.


		await curPagObj.emulateMedia( { reducedMotion : 'reduce' } ); // What: Reduced Motion Emulation. Why: The page should already match the preference when it loads, so nothing animates on arrival. How: This makes the page match prefers-reduced-motion: reduce.

		await opeLegFun( curPagObj, legPatStr, 375 ); // What: Page Open Call. Why: The check reads the page once it has loaded. How: This opens and settles it.



		await curPagObj.keyboard.press( 'Tab' ); // What: First Tab Press. Why: Focusing the skip link is the motion this check reads. How: This moves focus onto it.

		expect( await curPagObj.evaluate( () => document.getAnimations().length ) ).toBe( 0 ); // What: No Motion Assertion. Why: Under reduced motion the link should simply appear. How: This checks nothing is animating right after it takes focus.


	} );


}


