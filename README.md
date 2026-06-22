# 🌌 AI-Powered Kanban Board (Trello Copilot)

An interactive, dark-themed, and highly responsive **Trello Clone** equipped with a built-in **AI Copilot**. Powered by **React 18**, **Vite**, **TypeScript**, **Tailwind CSS**, and **Express**, this application offers durable task management spiced with next-generation artificial intelligence to optimize your agile workflow.

---

## 📸 Application Showcase

### 1. Main Dashboard
The main dashboard features a visual board layout with custom space-wallpaper themes, collapsible sidebar navigation, columns (To Do, In Progress, Review, Done), color-coded labels, and progress tracking indicators.

![Main Dashboard](./src/assets/images/dashboard_screenshot_1782135136433.jpg)

### 2. AI Copilot Chat & Checklist Generator
Access the interactive AI agile coach side-drawer to request card audits or ask general workflow questions. Within any card's detail modal, activate the AI checklist generator to instantly parse descriptions and suggest actionable subtasks.

![AI Copilot and Task Details](./src/assets/images/ai_copilot_screenshot_1782135136433.jpg) *(Wait, the actual path of the second image generated is: `./src/assets/images/ai_copilot_screenshot_1782135153973.jpg`)*

![AI Copilot and Task Details](./src/assets/images/ai_copilot_screenshot_1782135153973.jpg)

---

## 🚀 How to Make the App Work (Installation & Local Setup)

To run the application locally on your computer, follow these simple steps:

### Step 1: Clone the Repository
Download or clone the files into your local directory:
```bash
git clone <your-repository-url>
cd trello-clone
```

### Step 2: Install Dependencies
Install all required libraries using npm:
```bash
npm install
```

### Step 3: Configure Environment Variables
1. Look at the root of your project; you will find a `.env.example` file.
2. Create a new file in the root directory named `.env` (without any extensions):
   ```bash
   cp .env.example .env
   ```
3. Open your new `.env` file and insert your API credentials:
   ```env
   # Set your actual Gemini API Key from Google AI Studio
   GEMINI_API_KEY="AIzaSyYourActualAPIKeyHere..."

   # App hosting URL (defaults to localhost:3000 in dev mode)
   APP_URL="http://localhost:3000"

   # Supabase Credentials (optional - for cloud persistence)
   VITE_SUPABASE_URL="https://your-supabase-project.supabase.co"
   VITE_SUPABASE_ANON_KEY="your-anon-role-key"
   ```

> ⚠️ **Security Warning:** Never commit `.env` containing your real keys. It is automatically listed inside `.gitignore` to keep your credentials safe from public GitHub repositories.

---

## 🛠️ Running the Application

### Development Mode
Boot the Express API server and the front-end Vite dev server together:
```bash
npm run dev
```
Once started, open your browser to **`http://localhost:3000`**.

### Production Build
Compile both the React front-end bundles and the Node/TypeScript backend into robust standalone code:
```bash
# Build front-end & compile server.ts to CommonJS bundle
npm run build

# Start the compiled production-ready application
npm run start
```

---

## 🔐 Resolving the GitHub Push Protection Block

GitHub blocked your push because a previous commit (`8d4c45c02ee5b3234f84e915b30e68c294ec9d19`) contained a draft key on line 4 of `.env.example`. To successfully push your repository, you can resolve this through one of two methods:

### Method A: The Fast & Easy Way (Allow in GitHub UI)
If the blocked key is merely a placeholder or not a real secret, you can bypass GitHub's scanning block online:
1. Click the URL provided in your git terminal error log:
   [GitHub Secret Scanning Unblock URL](https://github.com/abouelalaayoussef-cloud/Trello-Clone/security/secret-scanning/unblock-secret/3FUg0J7uqj4ie0VFbKfIA7gJ9Kr)
2. Select **"Allow secret"** and state that it is a placeholder or used for testing.
3. Once allowed, re-run your push command:
   ```bash
   git push -u origin main
   ```

### Method B: The Clean & Secure Way (History Purging)
If you want to completely erase the commit that contained the suspect key so your git history remains completely clean:

1. **Reset to rewrite the last commit ** *(if the bad commit is your most recent one)*:
   ```bash
   # Reset your local commit but keep your folder changes unchanged
   git reset --soft HEAD~1
   
   # Confirm .env.example is completely clean of any keys
   # Re-add and commit clean files
   git add .env.example
   git commit -m "docs: clean env placeholders and ready for push"
   ```

2. **Force push to your main branch** once your local history has been corrected:
   ```bash
   git push -f origin main
   ```

---

## 🛰️ Pushing Your Code to GitHub (Step-by-Step Tutorial)

Now that `.env.example` has been thoroughly cleaned and your environment files are securely prepared, proceed with this sequence to push your code:

```bash
# 1. Stage all your outstanding changes (README, environment fixes, etc.)
git add .

# 2. Record the snapshot with a descriptive commit message
git commit -m "docs: add user manual README with screenshots and tutorial"

# 3. Push the clean branch to your GitHub repository
git push -u origin main
```

---

## ✨ Features Spotlight

- **Fluid Columns & Drag-And-Drop**: Move task cards dynamically through workflows from backlog up to completed states.
- **Bento Card Drawer Layout**: Deeply drill down into a task card's metadata containing priority status tag customizers, checklist trackers, description markdown, and activities feed logs.
- **Built-in AI Board Coach**: Consult an interactive assistant powered by AI. Generate board checklists, request agile metric audits, suggest subtasks, or discuss team velocity from the drawer panel.
