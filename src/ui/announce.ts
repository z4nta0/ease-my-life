


/**
 * announce.ts = Announce
 *
 * @summary
 * The app's screen-reader live region. The module creates one visually hidden
 * polite status element on load and assigns annStaFun, which announces a short
 * message through it, clearing the text first so a repeated message is still
 * read aloud. It also carries one announcement across a reload: a note
 * kept in session storage, written just before a page reload, is read and
 * removed at the next launch and announced once.
 *
 * Sections:
 *  - Constants
 *  - Module State
 *  - Helpers
 *  - Module Init
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const RES_NOT_STR = 'easemylife.resetnote'; // What: Reset Note String. Why: A reset reloads the page, which would lose an announcement made before it, so the next launch has to find out that one is owed. How: This is the session storage key that holds the flag, which lives only as long as the tab and is removed once read.

// #endregion Constants



// #region Module State

let annStaFun : ( mesTexStr : string, mesOptObj? : { assBoo? : boolean } ) => void; // What: Announce Status Function. Why: The real implementation is only built once the setup IIFE just below runs, but the exported binding must already exist for it to assign into. How: This starts undefined and is overwritten inside that IIFE.

// #endregion Module State



// #region Helpers

// #region annAftFun

/**
 * annAftFun = Announce After Reload Function
 *
 * @summary
 * Leaves a one-time note that the next launch announces "All data reset."
 * through the live region, for a reset whose page reload would otherwise
 * lose its announcement. It's called after the wipe and just before the
 * reload, so nothing the wipe clears can remove it. A failing session
 * storage is ignored, since the reset itself must still go ahead.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * annAftFun() // => void
 * ```
 *
*/

function annAftFun () : void { // What: Announce After Reload Function. Why: The reset announcement has to survive the reload that follows the wipe. How: This writes the flag into session storage, ignoring a storage that refuses.


	try { sessionStorage.setItem( RES_NOT_STR, '1' ); } // What: Reset Note Write Try. Why: The next launch reads this flag to announce the reset. How: This stores a fixed flag, never user data.

	catch {} // What: Reset Note Write Guard. Why: A refusing session storage must not stop the reset. How: This silently ignores the error, at the cost of an unannounced reset.


}

// #endregion annAftFun

// #endregion Helpers



// #region Module Init

// #region Announce Status Setup

/**
 * announce.ts = Announce Status Setup
 *
 * @summary
 * Builds the one screen-reader live region the whole app announces
 * through, once, at module load, and assigns annStaFun's real
 * implementation. The region is created once, before any message is set
 * on it. When the page body doesn't exist yet, attaching waits for
 * DOMContentLoaded.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param void - This function takes no parameters.
 *
 * @returns This function does not return anything.
 *
 * @example
 * ```ts
 * (() => { ... })() // => void
 * ```
 *
*/

(() => { // What: Announce Status Setup IIFE. Why: The live region is created once, at module load, before any message is set on it. How: This builds the live region, attaches it to <body> (immediately or on DOMContentLoaded), and assigns the real implementation into the module-level annStaFun binding declared just above.


	// #region Live Region Element

	const livRegEle = document.createElement( 'div' ); // What: Live Region Element. Why: This is the actual DOM node screen readers watch for status announcements. How: This is a plain div, styled invisibly by CSS via its own class below, that persists for the app's whole lifetime.


	livRegEle.className = 'livRegDiv'; // What: Live Region Class Name. Why: CSS needs a selector to visually hide this element while keeping it in the accessibility tree. How: This sets the class the app's stylesheet targets.


	livRegEle.setAttribute( 'role', 'status' );      // What: Live Region Role Attribute. Why: This tells assistive tech that this element carries transient status updates. How: This sets the standard ARIA role.
	livRegEle.setAttribute( 'aria-live', 'polite' ); // What: Live Region Live Attribute. Why: A default politeness level is needed before any real annStaFun() call can override it per-call. How: This starts the region at `polite`, overwritten per-call below.
	livRegEle.setAttribute( 'aria-atomic', 'true' ); // What: Live Region Atomic Attribute. Why: A screen reader should read the whole message, not just whatever text node changed. How: This tells assistive tech to treat content changes as replacing the whole region.

	// #endregion Live Region Element



	// #region Region Attachment

	const attRegFun = () => document.body && document.body.appendChild( livRegEle ); // What: Attach Region Function. Why: The live region does nothing until it's actually in the document. How: This appends livRegEle to document.body, guarded in case body doesn't exist yet.


	if ( document.body ) attRegFun(); // What: Immediate Attach Branch. Why: A load order where document.body already exists needs no further waiting. How: This calls attRegFun immediately.

	else document.addEventListener( 'DOMContentLoaded', attRegFun ); // What: Deferred Attach Branch. Why: A load order where document.body doesn't exist yet must wait for the DOM to finish parsing. How: This defers attRegFun until DOMContentLoaded fires.

	// #endregion Region Attachment



	// #region Status Announcement

	let annTimNum : number | undefined = undefined; // What: Announce Timeout Number. Why: A rapid-fire annStaFun() call must debounce against the previous call's own pending timeout. How: This holds the current setTimeout ID, cleared and reassigned on each call below that carries a message.



	// #region annStaFun

	/**
	 * annStaFun = Announce Status Function
	 *
	 * @summary
	 * Speaks a status message through the live region. The region is
	 * emptied first and the text set on a short delay, so even an
	 * identical repeat message is announced again; a newer call cancels
	 * an older one still waiting. An empty message is ignored.
	 *
	 * @author z4nta0 <https://github.com/z4nta0>
	 *
	 * @param mesTexStr - Message Text String: The text to announce.
	 * @param mesOptObj - Message Option Object: Optional settings; assBoo
	 *                    interrupts instead of waiting politely.
	 *
	 * @returns This function does not return anything.
	 *
	 * @example
	 * ```ts
	 * annStaFun('Picker saved') // => void
	 * ```
	 *
	*/

	annStaFun = ( mesTexStr, mesOptObj ) => { // What: Announce Status Function. Why: This is the actual exported implementation, assigned into the module-level annStaFun binding declared just above this IIFE. How: This updates the region's own politeness, clears its text, then sets the new text after a short delay.


		if ( !mesTexStr ) return; // What: No Message Guard. Why: An empty or falsy message has nothing to announce. How: This bails out without touching the region at all.



		livRegEle.setAttribute( 'aria-live', ( mesOptObj && mesOptObj.assBoo ) ? 'assertive' : 'polite' ); // What: Live Attribute Update. Why: Some announcements (e.g. an error) need to interrupt immediately rather than wait politely. How: This sets assertive only when mesOptObj explicitly asks for it, polite otherwise.


		livRegEle.textContent = ''; // What: Text Content Clear. Why: Re-announcing the exact same text as last time needs a real change for the reader to detect. How: This empties the region first, before the delayed set below.


		clearTimeout( annTimNum ); // What: Timeout Clear. Why: A rapid repeat call must not let an earlier delayed set race this newer one. How: This cancels whatever timeout was previously scheduled.


		annTimNum = setTimeout( () => { livRegEle.textContent = mesTexStr; }, 60 ); // What: Timeout Schedule. Why: The text is set after a short delay, rather than immediately, so the cleared region and the new text arrive as separate changes. How: This schedules the real text write 60ms later.


	};

	// #endregion annStaFun

	// #endregion Status Announcement


} )();

// #endregion Announce Status Setup



// #region Reset Note Read

try { // What: Reset Note Read Try. Why: A launch right after a reset owes one announcement, and session storage may refuse a read. How: This reads the flag, removes it so it fires once, and announces it.


	if ( sessionStorage.getItem( RES_NOT_STR ) ) { // What: Reset Note Branch. Why: Only a launch that follows a reset announces it. How: This runs when the flag is present.


		sessionStorage.removeItem( RES_NOT_STR ); // What: Reset Note Removal. Why: A later reload of the same tab must not announce the reset again. How: This removes the flag before announcing.

		annStaFun( 'All data reset.' ); // What: Reset Announce Call. Why: A screen-reader user needs to hear the reset happened, and the live region now exists. How: This announces the fixed confirmation once.


	}


}

catch {} // What: Reset Note Read Guard. Why: A refusing session storage must not stop the app from starting. How: This silently ignores the error.

// #endregion Reset Note Read

// #endregion Module Init



// #region Exports

export { annAftFun, annStaFun }; // What: Named Exports. Why: The status announcer and the after-reload note writer are what this file offers. How: This exports annAftFun and annStaFun by name.

// #endregion Exports


