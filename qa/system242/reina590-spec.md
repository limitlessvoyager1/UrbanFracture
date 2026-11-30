# Hitch590 idle effects crash correction

Live589 verification found TypeError reading hitAt from null action in HitchView.effects, freezing the actual main render loop. Add an explicit null action guard only. No artwork, anatomy scale, Native damage/timing/AI/input or active cue geometry changes. Regression must first reproduce the crash using the frozen589source, then reject it in current code and preserve valid startup cues. Retained588body captures are prior evidence, not a fresh full-effect render pass. Keep original589 failure and all six existing QA failures visible. No GitHub merge.
