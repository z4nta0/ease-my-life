


// #region Imports

import { PIC_NAM_OBJ } from '../core/pickers.ts';    // What: Pickers Namespace Object. Why: An ease-mode item is stamped with its picker's average drift band, and an ease-down item starts at the shared full-charge ceiling when its picker has no threshold of its own. How: This supplies the ease modes' drift-band and charge-threshold defaults. It also checks which kind a mode is.
import { ranIdeFun   } from '../utils/random-id.ts'; // What: Random Identifier Function. Why: A new item with no ID of its own needs a fresh one. How: This mints an 'it_' ID.
import { uniNamFun   } from '../utils/format.ts';    // What: Unique Name Function. Why: Two items in the same picker can't share a name. How: This de-duplicates the new item's name against its siblings.


import type { IteRcdTyp } from '../core/data-model.ts'; // What: Item Record Type. Why: Both functions build or reset item fields. How: This types the new item, the sibling items, and the item fields a mode change resets.
import type { PicRcdTyp } from '../core/data-model.ts'; // What: Picker Record Type. Why: A new item takes its owning picker's mode and threshold. How: This types curPicObj.

// #endregion Imports



/**
 * new-item.ts = New Item
 *
 * @summary
 * Item defaults by picker type. buiIteFun builds a brand-new item with the
 * defaults its picker's type calls for, without adding it anywhere. modDefFun
 * gives the fields every item resets to when its picker changes type.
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

const NEW_ITE_STR = 'New item'; // What: New Item String. Why: Every new item, however it's made, starts from this one name. How: This is the name a new item takes before the user types one.

// #endregion Constants



// #region Helpers

// #region buiIteFun

/**
 * buiIteFun = Build Item Function
 *
 * @summary
 * Builds one brand-new item for curPicObj's own pool. Ease Down items start
 * fully charged (value at threshold) and join the fairness rotation at the
 * average weight of existing items (excluding the weight-0 active item, so a
 * fresh streak's own zero can't drag the newcomer down), rounded and floored
 * at 1 so it's never a second weight-0; with no peers yet, weight defaults to
 * 1. An ease-mode item is also stamped with this picker's own current average
 * drift band (see PIC_NAM_OBJ.aveEasFun). The name is de-duplicated against
 * the picker's other items.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPicObj - Current Picker Object: The picker gaining the item,
 *                    read for its ID, mode, and threshold, or just its ID
 *                    when the picker is gone.
 * @param sibIteArr - Sibling Item Array: The picker's existing items.
 * @param newNamStr - New Name String: The item's name.
 * @param optIdeStr - Optional Identifier String: An ID to use instead of
 *                    minting a random one.
 *
 * @returns The new item, in state.items' own shape.
 * @see {@link newIteObj}
 *
 * @example
 * ```ts
 * buiIteFun(curPicObj, sibIteArr, 'New item') // => newIteObj
 * ```
 *
*/

function buiIteFun ( curPicObj : Pick< PicRcdTyp, 'id' > & Partial< PicRcdTyp >, sibIteArr : IteRcdTyp[], newNamStr : string, optIdeStr? : string ) : IteRcdTyp {


	const isaDowBoo = curPicObj && curPicObj.mode === 'ease-down';                                     // What: Is-A Down Boolean. Why: Only Ease Down needs the special charged-value/fairness-weight treatment below. How: This is true only when curPicObj exists and its own mode is 'ease-down'.
	const isaEasBoo = curPicObj && PIC_NAM_OBJ.isaEasFun( curPicObj.mode );     // What: Is-An Ease Boolean. Why: Both ease modes need their own drift-band fields stamped below. How: This is true when curPicObj's own mode is either ease-up or ease-down.

	let weiValNum = 1; // What: Weight Value Number. Why: Every non-ease-down item just uses the plain default weight; only ease-down overrides it below. How: This starts at 1.
	let iniValNum = 0; // What: Initial Value Number. Why: Every non-ease-down item just uses the plain default value; only ease-down overrides it below. How: This starts at 0.


	if ( isaDowBoo ) { // What: Ease-Down Defaults Guard. Why: Only ease-down needs its own charged value and fairness-averaged weight computed. How: This overwrites iniValNum/weiValNum with the ease-down-specific computation below.


		iniValNum = PIC_NAM_OBJ.thrValFun( curPicObj.threshold ); // What: Charged Value Set. Why: A new ease-down item starts fully charged, same as every other item in that mode. How: This reads curPicObj's own threshold, defaulting to PIC_NAM_OBJ.THR_VAL_NUM.


		const peeWeiArr = sibIteArr.map( ( curIteObj ) => curIteObj.weight ?? PIC_NAM_OBJ.DEF_WEI_NUM ).filter( ( curWeiNum ) => curWeiNum > 0 ); // What: Peer Weight Array. Why: The average below must exclude the weight-0 active item, so a fresh streak's own zero can't drag the newcomer down. How: This maps sibIteArr to its own weights (defaulting to DEF_WEI_NUM), then drops any that are 0 or below.


		weiValNum = peeWeiArr.length // What: Fairness Weight Average. Why: A brand-new item should join the rotation at roughly its peers' own average standing, not always at 1. How: This averages peeWeiArr, rounds, and floors at 1, else falls back to 1 when there are no peers yet.
			? Math.max( 1, Math.round( peeWeiArr.reduce( ( sumValNum, curValNum ) => sumValNum + curValNum, 0 ) / peeWeiArr.length ) ) // What: Peer Average Branch. Why: Existing peers give a fair starting weight. How: This averages the peers' weights, rounded and floored at 1.
			: 1; // What: No Peers Branch. Why: A first item has no peers to average. How: This starts it at weight 1.


	}



	const newIteObj : IteRcdTyp = { // What: New Item Object. Why: This is the actual item being added, in state.items' own shape. How: This bundles an ID, a never-picked item's starting fields, the de-duplicated name, pickerId, the resolved weight and value, and (for ease modes) a fresh drift band.


		id         : optIdeStr || ranIdeFun( 'it_' ),                                          // What: ID. Why: Every item needs a stable ID. How: This uses optIdeStr when given, else mints a random 'it_' ID.
		lastPicked : null,                                                                     // What: Last Picked. Why: A brand-new item has never been picked. How: This is null.
		name       : uniNamFun( newNamStr, sibIteArr.map( ( curIteObj ) => curIteObj.name ) ), // What: Name. Why: Two items in the same picker can't share a name. How: This de-duplicates newNamStr against every sibling item's own name via uniNamFun.
		pickerId   : curPicObj.id,                                                             // What: Picker ID. Why: Every item belongs to exactly one picker. How: This is curPicObj's own ID.
		picks      : 0,                                                                        // What: Picks. Why: A brand-new item has never been picked. How: This is 0.
		vacation   : false,                                                                    // What: Vacation. Why: A brand-new item starts active. How: This is false.
		value      : iniValNum,                                                                // What: Value. Why: Ease Down items start fully charged while every other mode starts empty. How: This is iniValNum, resolved above.
		weight     : weiValNum,                                                                // What: Weight. Why: Ease Down items join at their peers' average weight while every other mode starts at 1. How: This is weiValNum, resolved above.

		...( isaEasBoo ? PIC_NAM_OBJ.aveEasFun( sibIteArr, curPicObj.id ) : {} ) // What: Drift Band Spread. Why: An ease-mode item needs its own drift band stamped at creation, matching this picker's current average. How: This spreads PIC_NAM_OBJ.aveEasFun's easeMin/easeMax only when isaEasBoo is true.


	};



	return newIteObj; // What: New Item Return. Why: The built item is this function's result. How: This returns newIteObj.


}

// #endregion buiIteFun



// #region modDefFun

/**
 * modDefFun = Mode Defaults Function
 *
 * @summary
 * The fresh item fields a picker's items reset to when the picker switches to
 * newModStr. An item's weight, value, and drift band from the old type have no
 * meaningful translation to a new one (a Weighted item's weight means nothing
 * as an Ease Up drift band), so a type change resets them rather than trying
 * to carry them over: Ease Down items start fully charged at the threshold,
 * Ease Up items start uncharged, both with the default drift band, and every
 * other type only resets weight and value.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param newModStr - New Mode String: The type the picker is switching to.
 * @param thrValNum - Threshold Value Number: The picker's threshold, an Ease
 *                    Down item's starting charge.
 *
 * @returns The item fields to merge onto each of the picker's items.
 *
 * @example
 * ```ts
 * modDefFun('ease-up', 100) // => { easeMax, easeMin, value, weight }
 * ```
 *
*/

function modDefFun ( newModStr : string, thrValNum : number ) : Partial< IteRcdTyp > {


	if ( newModStr === 'ease-down' ) return { easeMax : PIC_NAM_OBJ.DEF_EAS_OBJ.easeMax, easeMin : PIC_NAM_OBJ.DEF_EAS_OBJ.easeMin, value : thrValNum, weight : 1 }; // What: Ease Down Defaults Guard. Why: Ease Down items start fully charged. How: This returns the default drift band with value at the threshold.



	if ( newModStr === 'ease-up' ) return { easeMax : PIC_NAM_OBJ.DEF_EAS_OBJ.easeMax, easeMin : PIC_NAM_OBJ.DEF_EAS_OBJ.easeMin, value : 0, weight : 1 }; // What: Ease Up Defaults Guard. Why: Ease Up items start uncharged. How: This returns the default drift band with value 0.



	return { value : 0, weight : 1 }; // What: Plain Defaults Return. Why: Every other type only uses weight and value. How: This resets both to their starting values.


}

// #endregion modDefFun

// #endregion Helpers



// #region Exports

export { buiIteFun, modDefFun, NEW_ITE_STR }; // What: Named Exports. Why: Item building, the default item name, and the type-change reset are exported together. How: This exports buiIteFun and modDefFun by name.

// #endregion Exports


