# Canteen Qin — Direct Order to Google Sheets

## Website files
Keep `index.html`, `style.css`, and `script.js` in one folder. Run `index.html` with VS Code Live Server. The WhatsApp checkout has been replaced by a direct website order form.

## Connect Google Sheets
The spreadsheet ID from the previous project is included in `Code.gs`.

1. Open the Google Sheets spreadsheet.
2. Select **Extensions → Apps Script**.
3. Paste the contents of `Code.gs` into the editor and save.
4. Select **Deploy → New deployment**.
5. Choose **Web app** as deployment type.
6. Set **Execute as** to **Me** and choose **Anyone** for access (if permitted by your account).
7. Deploy, authorize the script, and copy the Web App URL ending in `/exec`.
8. In `script.js`, replace `PASTE_YOUR_DEPLOYED_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE` with that exact Web App URL.
9. Save all files and test one sample order.

The script creates or uses a tab named `Orders` with columns: Timestamp, Order ID, Customer Name, WhatsApp Number, Order Items, Total Payment, Order Notes, Status. Each order is appended as a new row.

## Important
Do not use the normal Google Sheets URL as `GOOGLE_SCRIPT_URL`. Use the deployed Apps Script Web App URL. The website uses a `no-cors` request, so the browser cannot read the server response to confirm the spreadsheet write. Always verify the first test order in the `Orders` tab.
