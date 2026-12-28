# 📦 Campus Lost & Found — Application Documentation

> **Version:** 1.0 (Design Phase)
> **Platform:** React Native (Expo Router)
> **Target Users:** College Students, Faculty, and Admin Staff

---

## 📌 Overview

**Campus Lost & Found** is a mobile application designed to help college students and faculty efficiently report, discover, and reclaim lost personal belongings. The system ensures **verified, systematic handover** of items between the finder and the owner, with full traceability through college identity (UID).

---

## 🏗️ High-Level Design (HLD)
 
### Goals
- Minimize the time it takes for a student/faculty to find their lost item.
- Ensure **only the rightful owner** claims an item through proof-based verification.
- **Data Privacy by Design**: Prevent unauthorized access to sensitive user data (UIDs, Photos) through memory-layer masking.
- **Identity Enforcement**: Prevent forged claims by strictly validating user sessions.
- Maintain a clean, organized record of all open and resolved cases.
- Provide **role-based access control (RBAC)** for different user types.

### System Actors

| Role | Description |
|------|-------------|
| **Student** | Can report lost/found items; can claim and close cases |
| **Faculty** | Same as Student, but their lost/found listings are **prioritized** on the Home tab |
| **Admin** | Can view all cases, manage users, and moderate listings |

| Entity | Key Fields |
|--------|-----------|
| **User** | UID, Name, Phone No., Role (student/faculty/admin), Profile Photo |
| **Lost Report** | Item Name, Category, Lost Location, Specs, Proof Images, Tip, Reporter UID, Status (Open/Closed) |
| **Found Report** | Item Name, Category, Found Location, Specs, Found Photo, Finder UID, Status (Open/Closed) |
| **Claim** | Case ID, Claimant UID, Proof Images, Description, Status (Pending/Accepted/Handed Over/Closed Elsewhere) |
| **Case (Logic)** | Managed by `CasesContext`. Includes real-time linking between Lost and Found reports. |

### Architecture Overview

```
College Database  ──►  Authentication Service  ──►  User Profile (auto-populated)
                                                         │
                                      ┌──────────────────┼──────────────────┐
                                      ▼                  ▼                  ▼
                                 Home Tab            Lost Tab          Found Tab
                                      │
                              Live Case Counter
                              Lost Cards (7d)
                              Found Cards (7d)
```

---

## 🔐 Authentication & RBAC

- Users **log in with their college credentials** (UID + Password).
- On first login, the app pulls the user's **Name, UID, Phone Number, and Role** automatically from the college database — no manual entry needed.
- Role is assigned server-side (Student / Faculty / Admin).
- **Email Verification**: Mandatory for students and faculty; can be bypassed by Admin accounts for maintenance flexibility.
- **Faculty items** get visual priority (appear first / in a separate section) on the Home tab.
- **Admin** has access to a separate admin panel to manage and moderate all cases.

---

## 📱 App Structure — 4 Tabs

```
Bottom Tab Navigator
├── 🏠  Home
├── 🔍  Lost
├── 📦  Found
└── ⚙️  Settings / Profile
```

---

## 🏠 Tab 1 — Home

### Purpose
A real-time dashboard showing the current state of all open and resolved cases.

### Sections

#### 1. Live Resolved Cases Counter (Top Banner)
- Displays the **total number of cases resolved** so far.
- Updates in **real-time** (live listener / WebSocket / polling).
- Example: `✅ 128 items returned to their owners`

#### 2. Priority Lost Items (Last 7 Days)
- Shows **Faculty lost item cards** first (higher priority).
- Below that, shows **Student lost item cards**.
- *(Alternative: two clearly labeled sections — "Faculty Lost Items" and "Student Lost Items".)*
- Each card shows: Item Name, Lost Location, Date Reported, Tip Offered (if any).
- Cards older than 7 days are **automatically archived** and removed from the feed.

#### 3. Priority Found Items (Last 7 Days)
- Shows **Faculty found item cards** first.
- Below that, shows **Student found item cards**.
- Each card shows: Item Name, Found Location, Date Found.
- Cards older than 7 days are **automatically archived**.

#### 4. Recently Handed Over (Resolved Feed)
- A searchable, filterable archive of successfully resolved cases.
- **Type Filter**: Users can filter by Lost vs Found items.
- **Category Chips**: Horizontal category selector for rapid narrow-down.
- **Advanced Search**: Keyword search across titles, locations, and specifications.
- Item cards display the verification status and the date of handover.

> **Privacy Note:** To prevent data leaks, sensitive fields (Original Proof Photos, Reporter UIDs) are masked at the data layer and are only visible to the participants of that specific case.

---

## 🔍 Tab 2 — Lost

### Purpose
For a person who has **lost an item** to either find it in the recent found items or formally report it as lost.

### Flow

```
Enter Lost Tab
      │
      ▼
[Step 1] ── Search Found Items (Last 7 Days)
      │       ├── Fields: Item Name, Lost Location, Specifications
      │       └── Shows matching Found Item Cards (filter + search)
      │
      ├──── FOUND A MATCH? ─── YES ──► See Finder's UID, Name, Phone No.
      │                                   ► Contact finder, show proof of ownership
      │                                   ► Finder uploads proof photo + owner's UID
      │                                   ► Owner types Name + UID → clicks [Close Case]
      │                                   ► Case saved to both profiles; removed from Home
      │
      └──── NO MATCH? ──────────────► [Step 2] Report Lost Item
                                          ├── Item Name
                                          ├── Category
                                          ├── Where it was lost (location)
                                          ├── Specifications / Description
                                          ├── Upload proof (invoice / photo / screenshot)
                                          └── Tip amount (optional, encourages finders)
                                          └── Submit → Card appears on Home Tab (Lost Section)
```

### Fields — Lost Item Search (Step 1)

| Field | Type | Purpose |
|-------|------|---------|
| Item Category | Category Chips | Filter by specific item types (Wallet, Phone, etc.) |
| Lost Location | Text Input | Search by approximate location |
| Keywords | Text Input | **Inclusive Search**: Matches against Name, Brand, Specifications, and Description simultaneously. |

Results are shown as **filterable cards** from the Found Items pool.

### Fields — Report Lost Item (Step 2)

| Field | Type | Required |
|-------|------|---------|
| Item Name | Text Input | ✅ |
| Category | Dropdown | ✅ |
| Lost Location | Text Input | ✅ |
| Specifications | Text Area | ✅ |
| Proof (Photo/Invoice/Screenshot) | File Upload | ✅ |
| Tip Offered | Number Input | ❌ Optional |

---

## 📦 Tab 3 — Found

### Purpose
For a person who has **found an item** to either match it with an existing lost report or formally submit a found report.

### Flow

```
Enter Found Tab
      │
      ▼
[Step 1] ── Search Lost Reports (Last 7 Days)
      │       ├── Fields: Item Name, Found Location, Specifications
      │       └── Shows matching Lost Item Cards
      │
      ├──── FOUND A MATCH? ─── YES ──► Contact the owner via their phone no.
      │                                   ► Hand item over personally
      │                                   ► Owner types Name + UID to confirm receipt
      │                                   ► Case saved to both profiles; removed from Home
      │                                   ► Tip (if any) is owner's choice to give
      │
      └──── NO MATCH? ──────────────► [Step 2] Submit Found Report
                                          ├── Item Name
                                          ├── Category
                                          ├── Where it was found (location)
                                          └── Specifications / Description
                                          └── Submit → Card appears on Home Tab (Found Section)
```

### Fields — Found Item Search (Step 1)

| Field | Type | Purpose |
|-------|------|---------|
| Item Name | Text Input | Match against lost reports |
| Found Location | Text Input | Where you found it |
| Specifications | Text Input | Color, brand, size, etc. |

### Fields — Submit Found Report (Step 2)

| Field | Type | Required |
|-------|------|---------|
| Item Name | Text Input | ✅ |
| Category | Dropdown | ✅ |
| Found Location | Text Input | ✅ |
| Specifications | Text Area | ✅ |

---

## ✅ Case Closure & Status Outcomes

The closure system ensures that only the verified recipient receives a positive outcome.

### 1. Handover Initiation
- The **initiator** (Owner or Finder) fills out the handover form.
- **Proof Requirement**: Finders must provide 1 photo OR a detailed description; Owners must submit 2+ images.
- The case moves to "Awaiting Confirmation" status.

### 2. Multi-Claimant Resolution
- When a case is closed, the system identifies the **accepted Claim ID**.
- **Successful Recipient**: Receives the "Item Handed Over to You" status.
- **Other Claimants**: Status automatically flips to "Closed Elsewhere" to prevent confusion.
- **Linked Cases**: If a Lost and Found case are linked, closing one automatically synchronizes the status of its partner.

---

## 🛡️ Verification & Privacy Controls

| Feature | How it works |
|---------|-------------|
| **Memory Masking** | Sensitive data (UIDs, Proof Photos) is stripped from the memory stream using a Secure Masking Layer (`getVisibleCases`). High-res data never enters the UI for non-participants. |
| **Session Validation** | Claims are validated against the current user's UID to prevent impersonation or forged claims. |
| **Proof Thresholds** | Tiered requirements based on role (Finder vs Owner) to minimize friction while maintaining security. |
| **Conflict Resolution** | A dispute filing system allows users to report incorrect handovers or fraudulent behavior. |

---


## ⚙️ Tab 4 — Settings / Profile

### Sections

| Section | Details |
|---------|---------|
| **Profile Info** | Auto-filled from college DB: Name, UID, Phone, Role, Photo |
| **My Cases** | History of all lost/found cases linked to this user |
| **Closed Cases** | Archive of successfully resolved cases (both as owner and finder) |
| **Notifications** | Toggle alerts for matches, new reports near lost location, etc. |
| **Admin Panel** *(admin only)* | View all cases, moderate reports, manage users |

---

## 🔄 Data Architecture

### 1. State Management
The application uses a centralized `CasesContext` for real-time reactivity, with atomic updates to prevent state desynchronization.

### 2. Inclusive Search Engine
Search follows a "Broad-Match" strategy:
- Title, specs, and categories are normalized to lowercase.
- Multiple keyword tokens are cross-matched across all descriptive fields.

### 3. Case Lifecycle
- **Submission**: Validated for role and session limits.
- **Linkage**: Automatic matching between corresponding Lost and Found IDs.
- **Archival**: Successfully resolved cases move to the `ClosedCases` buffer for auditability.

---

## 🗺️ Low-Level Design (LLD) — Screen Map

```
App Root
├── (auth)
│   ├── login.jsx          ← College credential login
│   └── _layout.jsx
│
└── (dashboard)
    ├── _layout.jsx        ← Bottom Tab Navigator (Home, Lost, Found, Settings)
    ├── home.jsx           ← Live counter + Lost/Found categories + Resolved feed
    ├── lost.jsx           ← Keyword search + Lost report submission
    ├── found.jsx          ← Keyword search + Found report submission
    └── profile.jsx        ← Inbox/Outbox management + Admin tools
```

---

*Document prepared for internal development reference. Subject to updates as development progresses.*
