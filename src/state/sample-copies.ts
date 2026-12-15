


// #region Imports

import { ONB_ASP_ARR } from './onboarding-seed-data.ts'; // What: Onboarding All-Sample-Pickers Array. Why: This is every sample picker's own template, the full set a copy is made of. How: This is iterated by sedSamFun below.


import type { ActStoTyp } from './store.ts';            // What: Action Store Type. Why: The copies are added through the store's actions. How: This types sedSamFun's actStoObj.
import type { StaAppTyp } from '../core/data-model.ts'; // What: State App Type. Why: The seeding checks which copies already exist. How: This types sedSamFun's staAppObj.

// #endregion Imports



/**
 * sample-copies.ts = Sample Copies
 *
 * @summary
 * The copy loop shared by every feature that seeds disposable copies of the
 * onboarding sample pickers under an ID namespace of its own, such as the
 * page tours, and the day pin those features give a weekly sample reminder.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region sedSamFun

/**
 * sedSamFun = Seed Samples Function
 *
 * @summary
 * Adds a disposable copy of every onboarding sample picker under the ID that
 * copIdeFun derives from the sample's own ID. Each copy carries the sample's
 * name, group, and mode, with its items stripped of their own IDs. A copy
 * that already exists is skipped, so seeding again can't create duplicate-ID
 * pickers.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param staAppObj - State App Object: {@link useAppStaFun}
 * @param actStoObj - Action Store Object: {@link useAppStaFun}
 * @param copIdeFun - Copy Identifier Function: Derives a copy's ID from its
 *                    sample's ID, such as the page tours' pt_ prefix.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * sedSamFun(staAppObj, actStoObj, samCopFun) // => void
 * ```
 *
*/

const sedSamFun = ( staAppObj : StaAppTyp, actStoObj : ActStoTyp, copIdeFun : ( samIdeStr : string ) => string ) : void => { // What: Seed Samples Function. Why: Seeding a disposable copy of every onboarding sample picker is one routine whose only variable is how a copy's ID is derived. How: This adds one copy per ONB_ASP_ARR entry, skipping any already seeded.


	ONB_ASP_ARR.forEach( ( samPicObj ) => { // What: Sample Picker Object Loop. Why: Every sample picker's own template needs its own disposable copy. How: This iterates ONB_ASP_ARR, seeding one copy per entry.


		const copIdeStr = copIdeFun( samPicObj.id ); // What: Copy Identifier String. Why: This copy's own ID must never collide with the real hidden picker's own ID. How: This derives it from samPicObj's own ID via copIdeFun.


		if ( staAppObj.pickers.some( ( exiPicObj ) => exiPicObj.id === copIdeStr ) ) return; // What: Existing Copy Guard. Why: Seeding again must not create a duplicate-ID picker. How: This returns early whenever a picker with this exact copy ID already exists.



		actStoObj.addPicFun({ // What: Add Picker Call. Why: This is the real, interactive disposable copy. How: This adds a picker under copIdeStr, copying samPicObj's own name/group/mode/items.


			group : samPicObj.group,                                                          // What: Group Field. Why: The disposable copy must sit in the same group as the real sample picker. How: This copies samPicObj's own group verbatim.
			id    : copIdeStr,                                                                // What: ID Field. Why: This copy's own ID must be copIdeStr, not the real sample's own ID, so it can never collide with it. How: This uses the already-derived copIdeStr.
			items : samPicObj.items.map( ( { id : oldIdeStr, ...iteResObj } ) => iteResObj ), // What: Items Field. Why: Items keep their own name/weight/ease fields but must drop their real ID; passing the real sample's own item IDs through would collide with the real hidden picker's own items in state.items. How: This destructures each item, discarding its own ID and keeping the rest.
			mode  : samPicObj.mode,                                                           // What: Mode Field. Why: The disposable copy must use the same picker mode as the real sample. How: This copies samPicObj's own mode verbatim.
			name  : samPicObj.name                                                            // What: Name Field. Why: The disposable copy should display with the real sample's own name. How: This copies samPicObj's own name verbatim.


		});


	} );


};

// #endregion sedSamFun



// #region weeDayFun

/**
 * weeDayFun = Weekly Day Function
 *
 * @summary
 * The day pin a sample reminder gets so a weekly one is due today. A sample
 * that repeats weekly gets a daysOfWeek list holding today's weekday, and any
 * other repeat gets nothing, so the result can be spread into the reminder
 * being added.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param repValStr - Repeat Value String: The sample reminder's repeat kind.
 *
 * @returns An object with daysOfWeek for a weekly repeat, or an empty object.
 *
 * @example
 * ```ts
 * weeDayFun('weekly') // => { daysOfWeek : [ 3 ] }
 * ```
 *
*/

const weeDayFun = ( repValStr : string | undefined ) : { daysOfWeek? : number[] } => repValStr === 'weekly' ? { daysOfWeek : [ new Date().getDay() ] } : {}; // What: Weekly Day Function. Why: A weekly sample reminder should show up today, not on whatever day it happened to be authored for. How: This pins daysOfWeek to the current local weekday for a weekly repeat, else returns an empty object.

// #endregion weeDayFun

// #endregion Helpers



// #region Exports

export { sedSamFun, weeDayFun }; // What: Named Exports. Why: The shared copy loop and the weekly day pin are used by features outside this file. How: This exports sedSamFun and weeDayFun by name.

// #endregion Exports


