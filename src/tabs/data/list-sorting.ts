


/**
 * list-sorting.ts = List Sorting
 *
 * @summary
 * The Data tab's shared list-sorting helpers: one comparator that sorts rows
 * by a shared vocabulary of keys, a helper that keeps the row being edited
 * from jumping around a live sort, and the sort menu options that more than
 * one list offers.
 *
 * Sections:
 *  - Types
 *  - Constants
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type SorRowTyp = { actBoo? : boolean | null, booNum? : number | null, couNum? : number | null, datNum? : number | null, groStr? : string | null, namStr : string, oddNum? : number | null, ranNum? : number | null, typStr? : string | null }; // What: Sort Row Type. Why: One comparator sorts rows that each carry different fields. How: This is any row with a name, its other fields read by whichever sort key applies.

// #endregion Types



// #region Constants

const DEF_SOR_STR = 'name-asc'; // What: Default Sort String. Why: A Data tab list with no saved sort choice starts in name order. How: This is the key a list falls back to when it has no saved one.



// #region SOR_SHA_OBJ

/**
 * SOR_SHA_OBJ = Sort Shared Object
 *
 * @summary
 * The sort menu options that more than one Data tab list offers, each pair
 * the ascending and descending entry of one sort key, so a list spreads in
 * the pairs it supports at the place its menu shows them. Every entry is
 * { keyStr, labStr }: the sort key sorEntFun reads and the label the select
 * shows.
 *
 * - `actArr` (Array): Active Array, the pair that lists active rows before
 *   inactive ones and the reverse.
 *
 * - `namArr` (Array): Name Array, the pair that orders rows by name, A to Z
 *   and Z to A.
 *
 * - `typArr` (Array): Type Array, the pair that orders rows by their type
 *   label, A to Z and Z to A.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const SOR_SHA_OBJ = { // What: Sort Shared Object. Why: More than one Data tab list shares these menu options. How: This holds each shared pair under its field name.


	actArr : [ // What: Active Array. Why: More than one Data tab list offers the active sort. How: This holds the ascending and descending entries.


		{ keyStr : 'active-asc',  labStr : 'Active to Inactive' }, // What: Active Ascending Option. Why: This is the forward direction of the key. How: This lists active rows before inactive ones.
		{ keyStr : 'active-desc', labStr : 'Inactive to Active' }  // What: Active Descending Option. Why: This is the reverse of the forward direction. How: This lists inactive rows before active ones.


	],

	namArr : [ // What: Name Array. Why: More than one Data tab list offers the name sort. How: This holds the ascending and descending entries.


		{ keyStr : 'name-asc',  labStr : 'Name (A–Z)' }, // What: Name Ascending Option. Why: This is the forward direction of the key. How: This orders rows by name, A to Z.
		{ keyStr : 'name-desc', labStr : 'Name (Z–A)' }  // What: Name Descending Option. Why: This is the reverse of the forward direction. How: This orders rows by name, Z to A.


	],

	typArr : [ // What: Type Array. Why: More than one Data tab list offers the type sort. How: This holds the ascending and descending entries.


		{ keyStr : 'type-asc',  labStr : 'Type (A–Z)' }, // What: Type Ascending Option. Why: This is the forward direction of the key. How: This orders rows by type label, A to Z.
		{ keyStr : 'type-desc', labStr : 'Type (Z–A)' }  // What: Type Descending Option. Why: This is the reverse of the forward direction. How: This orders rows by type label, Z to A.


	]


};

// #endregion SOR_SHA_OBJ

// #endregion Constants



// #region Helpers

// #region freEdiFun

/**
 * freEdiFun = Freeze Edited Function
 *
 * @summary
 * Keeps whichever row is currently open for editing from jumping
 * around a live sort: a brand-new row (still being named for the first
 * time, id === newIdeStr) pins to the very top, matching where its own
 * "Add to X" button sits, rather than wherever its still-default values
 * would otherwise sort it; an existing row being edited freezes at
 * whatever index it already occupied when editing began, instead of
 * chasing its live-typed values through the sort. froRowRef is a ref
 * owned by the caller, persisted across renders for as long as
 * opeIdeStr stays the same.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param sorLisArr - Sort List Array: The list, already sorted by the
 *                    caller's own live sort key.
 * @param opeIdeStr - Open Identifier String: The currently-open row's own ID,
 *                    or null/undefined when nothing is open.
 * @param newIdeStr - New Identifier String: The ID of a row that was just
 *                    created (pins to the top instead of freezing at its live
 *                    index).
 * @param froRowRef - Frozen Row Reference: A ref, owned by the caller, that
 *                    persists the frozen { ideStr, indNum } record across
 *                    renders.
 *
 * @returns sorLisArr unmodified when nothing is open or the open row isn't in
 *          this list, otherwise the same rows with the open one reinserted at
 *          its own frozen position.
 *
 * @example
 * ```ts
 * freEdiFun(sorLisArr, opeIdeStr, newIdeStr, froRowRef) // => reordered array
 * ```
 *
*/

function freEdiFun< T extends { id : string } > ( sorLisArr : T[], opeIdeStr : string | null | undefined, newIdeStr : string | null | undefined, froRowRef : React.RefObject< { ideStr : string, indNum : number } | null > ) : T[] {


	if ( opeIdeStr == null ) { // What: No Open Row Guard. Why: With nothing currently open for editing, there is no frozen position to maintain at all. How: This clears any stale frozen record and returns the live sorted list completely unmodified.


		froRowRef.current = null; // What: Frozen Row Reference Clear. Why: A stale frozen record from a previously-open row must not leak into a later editing session. How: This resets froRowRef back to null.



		return sorLisArr; // What: Live List Return. Why: With nothing open, the caller's own live sort order is already correct. How: This returns sorLisArr unmodified.


	}



	const livIndNum = sorLisArr.findIndex( ( curRowObj ) => curRowObj.id === opeIdeStr ); // What: Live Index Number. Why: The frozen position logic below needs to know where the open row currently sits in the live sort. How: This searches sorLisArr for the row whose `id` matches opeIdeStr.


	if ( livIndNum === -1 ) return sorLisArr; // What: Not Found Guard. Why: A list that doesn't contain the currently-open row has nothing to freeze at all. How: This returns sorLisArr unmodified when no matching row was found.



	if ( !froRowRef.current || froRowRef.current.ideStr !== opeIdeStr ) { // What: Frozen Record Guard. Why: A frozen position must only be computed once per "this row became the open one" session, not recomputed on every render while it stays open. How: This (re)computes froRowRef only when there's no existing record or it belongs to a different row than the currently-open one.


		froRowRef.current = { // What: Frozen Record Set. Why: A brand-new row pins to the very top matching its own "Add to X" button, while an existing row freezes at whatever index it already occupied. How: This records the open row's ID plus its own starting index, 0 for a just-created row, livIndNum otherwise.


			ideStr : opeIdeStr,                              // What: Identifier String. Why: A later render must be able to tell whether this record still belongs to the open row. How: This stores opeIdeStr.
			indNum : opeIdeStr === newIdeStr ? 0 : livIndNum // What: Index Number. Why: This is the position the open row stays frozen at. How: This is 0 for a just-created row, livIndNum otherwise.


		};


	}



	const opeRowObj = sorLisArr[ livIndNum ];                                          // What: Open Row Object. Why: The final result needs the actual open row's own data to reinsert at its frozen position. How: This reads the row at livIndNum from sorLisArr.
	const resRowArr = sorLisArr.filter( ( curRowObj ) => curRowObj.id !== opeIdeStr ); // What: Rest Row Array. Why: The open row must be pulled out before it can be reinserted at a fixed position rather than wherever it currently live-sorts to. How: This filters sorLisArr down to every row except the open one.
	const insIndNum = Math.min( froRowRef.current.indNum, resRowArr.length );          // What: Insert Index Number. Why: A frozen index from an earlier, longer list must not run past the current (possibly shorter) rest array. How: This clamps froRowRef's own recorded index to resRowArr's own current length.



	return [ ...resRowArr.slice( 0, insIndNum ), opeRowObj, ...resRowArr.slice( insIndNum ) ]; // What: Frozen Order Return. Why: The caller needs the open row reinserted at its own frozen position rather than wherever it currently live-sorts to. How: This splices opeRowObj back into resRowArr at insIndNum.


}

// #endregion freEdiFun



// #region sorEntFun

/**
 * sorEntFun = Sort Entries Function
 *
 * @summary
 * Shared sort vocabulary for rows shaped like SorRowTyp ({ namStr, typStr,
 * groStr, couNum, ranNum, oddNum, booNum, datNum, actBoo }, where a field
 * that doesn't apply to a row is null), compared by one comparator keyed by
 * e.g. 'name-asc' or 'count-desc'.
 *
 * groStr/datNum/actBoo are N/A (null) for a row with no meaningful
 * single value for that field: those sort to the top for the forward
 * direction and the bottom for the reverse, rather than being forced
 * into a fake value. ranNum/oddNum/booNum are different: null on a row
 * means the field is irrelevant to that row's own mode, so those always
 * sort to the bottom in either direction, rather than flipping to the
 * top on a reverse sort the way a genuinely missing value would. Ties
 * always fall back to name (A-Z); a reverse sort only flips the primary
 * field's comparison, never that tie-break.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param rowOneObj - Row One Object: The left-hand row to compare.
 * @param rowTwoObj - Row Two Object: The right-hand row to compare.
 * @param sorKeyStr - Sort Key String: The sort key, e.g. 'name-asc' or
 *                    'count-desc'; the part before the dash names the
 *                    field, the part after it names the direction ('asc'
 *                    or 'desc').
 *
 * @returns A standard Array.prototype.sort comparator result: negative when
 *          rowOneObj sorts first, positive when rowTwoObj sorts first, 0 on a
 *          genuine tie.
 *
 * @example
 * ```ts
 * sorEntFun(rowOneObj, rowTwoObj, sorKeyStr) // => -1 | 0 | 1
 * ```
 *
*/

function sorEntFun ( rowOneObj : SorRowTyp, rowTwoObj : SorRowTyp, sorKeyStr : string ) : number {


	// #region Sort Key Parsing

	const [ fieNamStr, sorDirStr ] = sorKeyStr.split( '-' ); // What: Field Name String. Why: Every sort key packs which field to compare and which way, joined by a dash. How: This splits sorKeyStr once and keeps the part before the dash. // What: Sort Direction String. Why: The reverse-sort flag below reads the direction. How: This keeps the part after the dash.

	const revSorBoo = sorDirStr === 'desc'; // What: Reverse Sort Boolean. Why: The branches that flip their own comparison on a descending sort need to know the direction. How: This is true only when sorDirStr is exactly 'desc'.

	// #endregion Sort Key Parsing



	// #region Comparison Helpers

	const namSorFun = () => rowOneObj.namStr.localeCompare( rowTwoObj.namStr ); // What: Name Sort Function. Why: The name case, the tie-breaks, and the unrecognized-field fallback all need the same plain A-Z name comparison. How: This calls String.localeCompare between the two rows' own name fields.



	// #region dirNulFun

	/**
	 * dirNulFun = Direction Null Function
	 *
	 * @summary
	 * This compares two values of a field that can be genuinely missing. A
	 * missing value sorts to the top ascending and the bottom descending, and
	 * two missing values fall back to the name tie-break. When both values are
	 * real, it returns null instead, so the caller goes on to its own field
	 * comparison.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param cmpOneAny - Compare One Any: The left-hand row's value.
	 * @param cmpTwoAny - Compare Two Any: The right-hand row's value.
	 *
	 * @returns A comparison result when either value is missing, or null when
	 *          both values are real.
	 *
	 * @example
	 * ```ts
	 * dirNulFun(rowOneObj.groStr, rowTwoObj.groStr) // => -1 | 0 | 1 | null
	 * ```
	 *
	*/

	const dirNulFun = ( cmpOneAny : unknown, cmpTwoAny : unknown ) => { // What: Direction Null Function. Why: A field that's genuinely missing (not merely irrelevant) should sort to whichever end the current direction implies, rather than being forced into a fake value. How: This returns a real comparison result when either side is null/undefined, or null to mean both sides are real values and the caller does the actual field comparison.


		const nulOneBoo = cmpOneAny == null; // What: Null One Boolean. Why: The outcomes below all depend on which side (if any) is actually missing. How: This checks cmpOneAny with a loose null comparison, matching undefined too.
		const nulTwoBoo = cmpTwoAny == null; // What: Null Two Boolean. Why: Same reasoning as nulOneBoo, for the other side. How: This checks cmpTwoAny with a loose null comparison, matching undefined too.


		if ( nulOneBoo && nulTwoBoo ) return namSorFun(); // What: Both Null Check. Why: Two equally-missing rows have nothing else to compare by. How: This falls back to the plain name tie-break.



		if ( nulOneBoo ) return revSorBoo ? 1 : -1; // What: A Null Check. Why: A missing left side sorts to the top ascending, bottom descending. How: This returns the direction-appropriate sentinel comparison result.



		if ( nulTwoBoo ) return revSorBoo ? -1 : 1; // What: B Null Check. Why: Same reasoning as the A Null check, mirrored for the right side. How: This returns the direction-appropriate sentinel comparison result.



		return null; // What: Both Real Return. Why: Neither side was missing, so this helper has nothing useful to say. How: This signals the caller to fall through to its own real field comparison.


	};

	// #endregion dirNulFun



	// #region lasNulFun

	/**
	 * lasNulFun = Last Null Function
	 *
	 * @summary
	 * This compares two values of a field that is irrelevant to a row in its
	 * own mode. A row whose value is missing always sorts last, whichever way
	 * the sort runs, and two missing values fall back to the name tie-break.
	 * When both values are real, it returns null instead, so the caller goes
	 * on to its own field comparison.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param cmpOneAny - Compare One Any: The left-hand row's value.
	 * @param cmpTwoAny - Compare Two Any: The right-hand row's value.
	 *
	 * @returns A comparison result when either value is missing, or null when
	 *          both values are real.
	 *
	 * @example
	 * ```ts
	 * lasNulFun(rowOneObj.ranNum, rowTwoObj.ranNum) // => -1 | 0 | 1 | null
	 * ```
	 *
	*/

	const lasNulFun = ( cmpOneAny : unknown, cmpTwoAny : unknown ) => { // What: Last Null Function. Why: A field that's irrelevant to a row (not missing, just N/A for its own mode) should always sort last in either direction, unlike a genuinely missing value. How: This is the same idea as dirNulFun, except a row with only one side N/A gets a fixed "goes last" result regardless of revSorBoo, and two N/A rows fall back to the name tie-break; it returns null when both sides are real, so the caller goes on to its own comparison.


		const nulOneBoo = cmpOneAny == null; // What: Null One Boolean. Why: The outcomes below all depend on which side (if any) is actually N/A. How: This checks cmpOneAny with a loose null comparison, matching undefined too.
		const nulTwoBoo = cmpTwoAny == null; // What: Null Two Boolean. Why: Same reasoning as nulOneBoo, for the other side. How: This checks cmpTwoAny with a loose null comparison, matching undefined too.


		if ( nulOneBoo && nulTwoBoo ) return namSorFun(); // What: Both Null Check. Why: Two equally-N/A rows have nothing else to compare by. How: This falls back to the plain name tie-break.



		if ( nulOneBoo ) return 1; // What: A Null Check. Why: An N/A left side always sorts last, regardless of direction. How: This returns a fixed "a goes after b" result.



		if ( nulTwoBoo ) return -1; // What: B Null Check. Why: Same reasoning as the A Null check, mirrored for the right side. How: This returns a fixed "b goes after a" result.



		return null; // What: Both Real Return. Why: Neither side was N/A, so this helper has nothing useful to say. How: This signals the caller to fall through to its own real field comparison.


	};

	// #endregion lasNulFun



	const numLasFun = ( cmpOneNum : number | null | undefined, cmpTwoNum : number | null | undefined ) => { // What: Number Last Function. Why: A numeric field (Range/Odds/Boost) that's irrelevant to a row needs the same "always last" rule as lasNulFun, plus the actual numeric comparison once both sides are real. How: This defers to lasNulFun first, then subtracts the two values and applies revSorBoo/the name tie-break.


		const notAvaNum = lasNulFun( cmpOneNum, cmpTwoNum ); // What: Not Available Number. Why: A real comparison result from lasNulFun means one side was N/A and nothing more needs computing. How: This calls lasNulFun and checks its result before doing any real math.


		if ( notAvaNum != null ) return notAvaNum; // What: Not Available Check. Why: An N/A result from lasNulFun already fully answers this comparison. How: This returns that result directly instead of falling through to the numeric comparison below.



		const priCmpNum = cmpOneNum! - cmpTwoNum!; // What: Primary Compare Number. Why: Both sides are confirmed real numbers at this point, so a plain subtraction is a valid ascending comparison. How: This subtracts cmpTwoNum from cmpOneNum. // What: Non-Null Note. Why: lasNulFun only returns null once both values are real. How: The ! tells TypeScript both are numbers here.



		return ( revSorBoo ? -priCmpNum : priCmpNum ) || namSorFun(); // What: Numeric Compare Return. Why: The caller needs the actual final ordering, flipped for a descending sort, falling back to name on an exact tie. How: This negates priCmpNum when reversed, then falls back to namSorFun() only when the numeric comparison itself was exactly 0.


	};

	// #endregion Comparison Helpers



	switch ( fieNamStr ) { // What: Field Switch. Why: Each sortable field has its own distinct comparison rule, keyed by name. How: This dispatches to one of the branches below, falling back to a plain name comparison for any unrecognized field.


		case 'name': return revSorBoo ? -namSorFun() : namSorFun(); // What: Name Case Return. Why: Sorting by name itself is just the plain comparison, optionally flipped. How: This negates namSorFun()'s result when revSorBoo is true.

		case 'type': { // What: Type Case Block. Why: Type has no N/A concept at all, unlike most other fields, so it skips straight to a real comparison. How: This compares the two rows' own type strings, flips for descending, and falls back to name on a tie.


			const priCmpNum = rowOneObj.typStr!.localeCompare( rowTwoObj.typStr! ); // What: Primary Compare Number. Why: This is the actual field comparison this case exists to perform. How: This calls String.localeCompare between the two rows' own type fields. // What: Non-Null Note. Why: This case has no N/A handling, so it expects every row to carry a type. How: The ! tells TypeScript both types are set here.



			return ( revSorBoo ? -priCmpNum : priCmpNum ) || namSorFun(); // What: Type Case Return. Why: The caller needs the actual final ordering, flipped for a descending sort, falling back to name on an exact tie. How: This negates priCmpNum when reversed, then falls back to namSorFun() only on an exact tie.


		}

		case 'group': { // What: Group Case Block. Why: Group can be genuinely N/A for a row with no meaningful single group. How: This defers to dirNulFun first, then compares the two rows' own group strings.


			const notAvaNum = dirNulFun( rowOneObj.groStr, rowTwoObj.groStr ); // What: Not Available Number. Why: A real result from dirNulFun already fully answers this comparison. How: This calls dirNulFun and checks its result before doing any real comparison.


			if ( notAvaNum != null ) return notAvaNum; // What: Not Available Check. Why: An N/A result from dirNulFun already fully answers this comparison. How: This returns that result directly instead of falling through.



			const priCmpNum = rowOneObj.groStr!.localeCompare( rowTwoObj.groStr! ); // What: Primary Compare Number. Why: Both sides are confirmed real strings at this point. How: This calls String.localeCompare between the two rows' own group fields. // What: Non-Null Note. Why: dirNulFun already returned for any row missing its group. How: The ! tells TypeScript both groups are set here.



			return ( revSorBoo ? -priCmpNum : priCmpNum ) || namSorFun(); // What: Group Case Return. Why: The caller needs the actual final ordering, flipped for a descending sort, falling back to name on an exact tie. How: This negates priCmpNum when reversed, then falls back to namSorFun() only on an exact tie.


		}

		case 'count': { // What: Count Case Block. Why: Count has no N/A concept, so a missing count simply reads as 0. How: This compares the two rows' own count fields directly.


			const priCmpNum = ( rowOneObj.couNum ?? 0 ) - ( rowTwoObj.couNum ?? 0 ); // What: Primary Compare Number. Why: This is the actual field comparison this case exists to perform. How: This subtracts rowTwoObj.couNum from rowOneObj.couNum, reading a missing count as 0, the same value a null count always gave the subtraction.



			return ( revSorBoo ? -priCmpNum : priCmpNum ) || namSorFun(); // What: Count Case Return. Why: The caller needs the actual final ordering, flipped for a descending sort, falling back to name on an exact tie. How: This negates priCmpNum when reversed, then falls back to namSorFun() only on an exact tie.


		}

		case 'date': { // What: Date Case Block. Why: Date can be genuinely N/A for a reminder with no next occurrence at all. How: This defers to dirNulFun first, then compares the two rows' own date fields.


			const notAvaNum = dirNulFun( rowOneObj.datNum, rowTwoObj.datNum ); // What: Not Available Number. Why: A real result from dirNulFun already fully answers this comparison. How: This calls dirNulFun and checks its result before doing any real comparison.


			if ( notAvaNum != null ) return notAvaNum; // What: Not Available Check. Why: An N/A result from dirNulFun already fully answers this comparison. How: This returns that result directly instead of falling through.



			const priCmpNum = rowOneObj.datNum! - rowTwoObj.datNum!; // What: Primary Compare Number. Why: Both sides are confirmed real timestamps at this point. How: This subtracts rowTwoObj.datNum from rowOneObj.datNum. // What: Non-Null Note. Why: dirNulFun already returned for any row missing its date. How: The ! tells TypeScript both dates are set here.



			return ( revSorBoo ? -priCmpNum : priCmpNum ) || namSorFun(); // What: Date Case Return. Why: The caller needs the actual final ordering, flipped for a descending sort, falling back to name on an exact tie. How: This negates priCmpNum when reversed, then falls back to namSorFun() only on an exact tie.


		}

		case 'range': return numLasFun( rowOneObj.ranNum, rowTwoObj.ranNum ); // What: Range Case Return. Why: A row with no range value sorts last in either direction. How: This defers entirely to numLasFun.

		case 'odds': return numLasFun( rowOneObj.oddNum, rowTwoObj.oddNum ); // What: Odds Case Return. Why: A row with no odds value sorts last in either direction. How: This defers entirely to numLasFun.

		case 'boost': return numLasFun( rowOneObj.booNum, rowTwoObj.booNum ); // What: Boost Case Return. Why: A row with no boost value sorts last in either direction. How: This defers entirely to numLasFun.

		case 'active': { // What: Active Case Block. Why: actBoo can be genuinely N/A for a row with no single meaningful active state. How: This defers to dirNulFun first, then compares the two rows' own boolean actBoo fields.


			const notAvaNum = dirNulFun( rowOneObj.actBoo, rowTwoObj.actBoo ); // What: Not Available Number. Why: A real result from dirNulFun already fully answers this comparison. How: This calls dirNulFun and checks its result before doing any real comparison.


			if ( notAvaNum != null ) return notAvaNum; // What: Not Available Check. Why: An N/A result from dirNulFun already fully answers this comparison. How: This returns that result directly instead of falling through.



			if ( rowOneObj.actBoo !== rowTwoObj.actBoo ) { // What: Active Difference Check. Why: TypeScript doesn't allow subtracting booleans, so an unequal pair needs its own explicit comparison. How: This picks -1/1 based on which row is active, then flips it for a descending sort.


				const priCmpNum = rowOneObj.actBoo ? -1 : 1; // What: Primary Compare Number. Why: An active row should sort before an inactive one, ascending. How: This picks -1 when rowOneObj is the active one, 1 otherwise.



				return revSorBoo ? -priCmpNum : priCmpNum; // What: Active Case Return. Why: The caller needs the actual final ordering, flipped for a descending sort. How: This negates priCmpNum when reversed.


			}



			return namSorFun(); // What: Active Tie Return. Why: Two rows with the same active state have nothing else to compare by for this field. How: This falls back to the plain name tie-break.


		}

		default: return namSorFun(); // What: Default Case Return. Why: An unrecognized field has no dedicated rule, so name is a safe universal fallback. How: This returns the plain name comparison.


	}


}

// #endregion sorEntFun

// #endregion Helpers



// #region Exports

export { DEF_SOR_STR, freEdiFun, SOR_SHA_OBJ, sorEntFun, type SorRowTyp }; // What: Named Exports. Why: These are the default sort key, the list sorting helpers, the shared sort options, and the sort row's type. How: This exports DEF_SOR_STR, sorEntFun, freEdiFun, SOR_SHA_OBJ, and the sort row type by name.

// #endregion Exports


