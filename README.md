# AuraMenu Maroc ? Interactive 3D & AR Digital Restaurant Menu

**AuraMenu Maroc** is a modern, interactive 3D and Augmented Reality (AR) digital menu and table-ordering web platform crafted for Moroccan restaurants and hospitality venues. Built with **Next.js**, **TypeScript**, **Tailwind CSS**, and **MongoDB**, it allows guests to inspect dishes in 3D, project them onto their dining table in AR, pair meals with traditional Moroccan accompaniments, split the table bill, and generate instant PDF receipts.

---

## Key Features

- **Interactive 3D Dish Viewer & Mobile AR**: Inspect 3D `.glb` food models with camera controls, fullscreen mode, and marker-based / native mobile AR table projection.
- **Moroccan Hospitality Pairing**: Suggests authentic table accompaniments (*Fresh Moroccan Mint Tea Pot*, *Crispy Moroccan Briouates*, *Roasted Zaalouk & Warm Bread*) with one-click combo ordering in **MAD**.
- **Localized Moroccan Checkout (CMI & Cash)**: Supports **Card / CMI / Mobile Pay** (CMI, Apple Pay, Visa & Mastercard) as well as **Cash / Waiter** payment workflows.
- **Split Table Bill Calculator**: Dynamically divides the total order amount in **MAD** across multiple guests at the table and prints the per-person share onto the receipt.
- **Table Reservation Tokens & PDF Receipts**: Generates time-locked table tokens and downloadable thermal-style PDF receipts (`jsPDF`).
- **Admin Menu Dashboard**: Manage dishes, categories, 3D model URLs, pricing in **MAD**, and live table orders.

---

## Tech Stack

- **Framework**: Next.js 14 (App Router), React, TypeScript
- **Styling & UI**: Tailwind CSS, `lucide-react`
- **3D & AR Rendering**: `@google/model-viewer`, WebXR / AR.js Hiro Marker overlay
- **Database**: MongoDB / Mongoose
- **Receipts & Payments**: `jsPDF` receipt generator, CMI Pay Maroc / Cash checkout flow

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/aubok04/AuraMenu.git
cd AuraMenu
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
MONGODB_URI=your_mongodb_connection_string
NEXT_PUBLIC_APP_NAME="AuraMenu Maroc"
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to explore the menu, test **Tagine** in 3D/AR (`/dish/tagine`), and try the **Split Table Bill** checkout.

---

## Project Structure

```text
AuraMenu/
??? app/                    # Next.js App Router pages & REST API routes (/api/dishes, /api/orders)
??? components/             # UI components (ModelViewer, DishDetailCard, MoroccanRitualCard, OrderModal, RazorpayModal)
??? lib/                    # Database helpers, dish data models, and PDF receipt generator
??? public/                 # Local 3D .glb assets, dish thumbnails, and Hiro AR markers
??? README.md               # Project documentation
```

---

## Authors

Crafted in **Tangier, Morocco** by **Ayoub Oumalk** & **Nawfal**.
