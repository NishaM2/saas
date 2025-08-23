
#  SaaS Subscription Management Platform

A **MERN stack SaaS application** designed to manage subscriptions and provide seamless access control for users and administrators. The platform supports role-based access, subscription plans, and secure authentication.

---

##  Features

*  **Authentication & Authorization**

  * Secure JWT-based login/signup
  * Role-based access (User / Admin)

*  **Subscription Management**

  * Multiple subscription plans (Monthly, Quarterly, Yearly)
  * Automatic calculation of subscription duration and expiry

*  **User Dashboard**

  * View active plans
  * Subscripe to new plans and download invoice and receipts

*  **Admin Dashboard**

  * Manage users and subscriptions
  * Monitor real time revenue activity

*  **Backend Features**

  * RESTful API built with Express
  * MongoDB for data persistence
  * Middleware for authentication and validation
  * Stripe for payment gateway

---

##  Tech Stack

* **Frontend**: React (JavaScript), Tailwind CSS
* **Backend**: Node.js, Express.js
* **Database**: MongoDB
* **Authentication**: JWT

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/NishaM2/saas.git
cd saas
```

### 2️⃣ Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend folder:

```
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
STRIPE_SECRET_KEY= your key
STRIPE_WEBHOOK_SECRET= your key
FRONTEND_URL= http://localhost:5173
```

Run the backend:

```bash
npm start
```

###  Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---


##  Usage

1. **Users** can sign up, subscribe to a plan, and view their subscription details, download invoice and receipts
2. **Admins** can look for real time dashboard about revenue and monitor subscriptions.


