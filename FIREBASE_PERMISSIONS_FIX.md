# Firebase Permissions Fix - Setup Guide

## Problem
Your app is getting these errors:
- `[auth] login firestore failed`
- `[FirebaseError: Missing or insufficient permissions.]`
- `[auth] Firebase session storage failed`
- `[auth] Firebase profile retrieval failed`

## Root Cause
The Firestore Security Rules weren't properly configured for the collections being accessed by your authentication system:
- `user_accounts` (login/registration)
- `user_sessions` (session tracking)
- `user_profiles` (profile storage)
- `login_events` (audit logs)

## Solution
Apply the complete Firestore rules from `firestore.rules` to your Firebase project.

### Step 1: Open Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **agri-ai-assistant-admin**

### Step 2: Navigate to Firestore Rules
1. Click on **Firestore Database** in the left menu
2. Click on the **Rules** tab

### Step 3: Replace the Rules
1. Copy the entire contents of `firestore.rules` file
2. Delete the current rules in Firebase Console
3. Paste the new rules
4. Click **Publish**

### Step 4: Verify
After publishing, you should see a notification confirming the rules were deployed.

## What Changed

### Authentication Collections (No Auth Required - Local Auth System)
- **user_accounts**: Stores CNIC → password mappings for local authentication
- **user_sessions**: Tracks user login sessions
- **user_profiles**: Stores user profile information
- **login_events**: Audit trail of authentication events

These use `request.auth == null` because your app uses a **custom local authentication system** (CNIC + password) not Firebase Authentication.

### Data Collections (Public Read or Authenticated)
- **diseases, weather_tips, market_prices, soil_tips, seasonal_advice**: Public read access
- **crops**: Authenticated user data
- **soil_calculations**: Anonymous uploads with validation

## Testing
1. Try logging in on your app
2. If you still see permission errors, check:
   - Rules were actually published (check timestamp in Firebase Console)
   - Your app is using the correct Firebase project ID: `agri-ai-assistant-admin`
   - Clear app cache/data and restart

## Troubleshooting

### Issue: Still getting permission errors
- **Solution**: Clear your browser/app cache and refresh. Sometimes Firebase takes 30 seconds to propagate rules.

### Issue: Can't publish rules
- **Solution**: Ensure you have Editor role in Firebase. Contact your Firebase project admin.

### Issue: Data not saving
- **Solution**: Check if you have billing enabled on your Firebase project. Free tier has limited write operations.

## Additional Notes
- The rules follow the **deny by default** pattern (most secure)
- Session storage gracefully fails if not accessible, app falls back to local storage
- Consider upgrading to Firebase Authentication for production use instead of custom CNIC-based auth
