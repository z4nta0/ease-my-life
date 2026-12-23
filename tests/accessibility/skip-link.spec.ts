


// #region Imports

import { ALL_STA_ARR } from '../support/states.ts';        // What: All State Array. Why: The check runs on the app's plain, opened, and reachable states. How: This lists them, and the spec keeps the ones with no modal layer.
import { expect      } from '@playwright/test';            // What: Expect. Why: Each check asserts on what it reads from the page. How: This compares each reading with what the app should show.
import { opeStaFun   } from '../support/states.ts';        // What: Open State Function. Why: Each state has to be opened and settled before its first Tab press. How: This loads it and waits for it.
import { skiLinFun   } from '../support/accessibility.ts'; // What: Skip Link Function. Why: Each state's skip link is walked the same way. How: This tabs to it, checks it sits on screen, and clicks it.
import { tabTopFun   } from '../support/scripted.ts';      // What: Tab Top Function. Why: A state's action clicks or focuses a control, which moves the Tab starting point past the skip link. How: This puts it back at the top of the page.
import { test        } from '@playwright/test';            // What: Test. Why: Each state's check is its own test. How: This declares them.

// #endregion Imports



/**
 * skip-link.spec.ts = Skip Link Spec
 *
 * @summary
 * Checks the app's skip link on every tab at a phone and a desktop width, and
 * in each state a person can open on one (an editor, say), in whichever
 * engine the project runs: the first Tab has to land on the link, wholly on
 * screen, and a plain click on it has to move focus to the main area without
 * adding a hash to the address. States that open a modal layer over the
 * tab, such as the welcome modal, are left out, since the layer makes the
 * page behind it, the link included, inert on purpose.
 *
 * Sections:
 *  - Constants
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const SKI_STA_ARR = ALL_STA_ARR.filter( ( staRcdObj ) => !/^(privacy|rail-drawer|welcome)-/.test( staRcdObj.ideStr ) ); // What: Skip State Array. Why: The link is the first stop wherever nothing modal covers the tab, while the Privacy panel, the rail drawer, and the welcome modal make it inert. How: This keeps every state, empty installs included, leaving out those three by name.

// #endregion Constants



// #region Module Init

for ( const staRcdObj of SKI_STA_ARR ) { // What: Skip State Loop. Why: Every tab opens with the same skip link, whatever is opened on it. How: This declares one test per state.


	test( `${ staRcdObj.ideStr } opens with a skip link to the main area`, async ( { page : curPagObj } ) => { // What: Skip Link Test. Why: A keyboard user's first stop should lead straight past the tab bar. How: This presses Tab, checks the link has focus on screen, clicks it, and checks the main area has focus with no hash added.


		await opeStaFun( curPagObj, staRcdObj ); // What: State Open Call. Why: The first Tab press should meet the settled tab. How: This loads and settles it.

		await tabTopFun( curPagObj ); // What: Tab Start Reset Call. Why: The walk should begin at the top, not at the control an earlier step clicked. How: This moves the Tab starting point there.



		await skiLinFun( curPagObj ); // What: Skip Link Call. Why: The first Tab, the link's place on screen, and a plain click on it are checked the same way on every state. How: This walks the link.

		expect( new URL( curPagObj.url() ).hash ).toBe( '' ); // What: No Hash Assertion. Why: The skip link should leave no hash in the address. How: This reads the address's hash once the click has been handled.


	} );


}

// #endregion Module Init


