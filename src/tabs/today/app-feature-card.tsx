


// #region Imports

import React from 'react'; // What: React. Why: AppFeaCom's props type names React.JSX.Element. How: This is used directly (React.JSX.Element) instead of importing individual named hooks.


import { bloReaFun   } from '../../onboarding/app-features.tsx';  // What: Blocked Reason Function. Why: An app-feature tour can require an earlier one first, and its card must explain why it can't start yet. How: This is called with the card's feature ID.
import { PAG_LAB_OBJ } from '../../onboarding/app-features.tsx';  // What: Page Label Object. Why: The card's meta row names the page its feature lives on. How: This is looked up by the feature's page.
import { TutCarCom   } from './tutorial-card.tsx';                // What: Tutorial Card Component. Why: The App Features card draws the shared tutorial card. How: This is rendered with the feature's own wording and handlers.


import type { ActStoTyp } from '../../state/store.ts';     // What: Action Store Type. Why: The card changes state through the store's actions. How: This types AfcProTyp's actStoObj.
import type { StaAppTyp } from '../../core/data-model.ts'; // What: State App Type. Why: The card reads whether its tutorial is done. How: This types AfcProTyp's staAppObj.

// #endregion Imports



/**
 * app-feature-card.tsx = App Feature Card
 *
 * @summary
 * The Today tab's App Features launcher card: a persistent checklist-style row
 * that starts one app-feature tour, backed by the onboarding appFeatures map,
 * with Play and uncheck controls and an explanation when the tour is blocked.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type AfcProTyp = { actStoObj : ActStoTyp, feaRcdObj : { ideStr : string, labStr : string, pagStr : string, timStr : string }, onPlaTutFun : ( touKinStr : string, touIdeStr : string ) => void, onUncFeaFun : ( feaIdeStr : string ) => void, staAppObj : StaAppTyp }; // What: App-Feature-Component Props Type. Why: An App Features launcher card starts or un-resolves its tutorial and reads whether it's done. How: This types AppFeaCom's props.

// #region AppFeaCom

/**
 * AppFeaCom = App Feature Component
 *
 * @summary
 * An App Features launcher card: it starts one app-feature tour through
 * onPlaTutFun, reads whether that tour is done from the onboarding appFeatures
 * map in staAppObj, offers Play and uncheck controls, and shows an explanation
 * when the tour is blocked.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.actStoObj   - Action Store Object: {@link useAppStaFun}
 * @param props.feaRcdObj   - Feature Record Object: The App Features manifest
 *                            entry this card offers.
 * @param props.onPlaTutFun - On Play Tutorial Function: {@link staTouFun}
 * @param props.onUncFeaFun - On Uncheck Feature Function: {@link uncFeaFun}
 * @param props.staAppObj   - State App Object: {@link useAppStaFun}
 *
 * @returns This card's own article element.
 *
 * @example
 * ```tsx
 * AppFeaCom({ actStoObj, feaRcdObj, onPlaTutFun, ... }) // => <AppFeaCom />
 * ```
 *
*/

function AppFeaCom ( { actStoObj, feaRcdObj, onPlaTutFun, onUncFeaFun, staAppObj } : AfcProTyp ) : React.JSX.Element {



	const tutDonBoo = !!( staAppObj.onboarding.appFeatures && staAppObj.onboarding.appFeatures[ feaRcdObj.ideStr ] ); // What: Tutorial Done Boolean. Why: A resolved App Feature card renders/behaves differently from a pending one. How: This reads staAppObj's own onboarding.appFeatures map for feaRcdObj's own ideStr.
	const bloReaStr = !tutDonBoo ? bloReaFun( feaRcdObj.ideStr, staAppObj ) : null;                                   // What: Blocked Reason String. Why: A still-pending card can require an earlier one first, and needs its own explanation string when it does. How: This calls bloReaFun only while tutDonBoo is false, otherwise null.



	return (


		<TutCarCom
			bloReaStr={ bloReaStr }
			metLabStr={ PAG_LAB_OBJ[ feaRcdObj.pagStr ] }
			namEle={ feaRcdObj.labStr }
			timStr={ feaRcdObj.timStr }
			tutDonBoo={ tutDonBoo }
			tutKinStr='tutorial'
			tutLabStr={ feaRcdObj.labStr }

			onCanFun={ () => actStoObj.setFeaFun( feaRcdObj.ideStr, { status : 'cancelled' } ) } // What: Cancel Feature Call. Why: The user is dismissing this App Features card entirely. How: This marks the feature cancelled via actStoObj.setFeaFun.
			onPlaFun={ () => onPlaTutFun( 'appFeature', feaRcdObj.ideStr ) }                     // What: Play Feature Call. Why: This card's own tutorial should start playing. How: This calls onPlaTutFun with the appFeature kind and ID.
			onUncFun={ () => onUncFeaFun( feaRcdObj.ideStr ) }                                    // What: Uncheck Feature Call. Why: This App Features card should go back to unresolved. How: This calls onUncFeaFun with the feature's own ID.
		/> // What: Tutorial Card Component. Why: This is one App Feature's own launcher card. How: This passes the feature's own label, time, page, state, and handlers to the shared card.


	);


}

// #endregion AppFeaCom

// #endregion Components



// #region Exports

export { AppFeaCom }; // What: Named Export. Why: The app feature card is this file's one public binding. How: This exports AppFeaCom by name.

// #endregion Exports


