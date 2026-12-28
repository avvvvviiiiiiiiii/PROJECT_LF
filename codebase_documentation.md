# CULF (Lost & Found) Application - Architecture & Codebase Documentation

This document serves as the master guide to the **CULF codebase**. It breaks down the entire React Native / Expo application directory by directory, explaining the responsibilities of every folder, file, and core function.

---

## 📂 `app/` (Expo Router Framework)
This is the heart of the navigation. Expo Router uses the file system to define the screen routes.

### 📄 `app/index.jsx`
* **Purpose**: The absolute entry point of the app.
* **Key Logic**: Acts as a traffic controller. It checks `currentUser` and `isLoaded` from the `AuthContext` and instantly redirects the user to either `/(auth)/login` (if unauthenticated) or `/(dashboard)/home` (if authenticated).

### 📁 `app/(auth)/` (Authentication Flow)
Handles all screens related to onboarding and identity verification. Requires `@cuchd.in` or `@cumail.in` domains.
* **`login.jsx`**: The Sign-In screen. Handles normal email/password login and gracefully catches "Email Not Verified" errors to stop unauthorized access.
* **`signup.jsx`**: Handles initial registration. 
  * *Functions*: Checks for valid domain formats. Also contains the magical **`VerifyScreen`** polling component, which continuously pings Firebase to check if the user just clicked the verification email, auto-redirecting them the second it happens.

### 📁 `app/(dashboard)/` (Main Protected Layout)
The core tabbed screens. Protected by `_layout.jsx`.
* **`_layout.jsx`**: Provides the bottom tab navigator and enforces a strict authentication guard (kicks users to login if they lose auth).
* **`home.jsx`**: The main feed. Displays the active lost/found lists, statistics, and recently handed-over items.
* **`lost.jsx`**: The "Lost" portal. Features search functionality (to check if someone found your item) and the "File a Lost Report" button.
* **`found.jsx`**: The "Found" portal. Allows finders to search if a lost report exists, and file "Found Item" reports. 
  * *Functions*: Contains strict regex `.replace()` functions inside `handleSearch` to prevent app crashing when searching weird characters.
* **`notifications.jsx`**: The inbox. Renders all claim requests, match alerts, and system warnings.
* **`profile.jsx`**: The user account screen. Features deep verification logic where users review "Pending Handover Tasks", chat with others, and initiate case closures.

---

## 📂 `context/` (Global State Management)
The nervous system of the app. Contexts download data once from the cloud and serve it anywhere.

### 📄 `AuthContext.js`
* **Purpose**: Manages Firebase User sessions and permissions.
* **Functions**:
  * `register()`: Creates the user, sends the email link, saves default `role`.
  * `login()`: Validates password, ensures email is verified, fetches user profile synchronously to prevent routing bounces, and secretly registers Push Notifications.
  * `logout()`: Clears the session.

### 📄 `CasesContext.js`
* **Purpose**: Heavy lifter for the main database. Constantly listens to changes in Firestore `lost_items`, `found_items`, `linkedPairs`, and `claims`.
* **Functions**:
  * `getVisibleCases()`: The privacy engine. It decides which cases this specific user is allowed to see (hiding cases that are locked in pending handovers).
  * `addCase()` / `addClaim()`: Wrappers that call `services` files.

### 📄 `NotificationContext.js`
* **Purpose**: Manages real-time in-app alerts.
* **Functions**:
  * `addNotification()`: Pushes an alert to Firestore *and* explicitly calls the Push Notification server to make the recipient's phone buzz!

### 📄 `ThemeContext.js`
* **Purpose**: Handles Dark Mode / Light Mode state and persists the choice using Async Storage.

---

## 📂 `services/` (Business Logic & Backend APIs)
Decoupled logic modules that talk directly to Firebase. Separating this from UI pages keeps the app fast.

### 📄 `caseService.js`
* **`addCase(item)`**: Submits a structured Found/Lost report.
* **`maskCaseForUser(c, user)`**: A powerful privacy function. If a case is meant to be hidden for security (during a private handover), this function rips the name/ID out before the UI can even try to render it.

### 📄 `claimService.js`
Handles the linking of human entities.
* **`addClaim()`**: Creates the request where User A claims User B's item. Resolves the math behind "who is Founder vs Owner".
* **`updateClaimStatus()`**: Can change a claim to `accepted`, `rejected`, or `handed_over`.

### 📄 `linkService.js`
Handles the physical item linkages (When Lost Item X = Found Item Y).
* **`linkCases()`**: Soft links two database IDs.
* **`initiateClose()` / `cancelClosure()`**: Puts files into a "Pending Handover Confirmation" state, locking them from public view.
* **`finalizeClose()`**: The grand finale. Updates status to `closed`, cleans up legacy variables, deletes public links, and saves Handover Proof photos.

### 📄 `imageService.js`
* **`uploadImages()`**: Extremely resilient. Takes local phone paths (`file://`), converts them to internal Blobs, and uploads them to Firebase Storage. Features a custom 15-second timeout Promise wrapper to prevent the app from freezing if the student loses campus Wi-Fi.

### 📄 `pushService.js`
* **`registerForPushNotificationsAsync()`**: Asks the OS for permission, gets the highly unique Expo Token.
* **`sendPushNotification(token, title, body)`**: Triggers a background HTTP POST that talks to Apple/Google servers to light up a screen remotely.

---

## 📂 `components/` (Reusable UI Elements)
Small, isolated building blocks used across the main pages.

* **`/Shared/ReportCaseModal.jsx`**: The giant popup when filing a report. Enforces image uploads, description inputs, and sends all local images straight to `imageService.js`.
* **`/Shared/ClaimModal.jsx`**: The window where a user says "This is Mine!"—Requires them to upload proof.
* **`/Shared/ItemCard.jsx`**: The visual card you see in lists natively adapting to dark/light mode.
* **`/Home/UserCaseDetailModal.jsx`**: Opens when tapping an item. It displays all possible interactions (Link, Claim, or View).
* **`/Notifications/NotificationCard.jsx`**: A massive render component that decides what the notification looks like (Is it a rejected claim? Is it an acceptance? Is it a chat ping?) and renders the "Review Claim Request" modal.

---

## 📂 `constants/` (Design System & Reusables)

### 📄 `Colour.js`
Defines the absolute hex codes (`theme.primary`, `theme.surface`, `theme.textSecondary`) for both `light` and `dark` palettes. Never hardcode colors—always use this file.

### 📄 `SharedStyles.js`
React Native `StyleSheets` that are used everywhere. Defines the radii, border widths, shadows, and padding so the app looks perfectly uniform.

### 📄 `SharedComponents.js`
Contains base level forms. `InputField`, `CategoryPicker`, `DatePickerModal`. Having them here means we don't have to re-write ugly TextInput boxes 40 times across the app. 

---

## 📂 `config/`
### 📄 `firebase.js`
Stores the API keys via `process.env`. Initializes `getAuth()`, `getFirestore()`, and `getStorage()`. Uses AsyncStorage to keep users logged in even if they close and restart the app (`getReactNativePersistence`).
