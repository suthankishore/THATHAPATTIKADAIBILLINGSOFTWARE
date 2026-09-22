# Thatha Patti Kadai --- Requirements

## 1. Project Overview

**Project:** Thatha Patti Kadai Billing Web App

A professional, responsive web-based billing/POS application for a small
offline-style parotta/food shop.

The application must work on: - Desktop - Laptop - Tablet - Mobile

It should be touch-friendly on mobile while still feeling like a proper
POS application on desktop.

## 2. Core Business Model

-   Small food/parotta shop
-   No table-based ordering
-   No dine-in table management required
-   Primary workflow is counter billing
-   Customers place orders at the counter
-   One Admin login is sufficient for the initial version
-   After login, the user should land directly on the POS/Billing screen
-   Admin management features should be available through an Admin
    menu/button

## 3. Product Categories

### Main Dish

  Product                   Price
  ----------------------- -------
  Parotta                      ₹7
  Chapathi                     ₹5
  Kal Dosa                    ₹10
  Nice Dosa                   ₹30
  Egg Kothu Parotta           ₹80
  Chicken Kothu Parotta      ₹100

### Chicken

  Product               Price
  ------------------- -------
  Chicken Fry             ₹50
  Chicken Chops           ₹50
  Chicken Oil Chops       ₹60
  Kothu Kozhi             ₹60

### Beef

  Product        Price
  ------------ -------
  Beef Curry       ₹70
  Beef Roast       ₹80

### Egg

  Product           Price
  --------------- -------
  Omelette            ₹15
  Egg Varuval         ₹30
  Half Boil Set       ₹20

> Prices should be stored in the database and editable by Admin.

## 4. Authentication

### Initial Version

-   Single Admin account
-   Secure login
-   Username/email + password
-   Password must never be stored as plain text
-   Password hashing required
-   Protected routes/API endpoints
-   Secure session/token handling
-   HTTPS in production
-   Login rate limiting / brute-force protection
-   Secret keys and database credentials stored in environment variables
-   `.env` must not be committed to Git

### Login Flow

``` text
Login
  ↓
Authentication
  ↓
POS Billing Screen
```

## 5. POS / Billing

The Billing/POS screen is the primary screen after login.

### Product selection

-   Category tabs
-   Large touch-friendly product buttons/cards
-   Product name
-   Product price
-   Quantity controls
-   Add/remove items
-   Current bill/cart

### Current Bill

Must show: - Product name - Quantity - Unit price - Line total -
Subtotal - Optional discount if enabled - Final total

### Payment

Support: - Cash - UPI

For cash: - Amount received - Change amount

### Complete Bill

When the Admin completes a bill:

1.  Generate automatic bill number
2.  Save bill in PostgreSQL
3.  Save bill items
4.  Save payment method
5.  Save date/time
6.  Mark bill as completed
7.  Show receipt/bill details

Example:

``` text
Bill No: #000125
Date: 19-09-2026
Time: 09:42 PM
Total: ₹136
Payment: Cash
```

## 6. Bill Numbering

Automatic sequential bill numbers:

``` text
#000001
#000002
#000003
...
```

Bill number must be unique.

## 7. Billing History

Full billing history must be available.

### Filters

-   Specific date
-   Date range
-   Bill number
-   Payment method
-   Status

### Date-wise history

Admin can select any date and see all bills from that date.

Each bill should show: - Bill number - Time - Amount - Payment method -
Status

Clicking a bill opens its full details and purchased products.

## 8. Dashboard

The Dashboard must be **date-based**.

A date picker should be available at the top.

When the Admin selects a date, all dashboard statistics must update for
that selected date.

### Selected Date Summary

Show:

-   Total Sales
-   Total Bills
-   Cash Sales
-   UPI Sales
-   Total Orders
-   Average Bill Value
-   Top Selling Products

Example:

``` text
Selected Date: 19 Sep 2026

Total Sales       ₹6,450
Bills                  82
Cash              ₹4,120
UPI               ₹2,330

Total Orders           82
Average Bill       ₹78.65
```

### Top Selling Products

For the selected date:

``` text
1. Parotta
2. Chicken Fry
3. Dosa
4. Kothu Parotta
```

The actual quantities must be calculated from database bill items.

## 9. Date-based Reports

Admin should be able to view:

-   Today
-   Yesterday
-   Any specific date
-   Custom date range
-   Weekly sales
-   Monthly sales

For a selected date/range, show: - Sales - Bill count - Cash - UPI -
Orders - Average bill - Top-selling products - Cancelled bills

## 10. Product Management

Admin can:

-   Add product
-   Edit product
-   Change price
-   Change category
-   Enable product
-   Disable product

### Disable instead of deleting

Products should generally be disabled rather than permanently deleted.

Reason: Old bills must continue to display the original product
information even if that product is no longer sold.

## 11. Bill Cancellation / Void

Admin should be able to cancel an incorrect completed bill.

Cancelled bills must: - Remain in history - Have status `CANCELLED` -
Not be permanently deleted - Be excluded from normal completed-sales
totals - Remain auditable

## 12. Admin Menu

After login, POS is the main screen.

Admin menu should provide:

``` text
POS / Billing
Dashboard
Billing History
Products
Sales Reports
Settings
Logout
```

## 13. Settings

Admin can manage basic shop settings such as:

-   Shop name
-   Logo
-   Address
-   Phone number
-   Bill prefix/format
-   Basic billing settings

## 14. Responsive Design

### Desktop

Use a professional POS layout:

``` text
Sidebar | Product/Menu Area | Current Bill
```

### Mobile

Responsive layout:

``` text
Header
Category navigation
Product grid
Current bill/cart
Payment
```

Requirements: - Touch-friendly controls - Large buttons - Readable
text - Responsive spacing - No horizontal overflow - Mobile-friendly
navigation - Desktop mouse/keyboard usability

## 15. PWA

The web app should support PWA features.

Expected experience:

``` text
Website
  ↓
Add to Home Screen
  ↓
Thatha Patti Kadai icon
  ↓
App-like opening
```

PWA does not automatically provide full offline database functionality.

If offline billing is required, a separate
offline-storage/synchronization layer should be implemented.

## 16. Offline Consideration

The shop may operate with limited/no internet.

Initial architecture should remain deployment-friendly.

If true offline billing is required: - IndexedDB/local storage
strategy - Offline bill queue - Sync mechanism - Conflict handling -
Reliable sync status

These should be treated as a dedicated feature rather than assuming PWA
alone solves offline billing.

## 17. Technology Stack

### Frontend

-   React
-   Vite
-   JavaScript
-   Tailwind CSS
-   Responsive CSS
-   PWA support

### Backend

-   Python
-   Flask
-   REST API

### Backend Packages

-   Flask
-   Flask-SQLAlchemy
-   Flask-Migrate
-   Flask-CORS
-   Flask-JWT-Extended or secure server-side session approach
-   Werkzeug
-   psycopg2-binary

### Database

-   PostgreSQL

## 18. Architecture

``` text
Desktop / Laptop / Tablet / Mobile
              ↓
       React + Vite + PWA
              ↓
          REST API
              ↓
          Flask API
              ↓
          PostgreSQL
```

## 19. Production Deployment

Planned deployment:

``` text
React / Vite
    ↓
Vercel

Flask API
    ↓
Render

PostgreSQL
    ↓
Cloud PostgreSQL
```

The exact hosting provider can be finalized during deployment.

## 20. Database Principles

The database should preserve: - Bills - Bill items - Products -
Categories - Payments - Admin account - Product active/disabled state -
Bill status - Created timestamps - Updated timestamps

Historical bills must remain accurate even when product prices are later
changed.

For this reason, bill items should store the product price used at the
time of sale.

## 21. Security Requirements

-   Password hashing
-   Protected API routes
-   Secure authentication/session handling
-   HTTPS in production
-   Environment variables for secrets
-   CORS configured correctly
-   Input validation
-   SQL injection protection through ORM/parameterized queries
-   Authentication rate limiting
-   Admin-only authorization for sensitive operations
-   No sensitive credentials in frontend code
-   No `.env` files committed to Git

## 22. Backup

A database backup/restore strategy should be included before production
use.

## 23. Out of Scope for Initial Version

Do not add unnecessary features initially:

-   Table management
-   Online food ordering
-   Customer accounts
-   Delivery management
-   Inventory management
-   Kitchen display system
-   Multiple staff roles
-   Complex loyalty system

These can be added later if the client requires them.

## 24. Core User Flow

``` text
Login
  ↓
POS Billing
  ↓
Select Category
  ↓
Select Products
  ↓
Set Quantity
  ↓
Current Bill
  ↓
Cash / UPI
  ↓
Complete Bill
  ↓
Generate Bill Number
  ↓
Save to PostgreSQL
  ↓
Receipt
```

## 25. Project Goal

Build a real-world, client-ready billing web application for Thatha
Patti Kadai that is:

-   Fast
-   Simple
-   Professional
-   Secure
-   Responsive
-   Touch-friendly
-   Maintainable
-   Deployable
-   Suitable for desktop and mobile use
