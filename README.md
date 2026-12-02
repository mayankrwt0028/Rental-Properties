# Rental Properties

A full-stack property rental application where users can browse properties, send inquiries, and book rental properties. Owners can manage their property listings.

## Tech Stack

- React
- TypeScript
- Node.js
- Express.js
- PostgreSQL
- Prisma
- JWT Authentication
- Cloudinary

## Features

- User signup and login
- Tenant and owner roles
- Browse properties
- Add, edit and delete properties
- Property image upload
- Send and manage inquiries
- Book properties

## Installation

**Clone the repository**

```bash
git clone https://github.com/mayankrwt0028/Rental-Properties.git
cd Rental-Properties
```

**Backend Setup**

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_jwt_secret"
JWT_EXPIRES_IN="1d"

CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
```

Start the backend:

```bash
npm run dev
```

**Frontend Setup**

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL="http://localhost:5000"
```

Start the frontend:

```bash
npm run dev
```

## Note

Make sure PostgreSQL is running and all required environment variables are configured before starting the project.
