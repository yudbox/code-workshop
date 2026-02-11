# User List Application

A modern user directory application built with Next.js, TypeScript, TanStack Query, and Tailwind CSS. Features server-side rendering, real-time search, pagination, and comprehensive error handling.

## Features

- ✅ **Server-Side Rendering (SSR)** - Initial data fetched with `getServerSideProps` for optimal performance
- ✅ **Real-time Search** - Filter users by name with instant results
- ✅ **Pagination** - Navigate through users with 5 users per page
- ✅ **Error Handling** - Graceful error states with retry functionality
- ✅ **Loading States** - Beautiful loading indicators during data fetching
- ✅ **Responsive Design** - Fully responsive UI that works on all devices
- ✅ **TanStack Query** - Efficient data fetching and caching
- ✅ **TypeScript** - Full type safety throughout the application
- ✅ **Tailwind CSS** - Modern, utility-first styling

## Tech Stack

- **Framework:** Next.js 14+ (Pages Router)
- **Language:** TypeScript
- **Data Fetching:** TanStack Query (React Query)
- **Styling:** Tailwind CSS
- **API:** JSONPlaceholder Public API

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

Dependencies are already installed. To run the development server:

```bash
npm run dev
```

Open your browser and navigate to:

```
http://localhost:3000
```

The application will automatically redirect to `/users`.

## Project Structure

```
user-list-app/
├── pages/
│   ├── _app.tsx          # App wrapper with QueryClientProvider
│   ├── index.tsx         # Home page (redirects to /users)
│   └── users.tsx         # Main user list page with SSR
├── types/
│   └── user.ts           # User interface definition
├── styles/
│   └── globals.css       # Global styles with Tailwind directives
├── public/               # Static assets
└── package.json          # Project dependencies
```

## Manual Testing Guide

### Test 1: Server-Side Rendering (SSR)

**Objective:** Verify that data is loaded on the server before the page renders.

**Steps:**

1. Open the Network tab in browser DevTools
2. Navigate to `http://localhost:3000/users`
3. Look at the initial HTML response

**Expected Result:**

- The HTML document should contain user data
- Users should be visible immediately without loading state
- No additional API call to JSONPlaceholder in Network tab on initial load

---

### Test 2: User List Display

**Objective:** Verify that all users are displayed correctly.

**Steps:**

1. Navigate to `/users` page
2. Observe the user list

**Expected Result:**

- Should see 5 users on the first page
- Each user card should display:
  - Name (large, bold)
  - Email address (clickable)
  - Phone number
  - Company name
  - City
  - Username badge

---

### Test 3: Search Functionality

**Objective:** Test the real-time search feature.

**Steps:**

1. Navigate to `/users` page
2. Click on the search input field
3. Type "Leanne" (partial name search)
4. Observe results
5. Clear search and type "er" (matches multiple users)
6. Try typing "zzz" (no matches)

**Expected Result:**

- Results should filter instantly as you type
- Search should be case-insensitive
- "Leanne" should show "Leanne Graham"
- "er" should show users with "er" in their name
- "zzz" should show "No users found" message
- Result count should update below search box
- Pagination should reset to page 1 when searching

---

### Test 4: Pagination

**Objective:** Test navigation between pages.

**Steps:**

1. Navigate to `/users` page (clear any search)
2. Verify you're on page 1 with 5 users
3. Click "Next" button
4. Verify you're on page 2
5. Click "Previous" button
6. Try clicking "Previous" on page 1
7. Navigate to last page and try clicking "Next"

**Expected Result:**

- Should see 5 users per page
- "Next" button should navigate to next page
- "Previous" button should navigate to previous page
- "Previous" should be disabled on page 1
- "Next" should be disabled on last page
- Page counter should update correctly (e.g., "Page 1 of 2")
- "Showing X to Y of Z users" text should update correctly

---

### Test 5: Combined Search and Pagination

**Objective:** Test pagination with search results.

**Steps:**

1. Navigate to `/users` page
2. Type "a" in search box (should match 6+ users)
3. Verify pagination appears if results > 5
4. Navigate through pages
5. Verify result count is correct

**Expected Result:**

- Pagination should work with filtered results
- Page count should reflect filtered results
- Can navigate through search results

---

### Test 6: Loading State

**Objective:** Verify loading indicators appear correctly.

**Steps:**

1. Open browser DevTools
2. Go to Network tab
3. Set throttling to "Slow 3G"
4. Hard refresh the page (Cmd/Ctrl + Shift + R)
5. Observe the loading state

**Expected Result:**

- Should see a spinner with "Loading users..." text
- Loading should be centered on the page
- Spinner should animate smoothly
- Page should not show partial/broken content while loading

---

### Test 7: Error Handling

**Objective:** Test error states and retry functionality.

**Steps:**

1. **Method A - Disconnect Internet:**
   - Disconnect from internet/WiFi
   - Navigate to `/users`
   - Observe error state
   - Reconnect to internet
   - Click "Retry" button

2. **Method B - Block Domain (Advanced):**
   - Open browser DevTools → Network tab
   - Right-click on `jsonplaceholder.typicode.com` request
   - Select "Block request domain"
   - Refresh the page
   - Unblock and click retry

**Expected Result:**

- Should display error message card
- Error message should be clear and user-friendly
- "Retry" button should be visible
- Clicking "Retry" should attempt to reload the page
- After fixing connection, retry should work

---

### Test 8: Responsive Design

**Objective:** Verify the application works on different screen sizes.

**Steps:**

1. Open the application on desktop (1920x1080)
2. Open DevTools and use responsive design mode
3. Test these viewpoints:
   - Mobile (375x667 - iPhone SE)
   - Tablet (768x1024 - iPad)
   - Desktop (1920x1080)
4. Test all features on each screen size

**Expected Result:**

- Layout should adapt to screen size
- All content should be readable
- No horizontal scrolling
- Buttons should be easily tappable on mobile
- Search bar should be full width on mobile
- User cards should stack properly on small screens
- Pagination controls should remain accessible

---

### Test 9: Link Interactions

**Objective:** Test clickable elements.

**Steps:**

1. Navigate to `/users` page
2. Click on an email address
3. Verify email client behavior

**Expected Result:**

- Email links should open default email client
- Email should be pre-populated in "To" field

---

### Test 10: Performance

**Objective:** Verify application performance.

**Steps:**

1. Open Lighthouse in Chrome DevTools
2. Run audit for Performance
3. Check metrics

**Expected Result:**

- Should have good performance scores
- First Contentful Paint should be fast (<2s)
- Time to Interactive should be reasonable (<4s)
- No console errors or warnings

---

### Test 11: Browser Compatibility

**Objective:** Verify cross-browser compatibility.

**Steps:**

1. Test application in:
   - Chrome (latest)
   - Firefox (latest)
   - Safari (latest)
   - Edge (latest)
2. Test all core features in each browser

**Expected Result:**

- Application should work identically in all browsers
- Styling should be consistent
- All features functional

---

## Common Issues and Solutions

### Issue: Port 3000 already in use

**Solution:**

```bash
# Kill process on port 3000
npx kill-port 3000
# Or use different port
npm run dev -- -p 3001
```

### Issue: Module not found errors

**Solution:**

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: Styles not loading

**Solution:**

```bash
# Ensure Tailwind is configured properly
# Check that styles/globals.css has Tailwind directives
# Restart dev server
```

## API Endpoint

The application uses the following public API:

```
https://jsonplaceholder.typicode.com/users
```

This returns an array of 10 user objects with full profile information.

## Build for Production

To build the application for production:

```bash
npm run build
npm run start
```

## Additional Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## License

This project is open source and available for educational purposes.
