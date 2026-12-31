


// #region Imports

import { collection       } from 'firebase/firestore';        // What: Collection. Why: Deleting the copy lists every stored version. How: This names the account's versions collection.
import { deleteDoc        } from 'firebase/firestore';        // What: Delete Doc. Why: Deleting the copy removes its manifest. How: This deletes one document.
import { doc              } from 'firebase/firestore';        // What: Doc. Why: A version read or write names its document. How: This builds a reference to one.
import { firStoObj        } from './firebase.ts';             // What: Firebase Store Object. Why: The cloud copy lives in this database. How: This is its instance.
import { getDoc           } from 'firebase/firestore';        // What: Get Doc. Why: A document version never changes once written, so it can be read from anywhere. How: This reads one.
import { getDocFromServer } from 'firebase/firestore';        // What: Get Doc From Server. Why: A sync must compare against the cloud's current manifest, never a cached one. How: This reads it from the server.
import { getDocs          } from 'firebase/firestore';        // What: Get Docs. Why: Deleting the copy needs every stored version, listed or left over. How: This reads the whole collection.
import { oldVerFun        } from '../state/sync-versions.ts'; // What: Old Version Function. Why: What an upload retires is decided apart from Firebase, so the tests apply the same rule. How: This lists the version keys to delete.
import { runTransaction   } from 'firebase/firestore';        // What: Run Transaction. Why: The manifest only changes when it's still at the revision an upload was built on. How: This reads and writes it atomically.
import { verKeyFun        } from '../state/sync-versions.ts'; // What: Version Key Function. Why: Each version of a document has its own name. How: This joins a document's ID and hash.
import { writeBatch       } from 'firebase/firestore';        // What: Write Batch. Why: Versions are uploaded and cleaned up many at a time. How: This groups writes into one request.


import type { CldManTyp } from '../state/sync-versions.ts'; // What: Cloud Manifest Type. Why: The stored manifest also lists the previous revision's hashes. How: This types it.
import type { SynBacTyp } from '../state/sync-engine.ts';   // What: Sync Backend Type. Why: This file is the engine's real backend. How: This types what it returns.

// #endregion Imports



/**
 * cloud-backend.ts = Cloud Backend
 *
 * @summary
 * Stores an account's cloud copy in Firestore for the sync engine. The
 * account's own document, users/{uid}, is the manifest: each document's
 * hash, the revision, the save time, the schema version, and the previous
 * revision's hashes (prior). Each document's content lives at
 * users/{uid}/docs/{id}~{hash}, so a new version is written beside the old
 * one instead of over it. An upload writes its new versions first, then
 * commits the manifest in a transaction only if the revision hasn't moved,
 * so the manifest never lists a version that isn't there, and a lost race
 * leaves the manifest as it was.
 *
 * Old versions are deleted one revision late: a commit removes the versions
 * the previous manifest's prior listed, unless the replaced or new manifest
 * still lists them. Another device that read the manifest just before the
 * commit can still download what it listed. A lost race deletes the versions
 * it uploaded for nothing. Cleanup is best effort, since a leftover version
 * costs a little storage and nothing else.
 *
 * Sections:
 *  - Constants
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const BAT_BYT_NUM = 4194304; // What: Batch Bytes Number. Why: Firestore's quotas page caps one API request at 18 MiB, and a log month can be large. How: This keeps each batch to about 4 MiB of text.
const BAT_WRI_NUM = 400;     // What: Batch Writes Number. Why: This bounds how many writes one commit carries, so a large upload goes up in several smaller commits. How: A batch is sent once it holds this many writes.

// #endregion Constants



// #region Helpers

const manRefFun = ( uidValStr : string ) => doc( firStoObj, 'users', uidValStr );                         // What: Manifest Reference Function. Why: An account's manifest is named the same way everywhere. How: This builds the reference to the account's own document.
const verColFun = ( uidValStr : string ) => collection( firStoObj, 'users', uidValStr, 'docs' );          // What: Version Collection Function. Why: An account's stored versions live in one collection. How: This builds its reference.
const verRefFun = ( uidValStr : string, verKeyStr : string ) => doc( verColFun( uidValStr ), verKeyStr ); // What: Version Reference Function. Why: A version's document is named the same way everywhere. How: This builds the reference under the account's versions.



// #region wriBatFun

/**
 * wriBatFun = Write Batch Function
 *
 * @summary
 * Writes or deletes document versions in batches, starting a new batch once
 * the current one holds BAT_WRI_NUM writes or the next version would take it
 * past BAT_BYT_NUM bytes of text, which keeps each request inside
 * Firestore's size cap.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param uidValStr - UID Value String: The account's ID.
 * @param verEntArr - Version Entry Array: Each version's key with its JSON
 *                    text, or null to delete it.
 *
 * @returns A promise that settles once every batch is committed, with no
 *          value.
 *
 * @example
 * ```ts
 * await wriBatFun(uidValStr, [['core~1a2b3c4d', '{...}']]) // => Promise<void>
 * ```
 *
*/

async function wriBatFun ( uidValStr : string, verEntArr : [ string, string | null ][] ) : Promise< void > {


	let batCurObj = writeBatch( firStoObj ); // What: Batch Current Object. Why: Writes collect into one batch at a time. How: This starts the first.
	let batBytNum = 0;                       // What: Batch Bytes Number. Why: A batch must stay under the request size cap. How: This counts its text.
	let batWriNum = 0;                       // What: Batch Writes Number. Why: A batch must stay under the write cap. How: This counts its writes.


	for ( const [ verKeyStr, verTexStr ] of verEntArr ) { // What: Version Loop. Why: Each version is written or deleted. How: This walks them in order.


		const verBytNum = verTexStr ? verTexStr.length * 3 : 0; // What: Version Bytes Number. Why: A batch is closed before it grows too large. How: This takes a safe upper bound of the text's UTF-8 size.


		if ( batWriNum && ( batWriNum >= BAT_WRI_NUM || batBytNum + verBytNum > BAT_BYT_NUM ) ) { // What: Full Batch Check. Why: A full batch is sent before adding more. How: This commits it and starts a new one.


			await batCurObj.commit(); // What: Batch Commit Call. Why: The full batch has to land. How: This sends it.


			batCurObj = writeBatch( firStoObj ); // What: New Batch Assignment. Why: Later writes need a fresh batch. How: This starts one.
			batBytNum = 0;                       // What: Byte Reset. Why: The new batch is empty. How: This zeroes its bytes.
			batWriNum = 0;                       // What: Write Count Reset. Why: The new batch is empty. How: This zeroes its writes.


		}



		const verRefObj = verRefFun( uidValStr, verKeyStr ); // What: Version Reference Object. Why: The write names the version's document. How: This builds its reference.


		if ( verTexStr === null ) batCurObj.delete( verRefObj ); // What: Delete Branch. Why: A null text removes the version. How: This deletes it.

		else batCurObj.set( verRefObj, { text : verTexStr } ); // What: Write Branch. Why: Any other text is stored. How: This writes it.



		batBytNum += verBytNum; // What: Byte Count. Why: The batch's size is tracked. How: This adds the version's bytes.
		batWriNum += 1;         // What: Write Count. Why: The batch's writes are tracked. How: This adds one.


	}



	if ( batWriNum ) await batCurObj.commit(); // What: Last Batch Commit. Why: The final, partly full batch has to land too. How: This sends it when it holds anything.


}

// #endregion wriBatFun



// #region cldBacFun

/**
 * cldBacFun = Cloud Backend Function
 *
 * @summary
 * Returns the sync engine's backend for one account's cloud copy. Downloads
 * read the exact versions the manifest lists, and fail when one is missing,
 * so the sync stops and runs again later rather than merging half a copy.
 * An upload writes its new versions, commits the manifest only on the
 * revision it was built from, and then deletes versions nothing lists
 * anymore (see the file summary).
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param uidValStr - UID Value String: The account's ID.
 *
 * @returns The backend.
 *
 * @example
 * ```ts
 * cldBacFun(uidValStr) // => synBacObj
 * ```
 *
*/

function cldBacFun ( uidValStr : string ) : SynBacTyp {


	const manRefObj = manRefFun( uidValStr ); // What: Manifest Reference Object. Why: The manifest is the account's own document. How: This builds its reference.



	return { // What: Backend Return. Why: The engine syncs through these three calls. How: This returns them.


		// #region getDocFun

		/**
		 * getDocFun = Get Document Function
		 *
		 * @summary
		 * Downloads the document versions a manifest lists, all at once. A
		 * version that is missing from the cloud fails the whole download, so
		 * the sync stops and runs again later rather than merging half a copy.
		 *
		 * @author z4nta0 <https://github.com/z4nta0>
		 *
		 * @param docHasObj - Document Hash Object: Each document's ID mapped
		 *                    to the hash of the version to download.
		 *
		 * @returns A promise that resolves with each document's text, keyed by
		 *          its ID.
		 *
		 * @example
		 * ```ts
		 * await getDocFun(docHasObj) // => { core : '{...}' }
		 * ```
		 *
		*/

		getDocFun : async ( docHasObj ) => { // What: Get Document Function. Why: A sync downloads the versions the manifest lists. How: This reads each one, failing when one is missing.


			const docEntArr = await Promise.all( Object.entries( docHasObj ).map( async ( [ docIdeStr, docHasStr ] ) => { // What: Document Entry Array. Why: Versions download at once rather than one by one. How: This reads each and pairs it with its ID.


				const verSnaObj = await getDoc( verRefFun( uidValStr, verKeyFun( docIdeStr, docHasStr ) ) ); // What: Version Snapshot Object. Why: The version holds the document's text. How: This reads it.


				if ( !verSnaObj.exists() ) throw new Error( `Cloud copy is missing ${ docIdeStr }` ); // What: Missing Version Guard. Why: A sync must never merge an incomplete copy. How: This fails the download, so the sync runs again later.



				return [ docIdeStr, verSnaObj.data().text ]; // What: Entry Return. Why: The engine reads text by ID. How: This pairs them.


			} ) );



			return Object.fromEntries( docEntArr ); // What: Text Map Return. Why: The engine parses each text. How: This maps each ID to its text.


		},

		// #endregion getDocFun



		// #region getManFun

		/**
		 * getManFun = Get Manifest Function
		 *
		 * @summary
		 * Reads the account's manifest from the server, since only the
		 * server's copy is current. An account that never uploaded has none,
		 * so this resolves with null for it.
		 *
		 * @author z4nta0 <https://github.com/z4nta0>
		 *
		 * @param void - This function takes no parameters.
		 *
		 * @returns A promise that resolves with the manifest's docs, rev,
		 *          savedAt, and v fields, or null before the first upload.
		 *
		 * @example
		 * ```ts
		 * await getManFun() // => { docs, rev, savedAt, v }
		 * ```
		 *
		*/

		getManFun : async () => { // What: Get Manifest Function. Why: Every sync starts from the cloud's current manifest. How: This reads it from the server, null before the first upload.


			const manSnaObj = await getDocFromServer( manRefObj ); // What: Manifest Snapshot Object. Why: Only the server's copy is current. How: This reads it.


			if ( !manSnaObj.exists() ) return null; // What: No Manifest Guard. Why: An account that never uploaded has no cloud copy. How: This returns null.



			const { docs : docHasObj, rev : revValNum, savedAt : savTimNum, v : verValNum } = manSnaObj.data() as CldManTyp; // What: Document Hash Object. Why: The engine compares each document's hash. How: This reads the manifest's docs, leaving prior behind. // What: Revision Value Number. Why: An upload commits only on the revision it was built from. How: This reads the manifest's rev. // What: Saved Time Number. Why: The engine knows which side saved later. How: This reads the manifest's savedAt. // What: Version Value Number. Why: The engine checks the schema version. How: This reads the manifest's v. // What: Type Assertion Note. Why: The security rules only let this app write the manifest in this shape. How: The as types the stored data.



			return { docs : docHasObj, rev : revValNum, savedAt : savTimNum, v : verValNum }; // What: Manifest Return. Why: The engine compares against it. How: This returns the engine's fields.


		},

		// #endregion getManFun



		// #region putDocFun

		/**
		 * putDocFun = Put Document Function
		 *
		 * @summary
		 * Uploads a sync's changes: writes the new versions first, then
		 * commits the manifest in a transaction only if the cloud is still at
		 * the revision the upload was built from, then deletes the versions
		 * nothing lists anymore. A lost race commits nothing and retires the
		 * versions it uploaded.
		 *
		 * @author z4nta0 <https://github.com/z4nta0>
		 *
		 * @param basRevNum - Base Revision Number: The manifest revision the
		 *                    upload was built from.
		 * @param docTexObj - Document Text Object: Each changed document's ID
		 *                    mapped to its new text, or null for a deleted
		 *                    one.
		 * @param manNewObj - Manifest New Object: The manifest to commit.
		 *
		 * @returns A promise that resolves with true when the manifest landed,
		 *          or false when the revision race was lost.
		 *
		 * @example
		 * ```ts
		 * await putDocFun(basRevNum, docTexObj, manNewObj) // => true
		 * ```
		 *
		*/

		putDocFun : async ( basRevNum, docTexObj, manNewObj ) => { // What: Put Document Function. Why: A sync uploads its changes. How: This writes the new versions, commits the manifest on the expected revision, and cleans up.


			// #region Version Upload

			const newEntArr = Object.entries( docTexObj ).flatMap( ( [ docIdeStr, docTexStr ] ) : [ string, string ][] => docTexStr === null ? [] : [ [ verKeyFun( docIdeStr, manNewObj.docs[ docIdeStr ] ), docTexStr ] ] ); // What: New Entry Array. Why: Only changed documents are uploaded, and a deleted one has nothing to write. How: This pairs each new version's key with its text.


			await wriBatFun( uidValStr, newEntArr ); // What: Version Upload. Why: The manifest may only list versions that exist. How: This writes them before the commit.

			// #endregion Version Upload



			const traResObj = await runTransaction( firStoObj, async ( traCurObj ) => { // What: Transaction Result Object. Why: The commit has to be atomic with its revision check. How: This reads the manifest and writes the new one only on the expected revision.


				const manSnaObj = await traCurObj.get( manRefObj );                          // What: Manifest Snapshot Object. Why: The revision is checked inside the transaction. How: This reads the manifest.
				const curManObj = manSnaObj.exists() ? manSnaObj.data() as CldManTyp : null; // What: Current Manifest Object. Why: Cleanup needs what the cloud listed. How: This reads it, null before the first upload. // What: Type Assertion Note. Why: The security rules only let this app write the manifest in this shape. How: The as types the stored data.
				const cmtNowBoo = ( curManObj ? curManObj.rev : 0 ) === basRevNum;           // What: Commit Now Boolean. Why: An upload built on an older revision must not land. How: This is true when the cloud is still at basRevNum.


				if ( cmtNowBoo ) { // What: Manifest Commit. Why: The new versions become the cloud copy. How: This writes the manifest, keeping the replaced hashes as prior.


					traCurObj.set( manRefObj, { // What: Manifest Set Call. Why: The manifest records the new versions. How: This writes the new manifest with the replaced hashes as prior.


						...manNewObj, // What: New Manifest Spread. Why: The manifest starts from the new versions. How: This spreads the new manifest in.

						prior : curManObj ? curManObj.docs : {} // What: Prior Documents Value. Why: Cleanup needs the replaced hashes. How: This keeps the old manifest's documents, or none.


					} );


				}



				return { cmtNowBoo, curManObj }; // What: Transaction Return. Why: Cleanup depends on whether the commit landed and what it replaced. How: This returns both.


			} );



			// #region Old Version Cleanup

			const curManObj = traResObj.curManObj;                                                                                     // What: Current Manifest Object. Why: Cleanup keeps and retires versions by the manifest the cloud held. How: This reads it from the transaction.
			const garKeyArr = oldVerFun( curManObj, manNewObj, traResObj.cmtNowBoo, newEntArr.map( ( [ verKeyStr ] ) => verKeyStr ) ); // What: Garbage Key Array. Why: A commit retires what the replaced manifest's prior listed, and a lost race retires what it uploaded, each sparing what a kept manifest lists. How: This asks oldVerFun for the keys to delete.



			try { await wriBatFun( uidValStr, garKeyArr.map( ( verKeyStr ) : [ string, null ] => [ verKeyStr, null ] ) ); } // What: Cleanup Try. Why: Versions nothing lists only cost storage. How: This deletes every key oldVerFun returns.

			catch ( errCatObj ) { console.warn( errCatObj ); } // What: Cleanup Catch. Why: A failed cleanup must not fail a sync that already landed. How: This logs it, leaving at most a little unused storage.

			// #endregion Old Version Cleanup



			return traResObj.cmtNowBoo; // What: Commit Return. Why: The engine starts over when the race was lost. How: This reports whether the manifest landed.


		}

		// #endregion putDocFun


	};


}

// #endregion cldBacFun



// #region delCldFun

/**
 * delCldFun = Delete Cloud Function
 *
 * @summary
 * Deletes an account's whole cloud copy: its manifest first, so no device
 * ever reads a manifest listing versions that are gone, then every version
 * stored under it, including any leftover from an interrupted upload. Only
 * the copy goes. The account itself, and its purchase, stay.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param uidValStr - UID Value String: The account's ID.
 *
 * @returns A promise that settles once the copy is gone, with no value.
 *
 * @example
 * ```ts
 * await delCldFun(uidValStr) // => Promise<void>
 * ```
 *
*/

async function delCldFun ( uidValStr : string ) : Promise< void > {


	await deleteDoc( manRefFun( uidValStr ) ); // What: Manifest Delete Call. Why: Without a manifest, no device reads the copy as present. How: This deletes it.


	const verSnaObj = await getDocs( verColFun( uidValStr ) ); // What: Version Snapshot Object. Why: Every stored version has to go. How: This lists them.


	await wriBatFun( uidValStr, verSnaObj.docs.map( ( verCurObj ) : [ string, null ] => [ verCurObj.id, null ] ) ); // What: Version Delete Call. Why: The copy's content goes with it. How: This deletes every version in batches.


}

// #endregion delCldFun

// #endregion Helpers



// #region Exports

export { cldBacFun, delCldFun }; // What: Named Exports. Why: An account's backend is opened and its copy deleted through these. How: This exports both by name.

// #endregion Exports


