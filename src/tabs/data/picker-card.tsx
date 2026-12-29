


// #region Imports

import cssModObj from './picker-card.module.css'; // What: CSS Module Object. Why: The picker card's own styles live in its module. How: Each className reads its hashed class from here.
import React     from 'react';                    // What: React. Why: PicCarCom's props use React's own ref and setter types, and its items render in a fragment. How: This is used directly (React.Fragment, for one).


import { annStaFun   } from '../../ui/announce.ts';      // What: Announce Status Function. Why: A saved or deleted item needs to tell screen reader users the result. How: This is called once the item saves or deletes.
import { CAD_NAM_OBJ } from '../../core/cadence.ts';     // What: Cadence Namespace Object. Why: An ease item's closed row names its day band's unit. How: This supplies the unit word for that band.
import { canRowFun   } from './row-close.ts';            // What: Cancel Row Function. Why: A row's cancel runs the same steps in every list. How: This is called with the row's draft, refs, and setters.
import { CatHeaCom   } from './section-parts.tsx';       // What: Category Header Component. Why: Every Data tab section opens with the same header shape. How: This is rendered as the card's header.
import { CatTogCom   } from './section-parts.tsx';       // What: Category Toggle Component. Why: Each nested disclosure needs its own toggle. How: This is rendered above the Controls and Items bodies.
import { cloOpeFun   } from './row-close.ts';            // What: Close Open Function. Why: A row closes the same guarded way in every list. How: This is called with the row's ID and the open row setter.
import { ColDisCom   } from '../../ui/collapse.tsx';     // What: Collapse Disclosure Component. Why: The card, its Controls and Items disclosures, and each item row share the same collapse-height animation. How: This wraps each of those bodies, deferring its mount until it opens.
import { conKeyFun   } from '../../state/store.ts';      // What: Controls Key Function. Why: The Controls disclosure's saved collapse key is minted in one place. How: This is called with a picker ID to build that picker's Controls key.
import { DEF_SOR_STR } from './list-sorting.ts';         // What: Default Sort String. Why: A list with no saved sort choice starts in name order. How: This is the sort key every Data tab list falls back to.
import { EntEdiCom   } from '../../ui/entry-editor.tsx'; // What: Entry Editor Component. Why: A picker's own item editor must stay an exact copy of Today's. How: This is aliased to IteEdiCom and rendered once per open item row.
import { finRowFun   } from './row-close.ts';            // What: Finish Row Function. Why: A row's close work runs the same steps in every list. How: This is called with the work to run once the row has collapsed.
import { firTarFun   } from '../../ui/focus-handoff.ts'; // What: First Target Function. Why: A deleted item row must name its first focus choice and its fallbacks as one lookup. How: This is called in the item editor's delete handler.
import { freEdiFun   } from './list-sorting.ts';         // What: Freeze Edited Function. Why: An item mid-edit must not visually jump position if its own sort key changes underneath it. How: This is called once per card, given the sorted items and the shared frozen index.
import { IcoSvgCom   } from '../../ui/icon.tsx';         // What: Icon SVG Component. Why: The vacation toggle needs a recognizable glyph. How: This is rendered inside the toggle.
import { InfTipCom   } from '../../ui/info-tip.tsx';     // What: Info Tip Component. Why: A truncated mode or group label still needs to show its full text on demand. How: This wraps those two labels.
import { iteKeyFun   } from '../../state/store.ts';      // What: Items Key Function. Why: The Items disclosure's saved collapse key is minted in one place. How: This is called with a picker ID to build that picker's Items key.
import { PIC_NAM_OBJ } from '../../core/pickers.ts';     // What: Pickers Namespace Object. Why: An ease-mode picker's item list needs the same fallback ease-band math the picking engine uses. How: This is called for the ease band and its day conversion.
import { PicConCom   } from './picker-controls.tsx';     // What: Picker Controls Component. Why: Each picker card's Controls disclosure needs its own how-it-picks and when-it-runs body. How: This is rendered inside the Controls disclosure.
import { RowAddCom   } from './section-parts.tsx';       // What: Row Add Component. Why: Every list opens with the same add row. How: This is rendered above the item list.
import { RowHeaCom   } from './section-parts.tsx';       // What: Row Header Component. Why: Each item row's header swaps between a live name input and a toggle button. How: This is rendered once per item.
import { SED_NAM_OBJ } from '../../state/seed.ts';       // What: Seed Namespace Object. Why: The header's mode label and the Controls summary come from the shared mode catalog. How: This is read (MOD_DEF_OBJ) for those two texts.
import { SOR_SHA_OBJ } from './list-sorting.ts';         // What: Sort Shared Object. Why: The shared name and active sort options are declared once. How: This is spread into the picker item sort options.
import { sorEntFun   } from './list-sorting.ts';         // What: Sort Entries Function. Why: Items share the app's own sort-key vocabulary. How: This is called once per comparison inside the item sort.
import { SorSelCom   } from './sort-select.tsx';         // What: Sort Select Component. Why: The item list needs the same sort control as every sortable list in this tab. How: This is rendered once a card has more than one item.
import { UnmWatCom   } from './unmount-watcher.ts';      // What: Unmount Watcher Component. Why: An open row that disappears some other way than its own chevron or "Save" still keeps its edits. How: This is rendered inside the open row's editor.


import type { ActStoTyp } from '../../state/store.ts';      // What: Action Store Type. Why: The card changes state through the store's actions. How: This types its actStoObj.
import type { ConRcdTyp } from '../../core/data-model.ts';  // What: Conditional Record Type. Why: The controls read the full conditional list. How: This types its conIteArr.
import type { FocTarTyp } from '../../ui/focus-handoff.ts'; // What: Focus Target Type. Why: A focus request names its target control. How: This types its reqFocFun.
import type { IteRcdTyp } from '../../core/data-model.ts';  // What: Item Record Type. Why: The card's item lists and sort entries read items. How: This types its items.
import type { PicForTyp } from '../../core/data-model.ts';  // What: Picker Form Type. Why: The draft picker is created from a complete picker form. How: This types its patNewFun and savNewFun.
import type { PicRcdTyp } from '../../core/data-model.ts';  // What: Picker Record Type. Why: The card renders one picker. How: This types its picCurObj.
import type { SorRowTyp } from './list-sorting.ts';         // What: Sort Row Type. Why: Items are sorted as comparable rows. How: This types each item's entry.
import type { StaAppTyp } from '../../core/data-model.ts';  // What: State App Type. Why: The card reads the current app state. How: This types its staAppObj.
import type { TrgMapTyp } from '../../ui/focus-handoff.ts'; // What: Trigger Map Type. Why: Each control a row or disclosure closes from is found again by key. How: This types its trgMapObj.

// #endregion Imports



/**
 * picker-card.tsx = Picker Card
 *
 * @summary
 * One picker's card on the Data tab: its header with the mode, group, and
 * active toggle, and the Controls and Items disclosures under it. The
 * header's toggle, the item rows' collapse, and an item's edit, save, and
 * delete all reach the Data tab's state through the props the tab passes
 * in, so the tab keeps every hook and this file renders one card. Its
 * layout is the same at every width, except that at 500px wide and below the
 * mode and group tags stack in place and the active toggle drops below them,
 * per this file's own module.
 *
 * Sections:
 *  - Helpers
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region pisOptFun

/**
 * pisOptFun = Picker-Item-Sort Options Function
 *
 * @summary
 * Builds the sort options for one picker's own item list, which vary by
 * mode: a picker's items have no per-item Type (every item in one
 * picker's pool is the same kind), so ease/weighted/dynamic modes get a
 * mode-specific numeric field (reusing the generic `count` comparator
 * field) in its place instead: charge for ease-up/ease-down, weight for
 * weighted/dynamic. Ease modes also get Range, the item's own
 * soonest-to-latest day band collapsed to its near end, labeled
 * "Soonest" for ease-up and "Shortest" for ease-down to match the
 * wording already used for that same value elsewhere. Dynamic also gets
 * Boost, the same `value` field ease modes reuse for charge, here
 * meaning the item's current weight bonus instead. Truly Random has
 * none of these, only Name/Active.
 *
 * Every option it builds shares this exact shape; none of them repeat
 * these same fields' own boilerplate comments (see the "Repeated-shape
 * object literals" comment exception in CLAUDE.md). Each row's or push
 * call's own comment instead just names which specific options it adds.
 *
 * - `keyStr` (String): Key String is the option's sort key, which the select
 *   hands back when it is chosen and sorEntFun reads as a field and a
 *   direction.
 *
 * - `labStr` (String): Label String is the option's own visible menu
 *   text, rendered by SorSelCom as the option's own text content.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param picModStr - Picker Mode String: The picker's own current mode key.
 *
 * @returns An array of { keyStr, labStr } sort options for that mode.
 * @see {@link sorOptArr}
 *
 * @example
 * ```ts
 * pisOptFun(picModStr) // => array of { keyStr, labStr } sort options
 * ```
 *
*/

function pisOptFun ( picModStr : string ) : { keyStr : string, labStr : string }[] {


	const sorOptArr = [ ...SOR_SHA_OBJ.namArr ]; // What: Sort Options Array. Why: Every mode shares at least the Name sort. How: This starts with the 2 Name entries every mode gets, then more are pushed below depending on picModStr.


	if ( picModStr === 'ease-up' || picModStr === 'ease-down' ) { // What: Ease Modes Branch. Why: Ease modes sort by charge and by their own soonest/shortest band. How: This pushes the Charge and Range options.


		const ranLabStr = picModStr === 'ease-down' ? 'Shortest' : 'Soonest'; // What: Range Label String. Why: The Range sort's own label reads differently for ease-up vs ease-down, matching the item editor's own "Soonest"/"Shortest" wording. How: This picks 'Shortest' for ease-down, 'Soonest' otherwise.


		sorOptArr.push( { keyStr : 'count-asc', labStr : 'Charge (Low to High)' }, { keyStr : 'count-desc', labStr : 'Charge (High to Low)' } ); // What: Charge Options Push. Why: Ease modes reuse the generic count field to mean charge. How: This appends both charge sort directions.

		sorOptArr.push( { // What: Range Options Push. Why: Ease modes also expose their own soonest/latest band as a sortable Range value. How: This appends both range sort directions, labeled per ranLabStr.


			keyStr : 'range-asc',
			labStr : `${ ranLabStr } (Low to High)`


		}, { // What: Descending Range Option. Why: The sort also runs high to low. How: This adds the second option object.


			keyStr : 'range-desc',
			labStr : `${ ranLabStr } (High to Low)`


		} );


	}

	else if ( picModStr === 'weighted' || picModStr === 'dynamic' ) { // What: Weighted Modes Branch. Why: Weighted and dynamic modes sort by weight, and dynamic also by boost. How: This pushes the Weight options, plus Boost for dynamic.


		sorOptArr.push( { keyStr : 'count-asc', labStr : 'Weight (Low to High)' }, { keyStr : 'count-desc', labStr : 'Weight (High to Low)' } ); // What: Weight Options Push. Why: Weighted/dynamic modes reuse the generic count field to mean weight. How: This appends both weight sort directions.


		if ( picModStr === 'dynamic' ) sorOptArr.push( { keyStr : 'boost-asc', labStr : 'Boost (Low to High)' }, { keyStr : 'boost-desc', labStr : 'Boost (High to Low)' } ); // What: Boost Options Guard. Why: Only dynamic (not plain weighted) has a meaningful boost value. How: This appends both boost sort directions only when picModStr is 'dynamic'.


	}



	sorOptArr.push( ...SOR_SHA_OBJ.actArr ); // What: Active Options Push. Why: Every mode has a meaningful active/inactive state. How: This appends both active sort directions, common to every mode.



	return sorOptArr; // What: Options Array Return. Why: The caller needs the full, mode-specific option list. How: This returns the same array built and pushed to above.


}

// #endregion pisOptFun

// #endregion Helpers



// #region Components

type PkcProTyp = { actStoObj : ActStoTyp, buiOpeFun : ( picDatObj : Pick< PicRcdTyp, 'id' > & Partial< PicRcdTyp >, sibIteArr : IteRcdTyp[] ) => void, canNewFun : () => void, cloIteFun : () => void, colMapObj : Record< string, boolean >, conIteArr : ConRcdTyp[], delPicFun : ( picIdeStr : string ) => void, detAddBoo : boolean, detConBoo : boolean, detIteBoo : boolean, detPicBoo : boolean, draActObj : Pick< ActStoTyp, 'delIteFun' | 'renIteFun' | 'setWeiFun' | 'togVacFun' | 'updIteFun' >, draCarRef : React.RefObject< HTMLElement | null >, draIteArr : IteRcdTyp[], draIteBoo : boolean, draIteObj : IteRcdTyp | null, entIndNum : number, exiGroArr : string[], focInpRef : React.RefObject< HTMLInputElement | null >, froIndRef : React.RefObject< { ideStr : string, indNum : number } | null >, hanDraRef : React.RefObject< IteRcdTyp | null >, hetConBoo : boolean, hetIteBoo : boolean, hetPicBoo : boolean, hetRowBoo : boolean, insIteStr : string | null, isaDraBoo : boolean, keeIteFun : () => void, newIteObj : IteRcdTyp | null, newIteRef : React.RefObject< string | null >, opeIteStr : string | null, opeRowRef : React.RefObject< HTMLDivElement | null >, patDraFun : ( patRcdObj : Partial< IteRcdTyp > ) => void, patNewFun : ( patPicObj : Partial< PicForTyp > ) => void, picCurObj : PicRcdTyp & { includeInDaily? : boolean }, reqFocFun : ( focTarAny : FocTarTyp ) => void, rmvHeiNum : number, rmvPicStr : string | null, savNewFun : ( picArgObj : PicForTyp, filAllBoo : boolean ) => void, setDraIteArr : React.Dispatch< React.SetStateAction< IteRcdTyp[] > >, setDraIteBoo : React.Dispatch< React.SetStateAction< boolean > >, setInsIteStr : React.Dispatch< React.SetStateAction< string | null > >, setNewIteObj : React.Dispatch< React.SetStateAction< IteRcdTyp | null > >, setOpeIteStr : React.Dispatch< React.SetStateAction< string | null > >, setPenAutBoo : React.Dispatch< React.SetStateAction< boolean > >, setRmvPicStr : React.Dispatch< React.SetStateAction< string | null > >, staAppObj : StaAppTyp, togSecFun : ( secIdeStr : string ) => void, trgMapObj : TrgMapTyp, tutProBoo : boolean }; // What: Picker-Card-Component Props Type. Why: One picker card reads the app state, the tab's draft and item-editing state, and the handlers that change them, none of which it owns. How: This types PicCarCom's props, each field a value, ref, setter, or handler the Data tab passes down.

// #region PicCarCom

/**
 * PicCarCom = Picker Card Component
 *
 * @summary
 * Renders one picker's card on the Data tab, a stored picker or the
 * in-progress draft: the header, then the Controls disclosure and the
 * Items disclosure with its add row, sort control, and item rows. It works
 * out its own item list, sort order, and open-item checks from the props,
 * and hands every change back through the tab's setters and actions.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj    - Action Store Object: {@link actStoObj}
 * @param props.buiOpeFun    - Build Open Function: {@link buiOpeFun}
 * @param props.canNewFun    - Cancel New Function: {@link canNewFun}
 * @param props.cloIteFun    - Close Item Function: {@link cloIteFun}
 * @param props.colMapObj    - Collapsed Map Object: {@link colMapObj}
 * @param props.conIteArr    - Conditional Item Array: {@link conIteArr}
 * @param props.delPicFun    - Delete Picker Function: {@link delPicFun}
 * @param props.detAddBoo    - Disable-Edit-Tour Add Boolean: {@link detAddBoo}
 * @param props.detConBoo    - Disable-Edit-Tour Control Boolean: {@link
 *                             detConBoo}
 * @param props.detIteBoo    - Disable-Edit-Tour Items Boolean: {@link
 *                             detIteBoo}
 * @param props.detPicBoo    - Disable-Edit-Tour Picker Boolean: {@link
 *                             detPicBoo}
 * @param props.draActObj    - Draft Actions Object: {@link draActObj}
 * @param props.draCarRef    - Draft Card Reference: {@link draCarRef}
 * @param props.draIteArr    - Draft Item Array: {@link draIteArr}
 * @param props.draIteBoo    - Draft Items Boolean: {@link draIteBoo}
 * @param props.draIteObj    - Draft Item Object: {@link draIteObj}
 * @param props.entIndNum    - Entry Index Number: The card's position in the
 *                             list, which staggers its entrance.
 * @param props.exiGroArr    - Existing Group Array: {@link exiGroArr}
 * @param props.focInpRef    - Focused Input Reference: {@link focInpRef}
 * @param props.froIndRef    - Frozen Index Reference: {@link froIndRef}
 * @param props.hanDraRef    - Handled Draft Reference: {@link hanDraRef}
 * @param props.hetConBoo    - Highlight-Edit-Tour Control Boolean: {@link
 *                             hetConBoo}
 * @param props.hetIteBoo    - Highlight-Edit-Tour Items Boolean: {@link
 *                             hetIteBoo}
 * @param props.hetPicBoo    - Highlight-Edit-Tour Picker Boolean: {@link
 *                             hetPicBoo}
 * @param props.hetRowBoo    - Highlight-Edit-Tour Row Boolean: {@link
 *                             hetRowBoo}
 * @param props.insIteStr    - Insert Item String: {@link insIteStr}
 * @param props.isaDraBoo    - Is-A Draft Boolean: True when this card is the
 *                             unsaved draft picker.
 * @param props.keeIteFun    - Keep Item Function: {@link keeIteFun}
 * @param props.newIteObj    - New Item Object: {@link newIteObj}
 * @param props.newIteRef    - New Item Reference: {@link newIteRef}
 * @param props.opeIteStr    - Open Item String: {@link opeIteStr}
 * @param props.opeRowRef    - Open Row Reference: {@link opeRowRef}
 * @param props.patDraFun    - Patch Draft Function: {@link patDraFun}
 * @param props.patNewFun    - Patch New Function: {@link patNewFun}
 * @param props.picCurObj    - Picker Current Object: {@link picCurObj}
 * @param props.reqFocFun    - Request Focus Function: {@link reqFocFun}
 * @param props.rmvHeiNum    - Removing Height Number: {@link rmvHeiNum}
 * @param props.rmvPicStr    - Removing Picker String: {@link rmvPicStr}
 * @param props.savNewFun    - Save New Function: {@link savNewFun}
 * @param props.setDraIteArr - Set Draft Item Array: {@link setDraIteArr}
 * @param props.setDraIteBoo - Set Draft Items Boolean: {@link setDraIteBoo}
 * @param props.setInsIteStr - Set Insert Item String: {@link setInsIteStr}
 * @param props.setNewIteObj - Set New Item Object: {@link setNewIteObj}
 * @param props.setOpeIteStr - Set Open Item String: {@link setOpeIteStr}
 * @param props.setPenAutBoo - Set Pending Auto Boolean: {@link setPenAutBoo}
 * @param props.setRmvPicStr - Set Removing Picker String: {@link setRmvPicStr}
 * @param props.staAppObj    - State App Object: {@link staAppObj}
 * @param props.togSecFun    - Toggle Section Function: {@link togSecFun}
 * @param props.trgMapObj    - Trigger Map Object: {@link trgMapObj}
 * @param props.tutProBoo    - Tutorial Progress Boolean: {@link tutProBoo}
 *
 * @returns The picker's card, one `section` holding its header and both
 *          disclosures.
 *
 * @example
 * ```tsx
 * PicCarCom({ actStoObj, buiOpeFun, canNewFun, ... }) // => <PicCarCom />
 * ```
 *
*/

function PicCarCom ( { actStoObj, buiOpeFun, canNewFun, cloIteFun, colMapObj, conIteArr, delPicFun, detAddBoo, detConBoo, detIteBoo, detPicBoo, draActObj, draCarRef, draIteArr, draIteBoo, draIteObj, entIndNum, exiGroArr, focInpRef, froIndRef, hanDraRef, hetConBoo, hetIteBoo, hetPicBoo, hetRowBoo, insIteStr, isaDraBoo, keeIteFun, newIteObj, newIteRef, opeIteStr, opeRowRef, patDraFun, patNewFun, picCurObj, reqFocFun, rmvHeiNum, rmvPicStr, savNewFun, setDraIteArr, setDraIteBoo, setInsIteStr, setNewIteObj, setOpeIteStr, setPenAutBoo, setRmvPicStr, staAppObj, togSecFun, trgMapObj, tutProBoo } : PkcProTyp ) : React.JSX.Element {


	const IteEdiCom = EntEdiCom; // What: Item Editor Component. Why: This scopes EntEdiCom under a name matching this file's own component-naming convention, without renaming the actual import. How: This is reused so Today and Data stay exact copies, same pattern as the Reminders editor.



	// #region Card Values

	const stoIteArr = isaDraBoo ? draIteArr : staAppObj.items.filter( ( iteCurObj ) => iteCurObj.pickerId === picCurObj.id ); // What: Stored Item Array. Why: This picker's own kept items are the base of its list. How: This is the draft's own local items for the draft card, else the whole app's items filtered down to this picker's own.
	const picIteArr = newIteObj && newIteObj.pickerId === picCurObj.id ? [ ...stoIteArr, newIteObj ] : stoIteArr;             // What: Picker Item Array. Why: This card's own header count and Items section both need this picker's own items, including a new item still being drafted. How: This adds the local new item to stoIteArr when it belongs to this picker.
	const eliCouNum = picIteArr.filter( ( iteCurObj ) => !iteCurObj.vacation ).length;                                        // What: Eligible Count Number. Why: The header's own count reads as "N of M", N being how many are actually eligible. How: This counts every item that isn't on vacation.
	const allVacBoo = picIteArr.length > 0 && picIteArr.every( ( iteCurObj ) => iteCurObj.vacation );                         // What: All Vacation Boolean. Why: A card whose every item is on vacation gets its own visual "inactive" treatment. How: This is true only when there's at least one item and every one of them is on vacation.
	const secOpeBoo = isaDraBoo || colMapObj[ picCurObj.id ] === false;                                                       // What: Section Open Boolean. Why: A draft is always expanded (its header toggle is disabled, see the header button's disabled prop below); an existing picker reads its own persisted state. How: This is true for a draft, or when the persisted entry is explicitly false.
	const isaEasBoo = picCurObj.mode === 'ease-up' || picCurObj.mode === 'ease-down';                                         // What: Is-An Ease Boolean. Why: The item sort entries and the meta text per item both depend on this. How: This is true whenever picCurObj.mode is 'ease-up' or 'ease-down'.
	const useWeiBoo = picCurObj.mode === 'weighted' || picCurObj.mode === 'dynamic';                                          // What: Use Weight Boolean. Why: Same reasoning as isaEasBoo, for the weighted/dynamic modes. How: This is true whenever picCurObj.mode is 'weighted' or 'dynamic'.
	const incDaiBoo = isaDraBoo ? picCurObj.includeInDaily! : staAppObj.daily.pickerIds.includes( picCurObj.id );             // What: Included Daily Boolean. Why: PicConCom needs to know this picker's own current Daily Generator membership. How: This reads the draft's own includeInDaily for the draft card, else checks staAppObj.daily.pickerIds for picCurObj.id. // What: Non-Null Note. Why: staNewFun always sets the draft's includeInDaily, and its edits only ever replace it with another boolean. How: The ! tells TypeScript it's set on a draft.
	const conColBoo = !!colMapObj[ conKeyFun( picCurObj.id ) ];                                                               // What: Controls Collapsed Boolean. Why: The Controls disclosure's own persisted state is keyed separately from the card's own open/closed state. How: This reads colMapObj at the ':controls' suffix key.
	const iteColBoo = isaDraBoo ? !draIteBoo : !!colMapObj[ iteKeyFun( picCurObj.id ) ];                                      // What: Items Collapsed Boolean. Why: A draft's own Items section tracks draIteBoo instead of the normal persisted map. How: This reads draIteBoo for a draft, otherwise the persisted entry at the ':items' suffix key.

	// #endregion Card Values



	// #region New Item Open Check

	const newOpeBoo = newIteRef.current === opeIteStr;                               // What: New Open Boolean. Why: The open item must be the brand-new one. How: This compares newIteRef to opeIteStr.
	const opeSetBoo = opeIteStr != null;                                             // What: Open Set Boolean. Why: Some item has to be open for a new one to be in progress. How: This checks opeIteStr isn't null.
	const ownOpeBoo = picIteArr.some( ( iteCurObj ) => iteCurObj.id === opeIteStr ); // What: Own Open Boolean. Why: The new item must belong to this picker. How: This checks picIteArr for the open ID.

	const ownNewBoo = opeSetBoo && newOpeBoo && ownOpeBoo; // What: Own New Boolean. Why: PicConCom's footer must know when this picker has an unsaved new item open. How: This ANDs the 3 checks above.

	// #endregion New Item Open Check



	// #region Item Sorting

	const iteSorStr = staAppObj.ui?.dataSort?.[ picCurObj.id ] || DEF_SOR_STR;             // What: Item Sort String. Why: Every picker's own item list needs its own persisted sort choice. How: This reads staAppObj.ui.dataSort at this picker's own ID, falling back to 'name-asc'.
	const falEasObj = isaEasBoo ? PIC_NAM_OBJ.aveEasFun( picIteArr, picCurObj.id ) : null; // What: Fallback Ease Object. Why: An item with no ease band of its own falls back to the same average the picking engine itself uses. How: This is computed once per card, shared by both the sort entries and every item row below.


	const iteEntFun = ( iteCurObj : IteRcdTyp ) : SorRowTyp => { // What: Item Entry Function. Why: Every item needs the same comparable shape before sorEntFun can sort them. How: This builds an { actBoo, booNum, couNum, groStr, namStr, ranNum, typStr } entry per item, mode-dependent per pisOptFun.


		const { easeMax : easMaxNum } = PIC_NAM_OBJ.iteEasFun( iteCurObj, falEasObj ); // What: Ease Maximum Number. Why: The Range field below needs this item's own (or the fallback) ease-max value. How: This destructures iteEasFun's easeMax, which falls back to falEasObj's own, then the engine's default band.



		return { // What: Item Entry Return. Why: sorEntFun needs one comparable shape per item, mode-dependent fields included. How: This builds that entry from iteCurObj plus the resolved isaEasBoo/useWeiBoo/easMaxNum context above.


			actBoo : !iteCurObj.vacation,                                                                     // What: Active Boolean. Why: The Active sort puts vacationing items apart. How: This is true unless the item is on vacation.
			booNum : picCurObj.mode === 'dynamic' ? ( iteCurObj.value ?? 0 ) : null,                          // What: Boost Number. Why: The Boost sort needs a dynamic item's boost value. How: This is the item's value for a dynamic picker, otherwise null.
			couNum : isaEasBoo ? ( iteCurObj.value ?? 0 ) : ( useWeiBoo ? ( iteCurObj.weight ?? 1 ) : null ), // What: Count Number. Why: The Count sort needs each item's charge or weight. How: This is the value for ease modes, the weight for weighted/dynamic, otherwise null.
			groStr : null,                                                                                    // What: Group String. Why: Items have no group to sort by. How: This is always null.
			namStr : iteCurObj.name,                                                                          // What: Name String. Why: The Name sort needs each item's name. How: This reads the name directly.
			ranNum : isaEasBoo ? PIC_NAM_OBJ.driDayFun( easMaxNum ) : null,                                   // What: Range Number. Why: The Range sort needs an ease item's range in days. How: This converts easMaxNum to days through PIC_NAM_OBJ.driDayFun, or is null outside ease modes.
			typStr : null                                                                                     // What: Type String. Why: Items have no type to sort by. How: This is always null.


		};


	};


	const sorIteArr = [ ...picIteArr ].sort( ( iteOneObj, iteTwoObj ) => sorEntFun( iteEntFun( iteOneObj ), iteEntFun( iteTwoObj ), iteSorStr ) ); // What: Sorted Item Array. Why: The rendered item list needs to actually be in iteSorStr's own order. How: This sorts a copy of picIteArr via sorEntFun.
	const disIteArr = freEdiFun( sorIteArr, opeIteStr, newIteRef.current, froIndRef );                                                             // What: Display Item Array. Why: An item mid-edit must not visually jump position if its own sort key changes underneath it. How: This calls the shared freEdiFun helper.

	// #endregion Item Sorting



	// #region Card Item Actions

	const staAddFun = () => { // What: Start Add Function. Why: This is the "Add to X" button's own click action. How: This creates a fresh item and opens its own editor.


		if ( newIteRef.current ) return; // What: Rapid Click Guard. Why: A rapid double-click must not create 2 items at once. How: This bails out while a brand-new item is already in progress.



		keeIteFun(); // What: Keep Item Call. Why: An existing row left open when a new item starts is closing, and closing keeps its edits. How: This calls keeIteFun, which does nothing when no row is open.

		buiOpeFun( picCurObj, picIteArr ); // What: Build Open Call. Why: A new item starts as a local draft with the same defaults the store would give it, and its row opens. How: This builds and opens an item for picCurObj from its current items.


	};



	// #region keeCloFun

	/**
	 * keeCloFun = Keep Close Function
	 *
	 * @summary
	 * Commits the open row's draft, then closes the row only when the given
	 * item is still the open one, so a close arriving after another row opened
	 * leaves that row alone.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param iteIdeStr - Item Identifier String: The ID of the item whose row
	 *                    is closing.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * keeCloFun(iteIdeStr) // => void
	 * ```
	 *
	*/

	const keeCloFun = ( iteIdeStr : string ) => { // What: Keep Close Function. Why: The row's own collapse chevron and IteEdiCom's own "Save" both mean "keep this, I'm done", so both need the exact same cleanup, kept in one place so neither can drift out of sync with the other. How: This keeps the open draft, then closes the row only if this item is still the open one.


		keeIteFun(); // What: Keep Item Call. Why: The collapse chevron and "Save" both keep the row's edits. How: This commits the open draft, adding a brand-new item to its picker (the store, or the draft picker's local items) first.

		cloOpeFun( iteIdeStr, setOpeIteStr ); // What: Open Item Close Guard. Why: Only close if this item is still the open one (it might already have changed). How: This nulls opeIteStr only when it currently equals iteIdeStr.


	};

	// #endregion keeCloFun

	// #endregion Card Item Actions



	return (


		<section
			ref={ isaDraBoo ? draCarRef : undefined } // What: Draft Card Reference Guard. Why: Only the draft card needs a handle for its scroll. How: This attaches draCarRef to the draft card and no reference to any other card.

			className={` ${ cssModObj.datCatSec }   ${ rmvPicStr === picCurObj.id ? cssModObj.datCatSecRemoving : '' }   ${ hetPicBoo ? cssModObj.datCatSecTour : '' } `}

			style={{
				animationDelay : ( isaDraBoo ? 0 : entIndNum * 45 ) + 'ms',

				...( isaDraBoo ? { scrollMarginTop : 'var( --spa-ver-bas )' } : {} ),                        // What: Draft Scroll Margin Spread. Why: A draft card scrolled into view must not sit flush against the top edge. How: This adds scrollMarginTop to the draft card's style and nothing to any other card. // Spacing Vertical Base ~= 14.572px
				...( rmvPicStr === picCurObj.id && rmvHeiNum ? { '--cat-rmv-hei' : rmvHeiNum + 'px' } : {} ) // What: Removing Height Spread. Why: A removing card's collapse must start from its own measured height. How: This sets --cat-rmv-hei for the datCatSecRemoveFold keyframes only while this card is the one being removed.
			}}

			data-card-vacation-active={ allVacBoo || undefined } // What: Card Vacation Active Attribute. Why: A picker with every item on vacation fades back. How: This sets the presence-only attribute while allVacBoo is true.
			data-element-name-hook='datCatSec'
			data-picker-row-identifier={ picCurObj.id }

			onAnimationEnd={ ( aniEveObj ) => { // What: On Animation End. Why: A removed picker must leave the store only after its exit animation has played. How: This deletes the picker and clears rmvPicStr once the card itself (not a child) finishes animating while marked for removal.


				if ( aniEveObj.target === aniEveObj.currentTarget && rmvPicStr === picCurObj.id ) { // What: Removal Finished Guard. Why: The card must actually be removed from the store only once its own removal animation (not a child's) has genuinely finished. How: This checks the event's own target/currentTarget match and that this card is still the one marked removing.


					actStoObj.delPicFun( picCurObj.id ); // What: Remove Picker Call. Why: This is the actual, final destructive action, deferred until the animation finished. How: This removes picCurObj.id from the store.

					setRmvPicStr( null ); // What: Removing Clear Call. Why: The removal-animation flag must clear once it's actually done its job. How: This resets rmvPicStr to null.


				}


			} }
		>{ /* What: Data Category Section Element. Why: This is one picker's own top-level card, matching every other Data tab category's own outer landmark. How: This plays the removal animation via rmvPicStr/onAnimationEnd, and renders the header + ColDisCom-wrapped body below. Its data-element-name-hook is read by the tours, help mode, the removal animation code, and the test suites. */ }


			<CatHeaCom
				butDisBoo={ isaDraBoo || detPicBoo } // What: Button Disabled Boolean. Why: A draft card always stays expanded, and some edit tour steps need this picker kept open. How: This disables the collapse toggle for a draft, and while detPicBoo guards those steps.
				couOneNum={ eliCouNum }
				couTwoNum={ picIteArr.length }
				secNamStr={ picCurObj.name }
				secOpeBoo={ secOpeBoo }

				onCatButFun={ () => togSecFun( picCurObj.id ) }
				onCatHeaFun={ ( cliEveObj ) => { // What: On Category Header Function. Why: Clicking anywhere on the header outside a real button toggles the card. How: This toggles the section unless it's a draft, the tour is guarding the header, or the click landed on a button.


					const notButBoo = !( cliEveObj.target as Element ).closest( 'button' ); // What: Not Button Boolean. Why: A click on a real button inside the header has its own action. How: This checks the click target isn't inside a button. // What: Type Assertion Note. Why: An event's target is typed as any EventTarget. How: It's read as an element, since a click always lands on one.
					const notDetBoo = !detPicBoo;                                           // What: Not Disable-Edit-Tour Boolean. Why: The Edit Items tour guards the header during some steps. How: This negates detPicBoo.
					const notDraBoo = !isaDraBoo;                                           // What: Not Draft Boolean. Why: A draft card is always expanded. How: This negates isaDraBoo.

					const togSecBoo = notDraBoo && notDetBoo && notButBoo; // What: Toggle Section Boolean. Why: The header only toggles when all 3 checks pass. How: This ANDs them.


					if ( togSecBoo ) togSecFun( picCurObj.id ); // What: Toggle Section Guard. Why: This is the actual toggle. How: This calls togSecFun when togSecBoo is true.


				} }
			>{ /* What: Category Header Component. Why: Every Data tab section opens with the same header shape (chevron, name, and count). How: This passes the card's own name, counts, open state, and toggle handler, with a header click handler that toggles the card from a click outside a real button, and holds the tags and the active toggle as its children, at the header's end. */ }


				<span className={ cssModObj.catRigSpa }>{ /* What: Category Right Span Element. Why: The mode/group tags and the vacation toggle need one grouped slot so that, at 500px wide and below, they stack together in place, freeing width for the name. How: This wraps the tags span and the vacTogBut button below. */ }


					<span className={ cssModObj.catTagSpa }>{ /* What: Category Tags Span Element. Why: The mode and group pills each take a fixed width so they line up across every card regardless of text length, stacking in a column at 500px wide and below. How: This wraps 2 InfTipCom-wrapped labels below. */ }


						<InfTipCom
							className={ cssModObj.catModSpa }

							data-element-name-hook='catModSpa'

							labTexStr={ SED_NAM_OBJ.MOD_DEF_OBJ[ picCurObj.mode ].labStr }
							trnOnlBoo
						>{ SED_NAM_OBJ.MOD_DEF_OBJ[ picCurObj.mode ].labStr }</InfTipCom>{ /* What: Category Mode Span Info Tip Component. Why: A long mode label like "Dynamic Weighted" can still truncate at this width. How: This reveals the full label on demand only when it's actually truncated. Its data-element-name-hook is read by help mode. */ }



						<InfTipCom
							className={ cssModObj.catGroSpa }

							labTexStr={ picCurObj.group }
							trnOnlBoo
						>{ picCurObj.group }</InfTipCom>{ /* What: Category Group Span Info Tip Component. Why: A long group name can also still truncate at this width. How: This reveals the full name on demand only when it's actually truncated. */ }


					</span>



					<button
						className={ cssModObj.vacTogBut }

						aria-label={ `${ allVacBoo ? 'Inactive' : 'Active' }: all items in ${ picCurObj.name }` } // What: ARIA Label. Why: Speech control users say the words they see, so the name has to start with the visible "Active" or "Inactive", while still saying which picker it covers. How: This leads with the visible word and names the picker after it.
						aria-pressed={ !!allVacBoo }
						title='Active toggle for all items in this picker'

						onClick={ ( cliEveObj ) => { // What: On Click. Why: The vacation button sits inside the clickable header, so it must act alone. How: This stops propagation, then toggles every item's vacation.


							cliEveObj.stopPropagation(); // What: Propagation Stop Call. Why: The click must not also toggle the card header underneath. How: This stops cliEveObj from bubbling.


							if ( isaDraBoo ) setDraIteArr( ( preIteArr ) => preIteArr.map( ( curIteObj ) => ( { // What: Draft Toggle Branch. Why: A draft picker's items are local, so the toggle sets them directly. How: This sets every draft item's vacation flag to the opposite of allVacBoo.


								...curIteObj, // What: Current Item Spread. Why: Every other field carries over as drafted. How: This spreads curIteObj first, so only the vacation flag below is overridden.

								vacation : !allVacBoo // What: Vacation. Why: The bulk toggle flips every item the same way. How: This sets the flag to the opposite of allVacBoo.


							} ) ) );

							else actStoObj.togVacFun( picCurObj.id, 'picker' ); // What: Store Toggle Branch. Why: This is the actual vacation toggle for a stored picker. How: This calls togVacFun with the picker's ID and kind.


						} }
					>{ /* What: Vacation Toggle Button Element. Why: This is the actual bulk active/inactive control for every item in this picker at once. How: This stops the click from also toggling the card's own collapse, then toggles every item, locally for the draft card. */ }


						<IcoSvgCom
							key={ allVacBoo ? 'mooIco' : 'spaIco' } // What: Icon Key. Why: The icon fades between its two states with its label. How: This keys it 'mooIco' while allVacBoo is true and 'spaIco' otherwise, so a change remounts it.

							className={ cssModObj.vacTogSvg }

							icoNamStr={ allVacBoo ? 'mooEle' : 'spaEle' } // What: Icon Name String. Why: The glyph reflects the bulk toggle's state. How: This picks the moon while allVacBoo is true and the sparkle otherwise.
							sizSteStr='bas' // Vertical Rhythm Base ~= 14.572px
						/>{ /* What: Icon SVG Component. Why: The bulk active/inactive toggle needs a recognizable glyph reflecting its own current state. How: This renders the moon while allVacBoo is true and the sparkle otherwise. */ }



						<span
							key={ allVacBoo ? 'inactive' : 'active' } // What: Label Key. Why: The label fades between its two states. How: This keys the span 'inactive' while allVacBoo is true and 'active' otherwise, so a change remounts it.

							className={ cssModObj.vacLabSpa }
						>{ allVacBoo ? 'Inactive' : 'Active' }</span>{ /* What: Vacation Label Span Element. Why: The toggle also needs its own live text, cross-faded via its own key change. How: This renders "Inactive" while allVacBoo, "Active" otherwise. */ }


					</button>


				</span>


			</CatHeaCom>



			<ColDisCom
				isaInsBoo={ isaDraBoo }
				open={ secOpeBoo }
			>{ /* What: Collapse Disclosure Component. Why: The card's own body (Controls + Items) only needs to exist while it's actually expanded, instant (no animation) for a brand-new draft. How: This opens per secOpeBoo. */ }


				<div
					className={ cssModObj.catBodDiv }

					data-element-name-hook='catBodDiv'
				>{ /* What: Category Body Div Element. Why: The Controls and Items disclosures both belong in one grouped body. How: This wraps both nested disclosures below. Its data-element-name-hook is read by the tours and help mode. */ }


					<CatTogCom
						ref={ trgMapObj.setFun( conKeyFun( picCurObj.id ) ) } // What: Reference. Why: The Controls disclosure's body hands focus back to this toggle when it closes. How: This files the toggle under the picker's Controls key in the trigger map.

						colValBoo={ conColBoo }
						disValBoo={ detConBoo }
						kicTexStr='Controls'
						sumTexStr={ `${ Object.keys( SED_NAM_OBJ.MOD_DEF_OBJ ).length } options` }
						touValBoo={ hetConBoo }

						onTogCatFun={ () => actStoObj.togColFun( conKeyFun( picCurObj.id ) ) }
					/>{ /* What: Category Toggle Component. Why: This picker's own pick-algorithm/schedule config needs its own nested disclosure toggle. How: This toggles the persisted ':controls' entry, disabled during the guarded tour step, hinting at the number of pick options while collapsed. */ }



					<ColDisCom
						isaInsBoo={ isaDraBoo }
						open={ !conColBoo }
						trgEleFun={ trgMapObj.getFun( conKeyFun( picCurObj.id ) ) } // What: Trigger Element Function. Why: A closing Controls disclosure that holds focus hands it to the toggle that opened it. How: This looks up the toggle filed under the Controls key.
					>{ /* What: Collapse Disclosure Component. Why: PicConCom only needs to exist while the Controls disclosure is actually open. How: This opens per !conColBoo. */ }


						<PicConCom
							actStoObj={ actStoObj }
							allGroArr={ exiGroArr }
							conIteArr={ conIteArr } // What: Conditional Item Array. Why: The controls need the full conditional list. How: This passes conIteArr.
							hasNewBoo={ ownNewBoo }
							incDaiBoo={ incDaiBoo }
							isaNewBoo={ isaDraBoo }
							iteSecBoo={ draIteBoo }
							picDatObj={ picCurObj }
							picIteArr={ picIteArr }

							onCanNewFun={ canNewFun }
							onColConFun={ () => actStoObj.togColFun( conKeyFun( picCurObj.id ) ) }
							onOpeSecFun={ () => { // What: On Open Section Function. Why: The draft's first "Add Items" click must open the Items section and also queue a ready-to-type new item. How: This keeps a new row open elsewhere, then opens draIteBoo and arms penAutBoo together.


								if ( newIteRef.current && !ownNewBoo ) cloIteFun(); // What: Other New Row Guard. Why: A new row open on another picker would block the draft's first item, leaving "Add Items" disabled with nothing to focus. How: This keeps that row and closes it first.



								setDraIteBoo( true ); // What: Draft Items Open Call. Why: The draft's own Items section starts closed and must open here. How: This sets draIteBoo to true.

								setPenAutBoo( true ); // What: Pending Auto Set Call. Why: The first new item should be created once the section finishes opening. How: This sets penAutBoo to true.


							} }
							onPatNewFun={ isaDraBoo ? patNewFun : undefined } // What: On Patch New Function. Why: Only the draft card mirrors its Controls draft up, for its header and its new items' defaults. How: This passes patNewFun to the draft card only.
							onReqDelFun={ () => delPicFun( picCurObj.id ) }
							onSavNewFun={ savNewFun }
						/>{ /* What: Picker Controls Component. Why: This is this picker's own full Controls body. How: This is passed the picker (or the local draft picker), its items, and every handler this card's own draft lifecycle needs. */ }


					</ColDisCom>



					<CatTogCom
						colValBoo={ iteColBoo }
						disValBoo={ detIteBoo }
						kicTexStr='Items'
						sumTexStr={ `${ picIteArr.length } ${ picIteArr.length === 1 ? 'item' : 'items' }` } // What: Summary Text String. Why: The collapsed Items toggle reads "1 item" or "N items". How: This joins the item count with "item" for exactly one and "items" otherwise.
						touValBoo={ hetIteBoo }

						onTogCatFun={ () => isaDraBoo ? setDraIteBoo( ( preOpeBoo ) => !preOpeBoo ) : actStoObj.togColFun( iteKeyFun( picCurObj.id ) ) } // What: On Toggle Category Function. Why: A fresh draft has no persisted entry to toggle yet. How: This flips draIteBoo for a draft, otherwise the persisted ':items' entry.
					/>{ /* What: Category Toggle Component. Why: The item list needs its own nested disclosure toggle, defaulting open except for a fresh draft. How: This toggles draIteBoo for a draft, otherwise the persisted ':items' entry, disabled during the guarded tour step, hinting at the item count while collapsed. */ }



					<ColDisCom open={ !iteColBoo }>{ /* What: Collapse Disclosure Component. Why: The item rows themselves only need to exist while the Items disclosure is actually open. How: This opens per !iteColBoo. */ }


						<React.Fragment>{ /* What: Items Fragment. Why: The add button, the sort control, and every item row are true siblings with no shared wrapper of their own. How: This groups all 3 pieces without adding an extra DOM node. */ }


							<RowAddCom
								addButRef={ trgMapObj.setFun( picCurObj.id + ':add' ) } // What: Add Button Reference. Why: A closing item editor hands focus back to the add button. How: This files the add button under this picker's ':add' key in the trigger map.
								addLabStr={ `Add to ${ picCurObj.name.toLowerCase() }` }
								disValBoo={ detAddBoo }
								touDisBoo
								tutProBoo={ tutProBoo }

								onAddRowFun={ staAddFun }
							/>{ /* What: Row Add Component. Why: The add-item row is the same control every Data tab list opens with. How: This passes the picker's own label, tutorial flag, button ref, disabled flag, and staAddFun, and always marks its disabled stand-in with the tour attribute. */ }



							{ picIteArr.length > 1 && ( // What: Multiple Items Check. Why: A sort control is only useful once there's more than one item to sort. How: This renders SorSelCom only while picIteArr has 2 or more entries.


								<SorSelCom
									selIdeStr={ `iteSorSel--${ picCurObj.id }` }

									labTexStr='Sort'
									optLisArr={ pisOptFun( picCurObj.mode ) }
									value={ iteSorStr }

									onChange={ ( keyValStr ) => actStoObj.setSorFun( picCurObj.id, keyValStr ) }
								/> // What: Sort Select Component. Why: This is the actual control for reordering this picker's own item list, mode-dependent per pisOptFun. How: This commits the chosen key as this picker's own persisted item sort.


							) }



							{ disIteArr.map( ( iteCurObj ) => { // What: Item Row Map. Why: One collapsible row is needed per item, in disIteArr's own (freeze-aware) order. How: This computes this item's own meta text, then renders its closed/open row and editor below.


								const iteOpeBoo = opeIteStr === iteCurObj.id; // What: Item Open Boolean. Why: This specific row needs to know whether it is the currently-open one. How: This compares iteCurObj.id against opeIteStr.

								const { easeMax : easMaxNum, easeMin : easMinNum } = PIC_NAM_OBJ.iteEasFun( iteCurObj, falEasObj ); // What: Ease Maximum Number. Why: The meta text below needs this item's own (or the fallback) ease-max value. How: This destructures iteEasFun's easeMax, which falls back to falEasObj's own, then the engine's default band. // What: Ease Minimum Number. Why: The meta text below needs this item's own (or the fallback) ease-min value, same fallback the picking engine itself uses. How: This destructures iteEasFun's easeMin, which falls back the same way.

								const sooValNum = PIC_NAM_OBJ.driDayFun( easMaxNum ); // What: Soonest Value Number. Why: The meta text's own day-band needs its own near end. How: This converts easMaxNum into a day count.
								const latValNum = PIC_NAM_OBJ.driDayFun( easMinNum ); // What: Latest Value Number. Why: Same reasoning as sooValNum, for the far end. How: This converts easMinNum into a day count.

								const rowSumStr = iteCurObj.vacation // What: Row Summary String. Why: The closed row's own summary line depends first on whether the item is on vacation, then on the picker's own mode. How: This picks "Inactive", an ease-band range, a weight, or "Equal chance".
									? 'Inactive'                                                                                 // What: Vacation Summary Branch. Why: An item on vacation just says so. How: This returns the literal "Inactive".
									: isaEasBoo                                                                                  // What: Ease Mode Check. Why: An ease item summarizes its day band instead of a weight. How: This checks isaEasBoo.
									? `${ sooValNum }–${ latValNum } ${ CAD_NAM_OBJ.uniWorFun( picCurObj.cadence, latValNum ) }` // What: Day Band Branch. Why: An ease item reads as its soonest-to-latest range. How: This joins both ends with the cadence's unit word.
									: useWeiBoo                                                                                  // What: Weighted Mode Check. Why: A weighted or dynamic item summarizes its weight. How: This checks useWeiBoo.
									? `Weight w${ iteCurObj.weight }`                                                            // What: Weight Branch. Why: A weighted item shows its weight. How: This prefixes the weight with "w".
									: 'Equal chance';                                                                            // What: Equal Chance Branch. Why: A plain random item has no weight to show. How: This returns the literal "Equal chance".



								return (


									<div
										key={ iteCurObj.id }
										ref={ iteOpeBoo ? opeRowRef : undefined } // What: Open Row Reference Guard. Why: Only the open row needs a handle so a new item can scroll into view. How: This attaches opeRowRef to this row only while it is the open one.

										className={` ${ cssModObj.lisIteDiv }   ${ insIteStr === iteCurObj.id ? cssModObj.lisIteDivInsert : '' }   ${ hetRowBoo ? cssModObj.lisIteDivTour : '' } `}

										data-element-name-hook='lisIteDiv'
										data-row-edit-active={ iteOpeBoo || undefined } // What: Row Edit Active Attribute. Why: An open row's header stops reacting like a button and its chevron turns the accent color. How: This sets the presence-only attribute while iteOpeBoo is true.
										data-row-vacation-active={ iteCurObj.vacation || undefined } // What: Row Vacation Active Attribute. Why: An item on vacation reads quieter than the rest. How: This sets the presence-only attribute while the item is on vacation.

										onAnimationEnd={ () => { if ( insIteStr === iteCurObj.id ) setInsIteStr( null ); } } // What: On Animation End. Why: Only the row flagged as just inserted should clear the flag. How: This resets insIteStr once this row's animation ends while it is the flagged row.
									>{ /* What: List Item Div Element. Why: Every item needs its own collapsible row wrapper, capturing the entrance/insert animation and the tour highlight. How: This clears insIteStr once this row's own insert animation finishes. Its data-element-name-hook is read by the tours, help mode, and the test suites. */ }


										<RowHeaCom
											chvSvgBoo
											claModObj={ cssModObj }
											focInpRef={ focInpRef }
											inpMaxNum={ 60 }
											inpPlaStr='Vacuum'
											inpValStr={ draIteObj && draIteObj.id === iteCurObj.id ? draIteObj.name : iteCurObj.name } // What: Input Value String. Why: The open row's name lives in its draft until the row is kept. How: This shows the draft's name when the draft belongs to this item, else the item's own.
											isaEdiBoo={ iteOpeBoo }
											rowButRef={ trgMapObj.setFun( iteCurObj.id ) } // What: Row Button Reference. Why: A closing item row hands focus back to its button. How: This files the row's button under the item's ID in the trigger map.
											rowNamStr={ iteCurObj.name }
											rowSumEle={ rowSumStr } // What: Row Summary Element. Why: The closed row's meta line summarizes the item's state. How: This passes rowSumStr.
											selNewFun={ () => newIteRef.current === iteCurObj.id } // What: Select New Function. Why: A brand-new item opens with a default name that typing should replace outright, while an existing item's name is edited in place. How: This is true only for the not-yet-kept new item, read when the input first takes focus.

											ariExpBoo={ iteOpeBoo }
											ariLabStr='Item name'

											onChvCliFun={ () => { // What: On Chevron Click Function. Why: The chevron button is replaced by the closed row's button, so focus must move there instead of falling to the page. How: This asks for focus on that row button, then keeps and closes the row.


												reqFocFun( trgMapObj.getFun( iteCurObj.id ) ); // What: Focus Request Call. Why: The chevron button is replaced by the closed row's button, so focus must move there. How: This asks for focus on that row button.

												keeCloFun( iteCurObj.id ); // What: Keep Close Call. Why: The row must close after the chevron press. How: This keeps and closes the row.


											} }
											onNamChaFun={ ( namValStr ) => patDraFun( { name : namValStr } ) }
											onRowCliFun={ () => { // What: On Row Click Function. Why: Opening this row closes whichever row was open, and closing keeps its edits. How: This keeps the open draft, then opens this row.


												keeIteFun(); // What: Keep Item Call. Why: The row giving way keeps its edits. How: This calls keeIteFun, which does nothing when no row is open.

												setOpeIteStr( iteCurObj.id ); // What: Open Item Set Call. Why: This row's own editor opens. How: This sets opeIteStr to this item's ID.


											} }
										/>{ /* What: Row Header Component. Why: Every item needs its own header that swaps between a live name input and a plain toggle button. How: This renders the shared RowHeaCom with this list's own classes, hooks, and handlers, so the header looks and behaves the same in every Data tab list. */ }



										<ColDisCom
											open={ iteOpeBoo }
											trgEleFun={ trgMapObj.getFun( iteCurObj.id ) } // What: Trigger Element Function. Why: A closing item editor that holds focus hands it to the button that opened it. How: This looks up the row's button filed under the item's ID.
										>{ /* What: Collapse Disclosure Component. Why: This row's own editor only needs to exist while it's actually open. How: This opens only while iteOpeBoo is true. */ }


											<div className={ cssModObj.iteEdiDiv }>{ /* What: Item Editor Div Element. Why: IteEdiCom needs its own wrapper inside the open row's disclosure. How: This wraps IteEdiCom below. */ }


												<IteEdiCom
													isaNewBoo={ newIteRef.current === iteCurObj.id }
													iteCouNum={ picIteArr.length }
													iteDatObj={ draIteObj && draIteObj.id === iteCurObj.id ? draIteObj : iteCurObj } // What: Item Data Object. Why: The open row's editor shows its draft, while one still collapsing after a close shows the item itself. How: This picks the draft only when it belongs to this row's own item.
													picDatObj={ picCurObj }
													picIteArr={ picIteArr }

													onCanEdiFun={ () => { // What: On Cancel Edit Function. Why: Cancelling drops the row's draft, and a brand-new item goes away entirely. How: This marks the draft handled and closes the row, then drops a new item once the row's collapse animation finishes.


														canRowFun( draIteObj, hanDraRef, newIteRef, () => setNewIteObj( null ), () => reqFocFun( trgMapObj.getFun( picCurObj.id + ':add' ) ), iteCurObj.id, setOpeIteStr ); // What: Cancel Row Call. Why: Cancelling drops the row's draft, closes it, and drops a brand-new item once the row's collapse has played. How: This hands canRowFun the draft, the handled and new-item refs, a drop that clears newIteObj, a focus request for the "Add to X" button that opened the row, the item's ID, and the open item setter.


													} }
													onDelIteFun={ () => { // What: On Delete Item Function. Why: Deleting an item should let its row collapse before the store drops it. How: This marks the draft handled and closes the row, then removes the item once the row has collapsed.


														hanDraRef.current = draIteObj; // What: Handled Draft Mark. Why: A deleted item's draft must not be kept by the row's unmount. How: This records the dropped draft.


														cloOpeFun( iteCurObj.id, setOpeIteStr ); // What: Open Item Close Guard. Why: Only close if this item is still the open one. How: This nulls opeIteStr only when it currently equals iteCurObj.id.



														const delActObj = isaDraBoo ? draActObj : actStoObj;                                                       // What: Delete Actions Object. Why: A draft picker's item is removed from draIteArr, any other from the store. How: This picks draActObj inside the draft card, else actStoObj.
														const rmvIdeStr = iteCurObj.id;                                                                            // What: Remove Identifier String. Why: The (possibly deferred) removal below needs a stable copy of this item's own ID. How: This reads iteCurObj.id once.
														const nexIdeStr = disIteArr[ disIteArr.findIndex( ( rowCurObj ) => rowCurObj.id === rmvIdeStr ) + 1 ]?.id; // What: Next Identifier String. Why: Focus should land on the row that takes this one's place. How: This reads the ID of the displayed row after this one, undefined for the last row.
														const preIdeStr = disIteArr[ disIteArr.findIndex( ( rowCurObj ) => rowCurObj.id === rmvIdeStr ) - 1 ]?.id; // What: Previous Identifier String. Why: A deleted last row has no next one to take its focus. How: This reads the ID of the displayed row before this one, undefined for the first row.


														reqFocFun( firTarFun( trgMapObj.getFun( nexIdeStr ?? '' ), trgMapObj.getFun( picCurObj.id + ':add' ), trgMapObj.getFun( preIdeStr ?? '' ) ) ); // What: Focus Request Call. Why: The deleted row's own "Delete" goes with the row, and the add button is missing while the tutorials run. How: This asks for the next row's button, else the "Add to X" button, else the previous row's button.

														annStaFun( 'Item deleted.' ); // What: Item Deleted Announce Call. Why: A screen-reader user needs to hear that the delete worked, since the row goes away. How: This announces a fixed confirmation.

														finRowFun( () => delActObj.delIteFun( rmvIdeStr ) ); // What: Row Finish Call. Why: The row's own collapse animation must finish before the item is removed. How: This calls finRowFun with a function that calls delIteFun.


													} }
													onPatIteFun={ patDraFun }
													onSavEdiFun={ () => { // What: On Save Edit Function. Why: "Save" keeps the row's edits and tells screen reader users the result, which the collapse chevron's own keep does not. How: This calls keeCloFun, then announces a fixed confirmation.


														keeCloFun( iteCurObj.id ); // What: Keep Close Call. Why: "Save" keeps and closes the row the same way the chevron does. How: This calls keeCloFun with the row's ID.

														annStaFun( 'Item saved.' ); // What: Item Saved Announce Call. Why: A screen-reader user needs to hear that the save worked, since the editor closes. How: This announces a fixed confirmation.


													} }
												/>{ /* What: Item Editor Component. Why: This is the shared picker-item editor, reused so Today and Data stay exact copies. How: This is passed the row's draft (or its item while closing), its picker and items, and every handler this row's own lifecycle needs. */ }



												<UnmWatCom onUnmWatFun={ () => { if ( opeIteStr === iteCurObj.id ) cloIteFun(); } } />{ /* What: Unmount Watcher Component. Why: A row that disappears without its own chevron or "Save" (its card collapsing, say) still keeps its edits. How: This keeps and closes the row when the watcher unmounts while this row is still the open one, so a row finishing its close animation after another opened leaves that one alone. */ }


											</div>


										</ColDisCom>


									</div>


								);


							})}


						</React.Fragment>


					</ColDisCom>


				</div>


			</ColDisCom>


		</section>


	);


}

// #endregion PicCarCom

// #endregion Components



// #region Exports

export { PicCarCom }; // What: Named Export. Why: The Data tab renders one card per picker. How: This exports PicCarCom by name.

// #endregion Exports


