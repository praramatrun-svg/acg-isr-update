# AutoCorp Public Survey — UI Fix

This is the **public survey**, not the employee survey. Upload `index.html` to the GitHub repository that is connected to your **public** Vercel project. Keep the `/api` folder and Apps Script of this public project together.

Changes:
- No HR/Welfare registration question in the public survey.
- Clicking the model dropdown before selecting a brand automatically focuses the brand field instead of showing an empty strip.
- Model dropdown lists become populated after brand selection, with manual typing retained.
- Improved dropdown visibility and stacking.
- No changes to the public API or Google Sheets schema.

If your live website still displays HR/Welfare, you may be viewing/deploying the **employee** version or a different `index.html`. Check the Vercel project repository/root directory and production deployment.
