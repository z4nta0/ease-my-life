


/**
 * targets.tsx = Targets
 *
 * @summary
 * A single-export file: NAV_TAR_OBJ, the shared nav-target catalog for
 * onboarding overlays. See NAV_TAR_OBJ's own comment right below for its
 * design rationale.
 *
 * Sections:
 *  - Constants
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

// #region NAV_TAR_OBJ

/**
 * NAV_TAR_OBJ = Nav Target Object
 *
 * @summary
 * Shared target-and-description catalog for onboarding overlays that
 * spotlight a nav bar page button ([data-tab-button-key="..."]). It is one
 * source of truth rather than a copy per overlay, keyed by the same page IDs
 * as ONB_EPT_ARR's own pagStr field in onboarding-checklist.ts.
 *
 * Each entry holds content only (selStr/titStr/bodEle), no navigation
 * (priStr/bacBoo/runFun), so an overlay adds its own tour-flow framing, such
 * as "let's explore this page now", instead of having it forced into the
 * shared text.
 *
 * Every entry below shares this exact shape, and none of them repeat these
 * same fields' own boilerplate comments on their own lines (see the
 * "Repeated-shape object literals" comment exception in CLAUDE.md):
 *
 * - `bodEle` (Element): Body Element is a plain description of what the
 *   page is, written to stand alone with no reference to "this tour" or
 *   "the next step" baked in, so it reads fine wherever it's reused; it is
 *   written as JSX so specific phrases can be bolded.
 *
 * - `selStr` (String): Selector String is the actual DOM selector the
 *   overlay spotlights, matching the nav bar's own data-tab-button-key
 *   attribute for this page.
 *
 * - `titStr` (String): Title String is the overlay's own callout
 *   heading, naming this page.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const NAV_TAR_OBJ : Record< string, { bodEle : React.ReactNode, selStr : string, titStr : string } > = { // What: Nav Target Object. Why: This is the shared onboarding nav-target catalog, kept as one source of truth instead of duplicating each page's selector/title/body per consumer. How: This is a lookup keyed by page ID.


	data : { // What: Data Nav Target Object. Why: This is the nav-target descriptor for the Data page's own tab button. How: This is keyed 'data'.


		selStr : '[data-tab-button-key="data"]',
		titStr : 'The Data Page',

		bodEle : <>The Data page is <b>where you can view and edit all of your created data</b> and can be found using the database storage icon indicated here. The Data page content includes all of your reminders, pickers, and their associated items.</>


	},

	picker : { // What: Picker Nav Target Object. Why: This is the nav-target descriptor for the Pickers page's own tab button. How: This is keyed 'picker'.


		selStr : '[data-tab-button-key="picker"]',
		titStr : 'The Pickers Page',

		bodEle : <>The Pickers page is <b>where you can create new pickers</b> and can be found using the shuffle icon indicated here. You can also <b>manually run any picker, as well as send a specific item to your todo list</b>, from the Pickers page.</>


	},

	settings : { // What: Settings Nav Target Object. Why: This is the nav-target descriptor for the Settings page's own tab button. How: This is keyed 'settings'.


		selStr : '[data-tab-button-key="settings"]',
		titStr : 'The Settings Page',

		bodEle : <>The Settings page is where you can customize various aspects of the app and can be found using the gear icon indicated here. The Settings page allows you to change the app’s theme and animations, adjust the Daily Generator, customize holiday observances, <b>install the app</b>, export or import your data, and contact the developer.</>


	},

	stats : { // What: Stats Nav Target Object. Why: This is the nav-target descriptor for the Stats page's own tab button. How: This is keyed 'stats'.


		selStr : '[data-tab-button-key="stats"]',
		titStr : 'The Stats Page',

		bodEle : <>The Stats page is where you can find a <b>breakdown of all the statistics associated with your created data</b> and can be found using the bar graph icon indicated here. As you continue to use the app over time, this page will be extremely useful.</>


	},

	today : { // What: Today Nav Target Object. Why: This is the nav-target descriptor for the Today page's own tab button. How: This is keyed 'today'.


		selStr : '[data-tab-button-key="today"]',
		titStr : 'The Today Page',

		bodEle : <>The Today page is the main page of the app and can be found using the calendar icon indicated here. The Today page is <b>where your auto-generated todo list will be displayed every day</b>.</>


	}


};

// #endregion NAV_TAR_OBJ

// #endregion Constants



// #region Exports

export { NAV_TAR_OBJ }; // What: Named Export. Why: The nav target catalog is this file's one public binding. How: This exports NAV_TAR_OBJ, the sole binding this file defines.

// #endregion Exports


