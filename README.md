# Nalanda Library Management System

A comprehensive backend API for managing a library system built with Node.js, Express, and MongoDB.

## Features

- **User Management**: Registration, login, and role-based access control (Admin/Member)
- **Book Management**: CRUD operations for books with pagination and filtering
- **Borrowing System**: Borrow and return books with availability tracking
- **Reports**: Aggregation-based reports for most borrowed books, active members, and book availability
- **Security**: JWT-based authentication with encryption/decryption
- **Validation**: Comprehensive input validation and error handling

## Tech Stack

- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **MongoDB**: Database with Mongoose ODM
- **JWT**: Authentication tokens with encryption
- **bcryptjs**: Password hashing
- **express-validator**: Input validation

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/nalanda_library
   JWT_SECRET=your-secret-key-change-this-in-production
   JWT_ENCRYPTION_KEY=your-32-character-encryption-key!!
   ```
4. Start MongoDB (if running locally)
5. Run the server:
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <encrypted-token>
```

---

## Endpoints

### Authentication Endpoints

#### Register User
- **POST** `/api/auth/register`
- **Public**: Yes
- **Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "Member" // Optional, defaults to "Member"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "user": {
        "_id": "...",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "Member"
      },
      "token": "<encrypted-jwt-token>"
    }
  }
  ```

#### Login
- **POST** `/api/auth/login`
- **Public**: Yes
- **Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "user": { ... },
      "token": "<encrypted-jwt-token>"
    }
  }
  ```

#### Get Profile
- **GET** `/api/auth/profile`
- **Public**: No (Requires authentication)
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "user": { ... }
    }
  }
  ```

---

### Book Management Endpoints

#### List Books
- **GET** `/api/books`
- **Public**: No (Requires authentication)
- **Query Parameters**:
  - `page` (optional): Page number (default: 1)
  - `limit` (optional): Items per page (default: 10)
  - `genre` (optional): Filter by genre
  - `author` (optional): Filter by author
  - `title` (optional): Filter by title
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "books": [ ... ],
      "pagination": {
        "page": 1,
        "limit": 10,
        "total": 50,
        "pages": 5
      }
    }
  }
  ```

#### Get Book by ID
- **GET** `/api/books/:id`
- **Public**: No (Requires authentication)
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "book": { ... }
    }
  }
  ```

#### Add Book (Admin Only)
- **POST** `/api/books`
- **Public**: No (Requires Admin role)
- **Body**:
  ```json
  {
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "isbn": "978-0-7432-7356-5",
    "publicationDate": "1925-04-10",
    "genre": "Fiction",
    "totalCopies": 5
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Book added successfully",
    "data": {
      "book": { ... }
    }
  }
  ```

#### Update Book (Admin Only)
- **PUT** `/api/books/:id`
- **Public**: No (Requires Admin role)
- **Body**: Same as Add Book (all fields optional)
- **Response**:
  ```json
  {
    "success": true,
    "message": "Book updated successfully",
    "data": {
      "book": { ... }
    }
  }
  ```

#### Delete Book (Admin Only)
- **DELETE** `/api/books/:id`
- **Public**: No (Requires Admin role)
- **Response**:
  ```json
  {
    "success": true,
    "message": "Book deleted successfully"
  }
  ```

---

### Borrowing System Endpoints

#### Borrow Book (Member Only)
- **POST** `/api/borrow/borrow`
- **Public**: No (Requires Member role)
- **Body**:
  ```json
  {
    "bookId": "507f1f77bcf86cd799439011"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Book borrowed successfully",
    "data": {
      "borrow": {
        "_id": "...",
        "user": { ... },
        "book": { ... },
        "borrowDate": "2024-01-15T10:00:00.000Z",
        "status": "Borrowed"
      }
    }
  }
  ```

#### Return Book (Member Only)
- **POST** `/api/borrow/return`
- **Public**: No (Requires Member role)
- **Body**:
  ```json
  {
    "borrowId": "507f1f77bcf86cd799439012"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Book returned successfully",
    "data": {
      "borrow": { ... }
    }
  }
  ```

#### Get Borrow History (Member Only)
- **GET** `/api/borrow/history`
- **Public**: No (Requires Member role)
- **Query Parameters**:
  - `page` (optional): Page number (default: 1)
  - `limit` (optional): Items per page (default: 10)
  - `status` (optional): Filter by status ("Borrowed" or "Returned")
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "borrows": [ ... ],
      "pagination": { ... }
    }
  }
  ```

---

### Reports Endpoints

#### Most Borrowed Books
- **GET** `/api/reports/most-borrowed`
- **Public**: No (Requires authentication)
- **Query Parameters**:
  - `limit` (optional): Number of results (default: 10)
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "mostBorrowedBooks": [
        {
          "bookId": "...",
          "title": "The Great Gatsby",
          "author": "F. Scott Fitzgerald",
          "isbn": "978-0-7432-7356-5",
          "genre": "Fiction",
          "borrowCount": 25
        }
      ]
    }
  }
  ```

#### Active Members
- **GET** `/api/reports/active-members`
- **Public**: No (Requires authentication)
- **Query Parameters**:
  - `limit` (optional): Number of results (default: 10)
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "activeMembers": [
        {
          "userId": "...",
          "name": "John Doe",
          "email": "john@example.com",
          "role": "Member",
          "totalBorrows": 15,
          "returnedBooks": 12,
          "activeBorrows": 3
        }
      ]
    }
  }
  ```

#### Book Availability Summary
- **GET** `/api/reports/book-availability`
- **Public**: No (Requires authentication)
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "summary": {
        "totalBooks": 100,
        "totalCopies": 500,
        "totalAvailableCopies": 350,
        "totalBorrowedCopies": 150,
        "availabilityPercentage": 70
      },
      "currentlyBorrowed": 150,
      "genreBreakdown": [
        {
          "genre": "Fiction",
          "totalBooks": 40,
          "totalCopies": 200,
          "availableCopies": 150,
          "borrowedCopies": 50
        }
      ]
    }
  }
  ```

---

## Database Schema

### User Schema
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  role: String (enum: ['Admin', 'Member'], default: 'Member'),
  createdAt: Date,
  updatedAt: Date
}
```

### Book Schema
```javascript
{
  title: String (required),
  author: String (required),
  isbn: String (required, unique),
  publicationDate: Date (required),
  genre: String (required),
  totalCopies: Number (required, min: 0),
  availableCopies: Number (required, min: 0),
  createdAt: Date,
  updatedAt: Date
}
```

### Borrow Schema
```javascript
{
  user: ObjectId (ref: User, required),
  book: ObjectId (ref: Book, required),
  borrowDate: Date (default: now),
  returnDate: Date (default: null),
  status: String (enum: ['Borrowed', 'Returned'], default: 'Borrowed'),
  createdAt: Date,
  updatedAt: Date
}
```

---

## Security Features

1. **JWT Authentication**: All protected endpoints require a valid JWT token
2. **Token Encryption**: JWT tokens are encrypted using AES-256-CBC before transmission
3. **Password Hashing**: Passwords are hashed using bcryptjs before storage
4. **Role-Based Access Control**: Different endpoints require different user roles
5. **Input Validation**: All inputs are validated using express-validator
6. **Error Handling**: Comprehensive error handling with appropriate HTTP status codes

---

## Error Responses

All error responses follow this format:
```json
{
  "success": false,
  "message": "Error message description"
}
```

Common HTTP Status Codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (authentication required)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `500`: Internal Server Error

---

## Example Usage

### 1. Register a new user
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 3. Add a book (Admin)
```bash
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "isbn": "978-0-7432-7356-5",
    "publicationDate": "1925-04-10",
    "genre": "Fiction",
    "totalCopies": 5
  }'
```

### 4. Borrow a book (Member)
```bash
curl -X POST http://localhost:3000/api/borrow/borrow \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "bookId": "507f1f77bcf86cd799439011"
  }'
```

### 5. Get most borrowed books
```bash
curl -X GET http://localhost:3000/api/reports/most-borrowed?limit=5 \
  -H "Authorization: Bearer <token>"
```

---

## Project Structure

```
nalanda-library-management/
├── controllers/
│   ├── authController.js
│   ├── bookController.js
│   ├── borrowController.js
│   └── reportController.js
├── middleware/
│   ├── auth.js
│   └── validation.js
├── models/
│   ├── User.js
│   ├── Book.js
│   └── Borrow.js
├── routes/
│   ├── auth.js
│   ├── books.js
│   ├── borrow.js
│   └── reports.js
├── utils/
│   └── jwt.js
├── server.js
├── package.json
├── .env.example
└── README.md
```

---

## Notes

- The JWT encryption key should be exactly 32 characters for AES-256-CBC
- MongoDB indexes are created for better query performance
- The system prevents duplicate active borrows for the same user and book
- Books cannot be deleted if they have active borrows
- Available copies are automatically managed when books are borrowed/returned

---



