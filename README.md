# Piano tuning website: setup guide

## Before you publish
1. **Check every photo.** They load from Unsplash and were chosen from their written descriptions, not viewed. Open the site and replace any you don't like.
2. **Replace the [bracketed] text** in `index.html` (search for `[`): business name (title, description, header, footer), service area, your name, your biography, email, phone, location and hours.
3. **Check the service descriptions and bullet points** match what you really do.
4. **Add your photos** to `images/` and change the `src` for:
   - `images/portrait.svg` (your portrait, tall 4:5)
   - `images/tuning-in-progress.svg` (wide 4:3)
   - `images/technician-at-work.svg` (wide 4:3)
   Update each `alt` description too. Resize photos to about 1200 px wide so pages stay fast.
   To replace a stock photo, change its `src` and delete its `srcset` and `sizes`.

## 1. Preview it
Unzip the folder and double-click `index.html`. You need an internet connection for the photos and fonts.
To test booking, use a local server: in the folder run `python -m http.server 8000`, then open http://localhost:8000.

## 2. Connect booking (Cal.com, for tuning and cleaning)
1. Sign up free at https://cal.com. Calendly's free plan allows only one appointment type, and you need two.
2. Connect your calendar (Google, Outlook or Apple) so busy times are blocked, and set your working hours. Check the time zone.
3. Create two event types, "Piano tuning" and "Piano cleaning". Set realistic lengths, buffer time for travel and minimum notice.
4. In each event type:
   - set the location to **In person (attendee's address)**;
   - under booking questions, turn on the attendee phone number and keep the additional notes field;
   - if you want to approve each booking yourself, turn on **Requires confirmation**.
5. Open `script.js` and fill in the part of each event link after `cal.com/`:

       calLinks: {
         tuning: "yourname/piano-tuning",
         cleaning: "yourname/piano-cleaning"
       },

## 3. Connect the forms (Web3Forms, for repairs and contact)
1. Go to https://web3forms.com, enter the email that should receive enquiries, and copy the access key sent to you.
2. In `script.js`, set `web3formsKey: "your-key"`. This key is meant to be public.

Repair enquiries arrive by email. Reply to agree a time, then add it to your calendar (or send your Cal.com link) so the slot is blocked.

**Test everything** with a real booking, a repair enquiry and a contact message. Check the emails arrive (including spam), and cancel the test booking. Check the phone number and address came through in the booking.

## 4. Upload to GitHub
1. Sign in at https://github.com and create a new **public** repository, for example `piano-tuning`.
2. Choose **uploading an existing file**.
3. Drag in the *contents* of the unzipped folder (including the `images` folder), so `index.html` is at the top level.
4. Select **Commit changes**.

## 5. Publish with GitHub Pages
1. In the repository open **Settings > Pages**.
2. Source: **Deploy from a branch**. Branch: **main**, folder: **/ (root)**. Save.
3. After a few minutes the site is at `https://kaifireseal.github.io/piano-tuning/`.

## 6. Custom domain
1. Buy a domain from a registrar. A `.com.au` address needs an ABN or other Australian eligibility.
2. In **Settings > Pages > Custom domain**, enter `www.yourdomain.com.au` and save.
3. At your registrar add these DNS records:

| Type | Name | Value |
|---|---|---|
| CNAME | www | kaifireseal.github.io |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |

4. Wait for DNS to update (up to 24 hours), then tick **Enforce HTTPS**.
