# Ethio-Escrow — Admin App (Phone & Laptop Only · No Web Version)

This folder is your private **Admin App** (`EE Admin`). It lets you switch how users pay, manage your bank accounts, watch live P2P orders, help users, block scammers, and track your fee earnings.

There is **no website version**. Normal web browsers only see a **Download the App** screen and get blocked (`HTTP 403`) by the server.

> **Full User Details & Lost-Phone Help:** Open the **Users** tab and tap **View Full Details** on any user to see their safe profile, balances, bank/Telebirr accounts, crypto apps, trades, offers, withdrawals, transfers, safety alerts, and activity history (never passwords or PINs). If a user loses their phone, tap **Reset Phone Lock (Lost Phone)** to log out the old phone and let them sign in safely on their new phone.
>
> **Unlimited Transfers & Multiple Crypto Fee Wallets:** There are no artificial maximum caps on transfers, P2P orders, offers, escrows, or deposits. Open the **Earnings** tab (**Your Fee Earnings & Crypto Fee Wallets**) to save separate fee collection wallet addresses for each coin and network (`USDT`, `USDC`, `ETH`, `BTC`), switch active/backup wallets in 1 tap, see live totals collected per coin and per wallet, and inspect the exact destination wallet on every fee history row.
>
> *(Generated from your single master repo via `npm run split:repos`. See the master repo's `README.md` for the full push -> clone -> split guide.)*

---

## 1. Free & Easy Entry Right Now From Any Device (Lock Later)

- Right now, Admin starts in **1. Open Mode (Free Now)** with **Any of My Devices** turned on so you can enter immediately from **any** phone, tablet, or laptop you own—no password, email, or setup headache.
- Whenever you are ready to lock it down, open **Safety & Lock** inside Admin:
  1. **Open Mode (Free Now)** — 1-tap entry from any device
  2. **Password Lock** — strong Admin password (old sessions are signed out automatically)
  3. **Face ID + Password** — Fingerprint/Face ID + backup password + backup recovery key
  4. **Maximum Lock** — email + secret key + password + Face ID + optional **Approved Devices Only** mode
- From **Signed-In Admin Devices**, you can see every phone/laptop currently logged in and sign out any single device in 1 tap.

---

## 2. Fastest Way to Test on Your Phone or Laptop

**Android Phone with USB cable:**
```bash
npm install
npm run dev
# In another terminal:
adb reverse tcp:3001 tcp:3001
```
Open `http://localhost:3001` in Android Chrome -> tap **Install App** -> open **EE Admin** from your home screen.

**Laptop Desktop Window (No Browser):**
```bash
npm run dev
# In a second terminal:
npm run desktop:run
```

**iPhone / iPad:** Open your HTTPS Admin link in Safari -> **Share** -> **Add to Home Screen**.

---

## 3. How to Push This Repo to GitHub (Separate From Users)

Run these commands **inside this folder only**:
```bash
git init
git add .
git commit -m "Ethio-Escrow Admin App"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/ethio-escrow-admin.git
git push -u origin main
```

---

## 4. Connect Live Data With `ethio-escrow-users`

Use the **exact same two values** in both `ethio-escrow-admin` and `ethio-escrow-users`:
1. `ETHIO_ESCROW_JWT_SECRET` (same long secret, at least 32 characters)
2. **Either** `DATABASE_URL` (same Postgres database URL) **or** `ETHIO_ESCROW_DATA_DIR` (same shared folder path).

---

## 5. Build for Your Phone (APK / Store)

```bash
npm run mobile:sync
npx @capacitor/cli add android
npx @capacitor/cli sync android
npx @capacitor/cli open android
```
