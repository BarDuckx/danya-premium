# Danya Premium™ — Vercel + Google Sheets

Mobile-first one-page landing page. Choice events are sent to a Google Sheet through a Google Apps Script web app. No paid Redis database is required.

## 1. Deploy the website
1. Import this repository into Vercel.
2. Keep Framework Preset set to **Other**.
3. Deploy the project.

## 2. Connect Google Sheets (free)
1. Create a Google spreadsheet, for example **Danya Premium — логи**.
2. In the spreadsheet, open **Extensions → Apps Script**.
3. Replace the contents of `Code.gs` with the code from `google-apps-script/Code.gs` in this repository.
4. Save the Apps Script project.
5. Click **Deploy → New deployment**.
6. Select type **Web app**.
7. Set **Execute as: Me** and **Who has access: Anyone**. This is required so the public website can submit a choice without asking the visitor to sign in.
8. Click Deploy and authorize the script. Copy the Web app URL ending in `/exec`.
9. In `script.js`, replace `PASTE_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE` with that URL and commit the change to GitHub.
10. Vercel will redeploy automatically after the commit.

## 3. View the logs
Open the Google spreadsheet. The script creates a tab named **Логи** after the first valid event. Each row contains timestamp, choice, short description, and page name.

Choice values:
- `yes` — visitor chose “Да, продлеваем!”
- `think` — visitor chose “Мне нужно подумать”
- `yes_after_prompt` — visitor accepted after the humorous prompt
- `still_thinking` — visitor chose to keep thinking

## Privacy
The log stores only the selected button, a short description, page name, and timestamp. It does not collect the visitor's name, email, IP address, or message content. The page tells the visitor that the selected option is sent to the site creator.

## Music
The page creates an original synthesized festive melody using the Web Audio API. The visitor must tap the music control to start it.
