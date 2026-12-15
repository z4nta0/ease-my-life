


/**
 * live-project.ts = Live Project
 *
 * @summary
 * The ID of the real Firebase project the production app talks to, shared
 * by the app, its Netlify Functions, and the tests. It lives apart from
 * constants.ts because it has no imports and reads no build-time values, so
 * a bundled function and a script under Node's own runner can load it too.
 *
 * Sections:
 *  - Constants
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const LIV_PRO_STR = 'ease-my-life-4ce18'; // What: Live Project String. Why: Production signs in to the real project, whose ID is also part of its auth domain and storage bucket. How: This is its ID.

// #endregion Constants



// #region Exports

export { LIV_PRO_STR }; // What: Named Export. Why: The live project's name is set in one place. How: This exports LIV_PRO_STR by name.

// #endregion Exports


