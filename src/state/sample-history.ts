


// #region Imports

import { hydStaFun   } from './onboarding-seed-data.ts'; // What: Hydrate Stats Function. Why: The borrowed sample history needs converting from its static template shape into real pickLog rows. How: This is called on the lazily imported ONB_STA_OBJ inside impHisFun.
import { ONB_SPI_ARR } from './onboarding-seed-data.ts'; // What: Onboarding Sample-Picker-Identifiers Array. Why: Every real sample picker (not a disposable copy) is unhidden and rehidden by ID. How: This is iterated and matched against in this file.


import type { ActStoTyp } from './store.ts';            // What: Action Store Type. Why: Both helpers change state through the shared actions. How: This types each actStoObj parameter.
import type { StaAppTyp } from '../core/data-model.ts'; // What: State App Type. Why: Unhiding reads the current state. How: This types unhHisFun's staAppObj.

// #endregion Imports



/**
 * sample-history.ts = Sample History
 *
 * @summary
 * Borrows the real hidden onboarding sample pickers, with their year of
 * precomputed pick history, whenever the Stats page needs something genuine to
 * demonstrate (its own page tour, and help mode), and hides them again
 * afterward.
 *
 * Sections:
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region impHisFun

/**
 * impHisFun = Import History Function
 *
 * @summary
 * Lazily imports the precomputed sample history template, converts its
 * day-offsets into real dates through hydStaFun, and seeds it. The template is
 * large, so it stays out of the main bundle until it's needed. A failed import
 * is logged rather than thrown, and a later run with no sample history tries
 * it again.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param actStoObj - Action Store Object: The shared app actions object.
 *
 * @returns A promise that settles once the history is seeded or the failure is
 *          logged, with no value.
 *
 * @example
 * ```ts
 * impHisFun(actStoObj) // => Promise<void>
 * ```
 *
*/

const impHisFun = ( actStoObj : ActStoTyp ) : Promise< void > => { // What: Import History Function. Why: The sample pickers' history is seeded from one place. How: This imports the stats data, hydrates it, and seeds it.


	return import( './onboarding-stats-data.ts' ).then( ( { ONB_STA_OBJ } ) => { // What: Stats Data Import. Why: The precomputed sample history template is large enough to warrant a lazy, on-demand import instead of a static one. How: This dynamically imports onboarding-stats-data.ts, then seeds its own ONB_STA_OBJ export.


		actStoObj.sedHisFun( hydStaFun( ONB_STA_OBJ ) ); // What: Seed History Call. Why: The static template needs converting into real pickLog rows before it means anything to the Stats tab. How: This calls actStoObj.sedHisFun with hydStaFun's own converted result.


	} ).catch( ( errCatObj ) => console.warn( errCatObj ) ); // What: Import Failure Catch. Why: The dynamic import can reject, and a failed backfill must not surface as an unhandled rejection. How: This logs the error with console.warn.


};

// #endregion impHisFun



// #region samHidFun

/**
 * samHidFun = Sample Hidden Function
 *
 * @summary
 * Hides or unhides every real onboarding sample picker.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param actStoObj - Action Store Object: The shared app actions object.
 * @param isaHidBoo - Is-A Hidden Boolean: Whether the samples become hidden.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * samHidFun(actStoObj, true) // => void
 * ```
 *
*/

const samHidFun = ( actStoObj : ActStoTyp, isaHidBoo : boolean ) : void => { // What: Sample Hidden Function. Why: The tours and help mode hide and unhide the same sample pickers. How: This updates every ONB_SPI_ARR entry's hidden field.


	ONB_SPI_ARR.forEach( ( samIdeStr ) => actStoObj.updPicFun( samIdeStr, { hidden : isaHidBoo } ) ); // What: Sample Hidden Call. Why: Every real sample picker has to change together. How: This updates each one's hidden field to isaHidBoo.


};

// #endregion samHidFun



// #region hidHisFun

/**
 * hidHisFun = Hide History Function
 *
 * @summary
 * Hides every real sample picker again once whatever borrowed them through
 * unhHisFun (the Stats page tour, or help mode on the Stats page) ends.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param actStoObj - Action Store Object: The shared app actions object.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * hidHisFun(actStoObj) // => void
 * ```
 *
*/

const hidHisFun = ( actStoObj : ActStoTyp ) : void => { // What: Hide History Function. Why: The real sample pickers borrowed for the Stats page must go back to hidden once that is over. How: This hides every sample picker through samHidFun.


	samHidFun( actStoObj, true ); // What: Hide Sample Picker Call. Why: Every sample picker unhHisFun could have unhidden must go back to hidden. How: This calls samHidFun with true.


};

// #endregion hidHisFun



// #region unhHisFun

/**
 * unhHisFun = Unhide History Function
 *
 * @summary
 * Unhides every real onboarding sample picker so the Stats page has genuine
 * history to show, for both the Stats page tour and help mode. Neither needs a
 * disposable copy: Stats has no edit or delete controls, and a copy would
 * start with zero pick history, leaving the heatmap and breakdown empty, the
 * opposite of what either is trying to demonstrate. hidHisFun hides them again
 * afterward.
 *
 * The sample pickers normally already carry about a year of precomputed
 * pickLog history, seeded along with them (see onboarding/welcome-tour.tsx),
 * but that history can be missing, such as when the Welcome Tour's import of
 * it was cut short. This backfills the same precomputed history, lazily
 * imported, guarded by existence (any pickLog row already belonging to a
 * sample picker), so a run after the history has landed can't duplicate rows.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param staAppObj - State App Object: The entire app's own persisted state,
 *                    checked so nothing already seeded is seeded twice.
 * @param actStoObj - Action Store Object: The shared app actions object.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * unhHisFun(staAppObj, actStoObj) // => void
 * ```
 *
*/

const unhHisFun = ( staAppObj : StaAppTyp, actStoObj : ActStoTyp ) : void => { // What: Unhide History Function. Why: The Stats page's own heatmap/breakdown need real sample history to demonstrate, not an empty disposable copy. How: This unhides every real sample picker, backfilling its own pickLog history if none exists yet.


	samHidFun( actStoObj, false ); // What: Unhide Sample Picker Call. Why: The Stats tour's own steps need every sample picker visible. How: This calls samHidFun with false.


	if ( !( staAppObj.pickLog || [] ).some( ( curRowObj ) => ONB_SPI_ARR.includes( curRowObj.pickerId ) ) ) { // What: Missing History Check. Why: The Stats page needs the sample pickers' precomputed history, which can be missing, such as when the Welcome Tour's import of it was cut short. How: This checks whether any existing pickLog row already belongs to a sample picker.


		impHisFun( actStoObj ); // What: History Import Call. Why: The missing sample history has to be seeded. How: This calls impHisFun, so the next unhHisFun run with no sample history tries again after a failure.


	}


};

// #endregion unhHisFun

// #endregion Helpers



// #region Exports

export { hidHisFun, impHisFun, samHidFun, unhHisFun }; // What: Named Exports. Why: The sample pickers' history is hidden, seeded, and unhidden through these. How: This exports them by name.

// #endregion Exports


