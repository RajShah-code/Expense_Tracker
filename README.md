# 🚀 FinTrack - Personal Expense Tracker

FinTrack is a premium, feature-rich personal finance management and expense tracking web application. It is designed to help users establish savings goals, log daily ledger transactions, track income streams, and analyze financial habits through beautiful, interactive visual analytics.

---

## ✨ Features

- **📊 Comprehensive Financial Analytics**: Visual cash flow trends, income vs. expense side-by-side monthly comparisons, and category-wise breakdowns.
- **🎯 Savings Goals Management**: Establish goals with target dates, prioritize targets, allocate funds from specific accounts, and receive dynamic monthly forecasting indicating whether you are on track.
- **💼 Account Portfolio**: Manage multiple accounts (Cash, Savings, Current, Wallet, Investment, Emergency Fund) with full ledger history, pinned accounts, and fund transfers.
- **📝 Ledger Ledger**: Advanced filterable ledger with search, category classification, and direct payment tracking.
- **🚨 Smart Budget Alerts**: Set monthly budget caps and receive warnings when spending approaches or exceeds threshold limits.
- **🌗 Theme Toggle**: Sleek dark and light modes with persistent preferences.

---

## 🛠 Tech Stack

### Frontend
- **React (v19)** with Vite for ultra-fast builds.
- **TailwindCSS (v4)** for premium, responsive styling.
- **Recharts (v3)** for smooth, interactive data visualizations.
- **Lucide React & React Icons** for crisp UI icons.
- **React Router Dom** for client-side routing.

### Backend
- **Node.js & Express (v5)** REST API.
- **MongoDB & Mongoose (v9)** database layers.
- **Passport.js & Passport-Local-Mongoose** for secure user authentication (Session & Cookies).

---

## ⚙️ Local Development Setup

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas cluster or local MongoDB instance.

### 1. Clone & Prepare Directory
If you haven't cloned it yet, initialize your git workspace:
```bash
git clone https://github.com/RajShah-code/Expense_Tracker.git
cd Expense_Tracker
```

### 2. Backend Setup
1. Navigate to the `Backend` directory:
   ```bash
   cd Backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `Backend` directory with the following variables:
   ```env
   MONGO_DB_URI=your_mongodb_connection_string
   SESSION_SECRET=your_express_session_secret
   PORT=5000
   CLIENT_URL=http://localhost:5173
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. Navigate to the `Frontend` directory:
   ```bash
   cd ../Frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔒 Security & Optimization fixes
- **Mongoose 9 Async Compatibility**: Completely updated the authentication system using modern `async/await` patterns to avoid connection locks.
- **Sync Savings Goals**: Automated backend database triggers to correctly adjust savings goal progress amounts on transaction creations, modifications, and deletions.
- **React 19 Rendering Efficiency**: Optimized component render performance by declaring charting tooltips outside component render scopes.
- **Clean Codebase**: Eliminated unused imports/dependencies and resolved linter errors to guarantee production-ready deployment stability.
