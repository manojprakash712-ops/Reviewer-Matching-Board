# Reviewer-Matching-Board

A simple web application that helps editors assign academic reviewers to pending articles.

The application is built using **Laravel (PHP)** for the backend and **Angular** for the frontend. It uses a mock JSON file to store article and reviewer information.

## Features

- Display pending academic articles.
- Display available reviewers.
- View article author and university details.
- View reviewer university and research keywords.
- Assign reviewers to articles.
- Prevent assignments when the reviewer and article author belong to the same university.
- Display success and conflict-of-interest messages.
- Prevent duplicate reviewer assignments for the same article.

## Technologies Used

### Backend
- PHP 8.x
- Laravel
- REST API
- JSON file for mock data and assignment storage

### Frontend
- Angular
- TypeScript
- HTML
- CSS
- RxJS
- HttpClient

### Clone the Repository

```bash
git clone https://github.com/manojprakash712-ops/Reviewer-Matching-Board.git
```

## Project Structure

```text
Reviewer-Matching-Board/
│
├── laravel-app/
│   ├── app/
│   ├── routes/
│   │   └── api.php
│   └── storage/
│       └── app/
│           ├── mock-data/mock_openalex_data.json
│           └── assignments.json
│
├── frontend/
│   ├── src/
│   │   └── app/
│   │       ├── components/
│   │       │   └── reviewer-board/
│   │       ├── models/
│   │       ├── services/
│   │       ├── app.ts
│   │       └── app.html
│   └── package.json
│
└── README.md
```


## Backend Setup

### 1. Open the laravel-app folder

```bash
cd laravel-app
```

### 2. Install dependencies

```bash
composer install
```

### 3. Configure environment

If `.env` does not exist, copy `.env.example` to `.env`.

```bash
php artisan key:generate
```

### 4. Install API routes if required

For Laravel versions where API routes have not been installed:

```bash
php artisan install:api
```

### 5. Start the Laravel server

```bash
php artisan serve
```

Backend URL:

```text
http://127.0.0.1:8000
```

## Frontend Setup

### 1. Open another terminal

```bash
cd frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start Angular

```bash
ng serve
```

Frontend URL:

```text
http://localhost:4200
```

## API Endpoints

Base URL:

```text
http://127.0.0.1:8000/api
```

| Method | Endpoint | Description |
|---|---|---|
| GET | `/articles` | Get pending articles |
| GET | `/reviewers` | Get available reviewers |
| POST | `/assign` | Assign a reviewer to an article |

### Assign Reviewer Request

**POST** `/api/assign`

Request body:

```json
{
  "article_id": 1,
  "reviewer_id": 101
}
```

### Successful Response

```json
{
  "success": true,
  "message": "Reviewer assigned successfully."
}
```

### Conflict of Interest Response

If the article author and reviewer belong to the same institution, the backend rejects the assignment with HTTP status **409 Conflict**.

## Business Logic

The main business rule is to prevent a reviewer from reviewing an article written by an author from the same institution.

Example:

- Article author institution: Oxford University
- Reviewer institution: Oxford University
- Result: Assignment rejected.

If the universities are different, the assignment is allowed.

The validation is performed on the backend to prevent bypassing the business rule through frontend changes.

## Data Source

Article and reviewer information is loaded from:

```text
laravel-app/storage/app/mock-data/mock_openalex_data.json
```

Assignment records are stored in:

```text
laravel-app/storage/app/assignments.json
```

## Running the Application

1. Start the Laravel backend on port `8000`.
2. Start the Angular frontend on port `4200`.
3. Open `http://localhost:4200` in your browser.
4. Select a pending article.
5. View the available reviewers.
6. Click the Assign button to assign a reviewer.
7. The application displays a success or conflict-of-interest message.

## Author

Developed as a PHP and Angular technical assignment.
