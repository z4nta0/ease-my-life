


// #region Imports

import { expect    } from '@playwright/test';    // What: Expect. Why: Every flow asserts what it shows. How: This makes the assertions.
import { opeTabFun } from '../support/app.ts';   // What: Open Tab Function. Why: Each flow starts on one tab with real data. How: This loads the backup, opens the app, and switches to the tab.
import { regErrFun } from '../support/watch.ts'; // What: Register Errors Function. Why: A flow fails on any page error. How: This registers the check and hands back the function that starts each test's watcher.
import { test      } from '@playwright/test';    // What: Test. Why: Each flow is its own test. How: This declares them.

// #endregion Imports



/**
 * stats.spec.ts = Stats Spec
 *
 * @summary
 * Drives the Stats tab's controls on real data, such as each scope tab with
 * each range pill showing its headline cards without errors. The figures
 * themselves are checked against the logs by the simulation; this suite checks
 * the controls. Every flow fails on any page or console error.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



const staErrFun = regErrFun(); // What: Start Errors Function. Why: Each test's page errors are checked when it ends, so every flow starts the watch the same way. How: This registers the after-each check and hands back the function that starts each test's watcher.


test.beforeEach( async ( { page : curPagObj } ) => { // What: Setup Hook. Why: Every flow starts on the Stats tab with errors watched. How: This starts the watcher, opens the backup, and switches tabs.


	staErrFun( curPagObj ); // What: Error Watch Call. Why: Errors are collected from the start. How: This attaches the watcher.

	await opeTabFun( curPagObj, 'stats' ); // What: Stats Tab Open Call. Why: Every flow runs on the Stats tab. How: This loads the backup, opens the app, and switches to the Stats tab.


} );



test( 'every scope and range shows its cards', async ( { page : curPagObj } ) => { // What: Scope And Range Test. Why: Every scope and range must render. How: This walks each scope and range, checking each is selected and shows its headline cards.


	const scoTabLoc = curPagObj.locator( '[data-element-name-hook~="scoTabBut"]' ); // What: Scope Tab Locator. Why: Each scope is selected in turn. How: This finds the scope tabs.
	const scoTabNum = await scoTabLoc.count();                                      // What: Scope Tab Number. Why: The loop covers every scope. How: This counts them.


	for ( let scoIndNum = 0; scoIndNum < scoTabNum; scoIndNum++ ) { // What: Scope Loop. Why: Each scope shows different cards. How: This selects each in turn.


		await scoTabLoc.nth( scoIndNum ).click(); // What: Scope Click Call. Why: The scope changes through its tab. How: This clicks it.

		await expect( scoTabLoc.nth( scoIndNum ), 'scope selected' ).toHaveAttribute( 'data-tab-select-active', 'true' ); // What: Scope Selected Assertion. Why: The clicked tab becomes active. How: This checks its attribute.



		for ( const ranLabStr of [ 'All Time', '1 Year', '6 Months', '3 Months', 'Month', 'Week' ] ) { // What: Range Loop. Why: Each range filters the figures. How: This selects each in turn.


			const ranButLoc = curPagObj.locator( '[data-element-name-hook~="ranPilBut"]' ).getByText( ranLabStr, { exact : true } ); // What: Range Button Locator. Why: Each range has its own pill. How: This finds it by text.


			await ranButLoc.click(); // What: Range Click Call. Why: The range changes through its pill. How: This clicks it.

			await expect( curPagObj.locator( '[data-element-name-hook~="ranPilBut"][data-pill-select-active]' ), 'range selected' ).toHaveText( ranLabStr ); // What: Range Selected Assertion. Why: The clicked pill becomes active. How: This checks the active pill's text.
			await expect( curPagObj.locator( '[class*="staNumDiv"]' ).first(), 'headline cards' ).toBeVisible();                                             // What: Card Assertion. Why: Every view shows its headline figures. How: This checks one is visible.


		}


	}


} );



test( 'a disabled scope tab stays still', async ( { page : curPagObj } ) => { // What: Disabled Scope Tab Test. Why: A tour step disables the scope tabs, and a tab a click can't change must not answer a hover or a press. How: This disables an unselected tab, then hovers and presses it, checking its border and scale never change.


	const tabButLoc = curPagObj.locator( '[data-element-name-hook~="scoTabBut"]:not( [data-tab-select-active] )' ).first(); // What: Tab Button Locator. Why: The selected tab takes no hover look anyway, so an unselected one is the test. How: This finds the first unselected tab.

	const lokSetFun = () => tabButLoc.evaluate( ( tabDomEle ) => { // What: Look Set Function. Why: The border and scale are what a hover and a press change. How: This waits two frames, then reads both from the computed style.


		return new Promise< string >( ( resFunObj ) => requestAnimationFrame( () => requestAnimationFrame( () => { // What: Two Frame Wait. Why: A changed look is styled a frame after the pointer moves. How: This resolves with the look two frames later.


			const comStyObj = getComputedStyle( tabDomEle ); // What: Computed Style Object. Why: The look is read as drawn. How: This reads the tab's computed style.


			resFunObj( `${ comStyObj.borderTopColor } ${ comStyObj.transform }` ); // What: Look Resolve Call. Why: One string compares both parts at once. How: This joins the border color and the transform.


		} ) ) );


	} );


	await tabButLoc.evaluate( ( tabDomEle ) => { ( tabDomEle as HTMLButtonElement ).disabled = true; } ); // What: Tab Disable Call. Why: The tour disables the tabs through their disabled prop. How: This sets the same property. // What: Type Assertion Note. Why: The hook marks a scope tab, which is a button. How: This reads it as one.

	await tabButLoc.scrollIntoViewIfNeeded(); // What: Tab Reveal Call. Why: The pointer must reach the tab. How: This brings it on screen.


	const resLokStr = await lokSetFun(); // What: Rest Look String. Why: Every later look is compared with the tab at rest. How: This reads it before any pointer.


	await tabButLoc.hover( { force : true } ); // What: Hover Call. Why: A hover must leave the disabled tab as it was. How: This moves the pointer over it, forced since a disabled button isn't actionable.

	expect( await lokSetFun(), 'hovered look' ).toBe( resLokStr ); // What: Hover Look Assertion. Why: A disabled tab takes no hover look. How: This compares its look with the rest look.

	await curPagObj.mouse.down(); // What: Press Call. Why: A press must leave the disabled tab as it was. How: This holds the main button down over it.

	expect( await lokSetFun(), 'pressed look' ).toBe( resLokStr ); // What: Press Look Assertion. Why: A disabled tab doesn't press in. How: This compares its look with the rest look.

	await curPagObj.mouse.up(); // What: Release Call. Why: The pointer is let go before the test ends. How: This releases the main button.


} );



test( 'a heatmap day opens its detail', async ( { page : curPagObj } ) => { // What: Heatmap Test. Why: Tapping a day shows what happened on it. How: This clicks a day cell and checks the detail.


	const celButLoc = curPagObj.locator( '[data-element-name-hook~="heaMapDiv"] button[class*="hetCelBut"]' ).last(); // What: Cell Button Locator. Why: The latest day has data on the fixed day. How: This finds the last cell.


	await celButLoc.click(); // What: Cell Click Call. Why: A tap selects the day. How: This clicks it.

	await expect( celButLoc, 'cell selected' ).toHaveAttribute( 'data-cell-select-active', 'true' );                                     // What: Selected Assertion. Why: The tapped day is marked. How: This checks its attribute.
	await expect( curPagObj.locator( '[class*="detDatSpa"]' ), 'detail date' ).toBeVisible();                                            // What: Detail Assertion. Why: The panel shows the day's date. How: This checks it's visible.
	await expect( curPagObj.locator( '[class*="hetDetDiv"]' ), 'detail arrives' ).toHaveCSS( 'animation-name', /hetDetDivEnterFadeIn/ ); // What: Detail Motion Assertion. Why: The panel fades in as it arrives. How: This checks its arrival animation.


} );



test( 'a rail scrolls sideways with the mouse wheel', async ( { page : curPagObj } ) => { // What: Rail Wheel Test. Why: A mouse wheel must move a pill rail sideways, then hand back to the page at the rail's end. How: This turns the wheel over the Type rail at its start and at its end, checking the rail scrolls while the page holds, then the page scrolls.


	// #region Rail Setup

	const raiDivLoc = curPagObj.locator( '[data-element-name-hook~="typFilDiv"]' ); // What: Rail Div Locator. Why: The Type rail overflows on the fixed day's data. How: This finds it.



	const maiTopFun = () => curPagObj.evaluate( () => document.querySelector( '[data-element-name-hook~="appConMai"]' )!.scrollTop ); // What: Main Top Function. Why: The page scrolls inside its main area. How: This reads that area's scroll position. // What: Non-Null Note. Why: The main area is mounted while a tab shows. How: The ! tells TypeScript it exists.



	await raiDivLoc.scrollIntoViewIfNeeded(); // What: Rail Reveal Call. Why: The wheel acts on whatever is under the pointer. How: This brings the rail on screen.


	const raiBoxObj = ( await raiDivLoc.boundingBox() )!; // What: Rail Box Object. Why: The pointer goes over the rail's center. How: This measures it. // What: Non-Null Note. Why: The rail was just scrolled on screen. How: The ! tells TypeScript it has a box.


	await curPagObj.mouse.move( raiBoxObj.x + raiBoxObj.width / 2, raiBoxObj.y + raiBoxObj.height / 2 ); // What: Pointer Move Call. Why: The wheel turn must land on the rail. How: This moves the pointer to its center.

	// #endregion Rail Setup



	// #region Rail Wheel Turn

	const preTopNum = await maiTopFun(); // What: Previous Top Number. Why: The page mustn't move while the rail can. How: This reads the page's position first.


	await curPagObj.mouse.wheel( 0, 120 ); // What: Wheel Turn Call. Why: A forward turn should move the rail. How: This turns the wheel one notch down.

	await expect.poll( () => raiDivLoc.evaluate( ( raiDomEle ) => raiDomEle.scrollLeft ), { message : 'rail scrolled' } ).toBeGreaterThan( 0 ); // What: Rail Scroll Assertion. Why: The rail moves sideways. How: This waits for its scroll position to leave the start.

	expect( await maiTopFun(), 'page held' ).toBe( preTopNum ); // What: Page Held Assertion. Why: The page stays put while the rail scrolls. How: This compares its position.

	// #endregion Rail Wheel Turn



	// #region Page Handoff

	await raiDivLoc.evaluate( ( raiDomEle ) => { raiDomEle.scrollLeft = raiDomEle.scrollWidth; } ); // What: Rail End Call. Why: A rail at its end must hand the wheel back. How: This scrolls it to its last pill.

	await curPagObj.mouse.wheel( 0, 120 ); // What: End Wheel Turn Call. Why: A turn past the rail's end should scroll the page. How: This turns the wheel one more notch.

	await expect.poll( maiTopFun, { message : 'page scrolled' } ).toBeGreaterThan( preTopNum ); // What: Page Scroll Assertion. Why: The page takes over once the rail can't move. How: This waits for the page to scroll.

	// #endregion Page Handoff


} );


