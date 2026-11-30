# Broxton 498 — neckline continuity

User request: Broxton's necklace must pass completely around his neck in every animation, with natural occlusion. This is an artwork/rendering correction. Preserve native damage, timing, input, grapples, actor positions, camera and collision geometry.

The source review includes 500 pose/outfit records: 181 legacy action bindings, 28 gait frames, four HD core poses, 12 HD chokeslam poses and 24 phone frames in each costume, plus one arena-pin pose in each costume. Coverage is not acceptance. The original review found misplaced upper-arm chains in both legacy costume families. Close-up review must distinguish these from correct front-neckline gold and naturally occluded necklace portions; coarse contact-sheet tags are not final defect verdicts. Eight exposed rear-neck views have separately reviewed local registration. Keep original and corrected evidence separately, including revised classifications, rather than replacing failed images with corrected images.

## Rendering contract

- A necklace follows the exposed neckline/nape, with its remaining parts hidden naturally behind the neck, chin, gloves, arms, clothing or hood. Do not draw gold through an occluder to force a visible closed loop.
- No necklace loop follows the upper arm or tattoo. No floating endpoints or detached accessory pieces.
- Keep original body atlases frozen. Sparse, source-registered RGB corrections may restore retained authored clean skin/tattoo pixels beneath the incorrect chain. Keep the original alpha channel exactly, except the two individually reviewed old-jewelry edge pixels in `navy/animation189/9`: crop-local `(43,8)` alpha218→108 and `(44,8)` alpha249→191, matching the pinned retained clean source. Runtime guards must reject unexpected source alpha. No other alpha edits are permitted; the body mask and registration remain unchanged. Source-over overlays can incorrectly change 254-alpha source pixels to255.
- Preserve every pixel outside the explicit correction mask. Preserve body proportions, costume colors, tattoos, crop rectangles and registration. Keep sparse patches rather than duplicating complete body atlases.
- The render helper must preload before body359 prepares frames. Costume source correction must wait for both costume and patch readiness, without changing costume selection or availability rules.
- Cache corrected render copies. Do not resample or edit an entire atlas on every rendered frame. Rendering must not consume combat RNG or modify native clocks/state.
- Preserve both facings through the existing shared parent transform.

## Arena pin

Versioned whole-body pin artwork must show a natural neckline chain, an attached burgundy hood and open hands in full-finger gloves. Keep the original logical destination `[-16,-16,208,208]`, native pin/count lifecycle and existing ground/contact registration. Original pin art stays preserved. A pin-only rendered pass does not certify other animations.

## Acceptance remains separate

Each corrected pose needs source/alpha/mask checks and rendered review at actual game scale. Inspect animation transitions at normal and reduced speeds. Phone, weapons, hit reactions, wake-up, grabs, throws and arena-specific owners remain in scope. Automated pixel and native lifecycle tests do not alone certify visual quality. Keep unresolved poses and browser, hardware, performance and wider game-certification holds visible. Do not merge the GitHub stack while its blockers remain.
