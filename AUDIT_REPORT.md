# NutriScore source audit

## Changes
- Fixed missing dependency declarations, model version documentation, local database path, dotenv loading and empty initial auth migration.
- Wired verification, reset, recovery, ingredient parsing, OCR upload and standalone product assistant to existing backend endpoints.
- Deduplicated initial refresh requests; added longer ML/OCR timeout and visible partial analysis errors.
- Added per-account browser-local history, CSV export, save/remove bookmarks and navigation.
- Added OCR size limit, explicit errors and worker-thread execution; corrected sodium and energy unit parsing.
- Corrected ML sodium conversion (API mg, model g), rejected empty/negative/nonfinite prediction inputs, validated risk/ingredient inputs, avoided favorable screening when key data missing, fixed zero sugar assistant response, and restricted alternatives to matching category when given.
- Labeled static admin pages as demo. Removed local DB files, environment, caches and temporary registration script from delivery. Kept source, training data and models.
- Production registration and recovery deliberately return 503 until real email delivery is implemented; local tokens are not returned outside development.

## Verification performed
- Python compileall: passed before final minor edits; rerun at packaging.
- Four independent regression tests: passed (risk missing data, zero sugar, OCR units, category filtering).
- Fresh SQLite Alembic upgrade: passed both revisions.
- Existing serialized model loaded and predicted NOVA 4 on one sample in this environment.
- Synthetic label OCR smoke test executed with installed Tesseract.

## Blockers / remaining work
- Full backend pytest suite blocked by missing bcrypt/python-jose; dependency installation unavailable in this environment.
- Frontend npm ci --offline blocked by uncached packages; no verified TypeScript build or browser E2E run. Node 22 here is below ZXing's Node 24 requirement.
- Physical camera, live Open Food Facts, real user flows, Windows setup and actual product photos not verified. Existing database migration compatibility not tested; use fresh DB for this copy.
- Dashboard/insights/admin sample metrics remain demo; real admin management and server-side history/bookmark synchronization are not implemented. Assistant is rule-based, not a general LLM/RAG. OCR displays extracted values for review, not automatic ingestion.
- Local development has a known default admin and development secret. Do not deploy publicly; production needs real email, strong secrets, HTTPS, abuse/rate limiting and further security testing. No dependency vulnerability scan was possible.
- Dataset and model redistribution rights must be verified before public GitHub upload. The source archive retains training data and models, including large files; browser upload may reject them. Original DB remains in original ZIP only.
