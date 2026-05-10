# Agri AI Admin Panel

A web-based admin dashboard to manage agricultural data (diseases, weather tips, market prices, etc.) stored in Firebase.

## Setup Instructions

### 1. Install Dependencies
```bash
cd admin-panel
npm install
```

### 2. Configure Firebase Auth
Before running the admin panel, you need to enable Email/Password authentication in Firebase:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Navigate to **Authentication** > **Sign-in method**
3. Enable **Email/Password** authentication
4. Go to **Users** tab and create your first admin account:
   - Email: `admin@example.com`
   - Password: `your-secure-password` (change this!)

### 3. Run the Admin Panel
```bash
npm run dev
```

This opens the admin panel at `http://localhost:3000`

### 4. Login
Use the email and password you created in step 2.

## Features

- 🦠 **Diseases Management**: Add, edit, delete crop diseases
- 🌦️ **Weather Tips**: Manage seasonal weather guidance
- 💰 **Market Prices**: Update crop market prices
- 🌱 **Soil Tips**: Manage soil health information
- 📚 **Seasonal Advice**: Add planting season guidance

## Database Structure

All data is stored in Firestore collections:
- `diseases` - Crop disease information
- `weather_tips` - Weather-based agricultural tips
- `market_prices` - Crop market prices
- `soil_tips` - Soil health tips
- `seasonal_advice` - Planting season information

Any changes made in the admin panel are immediately synced to Firestore and will reflect in the mobile app in real-time.

## Deployment

To deploy to production:

```bash
npm run build
```

This creates an optimized build in the `dist` folder. You can deploy this to:
- **Vercel**: `vercel deploy`
- **Netlify**: `netlify deploy --prod`
- **Firebase Hosting**: `firebase deploy`
