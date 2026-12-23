# Campus Crave 2.0
### Reimagining Campus Food Ordering Through Group Commerce

**Campus Crave 2.0** is a campus-focused food ordering and group-commerce prototype designed to make food ordering more affordable, convenient, and collaborative for college students.

Built around the idea of *ordering together, saving together*, the platform brings students, campus food partners, and administrators into one connected ecosystem.


---

## 1. The Problem

College students frequently face challenges when ordering food individually:

- Delivery and additional charges make small orders expensive.
- Students living in the same hostel or campus area often place separate orders.
- Coordinating group orders manually through messaging apps is inconvenient.
- Campus food partners have limited digital visibility and order-management tools.
- Students lack a convenient way to coordinate contributions for shared orders.

## 2. Our Solution

Campus Crave 2.0 introduces a unified campus food ecosystem where students can discover food outlets, collaborate on group orders, and share the benefits of consolidated ordering.

### Core Features

**Restaurant Discovery**
- Browse campus food outlets.
- Explore menus, food categories, prices, and ratings.
- View restaurant information and available food items.

**Collaborative Group Ordering**
- Create or join a group food order.
- Allow multiple students to add items to a shared cart.
- View group members and individual contributions.
- Consolidate items into one group order.
- Lock the group cart before proceeding.

**Simulated Split-Payment Workflow**
- Calculate individual contributions.
- Display payment status for each participant.
- Demonstrate individual payment confirmation through a simulated payment action.

**Restaurant Partner Dashboard**
- Dedicated partner-facing dashboard.
- Demonstration of restaurant and menu management workflows.
- View the proposed digital experience for campus food partners.

**Admin Analytics Dashboard**
- Centralized administrative dashboard.
- Visualize platform activity and demo analytics.
- Explore the proposed campus food ecosystem from an administrative perspective.

**AI Assistant**
- AI-assistant interface for exploring food recommendations and platform interactions.
- Demonstrates how conversational assistance could improve food discovery.

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, TypeScript, Vite |
| Styling | CSS / Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | Supabase (PostgreSQL) |
| Authentication | Supabase Auth |
| API Communication | REST API |
| Development Tools | Git, GitHub, VS Code |

---

## 4. System Architecture

```text
              Campus Crave 2.0
                     |
          React + TypeScript Frontend
                     |
              Express Backend
                     |
                REST APIs
                     |
              Supabase Platform
                     |
          PostgreSQL Database
                     |
        Restaurants, Menus, Profiles
```

The frontend communicates with the backend through REST APIs. The backend connects to Supabase for database operations.

Sensitive backend credentials are kept in server-side environment variables and are not included in the repository.

---

## 5. Project Structure

```text
campus-crave/
│
├── public/
├── src/
│   ├── components/
│   ├── context/
│   ├── lib/
│   ├── pages/
│   ├── types/
│   └── ...
│
├── server/
│   ├── src/
│   │   ├── lib/
│   │   ├── routes/
│   │   └── services/
│   ├── .env.example
│   └── package.json
│
├── supabase/
│   └── migrations/
│
├── tests/
├── .env.example
├── .gitignore
├── index.html
└── package.json
```

---

## 6. Getting Started

Follow these instructions to run the prototype locally.

### Prerequisites

- Node.js and npm
- Git
- A Supabase project

### Step 1: Clone the Repository

```bash
git clone https://github.com/hiteshchoudhary738-alt/campus-crave.git
cd campus-crave
```

### Step 2: Install Frontend Dependencies

```bash
npm install
```

### Step 3: Install Backend Dependencies

```bash
cd server
npm install
cd ..
```

### Step 4: Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
VITE_API_URL=http://localhost:4000
```

Create `server/.env` using `server/.env.example`:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_secret_key
PORT=4000
```

Never commit actual environment files or secret keys to GitHub. Keep the Supabase secret key exclusively on the backend.

### Step 5: Configure the Database

Apply the SQL migrations available in the `supabase/migrations/` directory to your Supabase project in the appropriate order.

The prototype uses database tables for campus information, profiles, restaurants, menu categories, and menu items.

### Step 6: Start the Backend

Open a terminal:

```bash
cd server
npm run dev
```

The backend runs on:

```text
http://localhost:4000
```

### Step 7: Start the Frontend

Open another terminal in the project root:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

---

## 7. Prototype Demonstration

The prototype demonstrates the following user journeys:

1. Discover available campus restaurants.
2. Explore menus and select food items.
3. Create or join a group order.
4. Add food items to a shared cart.
5. Review individual contributions.
6. Lock the consolidated group cart.
7. Demonstrate individual payment-status updates.
8. Explore partner and administrator dashboards.

---

## 8. Prototype Scope and Disclosures

Campus Crave 2.0 is a functional demonstration prototype, not a production-ready food delivery platform.

| Component | Current Status |
|---|---|
| Restaurant discovery | Supabase-backed demo data |
| Menu browsing | Supabase-backed demo data |
| Group ordering | Prototype workflow |
| Split payments | Simulated |
| UPI / QR payments | Not integrated |
| AI assistant | Demonstration interface |
| Swiggy MCP | Simulated fallback; no live MCP integration |
| Restaurant profiles | Fictional demonstration data |
| Analytics | Demonstration data |

**Payment Disclaimer:** The "Simulate Pay" action changes a participant's payment status from Pending to Paid for demonstration purposes only. No actual payment, UPI transaction, QR payment, or money transfer occurs.

**Swiggy MCP Disclaimer:** The current prototype uses a simulated fallback and does not claim a live Swiggy MCP integration.

**Data Disclaimer:** Restaurant listings, profiles, and related sample records are demonstration data, not claims of real restaurant partnerships.

---

## 9. Future Scope

Potential improvements for a production-ready version include:

- Live payment gateway and UPI integration.
- Verified restaurant onboarding.
- Real-time group cart synchronization.
- Live order tracking and notifications.
- Production Swiggy MCP integration, subject to official access and approval.
- Advanced AI-powered food recommendations.
- More comprehensive restaurant analytics.
- Campus-specific offers and loyalty rewards.

---

## 10. Project Information

**Campus Crave 2.0**  
Developed as a prototype for the **Swiggy Campus Innovation Challenge 2026–27**.


---

## Disclaimer

This project is an independent student prototype developed for educational and innovation purposes. It is not an official Swiggy product and does not imply any commercial partnership, endorsement, or affiliation with Swiggy.

All simulated workflows and demonstration data are disclosed for evaluation purposes.
