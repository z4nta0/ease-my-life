


// #region Imports

import { assertFails               } from '@firebase/rules-unit-testing';  // What: Assert Fails. Why: Forbidden reads and writes must be refused. How: This expects a request to be denied.
import { assertSucceeds            } from '@firebase/rules-unit-testing';  // What: Assert Succeeds. Why: An allowed request must go through. How: This expects it to succeed.
import { deleteDoc                 } from 'firebase/firestore';            // What: Delete Doc. Why: Deletion rules are checked. How: This deletes a document.
import { doc                       } from 'firebase/firestore';            // What: Doc. Why: Every request names a document. How: This builds a reference.
import { EMU_PRO_STR               } from '../../src/emulator-project.ts'; // What: Emulator Project String. Why: The tests run against the emulator's demo project, which can never reach a real one. How: This is its ID, the same one the app uses under the emulator.
import { getDoc                    } from 'firebase/firestore';            // What: Get Doc. Why: Read rules are checked. How: This reads a document.
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';  // What: Initialize Test Environment. Why: The rules run in the local emulator. How: This connects to it with the project's rules.
import { readFileSync              } from 'node:fs';                       // What: Read File Sync. Why: The emulator is given the real rules file. How: This reads it.
import { setDoc                    } from 'firebase/firestore';            // What: Set Doc. Why: Write rules are checked. How: This writes a document.
import { setLogLevel               } from 'firebase/firestore';            // What: Set Log Level. Why: Refusals the tests expect shouldn't fill the output. How: This silences the SDK's logging.
import { test                      } from '@playwright/test';              // What: Test. Why: The rules are checked in separate tests. How: This declares them.


import type { RulesTestEnvironment } from '@firebase/rules-unit-testing'; // What: Rules Test Environment. Why: Every test reads and writes through it. How: This types it.
import type { TokenOptions         } from '@firebase/rules-unit-testing'; // What: Token Options. Why: Each test account carries chosen token claims. How: This types them.

// #endregion Imports



/**
 * firestore.spec.ts = Firestore Rules Spec
 *
 * @summary
 * Checks firestore.rules in the local Firebase Emulator, which npm run
 * test:rules starts and stops around this suite. Its tests cover what each
 * kind of account may read and write, such as a paid account with a verified
 * email moving its manifest on one revision at a time, and check that requests
 * outside that, such as a skipped revision, are refused.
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

const MAN_ONE_OBJ = { docs : { core : '1a2b3c4d' }, prior : {}, rev : 1, savedAt : 1000, v : 1 }; // What: Manifest One Object. Why: Most tests start from an account's first manifest. How: This is a valid one at revision 1.
const PAI_TOK_OBJ = { email_verified : true, paid : true };                                       // What: Paid Token Object. Why: A paying account's token carries both claims. How: This is its claims.

// #endregion Constants



// #region Module State

let tesEnvObj : RulesTestEnvironment; // What: Test Environment Object. Why: Every test reaches the emulator through it. How: This is set before the first test.

// #endregion Module State



// #region Helpers

// #region accStoFun

/**
 * accStoFun = Account Store Function
 *
 * @summary
 * Builds the database a chosen account sees in the emulator, signed in with
 * the given UID and token claims, so a test acts as that account.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param uidValStr - UID Value String: The signed-in account's UID.
 * @param tokClaObj - Token Claim Object: The token claims the account
 *                    carries, such as its verified email and paid flags.
 *
 * @returns The Firestore database as that account.
 *
 * @example
 * ```ts
 * accStoFun('alice', PAI_TOK_OBJ) // => the database as alice
 * ```
 *
*/

const accStoFun = ( uidValStr : string, tokClaObj : TokenOptions ) => tesEnvObj.authenticatedContext( uidValStr, tokClaObj ).firestore(); // What: Account Store Function. Why: Each test acts as a chosen account. How: This returns the database as that account, with those token claims.

// #endregion accStoFun



const sedManFun = () => tesEnvObj.withSecurityRulesDisabled( ( cotAdmObj ) => setDoc( doc( cotAdmObj.firestore(), 'users/alice' ), MAN_ONE_OBJ ) ); // What: Seed Manifest Function. Why: Update and read tests need a manifest already there. How: This writes Alice's first manifest with the rules switched off.

// #endregion Helpers



// #region Module Init

test.beforeAll( async () => { // What: Setup Hook. Why: The tests share one emulator connection. How: This connects with the real rules.


	setLogLevel( 'silent' ); // What: Log Silence Call. Why: The tests expect many refusals, and assertFails already checks each one. How: This stops the SDK printing them.


	tesEnvObj = await initializeTestEnvironment({ // What: Environment Assignment. Why: Every test reaches the emulator through it. How: This connects to the emulator's Firestore under the demo project.


		projectId : EMU_PRO_STR, // What: Project Identifier. Why: The demo project can never reach a real one. How: This names it, the same ID the app uses under the emulator.

		firestore : { // What: Firestore Options. Why: The emulator has to check the real rules. How: This names its default address and reads the rules file.


			host  : '127.0.0.1',                              // What: Emulator Host. Why: The emulator runs on this machine. How: This names its loopback address.
			port  : 8080,                                     // What: Emulator Port. Why: The Firestore emulator listens on one fixed port. How: This names it.
			rules : readFileSync( 'firestore.rules', 'utf8' ) // What: Rules Text. Why: The emulator has to check the real rules. How: This reads the rules file.


		}


	});


} );


test.afterAll( () => tesEnvObj.cleanup() ); // What: Teardown Hook. Why: The connection should close with the suite. How: This cleans it up.



test.beforeEach( () => tesEnvObj.clearFirestore() ); // What: Reset Hook. Why: Each test starts from an empty database. How: This clears it.


test( 'a paid owner creates its manifest at revision 1 and moves it one revision at a time', async () => { // What: Manifest Revision Test. Why: The server has to enforce the sync's revision check. How: This creates, updates, and tries bad revisions, checking which writes the rules allow.


	const aliStoObj = accStoFun( 'alice', PAI_TOK_OBJ ); // What: Alice Store Object. Why: Alice is a paid owner. How: This acts as her.


	await assertFails( setDoc( doc( aliStoObj, 'users/alice' ), { ...MAN_ONE_OBJ, rev : 2 } ) );    // What: Skipped First Revision. Why: A first manifest must be revision 1. How: This expects revision 2 refused.
	await assertSucceeds( setDoc( doc( aliStoObj, 'users/alice' ), MAN_ONE_OBJ ) );                 // What: First Revision. Why: A first upload starts at 1. How: This expects it allowed.
	await assertFails( setDoc( doc( aliStoObj, 'users/alice' ), MAN_ONE_OBJ ) );                    // What: Repeated Revision. Why: A commit has to move the revision on. How: This expects revision 1 again refused.
	await assertSucceeds( setDoc( doc( aliStoObj, 'users/alice' ), { ...MAN_ONE_OBJ, rev : 2 } ) ); // What: Next Revision. Why: Each commit moves one on. How: This expects revision 2 allowed.
	await assertFails( setDoc( doc( aliStoObj, 'users/alice' ), { ...MAN_ONE_OBJ, rev : 4 } ) );    // What: Skipped Revision. Why: A revision can't jump. How: This expects revision 4 refused.
	await assertSucceeds( getDoc( doc( aliStoObj, 'users/alice' ) ) );                              // What: Manifest Read. Why: The owner reads her manifest. How: This expects it allowed.


} );



test( 'a manifest or version with an unexpected field is refused', async () => { // What: Shape Test. Why: A malformed copy would break the next sync. How: This writes a manifest and a version with an extra field and a version whose text is a number, checking each write fails, while a clean version succeeds.


	const aliStoObj = accStoFun( 'alice', PAI_TOK_OBJ ); // What: Alice Store Object. Why: Alice is a paid owner. How: This acts as her.


	await assertFails( setDoc( doc( aliStoObj, 'users/alice' ), { ...MAN_ONE_OBJ, extra : true } ) );                 // What: Extra Manifest Field. Why: The manifest holds only the engine's fields. How: This expects an extra field refused.
	await assertFails( setDoc( doc( aliStoObj, 'users/alice/docs/core~1a2b3c4d' ), { extra : true, text : '{}' } ) ); // What: Extra Version Field. Why: A version holds only its text. How: This expects an extra field refused.
	await assertFails( setDoc( doc( aliStoObj, 'users/alice/docs/core~1a2b3c4d' ), { text : 5 } ) );                  // What: Non-Text Version. Why: A version's text is a string. How: This expects a number refused.
	await assertSucceeds( setDoc( doc( aliStoObj, 'users/alice/docs/core~1a2b3c4d' ), { text : '{}' } ) );            // What: Valid Version. Why: A version is its JSON text. How: This expects it allowed.


} );



test( 'nobody else, and no unverified or signed-out account, can read or write a copy', async () => { // What: Access Test. Why: A copy belongs to its owner alone. How: This tries a stranger, an unverified account, and an anonymous visitor, and checks each read and write fails.


	await sedManFun(); // What: Manifest Seed. Why: Reads need a copy to read. How: This writes Alice's manifest.


	const bobStoObj = accStoFun( 'bob', PAI_TOK_OBJ );                               // What: Bob Store Object. Why: Bob is a paid stranger to Alice's copy. How: This acts as him.
	const unvStoObj = accStoFun( 'alice', { email_verified : false, paid : true } ); // What: Unverified Store Object. Why: This account holds the paid claim but has an unverified email. How: This acts as that account.
	const anoStoObj = tesEnvObj.unauthenticatedContext().firestore();                // What: Anonymous Store Object. Why: Nobody signed in. How: This acts as no account.


	for ( const curStoObj of [ bobStoObj, unvStoObj, anoStoObj ] ) { // What: Refused Account Loop. Why: Each of these is refused the same way. How: This tries a read and both writes as each.


		await assertFails( getDoc( doc( curStoObj, 'users/alice' ) ) );                                     // What: Refused Read. Why: The copy isn't theirs to read. How: This expects the read refused.
		await assertFails( setDoc( doc( curStoObj, 'users/alice' ), { ...MAN_ONE_OBJ, rev : 2 } ) );        // What: Refused Manifest Write. Why: The copy isn't theirs to change. How: This expects the write refused.
		await assertFails( setDoc( doc( curStoObj, 'users/alice/docs/core~1a2b3c4d' ), { text : '{}' } ) ); // What: Refused Version Write. Why: The copy isn't theirs to change. How: This expects the write refused.


	}


} );



test( 'an unpaid owner can read and delete its own copy but not write it, and a stranger cannot delete it', async () => { // What: Unpaid Owner Test. Why: A person can still find and remove their own data without paying, while writing is the paid feature. How: This deletes as a stranger and as the unpaid owner, checking which reads, writes, and deletes the rules allow.


	// #region Copy Setup

	await sedManFun(); // What: Manifest Seed. Why: There has to be a copy to delete. How: This writes Alice's manifest.


	const unpStoObj = accStoFun( 'alice', { email_verified : true } ); // What: Unpaid Store Object. Why: This is Alice before she pays, or after a refund. How: This acts as her without the paid claim.

	// #endregion Copy Setup



	// #region Unpaid Owner Checks

	await assertSucceeds( getDoc( doc( unpStoObj, 'users/alice' ) ) );                           // What: Unpaid Read. Why: Alice can see her own copy. How: This expects the read allowed.
	await assertFails( setDoc( doc( unpStoObj, 'users/alice' ), { ...MAN_ONE_OBJ, rev : 2 } ) ); // What: Unpaid Write. Why: Writing is the paid feature. How: This expects the write refused.
	await assertFails( deleteDoc( doc( accStoFun( 'bob', PAI_TOK_OBJ ), 'users/alice' ) ) );     // What: Stranger Delete. Why: Bob can't delete Alice's copy. How: This expects it refused.
	await assertSucceeds( deleteDoc( doc( unpStoObj, 'users/alice' ) ) );                        // What: Owner Delete. Why: Alice can delete her own copy without paying. How: This expects it allowed.

	// #endregion Unpaid Owner Checks


} );

// #endregion Module Init


