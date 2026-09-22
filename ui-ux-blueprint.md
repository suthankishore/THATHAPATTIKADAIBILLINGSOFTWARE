# Thatha Patti Kadai --- UI/UX Blueprint

## 1. Design Goal

Create a professional POS-style web application that feels like a modern
business product rather than a basic college billing project.

Primary design priorities:

1.  Billing speed
2.  Clear product selection
3.  Easy touch interaction
4.  Desktop POS usability
5.  Mobile responsiveness
6.  Simple navigation
7.  Clear financial information
8.  Minimal unnecessary complexity

## 2. Design Direction

Recommended visual direction:

-   Modern POS
-   Clean
-   Warm restaurant identity
-   Professional
-   Slightly premium
-   High readability
-   Strong visual hierarchy
-   Rounded cards/buttons
-   Consistent spacing
-   Subtle shadows
-   Clear success/error states

Avoid: - Excessive animations - Too many colors - Tiny buttons - Crowded
layouts - Unnecessary decorative elements - Complex restaurant/table
imagery inside the POS

## 3. Responsive Strategy

Design from the desktop POS layout first, while ensuring responsive
behavior for tablet and mobile.

### Desktop

Three major areas:

``` text
┌────────────┬────────────────────────────┬───────────────────┐
│ Sidebar    │ Products / Menu            │ Current Bill      │
│            │                            │                   │
│ Dashboard  │ Category Tabs              │ Cart Items        │
│ Billing    │ Product Grid               │ Quantity          │
│ History    │                            │ Subtotal          │
│ Products   │                            │ Total             │
│ Reports    │                            │ Payment            │
│ Settings   │                            │ Complete Bill      │
└────────────┴────────────────────────────┴───────────────────┘
```

## 4. Desktop Layout

### Sidebar

Items:

-   Logo / Shop name
-   POS Billing
-   Dashboard
-   Billing History
-   Products
-   Sales Reports
-   Settings
-   Logout

Active navigation item should be clearly highlighted.

### Top Bar

Show: - Current page - Selected shop/admin context - Admin menu -
Optional date/status indicator

### Main Billing Area

Top: - Search product - Category tabs

Product grid: - Product name - Price - Optional simple icon/image -
Entire card clickable

Recommended desktop grid: - 3--5 products per row depending on viewport

### Current Bill Panel

Right-side fixed/sticky panel on desktop.

Show: - Bill number/current transaction state - Cart items - Quantity
controls - Remove button - Subtotal - Discount if enabled - Total - Cash
button - UPI button - Complete Bill button

## 5. Mobile Layout

### Header

``` text
☰   THATHA PATTI KADAI     👤
```

Sidebar becomes a slide-out/mobile menu.

### Category Navigation

Horizontal scroll:

``` text
MAIN DISH | CHICKEN | BEEF | EGG
```

### Product Grid

Use large touch targets.

Recommended: - 2 columns on common phones - 3 columns on larger mobile
screens when space permits

Each card:

``` text
┌───────────────┐
│ Parotta       │
│ ₹7            │
└───────────────┘
```

### Current Bill

On mobile, current bill should become a bottom panel / bottom sheet or a
dedicated cart section.

Persistent visual access to the current total is recommended.

Example:

``` text
┌──────────────────────────┐
│ 3 Items          ₹136    │
│       [VIEW BILL]        │
└──────────────────────────┘
```

## 6. Billing Screen UX

The billing screen is the most important screen.

### Product Interaction

Tap product:

``` text
Parotta
₹7
```

adds one quantity.

Repeated taps increase quantity.

Example:

``` text
Parotta × 3
```

Quantity can also be adjusted using:

``` text
[-]  3  [+]
```

### Current Bill

Example:

``` text
CURRENT BILL

Parotta
3 × ₹7                    ₹21

Chicken Fry
2 × ₹50                  ₹100

Omelette
1 × ₹15                   ₹15

────────────────────────────
TOTAL                     ₹136

[CASH]             [UPI]

[       COMPLETE BILL       ]
```

## 7. Payment UX

### Cash

``` text
TOTAL
₹136

Cash Received
[ ₹200 ]

Change
₹64

[ COMPLETE BILL ]
```

### UPI

``` text
TOTAL
₹136

Payment Method
[ UPI ]

[ COMPLETE BILL ]
```

Avoid unnecessary payment steps.

## 8. Bill Completion

After successful completion:

Show a confirmation state:

``` text
✓ BILL COMPLETED

Bill #000125
₹136
Cash

[ VIEW BILL ]
[ NEW BILL ]
```

The user should be able to immediately start the next bill.

## 9. Receipt Design

Simple thermal-receipt style:

``` text
        THATHA PATTI KADAI
────────────────────────────
Bill No: #000125
19-09-2026  09:42 PM

Parotta          3    ₹21
Chicken Fry      2   ₹100
Omelette         1    ₹15

────────────────────────────
TOTAL                 ₹136

Payment: CASH

        Thank You!
        Visit Again
────────────────────────────
```

## 10. Dashboard UX

### Date Picker

Place date selector prominently at the top.

``` text
📅 19 Sep 2026 ▼
```

Changing the date updates all dashboard values.

### Summary Cards

``` text
┌───────────────┐
│ Total Sales   │
│ ₹6,450        │
└───────────────┘

┌───────────────┐
│ Bills         │
│ 82            │
└───────────────┘

┌───────────────┐
│ Cash          │
│ ₹4,120        │
└───────────────┘

┌───────────────┐
│ UPI           │
│ ₹2,330        │
└───────────────┘
```

### Additional Metrics

``` text
Total Orders       82
Average Bill       ₹78.65
```

### Top Products

``` text
Top Selling Products

Parotta             146 sold
Chicken Fry          42 sold
Dosa                  38 sold
Kothu Parotta         31 sold
```

Values must come from the selected date.

## 11. Billing History UX

### Filter Bar

``` text
Date
[19 Sep 2026]

Payment
[All ▼]

Bill No
[Search]

[SEARCH]
```

### Bill List

Desktop:

``` text
Bill No | Time | Amount | Payment | Status | Action
```

Mobile:

``` text
#000125
09:42 PM
₹136
Cash
Completed
[View]
```

## 12. Bill Details

Clicking a bill opens:

-   Bill number
-   Date
-   Time
-   Products
-   Quantities
-   Sale prices
-   Total
-   Payment method
-   Status

If cancelled:

``` text
CANCELLED
```

must be visually obvious.

## 13. Product Management UX

### Product List

Columns:

``` text
Product | Category | Price | Status | Actions
```

Actions: - Edit - Disable/Enable

### Add Product

Form:

``` text
Product Name
Category
Price
Status

[ SAVE PRODUCT ]
```

### Edit Product

Admin can change: - Name - Category - Price - Availability

Historical bill values must not change when the current product price
changes.

## 14. Admin Menu UX

Desktop: - Sidebar

Mobile: - Hamburger menu

Menu:

``` text
POS Billing
Dashboard
Billing History
Products
Sales Reports
Settings
Logout
```

## 15. Login UX

Simple centered login card.

``` text
THATHA PATTI KADAI
Billing System

Email / Username
[________________]

Password
[________________]

[ LOGIN ]
```

Requirements: - Clear error message - Password visibility toggle -
Loading state - Prevent repeated rapid login requests - Responsive
mobile layout

## 16. Color System

Recommended base direction:

-   Warm neutral background
-   Dark text
-   Strong primary brand color
-   Green for success/payment completion
-   Red only for destructive/cancel actions
-   Amber/orange for warnings

Do not use many unrelated colors.

## 17. Typography

Prioritize readability.

Use: - Large numbers for totals - Medium-weight product names - Smaller
secondary metadata - Strong hierarchy between labels and values

## 18. Buttons

Primary actions: - Complete Bill - Login - Save Product

Secondary: - View Bill - Edit - Search

Destructive: - Cancel Bill - Disable Product

Touch targets should be comfortably large on mobile.

## 19. Feedback States

Every important action should provide feedback.

Examples:

Success:

``` text
✓ Product saved
✓ Bill completed
```

Error:

``` text
Unable to complete bill.
Please try again.
```

Loading:

``` text
Saving...
```

Empty:

``` text
No bills found for this date.
```

## 20. Responsive Breakpoints

The exact breakpoints can be adjusted during implementation, but design
should support:

-   Large desktop
-   Desktop/laptop
-   Tablet
-   Mobile

Do not depend on a single fixed screen size.

## 21. Accessibility Basics

-   Sufficient text contrast
-   Visible focus states
-   Keyboard navigation on desktop
-   Semantic buttons
-   Labels for form inputs
-   Avoid relying only on color to communicate status
-   Touch-friendly controls

## 22. Animation

Use subtle animation only where it helps:

-   Cart item addition
-   Modal/bottom-sheet opening
-   Toast notifications
-   Page transitions

Avoid animations that slow down billing.

## 23. PWA UX

When installed:

-   App-like launch
-   Appropriate app icon
-   App name: Thatha Patti Kadai
-   Mobile-friendly standalone display
-   Consistent theme color

## 24. Design Principle

The POS should optimize for this workflow:

``` text
Select Product
      ↓
Adjust Quantity
      ↓
Check Total
      ↓
Cash / UPI
      ↓
Complete Bill
      ↓
Immediately Start Next Bill
```

The user should not have to navigate through multiple pages to create a
normal bill.

## 25. Future Design Extensions

Possible later additions:

-   Thermal printer settings
-   Offline sync status
-   Multiple staff roles
-   Inventory
-   Kitchen order display
-   Customer records
-   Expense tracking
-   Advanced analytics

These should not complicate V1.

## 26. Final UX Principle

**Desktop = professional POS dashboard.**

**Mobile = compact touch-friendly POS.**

**Same application, same data, responsive behavior.**

The interface should always prioritize speed, clarity, and reliable
billing over visual decoration.
