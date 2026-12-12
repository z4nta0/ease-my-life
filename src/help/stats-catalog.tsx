


// #region Imports

import { SHA_HEL_OBJ } from './shared-items.tsx'; // What: Shared Help Object. Why: The title and body of an item that other catalogs explain the same way live in one place. How: Each shared item below spreads its entry from this object.


import type { HelIteTyp } from './catalog-item.ts'; // What: Help Item Type. Why: Every item in this catalog shares the one shape help mode reads. How: This types STA_HEL_ARR.

// #endregion Imports



/**
 * stats-catalog.tsx = Stats Catalog
 *
 * @summary
 * The on-demand help catalog for the Stats tab, which help mode (see
 * help/mode.tsx) highlights and explains one item at a time.
 *
 * Copy is largely forked from onboarding/page-steps.tsx's own STA_TAR_OBJ
 * catalog, same targets, same underlying explanation, with directive tour
 * language ("click Next", "click Done when ready", "these buttons are disabled
 * for this tutorial") stripped out, since a help-mode tip has no steps to
 * advance through and no tutorial disables anything it points at.
 *
 * One item per distinct piece of functionality, not one per DOM element, so
 * a row of related controls gets one tip explaining what the whole row does
 * rather than one per control. Every item is a HelIteTyp, whose fields are
 * documented once on the type in catalog-item.ts, so no item repeats their
 * comments; each item's opening line carries its identity comment instead.
 *
 * Sections:
 *  - Constants
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const STR_BOD_ELE : React.JSX.Element = <>This shows your current streak of consecutive days where you’ve completed all items in your todo list.</>; // What: Streak Body Element. Why: The all-time and the picker-scoped streak tips explain the streak in the same words. How: Both items' bodEle read this one element.



const STA_HEL_ARR : HelIteTyp[] = [ // What: Stats Help Array. Why: This is the on-demand help catalog for the Stats tab, one entry per distinct piece of functionality on that page rather than one per DOM element. How: This is the item list help mode reads for the Stats tab.


	// #region Stats Header

	{ // What: Home Link Help Item. Why: This is the on-demand help tip for the Home Link element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.brandMark, // What: Home Link Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr : 'brandMark',
		selStr : '[data-element-name-hook~="heaLeaDiv"] [data-element-name-hook~="braMarBut"]'


	},

	{ // What: Group Filter Help Item. Why: This is the on-demand help tip for the Group Filter element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.groupFilter, // What: Group Filter Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr : 'groupFilter',
		selStr : '[data-element-name-hook~="groFilDiv"] [data-element-name-hook~="filPilBut"]'


	},

	{ // What: Type Filter Help Item. Why: This is the on-demand help tip for the Type Filter element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'typeFilter',
		selStr : '[data-element-name-hook~="typFilDiv"] [data-element-name-hook~="filPilBut"]',
		titStr : 'Type Filter',

		bodEle : <>This filters the pickers row below by type. You can select a picker mode (Truly Random, Weighted, Dynamic Weighted, Ease Up, or Ease Down), Conditionals, or Reminders. It works independently of the Group filter above, and both narrow the row together.</>


	},

	{ // What: Show Selector Help Item. Why: This is the on-demand help tip for the Show Selector element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.showSelector, // What: Show Selector Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr : 'pickersFilter',
		selStr : '[data-element-name-hook~="scoTabDiv"] [data-element-name-hook~="scoTabBut"]'


	},

	{ // What: Range Filter Help Item. Why: This is the on-demand help tip for the Range Filter element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'rangeFilter',
		selStr : '[data-element-name-hook~="ranPilDiv"] [data-element-name-hook~="ranPilBut"]',
		titStr : 'Range Filter',

		bodEle : <>This further narrows your selection by date range, with ranges from 1 week to 1 year to all time.</>


	},

	// #endregion Stats Header



	// #region Headline Numbers

	// Three different card sets share the same position (between the Range filter and the heatmap/breakdown below), one per scope: "All"/a specific picker, "Reminders", and "Conditionals". Each card carries its own hook and class in tab-stats.tsx, so each can be told apart from the others. // padXcoNum/padYcoNum: 4, these 4 cards sit in a CSS grid with an 11px gap (both row-gap and column-gap, since it's a single `gap` on .staRowDiv), so the default 8px pad on each side would overlap a neighbor's own pad by 5px, on whichever edge is shared (right/left in the desktop single-row layout, all four edges in the 2x2 grid at 640px and below). 4+4=8 leaves 3px of daylight in the 11px gap instead. // The "All" scope and a specific picker's scope both render these same cards, so each gets its own entry below, told apart by the data-picker-scope-active attribute, with its own title/copy.
	{ // What: Day Streak Help Item. Why: This is the on-demand help tip for the Day Streak element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statStreak',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="staStkDiv"]:not([data-picker-scope-active])',
		titStr    : 'Day Streak',

		bodEle : STR_BOD_ELE


	},

	{ // What: Full Days Help Item. Why: This is the on-demand help tip for the Full Days element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statFullDays',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="staFulDiv"]:not([data-picker-scope-active])',
		titStr    : 'Full Days',

		bodEle : <>This shows the number of days where you completed everything in your todo list that day, compared to the number of total active days shown next to it.</>


	},

	{ // What: Items Done Help Item. Why: This is the on-demand help tip for the Items Done element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statDone',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="staDonDiv"]:not([data-picker-scope-active])',
		titStr    : 'Items Done',

		bodEle : <>This shows the total number of items you’ve completed in this range.</>


	},

	{ // What: Completion Rate Help Item. Why: This is the on-demand help tip for the Completion Rate element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statRate',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="staRatDiv"]:not([data-picker-scope-active])',
		titStr    : 'Completion Rate',

		bodEle : <>This shows the percentage of items you’ve completed, out of every item that was in your todo list in this range.</>


	},

	{ // What: Picker Day Streak Help Item. Why: This is the on-demand help tip for the Picker Day Streak element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statPickerStreak',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="staStkDiv"][data-picker-scope-active]',
		titStr    : 'Picker Day Streak',

		bodEle : STR_BOD_ELE


	},

	{ // What: Picker Full Days Help Item. Why: This is the on-demand help tip for the Picker Full Days element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statPickerFullDays',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="staFulDiv"][data-picker-scope-active]',
		titStr    : 'Picker Full Days',

		bodEle : <>This shows the number of days where you’ve completed everything in your todo list for that day, compared to the number of total active days shown next to it.</>


	},

	{ // What: Picker Items Done Help Item. Why: This is the on-demand help tip for the Picker Items Done element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statPickerDone',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="staDonDiv"][data-picker-scope-active]',
		titStr    : 'Picker Items Done',

		bodEle : <>This shows the total number of items that you’ve completed for your selected range.</>


	},

	{ // What: Picker Completion Rate Help Item. Why: This is the on-demand help tip for the Picker Completion Rate element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statPickerRate',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="staRatDiv"][data-picker-scope-active]',
		titStr    : 'Picker Completion Rate',

		bodEle : <>This shows the percentage of items that you’ve completed, out of every item that was in your todo list.</>


	},

	// padXcoNum/padYcoNum: 4, same .staRowDiv (11px gap) bleed fix as the other headline-card rows: default 8px pad on each side overlaps a neighbor's own pad across the shared edge, side by side on wide viewports and 2x2 on narrow ones.
	{ // What: Reminders Completed Help Item. Why: This is the on-demand help tip for the Reminders Completed element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statRemDone',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="remDonDiv"]',
		titStr    : 'Reminders Completed',

		bodEle : <>This shows the total number of reminders that you’ve completed for your selected range.</>


	},

	{ // What: Reminders This Week Help Item. Why: This is the on-demand help tip for the Reminders This Week element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statRemWeek',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="remWeeDiv"]',
		titStr    : 'Reminders This Week',

		bodEle : <>This shows the number of reminders that you’ve completed in the last 7 days, regardless of your selected range.</>


	},

	{ // What: Reminders Active Days Help Item. Why: This is the on-demand help tip for the Reminders Active Days element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statRemActive',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="remActDiv"]',
		titStr    : 'Reminders Active Days',

		bodEle : <>This shows the total number of days for your selected range where you’ve completed at least one reminder.</>


	},

	{ // What: Reminders Busiest Day Help Item. Why: This is the on-demand help tip for the Reminders Busiest Day element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statRemBusiest',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="remBusDiv"]',
		titStr    : 'Reminders Busiest Day',

		bodEle : <>This shows the highest number of reminders that you’ve completed in a single day for your selected range.</>


	},

	// padXcoNum/padYcoNum: 4, same .staRowDiv (11px gap) bleed fix as the other headline-card rows: default 8px pad on each side overlaps a neighbor's own pad across the shared edge, side by side on wide viewports and 2x2 on narrow ones.
	{ // What: Conditionals Triggered Help Item. Why: This is the on-demand help tip for the Conditionals Triggered element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statCondFired',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="conFirDiv"]',
		titStr    : 'Conditionals Triggered',

		bodEle : <>This shows the total number of times that any conditional has been triggered for your selected range.</>


	},

	{ // What: Conditionals Cycles Help Item. Why: This is the on-demand help tip for the Conditionals Cycles element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statCondCycles',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="conCycDiv"]',
		titStr    : 'Conditionals Cycles',

		bodEle : <>This shows the total number of cycles that any conditional was evaluated over for your selected range, regardless of whether it was triggered or not.</>


	},

	{ // What: Conditionals Fire Rate Help Item. Why: This is the on-demand help tip for the Conditionals Fire Rate element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statCondRate',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="conRatDiv"]',
		titStr    : 'Conditionals Fire Rate',

		bodEle : <>This shows the percentage of evaluated cycles that resulted in a triggered conditional for your selected range.</>


	},

	{ // What: Conditionals Last Fired Help Item. Why: This is the on-demand help tip for the Conditionals Last Fired element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statCondLast',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="conLasDiv"]',
		titStr    : 'Conditionals Last Fired',

		bodEle : <>This shows the most recent date that any conditional in your selected range was triggered.</>


	},

	{ // What: Activity Heatmap Help Item. Why: This is the on-demand help tip for the Activity Heatmap element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'heatmap',
		selStr : '[data-element-name-hook~="heaMapDiv"]',
		titStr : 'Activity Heatmap',

		bodEle : <>This visualizes your completed activity over time, with each day shaded by how much you got done. If you click on any day, more details for it will be shown below the heatmap.</>


	},

	// #endregion Headline Numbers



	// #region All Scope Only

	{ // What: Conditional Statistics Help Item. Why: This is the on-demand help tip for the Conditional Statistics element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'statConditionalsSummary',
		selStr : '[data-element-name-hook~="conSumDiv"]',
		titStr : 'Conditional Statistics',

		bodEle : <>This summarizes your conditionals’ activity for your selected range. It includes how many times they’ve triggered, their overall fire rate, and a per-conditional breakdown. It will only show if you have at least one conditional.</>


	},

	{ // What: Reminders Statistics Help Item. Why: This is the on-demand help tip for the Reminders Statistics element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'statRemindersSummary',
		selStr : '[data-element-name-hook~="remSumDiv"]',
		titStr : 'Reminders Statistics',

		bodEle : <>This summarizes your completed reminders’ activity for your selected range, along with a short recent-activity list. It will only show if you have the “Include in Stats” toggle enabled for reminders.</>


	},

	{ // What: Picker Items Chosen Type Help Item. Why: This is the on-demand help tip for the Picker Items Chosen Type element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'statSource',
		selStr : '[data-element-name-hook~="souBreDiv"]',
		titStr : 'Picker Items Chosen Type',

		bodEle : <>This breaks down how your picker items made it onto your todo list. This includes items that were auto-generated, re-rolled, or hand-picked from the Pickers tab.</>


	},

	{ // What: Picker Items Most Picked Help Item. Why: This is the on-demand help tip for the Picker Items Most Picked element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statMostPicked',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="mosPicDiv"]',
		titStr    : 'Picker Items Most Picked',

		bodEle : <>This lists the 5 picker items that have been picked the most for your selected range.</>


	},

	{ // What: Picker Items Least Picked Help Item. Why: This is the on-demand help tip for the Picker Items Least Picked element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr    : 'statColdest',
		padXcoNum : 4,
		padYcoNum : 4,
		selStr    : '[data-element-name-hook~="rarIteDiv"]',
		titStr    : 'Picker Items Least Picked',

		bodEle : <>This lists the 5 picker items that have been picked the least for your selected range. This excludes any picker items that are currently inactive.</>


	},

	// #endregion All Scope Only



	// #region Conditionals Scope Only

	{ // What: Conditionals Breakdown Help Item. Why: This is the on-demand help tip for the Conditionals Breakdown element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'statCondBreakdown',
		selStr : '[data-element-name-hook~="conBreDiv"]',
		titStr : 'Conditionals Breakdown',

		bodEle : <>This breaks down every conditional for your selected range individually. You can switch between fire rate, triggers, cycles, interval, and last fired to see each conditional from a different angle.</>


	},

	// #endregion Conditionals Scope Only



	// #region Reminders Scope Only

	{ // What: Reminders Completed Type Help Item. Why: This is the on-demand help tip for the Reminders Completed Type element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'statRemType',
		selStr : '[data-element-name-hook~="remTypDiv"]',
		titStr : 'Reminders Completed Type',

		bodEle : <>This breaks down your completed reminders by type, one-time versus recurring, for your selected range.</>


	},

	{ // What: Reminders Breakdown Help Item. Why: This is the on-demand help tip for the Reminders Breakdown element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'statRemBreakdown',
		selStr : '[data-element-name-hook~="remBreDiv"]',
		titStr : 'Reminders Breakdown',

		bodEle : <>This breaks down every reminder for your selected range individually. You can switch between recent completions, total completions, and skips to see each reminder from a different angle.</>


	},

	// #endregion Reminders Scope Only



	// #region Single-Picker Scope Only

	// Same 3-way split as the Pickers page's own Picker Name/Picker Type/Picker Explanation (see those entries' own comments), not a single combined highlight, the "Conditionals" and "Reminders" scopes have no equivalent block, so there's nothing to split there.
	{ // What: Picker Name Help Item. Why: This is the on-demand help tip for the Picker Name element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.pickerName, // What: Picker Name Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr    : 'pickerName',
		padYcoNum : 2, // padYcoNum: 2, the mode pill sits only 4px below, a little tighter than the Pickers page's 6px (see .picIdeDiv's own --pil-top-mar in tab-stats.module.css); the default 8px pad on each side would overlap by 12px otherwise.
		selStr    : '[data-element-name-hook~="picIdeDiv"] [data-element-name-hook~="picTitHea"]'


	},

	{ // What: Picker Type Help Item. Why: This is the on-demand help tip for the Picker Type element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.pickerTypePill, // What: Picker Type Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr    : 'pickerTypePill',
		padYcoNum : 2, // padYcoNum: 2, see pickerName's own comment, same 4px gap, same fix.
		selStr    : '[data-element-name-hook~="picIdeDiv"] [data-element-name-hook~="modPilSpa"]'


	},

	{ // What: Picker Explanation Help Item. Why: This is the on-demand help tip for the Picker Explanation element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		...SHA_HEL_OBJ.pickerExplanation, // What: Picker Explanation Spread. Why: This item's title and body are the same in every catalog that explains it. How: This spreads in the shared title and body, and the identifier and selector below are this catalog's own.

		ideStr : 'pickerExplanation',
		selStr : '[data-element-name-hook~="picIdeDiv"] [data-element-name-hook~="picHinPar"]'


	},

	{ // What: Picker Breakdown Help Item. Why: This is the on-demand help tip for the Picker Breakdown element. How: HelOveCom highlights this item's own selStr target and opens this tip from its badge.


		ideStr : 'pickerBreakdown',
		selStr : '[data-element-name-hook~="breCarDiv"]',
		titStr : 'Picker Breakdown',

		bodEle : <>This breaks down every picker item for your selected range individually. You can switch between pick count, pick frequency, last picked date, and more to see each picker item from a different angle.</>


	}

	// #endregion Single-Picker Scope Only


];

// #endregion Constants



// #region Exports

export { STA_HEL_ARR }; // What: Named Export. Why: This catalog is the file's one public binding. How: This exports the catalog by name.

// #endregion Exports


