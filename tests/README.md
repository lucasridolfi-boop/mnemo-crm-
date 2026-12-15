# Mnemo tests

Browser tests for `../index.html` (Playwright, pre-installed in the cloud container; axe-core for accessibility).

    cd tests && npm i && bash run.sh

- `smoke.js`: every view and main sheet in English / French / Arabic, desktop and phone: no JS error, no horizontal scroll, axe clean.
- `test-*.js`: one suite per feature (the letter matches MEMORY.md).
- `audit*.js`: edge cases, corrupt data, scale.
- `i18n.js`: every `t('…')` key has a French and an Arabic translation.
- `tr.py file.json`: adds translations (`{"fr":{…},"ar":{…}}`) to index.html.

Live checks against the deployed site need the access code; never commit it.
