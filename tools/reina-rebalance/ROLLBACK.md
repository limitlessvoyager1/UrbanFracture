# Reina Normal rebalance rollback

The release was cut from the live Urban Fracture Build 503 source at `262e8c5aa90b76849cc54e58e28884ebdcc98d07`. The corresponding local tag is `checkpoint-before-reina-normal-rebalance`.

For hosting rollback, redeploy the existing archived Sites version **503**, whose version ID is `appgprj_6adb9b94a3788191809a764c3e7bbb37~appgver_3306c5428da08191be9e5383f47828d8`. For source rollback, revert the Reina release commit through the normal main-branch workflow. The archived Build 503 site can be restored independently of the Git revert.

To reproduce the release artifact, use `python tools/reina-rebalance/package.py /path/to/retained-build-503 /path/to/empty-output`. Keep the original archived artifact for rollback.
