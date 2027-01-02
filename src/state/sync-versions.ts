


// #region Imports

import type { SynManTyp } from './sync-engine.ts'; // What: Sync Manifest Type. Why: The cleanup reads the manifests an upload replaced and wrote. How: This types them.

// #endregion Imports



/**
 * sync-versions.ts = Sync Versions
 *
 * @summary
 * Names the stored versions of the cloud copy's documents and decides which
 * of them an upload retires. A version is stored under its document's ID and
 * hash, so a new version sits beside the old one. This file holds that
 * naming and the retirement rule on their own, with nothing from Firebase, so
 * the real backend and the fake one the tests use apply the same rule.
 *
 * Sections:
 *  - Types
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type CldManTyp = SynManTyp & { prior : Record< string, string > }; // What: Cloud Manifest Type. Why: The stored manifest also lists the previous revision's hashes, for cleanup. How: This adds prior to the engine's manifest.

// #endregion Types



// #region Helpers

// #region verKeyFun

/**
 * verKeyFun = Version Key Function
 *
 * @summary
 * Names one stored version of a cloud document by joining the document's ID
 * and its hash. A new version therefore sits beside the old one rather than
 * replacing it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param docIdeStr - Document Identifier String: The document's ID.
 * @param docHasStr - Document Hash String: The hash of the version's text.
 *
 * @returns The version's key, the ID and the hash joined by a tilde.
 *
 * @example
 * ```ts
 * verKeyFun('core', '1a2b3c4d') // => 'core~1a2b3c4d'
 * ```
 *
*/

const verKeyFun = ( docIdeStr : string, docHasStr : string ) => `${ docIdeStr }~${ docHasStr }`; // What: Version Key Function. Why: Each version of a document has its own name. How: This joins the document's ID and hash.

// #endregion verKeyFun



// #region mapKeyFun

/**
 * mapKeyFun = Map Keys Function
 *
 * @summary
 * Lists the version keys a manifest's hash map names, one per document ID and
 * hash pair. A manifest that is missing, or that has no prior map yet, lists
 * none.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param hasMapObj - Hash Map Object: The map of document IDs to hashes, or
 *                    undefined when there is none.
 *
 * @returns The version keys the map names.
 *
 * @example
 * ```ts
 * mapKeyFun({ core : '1a2b3c4d' }) // => ['core~1a2b3c4d']
 * ```
 *
*/

const mapKeyFun = ( hasMapObj : Record< string, string > | undefined ) => Object.entries( hasMapObj || {} ).map( ( [ docIdeStr, docHasStr ] ) => verKeyFun( docIdeStr, docHasStr ) ); // What: Map Keys Function. Why: Both the kept and the retired versions are read off a manifest's hash maps. How: This names each entry's version through verKeyFun.

// #endregion mapKeyFun



// #region oldVerFun

/**
 * oldVerFun = Old Version Function
 *
 * @summary
 * Lists the version keys an upload deletes once it has landed or lost its
 * race. A commit retires what the replaced manifest's prior listed, keeping
 * whatever the replaced manifest (now the new prior) or the new manifest
 * still lists, since another device may yet download them. A lost race
 * retires the versions it uploaded for nothing, keeping any the winner's
 * manifest or its prior lists.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curManObj - Current Manifest Object: The manifest the cloud held
 *                    when the upload ended, or null before the first upload.
 * @param manNewObj - Manifest New Object: The manifest the upload built.
 * @param cmtNowBoo - Commit Now Boolean: Whether the upload's manifest landed.
 * @param newKeyArr - New Key Array: The version keys the upload wrote.
 *
 * @returns The version keys to delete.
 *
 * @example
 * ```ts
 * oldVerFun(curManObj, manNewObj, true, newKeyArr) // => ['core~1a2b3c4d']
 * ```
 *
*/

const oldVerFun = ( curManObj : CldManTyp | null, manNewObj : SynManTyp, cmtNowBoo : boolean, newKeyArr : string[] ) : string[] => { // What: Old Version Function. Why: Versions nothing lists only cost storage, but one a manifest lists may still be downloaded. How: This picks the candidates for the outcome and drops every one a kept manifest lists.


	const keeHasArr = cmtNowBoo ? [ curManObj?.docs, manNewObj.docs ] : [ curManObj?.docs, curManObj?.prior ];                                                                     // What: Keep Hash Array. Why: A commit's new prior is the replaced docs, so the older prior is what it retires, while a lost race retires only its own uploads and must leave what the winner lists. How: This lists the replaced and new hashes after a commit, and the current and prior hashes after a lost race.
	const keeKeySet = new Set( keeHasArr.flatMap( mapKeyFun ) ); // What: Keep Key Set. Why: Cleanup must not delete a version still listed. How: This collects their keys.
	const garKeyArr = cmtNowBoo ? mapKeyFun( curManObj?.prior ) : newKeyArr;                   // What: Garbage Key Array. Why: A commit retires what the replaced manifest's prior listed, and a lost race retires what it uploaded. How: This lists those candidates.



	return garKeyArr.filter( ( verKeyStr ) => !keeKeySet.has( verKeyStr ) ); // What: Deletion Return. Why: Only a version no kept manifest lists may go. How: This drops every kept key from the candidates.


};

// #endregion oldVerFun

// #endregion Helpers



// #region Exports

export { type CldManTyp, oldVerFun, verKeyFun }; // What: Named Exports. Why: The version naming, the retirement rule, and the manifest type are shared from one place. How: This exports them by name.

// #endregion Exports


