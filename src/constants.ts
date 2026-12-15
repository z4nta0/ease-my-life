


/**
 * constants.ts = Shared Constants
 *
 * @summary
 * Shared constants: copy and values that more than one file needs. Lives
 * apart from the tabs so they can share a value without importing each
 * other.
 *
 * Sections:
 *  - Constants
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

/**
 * APP_VER_STR = App Version String
 *
 * @summary
 * Injected from package.json's own "version" field at build time by
 * vite.config.ts (see __APP_VERSION__), so package.json stays the one source
 * of the version. The typeof guard keeps this rendering a sane fallback if
 * the define is ever missing, such as running a file outside the real Vite
 * build.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const APP_VER_STR = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : null; // What: App Version String. Why: The build version has to come from package.json rather than a hand-maintained copy. How: This reads the build-time __APP_VERSION__ define, falling back to null when it is missing.



const EUR_WAR_STR = 'Warning: If this picker contains a lot of items, then any given item will not always be picked within its range. This is because many items will be fully charged and competing to be picked. Items with shorter durations have a higher chance of being picked.'; // What: Ease-Up-Range Warning String. Why: The ease-up range warning is shared copy, kept in one place rather than duplicated inline. How: This is the warning text.



const SYN_PRI_STR = '$9.99'; // What: Sync Price String. Why: The sync upgrade's price is named before anyone opens the checkout. How: This is the one-time price, which must match the Polar product and index.html's structured data.



const TAB_OBJ_ARR = [ // What: Tab Object Array. Why: This defines the fixed set of tabs that TabBarCom renders. How: This is mapped over in TabBarCom's JSX to render one nav button per entry.


	{ icoStr : 'today',    ideStr : 'today',    labStr : 'Today'    }, // What: Icon String. Why: This selects the tab's icon glyph. How: This is passed to IcoSvgCom's name prop. // What: Identifier String. Why: This uniquely identifies the tab. How: This is compared against actIdeStr for active-state styling and passed to onChange when clicked. // What: Label String. Why: This names the tab for the user. How: This is rendered as the tab's visible text.
	{ icoStr : 'picker',   ideStr : 'picker',   labStr : 'Pickers'  }, // What: Icon String. Why: This selects the tab's icon glyph. How: This is passed to IcoSvgCom's name prop. // What: Identifier String. Why: This uniquely identifies the tab. How: This is compared against actIdeStr for active-state styling and passed to onChange when clicked. // What: Label String. Why: This names the tab for the user. How: This is rendered as the tab's visible text.
	{ icoStr : 'stats',    ideStr : 'stats',    labStr : 'Stats'    }, // What: Icon String. Why: This selects the tab's icon glyph. How: This is passed to IcoSvgCom's name prop. // What: Identifier String. Why: This uniquely identifies the tab. How: This is compared against actIdeStr for active-state styling and passed to onChange when clicked. // What: Label String. Why: This names the tab for the user. How: This is rendered as the tab's visible text.
	{ icoStr : 'data',     ideStr : 'data',     labStr : 'Data'     }, // What: Icon String. Why: This selects the tab's icon glyph. How: This is passed to IcoSvgCom's name prop. // What: Identifier String. Why: This uniquely identifies the tab. How: This is compared against actIdeStr for active-state styling and passed to onChange when clicked. // What: Label String. Why: This names the tab for the user. How: This is rendered as the tab's visible text.
	{ icoStr : 'settings', ideStr : 'settings', labStr : 'Settings' }  // What: Icon String. Why: This selects the tab's icon glyph. How: This is passed to IcoSvgCom's name prop. // What: Identifier String. Why: This uniquely identifies the tab. How: This is compared against actIdeStr for active-state styling and passed to onChange when clicked. // What: Label String. Why: This names the tab for the user. How: This is rendered as the tab's visible text.


];

const TAB_LAB_OBJ : Record< string, string > = Object.fromEntries( TAB_OBJ_ARR.map( ( tabConObj ) => [ tabConObj.ideStr, tabConObj.labStr ] ) ); // What: Tab Label Object. Why: Several places name a tab by its ID and must show the same words as the tab bar. How: This maps each TAB_OBJ_ARR entry's ID to its label.



/**
 * TIP_URL_STR = Tip URL String
 *
 * @summary
 * The address of the Ko-fi page behind the About section's "Buy Me a Coffee"
 * button. It's read from the VITE_TIP_URL build setting rather than written
 * here, so the button can ship before the page exists and the address can
 * change without a code change. Netlify supplies it to the production build,
 * the test suites supply a placeholder, and a build without it shows the
 * button disabled as "Coming Soon".
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const TIP_URL_STR = import.meta.env.VITE_TIP_URL || null; // What: Tip URL String. Why: The "Buy Me a Coffee" button opens the Ko-fi tip page. How: This reads the VITE_TIP_URL build setting, falling back to null when it isn't set.

// #endregion Constants



// #region Exports

export { APP_VER_STR, EUR_WAR_STR, SYN_PRI_STR, TAB_LAB_OBJ, TAB_OBJ_ARR, TIP_URL_STR }; // What: Named Exports. Why: The app's build version, warning copy, sync price, tab, and tip address constants are set once and shared by the whole app. How: This exports those constants by name.

// #endregion Exports


