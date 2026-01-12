# Render Deployment Guide

This project has been cleaned up for deployment on Render.

## Backend Deployment

1. Create a new Web Service on Render
2. Connect your GitHub repository or upload the ackend folder
3. Set the following environment variables in Render dashboard:
   - MONGODB_URI: Your MongoDB connection string (Atlas or self-hosted)
   - JWT_SECRET: Secret key for JWT token generation
   - NODE_ENV: production (optional)

4. Build command: 
pm install
5. Start command: 
pm start
6. Render will automatically use the PORT environment variable

## Frontend Deployment

1. Create a new Static Site on Render
2. Connect your GitHub repository or upload the rontend folder
3. Build command: 
pm install && npm run build
4. Publish directory: uild
5. Set environment variable in Render dashboard:
   - REACT_APP_API_URL: Your backend service URL on Render

## Important Notes

- Never commit actual environment variables to your repository
- Use Render's dashboard to configure sensitive environment variables
- The backend uses process.env.PORT which Render provides automatically
- Ensure your MongoDB connection string is accessible from Render's servers
- Update API endpoints in frontend to point to your deployed backend
