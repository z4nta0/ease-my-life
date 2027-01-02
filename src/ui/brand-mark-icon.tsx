


// #region Imports

import { BRA_MAR_STR } from './brand-mark.ts'; // What: Brand Mark String. Why: The logo mark draws the brand glyph from this one path. How: This is the path data the glyph element's d attribute takes.

// #endregion Imports



/**
 * brand-mark-icon.tsx = Brand Mark Icon
 *
 * @summary
 * The app's small square logo mark as one shared component: a graph-paper
 * grid, a rounded-square badge outline, and the brand glyph clipped inside
 * the badge. It is shared, so the markup lives once. A caller that gives a
 * clip ID gets the full badge, and one that doesn't gets the glyph alone,
 * unclipped, for the small marks that sit beside text. It holds no state.
 *
 * Sections:
 *  - Components
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Components

type BmcProTyp = { claNamStr? : string, cliIdeStr? : string, isaHidBoo? : boolean }; // What: Brand-Mark-Component Props Type. Why: Each logo mark names its own class and clip ID, and whether it is hidden from screen readers. How: This types BraMarCom's props, all optional.

// #region BraMarCom

/**
 * BraMarCom = Brand Mark Component
 *
 * @summary
 * Renders the logo mark as an SVG whose box is fitted to the badge outline.
 * With a clip ID it draws the grid, the badge outline, and the glyph clipped
 * to the badge, and the ID must be unique in the document, since a clipPath
 * reference resolves to the first match. Without one it draws only the
 * unclipped glyph. The caller's own class sizes and colors the SVG.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param props.claNamStr - Class Name String: The caller's own module class
 *                          for the SVG, omitted for none.
 * @param props.cliIdeStr - Clip Identifier String: The clipPath's ID, which
 *                          selects the full badge; omitted for the glyph
 *                          alone.
 * @param props.isaHidBoo - Is-A Hidden Boolean: Whether the SVG is hidden from
 *                          screen readers, omitted for shown.
 *
 * @returns The logo mark.
 *
 * @example
 * ```tsx
 * BraMarCom({ claNamStr, cliIdeStr, isaHidBoo }) // => <BraMarCom />
 * ```
 *
*/

function BraMarCom ( { claNamStr, cliIdeStr, isaHidBoo } : BmcProTyp ) : React.JSX.Element {


	return (


		<svg
			className={ claNamStr }

			fill='none'
			viewBox='8 8 528 528'

			aria-hidden={ isaHidBoo || undefined }
		>{ /* What: Brand Mark SVG Element. Why: This draws the small square "Ease My Life" logo mark. How: This is a fixed-viewBox icon whose full form is a grid, a rounded-square badge outline, and a clipped glyph path, and whose simplified form is the glyph alone. */ }


			{ cliIdeStr && ( // What: Badge Visibility Check. Why: Only the full logo mark has a grid and badge outline. How: This draws the clip definition, grid, and badge outline when the caller gave a clip ID.


				<>{ /* What: Badge Fragment. Why: The clip definition, grid, and badge outline are siblings of the glyph that appear together. How: This groups them under one condition. */ }


					<defs>{ /* What: Clip Defs Element. Why: An SVG clipPath can only be applied via a defined, referenced ID, not inline. How: This holds the one clipPath definition the glyph path below references. */ }


						<clipPath
							id={ cliIdeStr }

							clipPathUnits='userSpaceOnUse'
						>{ /* What: Badge Clippath Element. Why: The glyph path's own curves slightly overshoot the rounded-square badge and need to be masked to it. How: This defines a rounded-square clip region, given the caller's unique ID so it can be referenced via url(#...). */ }


							<rect
								height='512'
								rx='75'
								ry='75'
								width='512'
								x='16'
								y='16'
							/>{ /* What: Clip Rect Element. Why: The clip region itself needs a concrete shape to clip to. How: This draws the rounded-square shape that the clipPath above exposes for reference. */ }


						</clipPath>


					</defs>


					<g
						style={{
							stroke      : 'var( --acc-tin-col )', // Accent Tint Color = oklch( 0.95 0.025 250 )
							strokeWidth : 16
						}}
					>{ /* What: Grid Group Element. Why: This groups the 8 decorative background lines so they can share one stroke style instead of repeating it 8 times. How: This sets the shared stroke/strokeWidth once, applied to every child path below. */ }


						<path d='M 528 112 L 16 112' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment; its siblings below draw the rest of the grid. */ }

						<path d='M 216 528 L 216 16' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment; its siblings draw the rest of the grid. */ }

						<path d='M 320 528 L 320 16' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment; its siblings draw the rest of the grid. */ }

						<path d='M 424 528 L 424 16' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment; its siblings draw the rest of the grid. */ }

						<path d='M 112 528 L 112 16' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment; its siblings draw the rest of the grid. */ }

						<path d='M 528 216 L 16 216' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment; its siblings draw the rest of the grid. */ }

						<path d='M 528 320 L 16 320' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment; its siblings draw the rest of the grid. */ }

						<path d='M 528 424 L 16 424' />{ /* What: Grid Line Element. Why: This is one of the purely decorative graph-paper lines behind the logo mark. How: This draws one straight horizontal/vertical segment, completing the grid. */ }


					</g>

					<rect
						style={{
							stroke         : 'currentColor',
							strokeLinecap  : 'round',
							strokeLinejoin : 'round',
							strokeWidth    : 16
						}}

						height='512'
						rx='75'
						ry='75'
						width='512'
						x='16'
						y='16'
					/>{ /* What: Badge Rect Element. Why: The logo needs a visible rounded-square border/badge behind the glyph. How: This draws the same rounded-square shape as the clip rect above, but stroked and visible instead of hidden in defs. */ }


				</>


			) }



			<path
				style={{
					fill   : 'currentColor',
					stroke : 'currentColor'
				}}

				clipPath={ cliIdeStr ? `url(#${ cliIdeStr })` : undefined } // What: Glyph Clip Reference. Why: The full logo mark clips the glyph to its badge, while the simplified one has no badge. How: This points at the caller's clip ID when there is one.
				d={ BRA_MAR_STR }
				strokeLinecap='round'
				strokeLinejoin='round'
				strokeWidth='8'
			/>{ /* What: Glyph Path Element. Why: This is the squiggly "Ease My Life" brand glyph. How: This is clipped to the rounded-square badge in the full logo mark, so its curves never spill outside it, and is drawn unclipped in the simplified one. */ }


		</svg>


	);


}

// #endregion BraMarCom

// #endregion Components



// #region Exports

export { BraMarCom }; // What: Named Export. Why: The logo mark is one shared component. How: This exports BraMarCom by name.

// #endregion Exports


