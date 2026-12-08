


// #region Imports

import React from 'react'; // What: React. Why: PagTouCom's props type names React.JSX.Element. How: This is used directly (React.JSX.Element) instead of importing individual named hooks.


import { ONB_CHE_OBJ } from '../../state/onboarding-checklist.ts';  // What: Onboarding Checklist Object. Why: A page tour's card shows whether that tour is already done. How: This is called via ONB_CHE_OBJ.entLooFun.
import { TutCarCom   } from './tutorial-card.tsx';                  // What: Tutorial Card Component. Why: The Page Tours card draws the shared tutorial card. How: This is rendered with the tour's own wording and handlers.


import type { ActStoTyp } from '../../state/store.ts';     // What: Action Store Type. Why: The card changes state through the store's actions. How: This types PrcProTyp's actStoObj.
import type { StaAppTyp } from '../../core/data-model.ts'; // What: State App Type. Why: The card reads whether its tour is done. How: This types PrcProTyp's staAppObj.

// #endregion Imports



/**
 * page-tour-card.tsx = Page Tour Card
 *
 * @summary
 * The Today tab's Page Tours launcher card: a persistent checklist-style row
 * that starts one page tour, with Play, uncheck, and "Cancel" controls and
 * only the checklist bookkeeping behind it.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type PrcProTyp = { actStoObj : ActStoTyp, cheExiBoo : boolean, onPlaTutFun : ( touKinStr : string, touIdeStr : string ) => void, onUncTutFun : ( touIdeStr : string ) => void, staAppObj : StaAppTyp, touRcdObj : { ideStr : string, labStr : string, timStr : string } }; // What: Page-Tour-Component Props Type. Why: A page tour's launcher card starts or un-resolves its tour and reads whether it's done. How: This types PagTouCom's props, named Prc since Ptc, Poc, and Puc already belong to other components.

// #region PagTouCom

/**
 * PagTouCom = Page Tour Component
 *
 * @summary
 * A Page Tours launcher card: same shape/behavior as a picker's
 * tutorial card (persistent, checked/unchecked toggle, Play/X, like
 * EntCarCom's tutorial branch), just with no sample picker/task backing it:
 * no data to finish or skip, only the checklist bookkeeping itself.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj   - Action Store Object: {@link useAppStaFun}
 * @param props.cheExiBoo   - Checklist Exiting Boolean: {@link cheExiBoo}
 * @param props.onPlaTutFun - On Play Tutorial Function: {@link staTouFun}
 * @param props.onUncTutFun - On Uncheck Tutorial Function: {@link uncTutFun}
 * @param props.staAppObj   - State App Object: {@link useAppStaFun}
 * @param props.touRcdObj   - Tour Record Object: The page-tour manifest entry
 *                            this card offers.
 *
 * @returns This card's own article element.
 *
 * @example
 * ```tsx
 * PagTouCom({ actStoObj, cheExiBoo, onPlaTutFun, ... }) // => <PagTouCom />
 * ```
 *
*/

function PagTouCom ( { actStoObj, cheExiBoo, onPlaTutFun, onUncTutFun, staAppObj, touRcdObj } : PrcProTyp ) : React.JSX.Element {


	const tutDonBoo = !!ONB_CHE_OBJ.entLooFun( staAppObj, touRcdObj.ideStr ); // What: Tutorial Done Boolean. Why: A resolved page-tour card renders/behaves differently from a pending one. How: This checks ONB_CHE_OBJ for an existing entry against touRcdObj's own ideStr.



	return (


		<TutCarCom
			bloReaStr={ null }
			cheExiBoo={ cheExiBoo }
			metLabStr={ `${ touRcdObj.labStr } Tour` }
			namEle={ `Take a quick tour of the ${ touRcdObj.labStr } page` }
			timStr={ touRcdObj.timStr }
			tutDonBoo={ tutDonBoo }
			tutKinStr='tour'
			tutLabStr={ touRcdObj.labStr }

			onCanFun={ () => actStoObj.setCarFun( touRcdObj.ideStr, { status : 'cancelled' } ) } // What: Cancel Tutorial Call. Why: The user is dismissing this tutorial card entirely. How: This marks the checklist entry cancelled via actStoObj.setCarFun.
			onPlaFun={ () => onPlaTutFun( 'pageTour', touRcdObj.ideStr ) }                       // What: Play Tour Call. Why: This card's own tour should start playing. How: This calls onPlaTutFun with the pageTour kind and ID.
			onUncFun={ () => onUncTutFun( touRcdObj.ideStr ) }                                   // What: Uncheck Tutorial Call. Why: This card's own tutorial should go back to unresolved. How: This calls onUncTutFun with the card's own ID.
		/> // What: Tutorial Card Component. Why: This is one page tour's own launcher card. How: This passes the tour's own label, time, state, and handlers to the shared card.


	);


}

// #endregion PagTouCom

// #endregion Components



// #region Exports

export { PagTouCom }; // What: Named Export. Why: The page tour card is this file's one public binding. How: This exports PagTouCom by name.

// #endregion Exports


