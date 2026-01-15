# Sakthi Stores - Smart Billing System

A modern, feature-rich Point of Sale (POS) system designed for retail shops. Built with React and Vite, Sakthi Stores provides fast billing, inventory management, and professional invoice generation with a beautiful, responsive UI.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Data Model](#data-model)
- [Installation & Setup](#installation--setup)
- [Usage](#usage)
- [API Integration](#api-integration)
- [UI/UX Design](#uiux-design)
- [Key Functionalities](#key-functionalities)

---

## 🎯 Project Overview

**Sakthi Stores** is a comprehensive billing and inventory management system tailored for small to medium-sized retail businesses. It streamlines the checkout process, manages product catalogs, and generates professional invoices efficiently.

### Core Objectives

- Provide fast and intuitive billing experience
- Support flexible pricing models (unit-based and weight-based products)
- Enable real-time inventory tracking
- Generate professional, printable invoices
- Deliver a premium, modern user interface

---

## ✨ Features

### 1. **Fast & Intuitive Billing**

- Real-time product search with smart prioritization
- Keyboard navigation support (arrow keys, enter, ESC)
- Dual-pane interface (products + cart)
- Auto-focus on search field
- Dynamic cart management with instant calculations

### 2. **Flexible Product Sales Models**

- **Unit-based sales**: Individual items (bottles, cans, pieces)
- **Weight-based sales**: Measured quantities (grams, kilograms)
- Support for actual and discounted pricing
- Dynamic line-total calculation

### 3. **Product Management**

- Full CRUD operations for products
- Manage product names, pricing, and sale types
- Track base units for products
- Discount management

### 4. **Professional Invoice Generation**

- Unique bill numbers (UUID)
- Timestamp-based billing
- Detailed item breakdown
- Auto-print functionality
- Print preview before generating

### 5. **Smart Search & Navigation**

- Priority-based product filtering
- Support for partial matching
- Exact name matching
- Word-based searching
- Keyboard-driven product selection

### 6. **Premium UI/UX**

- **Emerald Flow UI** theme with glassmorphic design
- Soft gradient backgrounds
- Smooth motion transitions
- Responsive grid layout
- Dark-mode friendly color palette
- Watermark design elements

---

## 🛠 Tech Stack

### Frontend

| Layer       | Technology       | Version |
| ----------- | ---------------- | ------- |
| Framework   | React            | 19.2.0  |
| Build Tool  | Vite             | 7.2.4   |
| Routing     | React Router DOM | 7.11.0  |
| HTTP Client | Axios            | 1.13.2  |
| Styling     | Tailwind CSS     | 4.1.18  |
| Icons       | Lucide React     | 0.562.0 |
| Linting     | ESLint           | 9.39.1  |

### Dependencies

```json
{
  "react": "^19.2.0",
  "react-dom": "^19.2.0",
  "react-router-dom": "^7.11.0",
  "axios": "^1.13.2",
  "lucide-react": "^0.562.0",
  "@tailwindcss/vite": "^4.1.18",
  "tailwindcss": "^4.1.18"
}
```

---

## 📁 Project Structure

```
src/
│
├── pages/
│   ├── Home.jsx                    # Landing page with feature cards
│   ├── Billing.jsx                 # Main billing interface
│   ├── Bill.jsx                    # Invoice/receipt display & printing
│   └── ProductManagement.jsx       # Product CRUD operations
│
├── components/
│   ├── billing/
│   │   ├── BillCart.jsx            # Shopping cart component
│   │   ├── ProductList.jsx         # Product selection interface
│   │   └── TotalSummary.jsx        # Order summary & total display
│   │
│   └── common/
│       └── FeaturedCard.jsx        # Reusable feature card
│
├── assets/
│   ├── icon.png                    # Store logo & watermark
│   └── home-bg.jpg                 # Home page background
│
├── App.jsx                         # Route configuration
├── main.jsx                        # Application entry point
└── index.css                       # Global styles

public/
└── (static assets)
```

---

## 📊 Data Model

### Product Schema

```javascript
{
  id: Number,                    // Unique product identifier
  name: String,                  // Product name
  saleType: String,              // "UNIT" | "WEIGHT"
  baseUnit: String,              // e.g., "pcs", "kg", "ltr"
  actualPrice: Number,           // Original price (₹)
  discountedPrice: Number | null // Sale price (optional)
}
```

### Cart Item Schema

```javascript
{
  productId: Number,             // Reference to product
  name: String,                  // Product name (cached)
  saleType: String,              // "UNIT" | "WEIGHT"
  quantity: Number,              // Units or grams
  unit: String,                  // Base unit
  actualPrice: Number,           // Original price
  discountedPrice: Number | null // Sale price
  lineTotal: Number              // quantity × effective price
}
```

### Bill Schema

```javascript
{
  billNo: String,                // UUID (unique identifier)
  date: String,                  // ISO locale string timestamp
  items: Array<CartItem>,        // Array of purchased items
  total: Number                  // Sum of all line totals (₹)
}
```

---

## 🚀 Installation & Setup

### Prerequisites

- Node.js 16+
- npm or yarn package manager

### Steps

1. **Clone the repository**

   ```bash
   cd billing-software/frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start development server**

   ```bash
   npm run dev
   ```

   The app will run on `http://localhost:5173` (Vite default)

4. **Build for production**

   ```bash
   npm run build
   ```

5. **Preview production build**

   ```bash
   npm run preview
   ```

6. **Run ESLint**
   ```bash
   npm run lint
   ```

---

## 📖 Usage

### 1. Home Page (`/`)

- Overview of application features
- Navigation to billing and product management
- Feature cards highlighting key capabilities

### 2. Billing Page (`/billing`)

**Left Panel - Product Search**

- Search bar with real-time filtering
- Smart prioritization algorithm
- Keyboard navigation (↑ ↓ Enter)
- Product list with prices and discounts
- Prevents duplicate selections

**Right Panel - Current Bill**

- Real-time cart display
- Quantity adjustments (unit/weight modes)
- Line-by-line pricing breakdown
- Remove individual items
- Total calculation with rupee formatting
- Generate Bill button

### 3. Bill Preview & Print (`/bill`)

- Professional invoice layout
- Receipt-style formatting
- Auto-print dialog
- Return to billing after printing

### 4. Product Management (`/product-management`)

- Add new products
- Edit existing products
- Delete products
- Manage pricing and discounts

---

## 🔌 API Integration

### Backend Endpoint

```
BASE_URL: http://localhost:5000/api
```

### Products API

**Fetch all products**

```
GET /api/products
Response: Array<Product>
```

### Implementation Details

- Uses Axios for HTTP requests
- Error handling with console logging
- Async/await pattern for data fetching
- Automatic formatting on successful response

---

## 🎨 UI/UX Design

### Theme: **Emerald Flow UI**

A premium, calm, and professional design system featuring:

#### Color Palette

- **Primary Accent**: Emerald (400–600)
- **Neutral Base**: Slate & Zinc tones
- **Text**: Slate-800 (dark text on light backgrounds)
- **Backgrounds**: White with 95% opacity + backdrop blur

#### Design Features

- **Glassmorphism**: Semi-transparent containers with backdrop blur
- **Soft Shadows**: Emerald-tinted, low-opacity shadows
- **Gradients**: Subtle linear gradients (not flashy)
- **Borders**: Soft emerald-tinted borders
- **Watermark**: Centered, 5% opacity brand icon

#### Motion & Interaction

- **Hover Effects**: Subtle scale (1.05) and color transitions
- **Active States**: Scale down (0.95) for tactile feedback
- **Transitions**: 200–300ms smooth easing
- **Focus States**: Ring outlines with 40–50% opacity

### Responsive Design

- Mobile-first approach
- Grid layout: `grid-cols-1` (mobile) → `md:grid-cols-2` (desktop)
- Sticky positioning for headers and cart
- Flexible spacing with Tailwind utilities

---

## 🎯 Key Functionalities

### 1. Smart Product Search

```javascript
Algorithm:
- Exact name match → Priority 1
- Word match → Priority 2
- Word prefix match → Priority 3
- Substring match → Priority 4
- Special case: 2-char searches use prefix matching
- Results sorted by priority, filtered out non-matches
```

### 2. Dynamic Pricing Calculation

```javascript
getEffectivePrice() → Returns discounted price if available, else actual price
lineTotal = quantity × effectivePrice
Precision: Rounded to 2 decimal places (₹)
```

### 3. Keyboard Navigation

- **↑ Arrow Up**: Move selection up
- **↓ Arrow Down**: Move selection down
- **Enter**: Add selected product to cart
- **ESC**: Return to home page

### 4. Cart State Management

- Uses React hooks (useState, useEffect)
- Quantity adjustments (increment/decrement)
- Automatic line-total recalculation
- Prevents duplicate products (by filtering in UI)
- Weight vs. unit handling with different controls

### 5. Invoice Generation

- Unique bill IDs using `crypto.randomUUID()`
- Locale-based timestamps
- Complete item breakdown
- Professional formatting for printing

---

## 📈 Performance Considerations

- **Code Splitting**: Vite handles automatic splitting
- **Hot Module Reloading (HMR)**: Live development updates
- **Lazy Loading**: React Router for page-level code splitting
- **Asset Optimization**: Vite image optimization
- **Tailwind Purging**: Only used classes in production build

---

## 🔒 Security & Best Practices

- Input validation on quantity fields
- Error handling for API calls
- CORS-configured API communication
- No sensitive data stored in localStorage (future consideration)
- ESLint enforced code quality

---

## 🐛 Known Limitations & Future Enhancements

### Current Limitations

- Single-user system (no authentication)
- In-memory state (no persistence)
- No offline support
- Basic error handling

### Planned Features

- User authentication & multi-user support
- Database persistence
- Offline mode with sync
- Advanced reporting & analytics
- Barcode scanning integration
- Payment gateway integration
- Multi-currency support

---

## 📞 Support & Contribution

For issues, feature requests, or contributions, please contact the development team.

---

## 📄 License

This project is proprietary software for Sakthi Stores. All rights reserved.

---

**Last Updated**: January 15, 2026  
**Version**: 1.0.0
