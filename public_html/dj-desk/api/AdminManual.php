<?php
// Returned only through the authenticated API. Direct requests emit nothing.
// Each topic contains a heading, ordered instructions and optional resource links.
return [
[
'Set up the workspace and admin accounts',
[
'In Settings → Brand & Retainer, check the business name, retainer calculation and policy. Save Settings. Check the calculated amount on a test booking before issuing agreements.',
'In Admin Accounts, add a separate login only for someone who needs full administrative access. Use a unique password and share it privately. Have the new admin sign in and change it under Your Own Login Credentials.',
'Use the account list to reset a lost admin password or remove a departing administrator. Preserve a working administrator account. Give event clients access through their booking instead.',
'Keep secrets in a password manager and the designated settings fields. Never paste them into notes, email, screenshots or GitHub. If exposed, replace the credential at its provider, update DJ Desk, test and revoke the old credential.'
]
],
[
'Connect Google Calendar with OAuth',
[
'Create a secondary calendar in Google Calendar called DJ Desk Staging. Its name must contain Staging. Use an account that can edit it. In Settings → Google Calendar copy the entire Authorized redirect URI.',
'In Google Cloud select a dedicated project and enable Google Calendar API. In Google Auth Platform, configure Branding, support email, Audience and contact email. For an external app in testing, add the connecting Google account under Audience → Test users.',
'In Data Access include openid, email, https://www.googleapis.com/auth/calendar.events and https://www.googleapis.com/auth/calendar.calendarlist.readonly. These allow sign-in, event updates and calendar selection.',
'Under Clients choose Create client → Web application. Paste the exact URI under Authorized redirect URIs and create the client. Copy the Client ID and Client Secret into the matching Google OAuth fields in DJ Desk. Choose Save Calendar Settings, then Connect Google Calendar and approve access.',
'Select DJ Desk Staging, check the timezone and setup and breakdown buffers, enable Automatically sync confirmed bookings and save calendar settings again. Run Synchronize Existing Confirmed Bookings. Review conflicts and errors, then check a confirmed booking on the calendar.',
'For redirect_uri_mismatch compare the protocol, hostname, path and trailing slash. If the calendar is missing, check the connected account, permissions and calendar name. Use Reconnect Google if access expires. Disconnect leaves existing entries in place.'
],
['Calendar API' => 'https://console.cloud.google.com/apis/library/calendar-json.googleapis.com', 'OAuth clients' => 'https://console.cloud.google.com/auth/clients', 'Consent setup' => 'https://developers.google.com/workspace/guides/configure-oauth-consent', 'Google Calendar' => 'https://calendar.google.com/']
],
[
'Set up Resend email and test delivery',
[
'In Resend → Domains add the sending domain. At the provider hosting its DNS, add the records Resend displays for SPF and DKIM. Start verification in Resend and wait for Verified.',
'Open API Keys → Create API Key. Name it DJ Desk Staging, choose Sending access and restrict it to the verified domain. Copy the key when shown.',
'In Settings → Email (Resend), enable the service, paste the Resend API Key, enter a sender name and From email on that domain and set a monitored Reply-To address. Review the BCC option and Save Settings.',
'Enter an inbox you control in Destination Email. Choose Send Test Email. Check Resend’s Emails log for the exact recipient and delivery result, then check the inbox and spam folder. Treat Staging sends as real email.',
'If no message appears in the log, verify the saved key and service setting. If rejected, check sender verification and domain permissions. The onboarding@resend.dev test sender is limited to your own Resend account address.'
],
['Domains' => 'https://resend.com/domains', 'API keys' => 'https://resend.com/api-keys', 'Email log' => 'https://resend.com/emails']
],
[
'Configure Stripe test payments and webhooks',
[
'Use a Stripe sandbox for Staging. In the sandbox dashboard open API keys and copy the publishable key (pk_test_) and secret key (sk_test_). Keep both in the same sandbox as the webhook.',
'In Workbench → Webhooks create an event destination for your account. Select these Checkout events with snapshot payloads. checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed, checkout.session.expired',
'Choose Webhook endpoint. Enter https://staging.music-matters.me/dj-desk/api/stripe/retainer-webhook and create the destination. Reveal its signing secret (whsec_). Each endpoint has its own secret.',
'In Settings → Stripe Payments enable online card payments and choose Test Mode. Enter the publishable key, secret key and Stripe Webhook Secret. Save Settings. The Staging retainer flow only accepts test payments.',
'Sign a test booking as a test client and complete Pay retainer with Stripe using Stripe’s test card details. Check the webhook delivery for a successful response and verify that Paid and Remaining changed once. If pending, check payment status and compare the destination, mode and signing secret before retrying.'
],
['Stripe keys' => 'https://dashboard.stripe.com/apikeys', 'Webhooks' => 'https://dashboard.stripe.com/webhooks', 'Test cards' => 'https://docs.stripe.com/testing']
],
[
'Review a date request or create a booking',
[
'Open Dashboard → Date requests. Check the event hours, venue, travel, setup time, package, quote and existing calendar commitments.',
'If details are missing, use Prepare request for information and review the email and recipient. The update link allows one submission within seven days. Check Inquiry history for the response.',
'Choose Approve request to proceed or Decline request and review the response. Open Event HQ for an approved booking. Avoid creating a second booking for the same inquiry.',
'For a direct booking, choose New booking. Fill in the client, event name, date, type, hours, location and price. Choose Create booking. Find it again under Events by client or venue. Check date filters if it is missing.'
]
],
[
'Issue a contract and manage client access',
[
'In Event HQ check Overview and Financials. Confirm the package, price, retainer and contact information. Save changes before opening Documents or Prepare & send contract.',
'Check the signer, especially when the payer differs from the event contact. Choose an electronic invitation or the print-and-sign option. Review the terms, then choose Issue contract for signature.',
'Check whether the invitation was prepared or emailed. Verify delivery before sending again. For a mistake on an unsigned version, void it, correct the booking and issue a replacement. Preserve signed records.',
'Check the client’s booking step after signing. Follow the retainer or school invoice process. Open Client planner & access. In Client access, verify the address before using Create invitation / grant access. Use Revoke access when someone no longer needs the event.'
]
],
[
'Record payments and issue school invoices',
[
'In Event HQ → Financials review the balance and payment history first. For a manual payment select the method, amount and purpose, then Record payment. Use Mark cleared or Mark returned according to bank confirmation. Check the updated balance.',
'For school checks, open Invoices & check payments. Verify school billing information, purchase order, due date, mailing address and amount. Choose Issue school invoice and use Print / Save PDF or Review invoice email.',
'Use Record check received under Check tracking. Record clearance separately after confirmation. A received school check does not count as cleared. Check invoice history before entering another payment.',
'Use Financial Center to review outstanding payments and the income and expense ledger. For a separate expense use Add a financial entry and verify the date, category and recurrence. Avoid recording the same receipt twice.'
]
],
[
'Review the planner, insurance and playbook',
[
'Open Events → Event HQ → Planner. Check submission status, timeline, pronunciations, special songs, music restrictions and load-in details. Check Activity for recent changes and use Email client to resolve gaps.',
'For a certificate of insurance, open Insurance, check the certificate holder and use the NEXT portal to create the official certificate. Return to the event, Save COI reference and verify the official document before sharing.',
'Save final changes and choose Print Day-of Playbook. Inspect the schedule, invoice, any uploaded monogram and guest QR pages. Scan the code with a separate phone to check the event. Keep financial and client pages private.'
]
],
[
'Run song requests and pair a kiosk',
[
'Open Song requests, select the event and choose Open request desk. Check the request schedule and Save request schedule. Use Show guest QR for guests. Replacing the guest link requires new QR copies.',
'For a shared tablet choose Launch Request Kiosk. Follow Kiosk instructions, create a pairing code and enter it on the kiosk page. Test the guest view before handing over the tablet. Keep the admin session private.',
'Sort incoming requests by votes and update their status as you play. Use Extend requests when the event runs longer or End requests to close submissions. Reset request list clears the queue.',
'To reduce repeat requests adjust the cooldown and hourly device limit under Settings → Anti-Spam & Security.'
]
],
[
'Manage Mix Lounge and social posts',
[
'In Mix Lounge choose Add mix, enter a title and paste the public DJ Jesse B Mixcloud show URL. Use the individual show link from the dj-jesseb profile. No API key is needed.',
'Select Show in Mix Lounge when ready, save and use View Lounge to check playback and order. Use Move up or Move down to reorder.',
'In Social Media choose a platform, write your caption and save the post idea. Use Copy caption to publish manually on the chosen service. Saving an idea does not publish it.'
]
],
[
'Check the database and clear Staging event data',
[
'Get the MySQL host, database name and assigned username from your hosting provider’s database manager. Use that database user’s password. For a fresh installation run Test Database Connection in the setup wizard before creating the first admin.',
'For an existing desk, back up the database and configuration before making changes. In Settings → Database check the correct environment and table prefix, use Test Connection and save only after success.',
'To remove test bookings while retaining setup, verify the Staging hostname and backup first. Settings → Sample Data → Clear Staging Event Data permanently removes inquiries, bookings, client access, contracts, requests and event payments. It keeps admin access and settings.',
'Read the confirmation carefully. Database reset options return the site to setup and can erase records. Do not use a reset to troubleshoot email or calendar connections.'
]
]
];
