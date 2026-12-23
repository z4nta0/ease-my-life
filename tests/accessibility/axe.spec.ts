


// #region Imports

import { ALL_STA_ARR } from '../support/states.ts';        // What: All State Array. Why: Every shared state is scanned, and so is each opened or reachable one, since each holds a look the plain tabs don't. How: This lists them.
import { expect      } from '@playwright/test';            // What: Expect. Why: A state passes only with no violations. How: This asserts the violation list is empty.
import { opeStaFun   } from '../support/states.ts';        // What: Open State Function. Why: Each state has to be opened and settled before it's scanned. How: This loads it and waits for it.
import { scaAxeFun   } from '../support/accessibility.ts'; // What: Scan Axe Function. Why: Every state gets the shared axe-core scan. How: This runs it on the page.
import { test        } from '@playwright/test';            // What: Test. Why: Each state is its own test. How: This declares them.
import { vioLinFun   } from '../support/accessibility.ts'; // What: Violation Lines Function. Why: A failure should say what broke and where, and the results to review are listed the same way. How: This turns a result list into one line per rule.

// #endregion Imports



/**
 * axe.spec.ts = Axe Spec
 *
 * @summary
 * Scans each app state in the shared, opened, and reachable state lists,
 * opened editors and forms and open tips included, with axe-core against
 * WCAG 2.2 A and AA plus axe's best-practice rules, in whichever engine the
 * project runs, every test in parallel, since each opens its own page. A
 * state passes only with zero violations, and each failure names its rule,
 * its impact, and the elements it found. Anything axe can't
 * decide on its own (its "incomplete" results, such as text over an image)
 * can't fail the run, so it's printed and attached to the test as needing
 * review by hand.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



test.describe.configure( { mode : 'parallel' } ); // What: Parallel Mode Call. Why: Each test opens its own page, so none waits on another. How: This lets the file's tests run in parallel across the available workers.


for ( const staRcdObj of ALL_STA_ARR ) { // What: State Test Loop. Why: Each state in those lists must pass the scan. How: This declares one axe test per state.


	test( `${ staRcdObj.ideStr } has no axe violations`, async ( { page : curPagObj }, tesInfObj ) => { // What: Axe Test. Why: A state passes only with zero axe violations. How: This opens the state, scans it, reports anything needing review, and fails on any violation.


		await opeStaFun( curPagObj, staRcdObj ); // What: State Open Call. Why: The scan should see the state settled. How: This loads and settles it.



		// #region Axe Scan

		const axeResObj = await scaAxeFun( curPagObj );      // What: Axe Result Object. Why: Both the violations and the incomplete results come from one scan. How: This scans the page.
		const revLinArr = vioLinFun( axeResObj.incomplete ); // What: Review Line Array. Why: Results axe couldn't decide need a person's look. How: This summarizes them.

		// #endregion Axe Scan



		// #region Result Reporting

		for ( const revLinStr of revLinArr ) tesInfObj.annotations.push( { description : revLinStr, type : 'needs review' } ); // What: Review Annotations Loop. Why: The report should list each result needing review beside its test. How: This attaches each line as an annotation.



		if ( revLinArr.length ) console.log( `[${ tesInfObj.project.name }] ${ staRcdObj.ideStr } needs review:\n  ${ revLinArr.join( '\n  ' ) }` ); // What: Review Log Call. Why: The terminal run should show what needs a look without opening the report. How: This prints the state's review lines under its project and name.



		expect( vioLinFun( axeResObj.violations ) ).toEqual( [] ); // What: No Violations Assertion. Why: The state passes only with zero violations. How: This compares the summarized violations with an empty list, so a failure prints each one.

		// #endregion Result Reporting


	} );


}


