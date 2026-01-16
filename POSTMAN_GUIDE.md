# Postman API Testing Guide for IIT News Portal

This guide provides step-by-step instructions on how to test the authentication and news management APIs using Postman.

## Prerequisites

1.  **Base URL**: Set your request URL to `http://localhost:3000` (or your deployed URL).
2.  **Cookies**: This API uses **HTTP-Only cookies** for authentication. Postman automatically stores and sends cookies from previous responses. **Ensure you do not manually clear cookies between Login and other protected requests.**

---

## 1. Authentication

### A. Register a New User
*   **Method**: `POST`
*   **URL**: `{{baseUrl}}/api/auth/register`
*   **Body** (JSON):
    ```json
    {
      "name": "John Doe",
      "email": "john@example.com",
      "password": "password123"
    }
    ```
*   **Expected Status**: `201 Created`

### B. Login
*   **Method**: `POST`
*   **URL**: `{{baseUrl}}/api/auth/login`
*   **Body** (JSON):
    ```json
    {
      "email": "john@example.com",
      "password": "password123"
    }
    ```
*   **Expected Status**: `200 OK`
*   **Note**: Check the **Cookies** tab in the Postman response. You should see `accessToken` and `refreshToken`.

### C. Get Current User (Me)
*   **Method**: `GET`
*   **URL**: `{{baseUrl}}/api/auth/me`
*   **Headers**: None (Cookies are sent automatically)
*   **Expected Status**: `200 OK`
*   **Response**: Returns user details if logged in.

### D. Refresh Token
*   **Method**: `POST`
*   **URL**: `{{baseUrl}}/api/auth/refresh`
*   **Description**: Manually trigger a token refresh. Useful to test if rotation works.
*   **Expected Status**: `200 OK`
*   **Note**: Access and Refresh tokens in cookies will be updated.

### E. Logout
*   **Method**: `POST`
*   **URL**: `{{baseUrl}}/api/auth/logout`
*   **Expected Status**: `200 OK`
*   **Note**: Cookies should be cleared/expired after this request.

### F. Forgot Password
*   **Method**: `POST`
*   **URL**: `{{baseUrl}}/api/auth/forgot-password`
*   **Body** (JSON):
    ```json
    {
      "email": "john@example.com"
    }
    ```
*   **Expected Status**: `200 OK`
*   **Response**: Returns a success message. Check server console for the mock reset token in development.

### G. Reset Password
*   **Method**: `POST`
*   **URL**: `{{baseUrl}}/api/auth/reset-password`
*   **Body** (JSON):
    ```json
    {
      "token": "<token_from_console>",
      "password": "newpassword123"
    }
    ```
*   **Expected Status**: `200 OK`

---

## 2. News Management

### A. Get All News (Public)
*   **Method**: `GET`
*   **URL**: `{{baseUrl}}/api/news`
*   **Query Params (Optional)**:
    *   `page`: 1
    *   `limit`: 10
    *   `search`: "keyword"
*   **Expected Status**: `200 OK`

### B. Create News (Protected)
*   **Pre-requisite**: You must be logged in.
*   **Method**: `POST`
*   **URL**: `{{baseUrl}}/api/news`
*   **Body** (JSON):
    ```json
    {
      "title": "Exciting New Research at IIT",
      "body": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. (Must be > 20 chars)"
    }
    ```
*   **Expected Status**: `201 Created`
*   **Response**: Copy the `_id` from the response for the next steps.

### C. Get Single News (Public)
*   **Method**: `GET`
*   **URL**: `{{baseUrl}}/api/news/{{newsId}}`
*   **Expected Status**: `200 OK`

### D. Update News (Protected - Owner Only)
*   **Pre-requisite**: Logged in as the author of the news.
*   **Method**: `PATCH`
*   **URL**: `{{baseUrl}}/api/news/{{newsId}}`
*   **Body** (JSON):
    ```json
    {
      "title": "Updated: Exciting New Research"
    }
    ```
*   **Expected Status**: `200 OK`

### E. Add Comment (Protected)
*   **Pre-requisite**: Logged in.
*   **Method**: `POST`
*   **URL**: `{{baseUrl}}/api/news/{{newsId}}/comments`
*   **Body** (JSON):
    ```json
    {
      "text": "This is a great update! Thanks for sharing."
    }
    ```
*   **Expected Status**: `201 Created`

### F. Delete News (Protected - Owner Only)
*   **Pre-requisite**: Logged in as the author.
*   **Method**: `DELETE`
*   **URL**: `{{baseUrl}}/api/news/{{newsId}}`
*   **Expected Status**: `200 OK`
*   **Note**: This performs a "Soft Delete". The news will no longer appear in the "Get All News" list.

---

## Troubleshooting

*   **401 Unauthorized**: 
    *   Ensure you have run the **Login** request first.
    *   Check if your cookies in Postman have expired (Access Token lasts 15 mins). Call **Refresh Token** or **Login** again.
*   **403 Forbidden**:
    *   You are trying to Edit/Delete a post you didn't create. Create a new post with your current user and try again.
*   **Cookies not sending?**:
    *   Ensure the "Interceptor" is configured correctly if you are using the Postman web client.
    *   If using the Desktop Client, it handles cookies automatically by default.