# Health Passport – Demo website

This folder is the Health Passport prototype as its own website, with live AI for everyone (no Claude account needed).

**What's inside**
- `index.html`: the app (Home, Records, Trends, Ask AI, scan, email, emergency card, visit prep, suggested checks, English/French/Arabic)
- `api/ai.js`: a small server function that sends AI requests to Anthropic using your API key. The key stays secret on the server; testers never see it.

---

## Set it up (about 45 minutes, no coding)

You need 3 free accounts: **Anthropic** (the AI), **GitHub** (stores the files) and **Vercel** (puts the website online).

### Step 1 – Get an AI key from Anthropic
1. Go to **console.anthropic.com** and sign up.
2. Add a small amount of credit under **Billing** (for example $10–20). You pay only for what testers use.
3. Set a **monthly spend limit** in the billing/limits settings, so costs can never surprise you.
4. Open **API Keys** → **Create Key**. Name it `health-passport-demo`.
5. Copy the key (it starts with `sk-ant-`) and keep it somewhere private. You'll paste it in Step 3.

### Step 2 – Put the files on GitHub
1. Go to **github.com** and sign up.
2. Click **+** (top right) → **New repository**. Name it `health-passport-demo`, choose **Private**, click **Create repository**.
3. On the next page click **uploading an existing file**.
4. Unzip `health-passport-demo.zip` on your Mac. Drag **everything inside** the folder (`index.html`, the `api` folder, `README.md`) into the GitHub page.
5. Click **Commit changes**.

Check: your repository should show `index.html`, `README.md` and a folder called `api` containing `ai.js`.

### Step 3 – Put it online with Vercel
1. Go to **vercel.com** → **Sign up** → **Continue with GitHub**.
2. Click **Add New… → Project**, then **Import** next to `health-passport-demo`.
3. Leave **Framework Preset** as **Other**.
4. Open **Environment Variables** and add:
   - Name `ANTHROPIC_API_KEY` → Value: your key from Step 1
   - Name `DEMO_CODE` → Value: an access code you choose, for example `HP2026`
5. Click **Deploy**. After about a minute you get a link like `health-passport-demo.vercel.app`.

### Step 4 – Test and share
1. Open the link on your phone. Go to **Ask AI** and tap a suggested question.
2. The first time, it asks for the **access code**. Enter the code from Step 3. It's remembered on that phone.
3. Send testers the **link + access code**.

---

## Good to know
- **Access code:** stops strangers who find the link from using your AI credit. To change it, edit `DEMO_CODE` in Vercel (Project → Settings → Environment Variables) and click **Redeploy**.
- **Costs:** each AI answer costs a small fraction of a dollar. Your spend limit in Anthropic is the safety net.
- **Privacy:** this demo is for **sample data only**. AI requests are processed by Anthropic outside the UAE. The real app will need UAE-hosted, licence-compliant infrastructure, so testers must not upload real medical documents.
- **Nothing is saved:** records people add disappear when they refresh the page.
- **Updating the app:** replace `index.html` in GitHub (open the file → pencil icon, or upload a new version). Vercel republishes automatically within a minute.
- **If the key ever leaks:** delete it in console.anthropic.com, create a new one, and update `ANTHROPIC_API_KEY` in Vercel.

## If something goes wrong
- **"Something went wrong" on every AI answer:** check `ANTHROPIC_API_KEY` is set in Vercel and that your Anthropic account has credit, then Redeploy.
- **It keeps asking for the code:** the code must match `DEMO_CODE` exactly (capital letters matter).
- **Page shows 404:** make sure `index.html` is at the top level of the repository, not inside another folder.
