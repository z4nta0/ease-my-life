


// #region Imports

import { ONB_CHE_OBJ } from '../../state/onboarding-checklist.ts'; // What: Onboarding Checklist Object. Why: Once the first checklist is done, a sample picker's launcher card goes when its tutorial is done. How: This is called via ONB_CHE_OBJ.entLooFun.
import { ONB_SPI_ARR } from '../../state/onboarding-seed-data.ts'; // What: Onboarding Sample-Picker-Identifiers Array. Why: Sample pickers get launcher cards instead of picked entries. How: This is passed to samVisFun, which checks each picker's ID against it.
import { PIC_NAM_OBJ } from '../../core/pickers.ts';               // What: Pickers Namespace Object. Why: The catch-all group name for a picker with no group is read from the pickers module. How: This is read as PIC_NAM_OBJ.OTH_GRO_STR where a missing group falls back.
import { SED_NAM_OBJ } from '../../state/seed.ts';                 // What: Seed Namespace Object. Why: The day-off stand-in ID takes the prefix the seed owns. How: This reads DAY_PRE_STR from it.


import type { EntKinTyp } from '../../core/data-model.ts'; // What: Entry Kind Type. Why: A row's entry kind extends the saved kinds with a tutorial launcher. How: This types TodRowTyp's kind.
import type { PicRcdTyp } from '../../core/data-model.ts'; // What: Picker Record Type. Why: Every row carries its picker or a stand-in for one. How: This types TodRowTyp's picRcdObj.
import type { StaAppTyp } from '../../core/data-model.ts'; // What: State App Type. Why: Grouping reads the app state. How: This types groEntFun's staAppObj.
import type { TodEntTyp } from '../../core/data-model.ts'; // What: Today Entry Type. Why: Every row carries an entry or a stand-in for one. How: This types TodRowTyp's entRcdObj.

// #endregion Imports



/**
 * group-entries.ts = Group Entries
 *
 * @summary
 * Builds the Today list's grouped structure. groEntFun buckets today's entries
 * (real picks, day-off cards, charging cards, and mini-tour launcher cards) by
 * their picker's group in the user's saved group and picker order, and
 * merOrdFun merges a drag-reordered subset back into a fuller saved ordering
 * without disturbing groups or pickers that have no entries today.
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

type TodRowTyp = { entRcdObj : Partial< Omit< TodEntTyp, 'kind' > > & { eid : string, kind? : EntKinTyp | 'tutorial' }, picRcdObj : Partial< PicRcdTyp > & Pick< PicRcdTyp, 'id' > }; // What: Today Row Type. Why: Every Today card pairs an entry with its picker, but day-off and tutorial cards build stand-ins for whichever half they lack. How: This types a row whose entry and picker may each be partial, though the entry always has an eid and the picker an ID, and whose kind can also be a tutorial launcher.
type TodGroTyp = { entArr : TodRowTyp[], namStr : string }; // What: Today Group Type. Why: The Today list renders one header and its rows per group. How: This types a group's name and its sorted rows.

// #endregion Types



// #region Helpers

// #region merOrdFun

/**
 * merOrdFun = Merge Order Function
 *
 * @summary
 * Merges a reordered subset of present keys back into a fuller ordering
 * that may also contain absent keys (groups or pickers with no entries
 * today). The result lists the present keys once each, in their new
 * order, with each absent key restored right after the nearest present
 * key that preceded it in the fuller ordering (at the front when none
 * did), in its original relative order.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param fulOrdArr - Full Order Array: The fuller, previously-saved
 *                    ordering, which may hold keys that are absent from
 *                    prsNewArr entirely.
 * @param prsNewArr - Present New Array: The subset of keys that are present
 *                    today, already in their new, just-dragged relative order.
 *
 * @returns A single merged ordering array combining both inputs, per the
 *          rule described above.
 * @see {@link resKeyArr}
 *
 * @example
 * ```ts
 * merOrdFun(fulOrdArr, prsNewArr) // => merged ordering array
 * ```
 *
*/

function merOrdFun ( fulOrdArr : string[] | null | undefined, prsNewArr : string[] | null | undefined ) : string[] {


	// #region Dedupe Present Keys

	const prsKeyArr = [];        // What: Present Key Array. Why: A synthetic day-off/charging ID could otherwise be reintroduced twice by prsNewArr; this collects each one only once. How: This is pushed to by the loop below, in first-seen order, which becomes the new order.
	const seeKeySet = new Set(); // What: Seen Key Set. Why: The loop below needs a fast way to tell whether a key was already collected. How: This is checked and added to by that same loop.


	for ( const curKeyStr of ( prsNewArr || [] ) ) { // What: Present Key Dedupe Loop. Why: prsNewArr may repeat a key; only its first occurrence should count. How: This walks every candidate key, skipping any already seen.


		if ( seeKeySet.has( curKeyStr ) ) continue; // What: Already Seen Guard. Why: A repeated key must not be collected a second time. How: This skips straight to the next candidate once curKeyStr is already in seeKeySet.



		seeKeySet.add( curKeyStr ); // What: Seen Key Record. Why: Every later occurrence of this same key must now read as a repeat. How: This adds curKeyStr to seeKeySet.

		prsKeyArr.push( curKeyStr ); // What: Present Key Collect. Why: This key's own first-seen position is exactly where it belongs in the new order. How: This appends curKeyStr to prsKeyArr.


	}

	// #endregion Dedupe Present Keys



	// #region Result Seed

	const prsKeySet = new Set( prsKeyArr ); // What: Present Key Set. Why: The splice loop below needs a fast membership check against every present key. How: This wraps prsKeyArr in a Set.
	const resKeyArr = prsKeyArr.slice();    // What: Result Key Array. Why: The final merged order starts as a copy of the present keys' own new order; absent keys are spliced back into this same array below. How: This copies prsKeyArr so the splices below never mutate prsKeyArr itself.

	// #endregion Result Seed



	// #region Splice Back Absent Keys

	const fulDefArr = fulOrdArr || []; // What: Full Default Array. Why: The saved order may be null or undefined. How: This falls back to an empty array so the loop below always has something safe to iterate.
	const offAncMap = new Map();       // What: Offset Anchor Map. Why: Several sibling absent keys can share the same preceding anchor, and each one must land right after the one before it, not all at the same spot. How: This tracks, per anchor, how many absent keys have already been spliced in after it.


	for ( let curIndNum = 0; curIndNum < fulDefArr.length; curIndNum++ ) { // What: Full Order Walk Loop. Why: Every key in the previously-saved order needs a chance to be restored if it is not already present. How: This walks fulDefArr by index so bacIndNum below can look backward from the same position.


		const basKeyStr = fulDefArr[ curIndNum ]; // What: Base Key String. Why: This is the specific saved-order key this iteration considers restoring. How: This reads fulDefArr at curIndNum.


		if ( prsKeySet.has( basKeyStr ) || resKeyArr.includes( basKeyStr ) ) continue; // What: Already Placed Guard. Why: A present key was already collected above, and an absent key already spliced back in by an earlier iteration must not be duplicated. How: This skips basKeyStr once it is already accounted for either way.



		let ancKeyStr = null; // What: Anchor Key String. Why: An absent key is restored relative to the nearest present key before it in the saved order, not an absolute index. How: This starts null (meaning "insert at the very front") and is set by the backward walk just below.


		for ( let bacIndNum = curIndNum - 1; bacIndNum >= 0; bacIndNum-- ) { // What: Anchor Search Loop. Why: The nearest preceding present key is found by walking backward from this position. How: This walks bacIndNum down from curIndNum - 1 until a present key is found or the start is reached.


			if ( !prsKeySet.has( fulDefArr[ bacIndNum ] ) ) continue; // What: Non-Present Skip Guard. Why: Only a present key can serve as an anchor. How: This keeps walking backward past any key that isn't in prsKeySet.



			ancKeyStr = fulDefArr[ bacIndNum ]; // What: Anchor Key Assignment. Why: The nearest present predecessor has just been found. How: This records it into ancKeyStr.



			break; // What: Anchor Search Break. Why: Only the nearest anchor matters, so the walk stops as soon as one is found. How: This exits the backward loop immediately.


		}



		const curOffNum = offAncMap.get( ancKeyStr ) || 0; // What: Current Offset Number. Why: A second sibling sharing the same anchor must land one slot further along than the first, not on top of it. How: This reads however many keys have already been spliced in after ancKeyStr so far, defaulting to 0.


		if ( ancKeyStr === null ) resKeyArr.splice( curOffNum, 0, basKeyStr ); // What: Front Insert Branch. Why: No present key precedes this one at all, so it belongs at the very front (plus whatever offset its own siblings already claimed there). How: This splices basKeyStr into resKeyArr at index curOffNum.

		else resKeyArr.splice( resKeyArr.indexOf( ancKeyStr ) + 1 + curOffNum, 0, basKeyStr ); // What: Anchored Insert Branch. Why: This key belongs right after its nearest present anchor, offset past any sibling already placed there. How: This splices basKeyStr into resKeyArr right after ancKeyStr's own current position plus curOffNum.



		offAncMap.set( ancKeyStr, curOffNum + 1 ); // What: Offset Advance. Why: The next sibling sharing this same anchor must land one slot further along still. How: This overwrites offAncMap's own entry for ancKeyStr with curOffNum plus 1.


	}

	// #endregion Splice Back Absent Keys



	return resKeyArr; // What: Merged Order Return. Why: The caller needs the final combined ordering. How: This returns the same array built by the dedupe and splice steps above.


}

// #endregion merOrdFun



// #region samVisFun

/**
 * samVisFun = Sample Visible Function
 *
 * @summary
 * Whether a sample picker or task keeps its mini-tour launcher card. It has
 * to be a hidden sample. Once the first-time checklist is done it also has
 * to be unresolved, and no real record of its kind may share its name,
 * since re-prompting a setup the person already did would be redundant.
 * During the first-time checklist neither check applies, since finishing a
 * sample's own tutorial deliberately creates a real record with the
 * sample's name and resolves its entry, and the card has to stay.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param staAppObj - State App Object: {@link useAppStaFun}
 * @param rcdCurObj - Record Current Object: The picker or task being
 *                    checked.
 * @param samIdeArr - Sample Identifier Array: The sample IDs of that kind,
 *                    ONB_SPI_ARR or ONB_STI_ARR.
 * @param allRcdArr - All Record Array: Every picker or task of that kind.
 * @param cheDonBoo - Checklist Done Boolean: Whether the first-time
 *                    checklist has concluded.
 *
 * @returns Whether the record's launcher card stays.
 *
 * @example
 * ```ts
 * samVisFun(staAppObj, rcdCurObj, samIdeArr, allRcdArr, true) // => false
 * ```
 *
*/

function samVisFun ( staAppObj : StaAppTyp, rcdCurObj : { hidden? : boolean, id : string, name : string }, samIdeArr : string[], allRcdArr : { id : string, name : string }[], cheDonBoo : boolean ) : boolean {


	const isaSamBoo = Boolean( rcdCurObj.hidden && samIdeArr.includes( rcdCurObj.id ) );                                                        // What: Is-A Sample Boolean. Why: Only a hidden sample offers a launcher card at all. How: This checks the hidden flag and samIdeArr membership.
	const isaDonBoo = Boolean( cheDonBoo && ONB_CHE_OBJ.entLooFun( staAppObj, rcdCurObj.id ) );                                                 // What: Is-A Done Boolean. Why: Once the checklist concludes, a resolved card vanishes for good instead of staying with an Undo toggle. How: This looks up the record's own checklist entry, only once cheDonBoo is true.
	const namTakBoo = cheDonBoo && allRcdArr.some( ( othRcdObj ) => !samIdeArr.includes( othRcdObj.id ) && othRcdObj.name === rcdCurObj.name ); // What: Name Taken Boolean. Why: Once the checklist concludes, a real record sharing the sample's exact name means the person already made their own. How: This searches the non-sample records for a matching name, only once cheDonBoo is true.



	return isaSamBoo && !isaDonBoo && !namTakBoo; // What: Visible Return. Why: The card stays only for a hidden sample that is neither resolved nor already copied. How: This combines the three checks above.


}

// #endregion samVisFun



// #region groEntFun

/**
 * groEntFun = Group Entries Function
 *
 * @summary
 * Buckets today's entries (real picks, day-off cards, charging cards, and
 * mini-tour launcher cards) by their own picker's group, in the user's own
 * saved group/picker order, falling back to picker order for groups not yet
 * positioned and, within a group, placing unpositioned day-off, charging, and
 * tutorial cards first and other unpositioned rows last.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param staAppObj - State App Object: {@link useAppStaFun}
 *
 * @returns An array of { entArr, namStr } group objects, in display
 *          order, each already internally sorted.
 *
 * @example
 * ```ts
 * groEntFun(staAppObj) // => array of { entArr, namStr } groups
 * ```
 *
*/

function groEntFun ( staAppObj : StaAppTyp ) : TodGroTyp[] {


	// #region Bucket Picker/Day-Off Entries

	const groBucMap = new Map< string, TodGroTyp >(); // What: Group Bucket Map. Why: Each row below lands in its own group's bucket, created the first time that group is seen. How: This is populated through bucArrFun by the loops below, keyed by group name.



	// #region bucArrFun

	/**
	 * bucArrFun = Bucket Array Function
	 *
	 * @summary
	 * Finds a group's bucket in groBucMap, creating an empty one the first
	 * time that group is seen, and returns the bucket's row array so the
	 * caller can push a row onto it.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param groNamStr - Group Name String: The group's name, the bucket's
	 *                    key.
	 *
	 * @returns The group bucket's row array.
	 *
	 * @example
	 * ```ts
	 * bucArrFun('Other') // => the group's row array
	 * ```
	 *
	*/

	const bucArrFun = ( groNamStr : string ) => { // What: Bucket Array Function. Why: Every row below lands in its own group's bucket, which the first row seen for a group creates. How: This creates the group's bucket when it's missing, then returns its row array to push onto.


		if ( !groBucMap.has( groNamStr ) ) groBucMap.set( groNamStr, { entArr : [], namStr : groNamStr } ); // What: Group Bucket Init Guard. Why: The very first entry seen for a group must create its own bucket. How: This sets a fresh { entArr, namStr } bucket only when groNamStr has none yet.



		return groBucMap.get( groNamStr )!.entArr; // What: Bucket Rows Return. Why: The caller pushes its row onto the group's own rows. How: This returns the bucket's entry array. // What: Non-Null Note. Why: The bucket init guard just above creates this group's bucket before anything is pushed. How: The ! tells TypeScript the get returns it.


	};

	// #endregion bucArrFun


	for ( const curEntObj of staAppObj.today.entries ) { // What: Today Entry Bucket Loop. Why: Each entry lands in its group, a day-off card by its own group and any other entry by its picker's, unless that picker is missing or hidden. How: This walks staAppObj.today.entries, resolving each one's own picker and group before pushing it into groBucMap.


		if ( curEntObj.kind === 'dayoff' ) { // What: Day-Off Branch. Why: A day-off card has no real picker of its own, so it needs a synthetic picker-like row to slot into its group like any other entry. How: This builds that synthetic row and pushes it, then skips the normal picker lookup below entirely.


			const groNamStr = curEntObj.group || PIC_NAM_OBJ.OTH_GRO_STR; // What: Group Name String. Why: A day-off card still needs a real group to bucket into. How: This reads curEntObj's own group, falling back to 'Other'.


			bucArrFun( groNamStr ).push({ // What: Day-Off Row Push. Why: This is the synthetic row EntCarCom's own day-off branch renders. How: This pairs curEntObj with a picker-shaped stand-in carrying just enough fields (id/name/group) to sort and render like a real one.


				entRcdObj : curEntObj, // What: Entry Record Object. Why: The day-off branch renders the real day-off entry itself. How: This passes curEntObj straight through.

				picRcdObj : { // What: Picker Record Object. Why: Sorting and rendering expect a picker beside every entry, and a day-off card has no real one. How: This builds a picker-shaped stand-in from the entry's own fields.


					group : groNamStr,                                         // What: Group. Why: The stand-in sorts into the same group as the card. How: This passes groNamStr.
					id    : SED_NAM_OBJ.DAY_PRE_STR + curEntObj.conditionalId, // What: ID. Why: The stand-in needs a stable ID that can't collide with a real picker's. How: This prefixes the conditional's own ID with DAY_PRE_STR.
					name  : curEntObj.cardText                                 // What: Name. Why: The stand-in sorts and labels by the card's own text. How: This passes the entry's own cardText.


				}


			});



			continue; // What: Day-Off Continue. Why: A day-off card has no real picker to look up below. How: This skips straight to the next entry.


		}



		const picRcdObj = staAppObj.pickers.find( ( curPicObj ) => curPicObj.id === curEntObj.pickerId ); // What: Picker Record Object. Why: Every non-day-off entry needs its own picker resolved to know its group and to render its name. How: This finds the picker matching curEntObj's own pickerId.


		if ( !picRcdObj || picRcdObj.hidden ) continue; // What: Missing Or Hidden Picker Guard. Why: An entry whose picker was deleted, or is still hidden mid-onboarding, must not render at all. How: This skips curEntObj when picRcdObj is missing or flagged hidden.



		const groNamStr = picRcdObj.group || PIC_NAM_OBJ.OTH_GRO_STR; // What: Group Name String. Why: This entry needs a real group to bucket into. How: This reads picRcdObj's own group, falling back to 'Other'.


		bucArrFun( groNamStr ).push( { entRcdObj : curEntObj, picRcdObj : picRcdObj } ); // What: Entry Row Push. Why: This is the real row EntCarCom renders. How: This pairs curEntObj with its own resolved picRcdObj.


	}

	// #endregion Bucket Picker/Day-Off Entries



	// #region Mini-Tour Launcher Card Injection

	/**
	 * group-entries.ts = Mini-Tour Launcher Card Injection
	 *
	 * @summary
	 * One launcher card per hidden sample picker, slotted into its normal
	 * group like any other card. Until checklistDone is set, each such card
	 * stays, checked or not. Once it is set, a card whose tutorial is
	 * resolved is dropped, and so is one whose sample name a real picker
	 * has since taken, since re-prompting a setup the person already did
	 * would be redundant.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	*/

	const cheDonBoo = !!staAppObj.onboarding.checklistDone; // What: Checklist Done Boolean. Why: The collision exclusion described above only ever applies post-checklistDone. How: This reads staAppObj's own onboarding.checklistDone.


	for ( const curPicObj of staAppObj.pickers ) { // What: Sample Picker Card Loop. Why: One launcher card is needed per still-hidden, still-relevant sample picker. How: This walks every picker, skipping anything that isn't a currently-hidden sample.


		if ( !samVisFun( staAppObj, curPicObj, ONB_SPI_ARR, staAppObj.pickers, cheDonBoo ) ) continue; // What: Launcher Card Guard. Why: Only a hidden sample whose card is still on offer gets a launcher card at all. How: This skips any picker samVisFun rejects.



		const isaDonBoo = !!ONB_CHE_OBJ.entLooFun( staAppObj, curPicObj.id ); // What: Is-A Done Boolean. Why: A card's own resolved/unresolved state decides its own display. How: This checks ONB_CHE_OBJ for an existing entry against this picker's own ID.
		const groNamStr = curPicObj.group || PIC_NAM_OBJ.OTH_GRO_STR;         // What: Group Name String. Why: A launcher card still needs a real group to bucket into, same as any other row. How: This reads curPicObj's own group, falling back to 'Other'.


		bucArrFun( groNamStr ).push({ // What: Tutorial Row Push. Why: This is the synthetic row EntCarCom's own tutorial branch renders. How: This pairs a synthetic { done, eid, kind } entry with the real curPicObj.


			picRcdObj : curPicObj, // What: Picker Record Object. Why: The launcher card belongs to the real sample picker it starts a tour for. How: This passes curPicObj straight through.

			entRcdObj : { // What: Entry Record Object. Why: A tutorial launcher has no real Today entry, so the card needs an entry-shaped stand-in. How: This builds the few fields the tutorial branch reads.


				done : isaDonBoo,             // What: Done. Why: A finished mini-tour shows its launcher as resolved. How: This passes isaDonBoo.
				eid  : 'tut_' + curPicObj.id, // What: Entry Identifier. Why: The stand-in needs a stable key that can't collide with a real entry's. How: This prefixes the picker's own ID with tut_.
				kind : 'tutorial'             // What: Kind. Why: The card must render through its tutorial branch. How: This is the fixed tutorial kind.


			}


		});


	}

	// #endregion Mini-Tour Launcher Card Injection



	// #region Compute Group Display Order

	const disOrdArr : string[] = [];                                                                // What: Display Order Array. Why: This collects the final group display order, built up by the three passes below. How: This is pushed to by each pass in turn, then filtered/mapped at the very end of this function.
	const savOrdArr : string[] = Array.isArray( staAppObj.groupOrder ) ? staAppObj.groupOrder : []; // What: Saved Order Array. Why: The user's own Edit Mode drags are the first, highest-priority source of group order. How: This reads staAppObj.groupOrder when it is a real array, otherwise an empty one.


	for ( const curGroStr of savOrdArr ) if ( groBucMap.has( curGroStr ) && !disOrdArr.includes( curGroStr ) ) disOrdArr.push( curGroStr ); // What: Saved Order Pass. Why: A group the user has already positioned keeps that position. How: This appends each saved group name that actually has a bucket and isn't already collected.



	for ( const curPicObj of staAppObj.pickers ) { // What: First-Occurrence Order Pass. Why: A group not yet in the saved order still needs a stable position, taken from wherever it first appears among the user's own pickers. How: This appends a not-yet-collected group that has rows today, the first time a picker names it.


		const bucHasBoo = groBucMap.has( curPicObj.group );       // What: Bucket Has Boolean. Why: Only a group that actually has rows today belongs in the display order. How: This checks groBucMap for the picker's own group.
		const hasGroBoo = !!curPicObj.group;                      // What: Has Group Boolean. Why: A picker with no group has nothing to append. How: This coerces the picker's own group name to a boolean.
		const notOrdBoo = !disOrdArr.includes( curPicObj.group ); // What: Not Ordered Boolean. Why: A group already placed by an earlier pass or picker keeps that first position. How: This checks disOrdArr for the picker's own group.

		const newGroBoo = hasGroBoo && bucHasBoo && notOrdBoo; // What: New Group Boolean. Why: The append below runs only for a real, present group not yet in the order. How: This combines the three checks above.


		if ( newGroBoo ) disOrdArr.push( curPicObj.group ); // What: First-Occurrence Append. Why: This is the actual append this pass performs. How: This pushes curPicObj's own group once, the first time it is encountered.


	}



	if ( groBucMap.has( PIC_NAM_OBJ.OTH_GRO_STR ) && !disOrdArr.includes( PIC_NAM_OBJ.OTH_GRO_STR ) ) disOrdArr.push( PIC_NAM_OBJ.OTH_GRO_STR ); // What: Other Group Trailing Guard. Why: The catch-all "Other" group always sorts last when nothing else already positioned it. How: This appends 'Other' only when it has a bucket and isn't already in disOrdArr.

	// #endregion Compute Group Display Order



	// #region Sort Rows Within Each Group

	const savPioObj : Record< string, string[] > = ( staAppObj.pickerOrder && typeof staAppObj.pickerOrder === 'object' ) ? staAppObj.pickerOrder : {}; // What: Saved Picker-Order Object. Why: Within each group, rows follow the user's own saved per-group picker order. How: This reads staAppObj.pickerOrder when it is a real object, otherwise an empty one.



	return disOrdArr.filter( ( curGroStr ) => groBucMap.has( curGroStr ) ).map( ( curGroStr ) => { // What: Group Sort Map. Why: Every group in display order needs its own rows sorted before rendering. How: This maps each group name to its own bucket, sorted below.


		const groBucObj = groBucMap.get( curGroStr )!; // What: Group Bucket Object. Why: This is the specific bucket being sorted in this iteration. How: This reads curGroStr's own bucket out of groBucMap. // What: Non-Null Note. Why: The filter above kept only groups that have a bucket. How: The ! tells TypeScript the get returns it.

		const posIndObj : Record< string, number > = {}; // What: Position Index Object. Why: A row's own explicit saved position (if any) always wins, so it needs a fast lookup by picker ID. How: This is populated just below from savPioObj's own entry for this group.


		( savPioObj[ curGroStr ] || [] ).forEach( ( picIdeStr, curIndNum ) => { posIndObj[ picIdeStr ] = curIndNum; } ); // What: Position Index Build. Why: Every saved picker ID needs its own saved index recorded before the sort below can use it. How: This walks the saved per-group order, recording each picker ID's own index.


		const posOrdFun = ( curRowObj : TodRowTyp ) => { // What: Position Order Function. Why: Sorting needs one numeric position per row: an explicit saved order always wins, so day-off/charging/tutorial cards can still be dragged anywhere; only a row with no stored position falls back to a default. How: This looks up curRowObj's own picker ID in posIndObj first, otherwise defaults day-off/charging/tutorial rows to the top and regular picks to the end.


			if ( curRowObj.picRcdObj.id in posIndObj ) return posIndObj[ curRowObj.picRcdObj.id ]; // What: Explicit Position Branch. Why: A row the user has already positioned must sort exactly there. How: This returns its own saved index.



			const kinChrBoo = curRowObj.entRcdObj.kind === 'charging'; // What: Kind Charging Boolean. Why: A charging card is one of the special cards that default near the top. How: This compares the row's own entry kind against 'charging'.
			const kinDaoBoo = curRowObj.entRcdObj.kind === 'dayoff';   // What: Kind Day-Off Boolean. Why: A day-off card is one of the special cards that default near the top. How: This compares the row's own entry kind against 'dayoff'.
			const kinTutBoo = curRowObj.entRcdObj.kind === 'tutorial'; // What: Kind Tutorial Boolean. Why: A tutorial card is one of the special cards that default near the top. How: This compares the row's own entry kind against 'tutorial'.

			const kinSpeBoo = kinDaoBoo || kinChrBoo || kinTutBoo; // What: Kind Special Boolean. Why: Every special card shares one default position. How: This is true when the row is any of the three special kinds above.



			return kinSpeBoo ? -1 : 1e6; // What: Default Position Branch. Why: An unpositioned special card defaults near the top; an unpositioned regular pick defaults to the end. How: This returns -1 for the three special kinds, otherwise a very large fallback number.


		};


		groBucObj.entArr.sort( ( rowOneObj, rowTwoObj ) => posOrdFun( rowOneObj ) - posOrdFun( rowTwoObj ) ); // What: Row Sort Call. Why: This actually orders the group's own rows before rendering. How: This sorts by posOrdFun's own numeric position; Array.prototype.sort is stable, so tied rows keep their original encounter order.



		return groBucObj; // What: Sorted Group Return. Why: The map above needs the now-sorted bucket back. How: This returns the same groBucObj object, mutated in place by the sort above.


	} );

	// #endregion Sort Rows Within Each Group


}

// #endregion groEntFun

// #endregion Helpers



// #region Exports

export { groEntFun, merOrdFun, samVisFun, type TodGroTyp, type TodRowTyp }; // What: Named Exports. Why: These are the module's three helpers and the types of their rows and groups. How: This exports the three helpers and both types by name.

// #endregion Exports


