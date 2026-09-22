# Thatha Patti Kadai — Database Blueprint

## 1. Database
- Database: PostgreSQL
- Money type: `NUMERIC(10,2)` — never use floating-point for prices
- Timezone: Asia/Kolkata
- Primary keys: PostgreSQL identity/bigint IDs
- Foreign keys: enforced at database level
- Product deletion: disabled instead of hard-deleted

---

## 2. Tables

### 2.1 `admins`
Stores the single V1 admin account.

| Column | Type | Rules |
|---|---|---|
| id | BIGINT | PK |
| username | VARCHAR(100) | UNIQUE, NOT NULL |
| password_hash | VARCHAR(255) | NOT NULL |
| is_active | BOOLEAN | DEFAULT TRUE |
| last_login_at | TIMESTAMPTZ | NULL |
| created_at | TIMESTAMPTZ | DEFAULT NOW() |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() |

Password is always stored as a secure hash, never plaintext.

---

### 2.2 `categories`
Stores product categories.

Initial categories:
1. Main Dish
2. Chicken
3. Beef
4. Egg

| Column | Type | Rules |
|---|---|---|
| id | BIGINT | PK |
| name | VARCHAR(100) | UNIQUE, NOT NULL |
| display_order | INTEGER | NOT NULL |
| is_active | BOOLEAN | DEFAULT TRUE |
| created_at | TIMESTAMPTZ | DEFAULT NOW() |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() |

---

### 2.3 `products`
Stores the current menu and prices.

| Column | Type | Rules |
|---|---|---|
| id | BIGINT | PK |
| category_id | BIGINT | FK → categories.id |
| name | VARCHAR(150) | NOT NULL |
| current_price | NUMERIC(10,2) | NOT NULL, >= 0 |
| display_order | INTEGER | NOT NULL |
| is_active | BOOLEAN | DEFAULT TRUE |
| image_url | VARCHAR(500) | NULL |
| created_at | TIMESTAMPTZ | DEFAULT NOW() |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() |

### Initial menu

#### Main Dish
- Parotta — ₹7
- Chapathi — ₹5
- Kal Dosa — ₹10
- Nice Dosa — ₹30
- Egg Kothu Parotta — ₹80
- Chicken Kothu Parotta — ₹100

#### Chicken
- Chicken Fry — ₹50
- Chicken Chops — ₹50
- Chicken Oil Chops — ₹60
- Kothu Kozhi — ₹60

#### Beef
- Beef Curry — ₹70
- Beef Roast — ₹80

#### Egg
- Omelette — ₹15
- Egg Varuval — ₹30
- Half Boil Set — ₹20

Products are disabled using `is_active = FALSE`; they are not deleted during normal administration.

---

## 3. `bills`
One row represents one completed or cancelled bill.

| Column | Type | Rules |
|---|---|---|
| id | BIGINT | PK |
| bill_number | BIGINT | UNIQUE, NOT NULL |
| bill_date | DATE | NOT NULL |
| completed_at | TIMESTAMPTZ | NOT NULL |
| subtotal | NUMERIC(10,2) | NOT NULL |
| discount | NUMERIC(10,2) | DEFAULT 0 |
| total | NUMERIC(10,2) | NOT NULL |
| payment_method | VARCHAR(20) | CASH / UPI |
| cash_received | NUMERIC(10,2) | NULL for UPI |
| change_amount | NUMERIC(10,2) | DEFAULT 0 |
| status | VARCHAR(20) | COMPLETED / CANCELLED |
| created_by | BIGINT | FK → admins.id |
| cancelled_at | TIMESTAMPTZ | NULL |
| cancelled_by | BIGINT | FK → admins.id, NULL |
| cancellation_reason | VARCHAR(500) | NULL |
| created_at | TIMESTAMPTZ | DEFAULT NOW() |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() |

### Important
Cancelled bills are retained permanently for history/audit purposes.

They are excluded from normal:
- Total Sales
- Cash totals
- UPI totals
- Bill count
- Average bill
- Top-selling product calculations

---

## 4. `bill_items`
Stores exactly what was sold in each bill.

| Column | Type | Rules |
|---|---|---|
| id | BIGINT | PK |
| bill_id | BIGINT | FK → bills.id |
| product_id | BIGINT | FK → products.id, NULL allowed |
| product_name_snapshot | VARCHAR(150) | NOT NULL |
| quantity | INTEGER | NOT NULL, > 0 |
| unit_price | NUMERIC(10,2) | NOT NULL |
| line_total | NUMERIC(10,2) | NOT NULL |
| created_at | TIMESTAMPTZ | DEFAULT NOW() |

### Historical price protection

This is extremely important.

When a product is sold:

```text
Product current_price = ₹10
       ↓
Bill item unit_price = ₹10
```

Later the admin changes the product price:

```text
Product current_price = ₹12
```

The old bill must still show:

```text
Old Bill → ₹10
```

Therefore `bill_items.unit_price` and `product_name_snapshot` are stored independently.

---

## 5. Payments

For V1, payment information is stored directly in `bills`.

Supported methods:

```text
CASH
UPI
```

### Cash
Store:
- total
- cash received
- change amount

Example:

```text
Bill Total      ₹180
Cash Received   ₹200
Change          ₹20
```

### UPI
Store:

```text
Bill Total      ₹180
Payment Method  UPI
```

No separate payment table is required for V1 because each bill currently supports one payment method and one payment.

A separate `payments` table can be introduced later if split payments, refunds, or multiple payment transactions are required.

---

## 6. Relationships

```text
admins
   │
   ├────────────── bills.created_by
   │
   └────────────── bills.cancelled_by

categories
   │
   └────────────── products
                       │
                       └────────────── bill_items.product_id

bills
   │
   └────────────── bill_items
```

Relationship summary:

```text
Category 1 ──── N Products

Bill 1 ──────── N Bill Items

Product 1 ──── N Bill Items

Admin 1 ─────── N Bills
```

---

## 7. Bill Number Generation

Bill numbers must never duplicate.

Recommended V1 approach:

```text
PostgreSQL Sequence
        ↓
1
2
3
4
5
...
```

UI displays:

```text
#000001
#000002
#000003
```

The database stores the numeric value:

```text
1
2
3
```

The frontend formats it with leading zeros.

A unique database constraint on `bill_number` provides an additional safety layer.

---

## 8. Billing Transaction

Completing a bill should happen inside one database transaction.

Flow:

```text
1. Validate cart
2. Generate bill number
3. Create bill
4. Create bill items
5. Save payment information
6. Commit transaction
7. Return receipt data
```

If any step fails:

```text
ROLLBACK
```

This prevents partially saved bills.

---

## 9. Dashboard Queries

Dashboard is selected-date based.

Example:

```text
Selected Date: 19 Sep 2026
```

Only `COMPLETED` bills for that date are included.

Metrics:

### Total Sales
```text
SUM(bills.total)
```

### Bills
```text
COUNT(bills.id)
```

### Cash
```text
SUM(total WHERE payment_method = 'CASH')
```

### UPI
```text
SUM(total WHERE payment_method = 'UPI')
```

### Average Bill
```text
Total Sales / Bill Count
```

### Total Orders
For this V1, total orders equals completed bill count because each counter transaction is one bill.

### Top Selling Products
Aggregate `bill_items.quantity` through completed bills for the selected date.

---

## 10. Billing History

Supported filters:

- Specific date
- Date range
- Bill number
- Payment method
- Status

Example:

```text
19 Sep 2026
↓
#000121
#000122
#000123
...
```

Opening a bill shows:

```text
Bill Number
Date / Time
Products
Quantity
Historical Unit Price
Line Total
Subtotal
Discount
Total
Payment Method
Cash Received
Change
Status
```

---

## 11. Product Price Changes

When admin changes a product price:

```text
products.current_price
```

is updated.

Existing `bill_items.unit_price` values are never changed.

Example:

```text
Before:
Parotta = ₹7

Bill #001:
Parotta × 5 = ₹35

Admin changes price:
Parotta = ₹8

New Bill:
Parotta × 5 = ₹40

Old Bill:
Parotta × 5 = ₹35
```

---

## 12. Product Disable

If:

```text
is_active = FALSE
```

then the product:

- does not appear in normal POS
- cannot be newly added to a bill
- remains available in historical bill records
- remains available to admin for reference/reactivation

---

## 13. Bill Cancellation

Admin can cancel an incorrect completed bill.

Instead of deleting:

```text
status = CANCELLED
cancelled_at = timestamp
cancelled_by = admin_id
cancellation_reason = ...
```

The original bill and bill items remain available.

This preserves audit history.

---

## 14. Recommended Indexes

Important indexes:

```text
admins.username
categories.display_order
products.category_id
products.is_active
products.display_order
bills.bill_number
bills.bill_date
bills.status
bills.completed_at
bills.payment_method
bill_items.bill_id
bill_items.product_id
```

These help POS loading, history filtering and dashboard queries.

---

## 15. Data Integrity Rules

Database must enforce:

- Unique admin username
- Unique category name
- Unique bill number
- Product must belong to a category
- Bill item must belong to a bill
- Quantity must be greater than zero
- Prices cannot be negative
- Bill total cannot be negative
- Valid payment method only
- Valid bill status only
- Foreign-key relationships
- Transactional bill creation

---

## 16. Security

Sensitive values must not be stored directly in source code.

Production secrets:

```text
DATABASE_URL
SECRET_KEY
JWT/session secret
other credentials
```

must be stored as environment variables.

`.env` must be excluded from Git.

Database should not be publicly exposed unnecessarily.

Production communication must use HTTPS.

---

## 17. Backup Strategy

Because this is a real client application:

- PostgreSQL backups should be enabled in production.
- Backup retention should be configured according to the hosting provider.
- Database restoration should be tested periodically.
- Bills should never be physically deleted as part of normal application operation.

---

## 18. V1 Database Scope

### Included
- Admin
- Categories
- Products
- Bills
- Bill Items
- Cash / UPI
- Bill cancellation
- Historical pricing
- Dashboard aggregation
- Billing history
- Date-based reports

### Not included in V1
- Multiple staff roles
- Inventory/stock management
- Supplier management
- Customer accounts
- Credit/udhaar management
- Split payments
- Refund workflow
- GST/tax engine
- Purchase management

These can be added later without redesigning the core billing structure.

---

## 19. Final Database Architecture

```text
                    ┌─────────────┐
                    │   ADMINS    │
                    └──────┬──────┘
                           │
                           │
                    ┌──────▼──────┐
                    │    BILLS    │
                    └──────┬──────┘
                           │
                           │ 1:N
                           │
                  ┌────────▼────────┐
                  │   BILL_ITEMS    │
                  └────────┬────────┘
                           │
                           │ N:1
                           │
                    ┌──────▼──────┐
                    │  PRODUCTS   │
                    └──────┬──────┘
                           │
                           │ N:1
                           │
                    ┌──────▼──────┐
                    │ CATEGORIES  │
                    └─────────────┘
```

This database design is intended to support the V1 POS workflow while keeping historical billing data reliable and leaving room for future features.
