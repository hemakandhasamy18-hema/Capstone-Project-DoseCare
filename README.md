# 💊 DoseCare – Medicine Reminder Application

**Every Dose Matters, Every Life Counts**

A full-stack medicine reminder application built using the MERN Stack to help users manage their medicine schedules, track daily doses, and coordinate medication reminders for family members.

---

## 📌 Project Overview

DoseCare is a web-based Medicine Reminder Application developed using the MERN Stack (MongoDB, Express.js, React.js, and Node.js).

The application helps users organize their daily medication schedules, receive reminders for upcoming doses, and keep track of medicines that have been taken. It also provides Family Care functionality, allowing users to manage medicine schedules for their family members.

DoseCare aims to make medicine schedule management easier, more organized, and accessible through a user-friendly interface.

## 🎯 Problem Statement

Many individuals, especially elderly people and those managing multiple medications, may forget to take their medicines at the scheduled time.

Managing medication schedules for family members can also become difficult without a centralized system.

Traditional methods such as handwritten notes, manual alarms, and paper-based schedules may not provide an organized way to manage medicine details and track daily doses.

## 💡 Proposed Solution

DoseCare provides a centralized web application where users can:

- Register and securely log in to their accounts.
- Add and manage their medicine details.
- Schedule medicines based on dates and timings.
- View medicines scheduled for the current day.
- Track medicine-taking status.
- Manage medication schedules for family members.
- Organize and monitor daily medicine reminders.

The application is designed to provide a simple, accessible, and organized medication management experience.

## ✨ Key Features

### 🔐 User Authentication

- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- User-specific medicine data management.

### 💊 Medicine Management

- Add new medicines.
- Store medicine names, dates, and timings.
- View scheduled medicines.
- Edit existing medicine details.
- Delete medicine records.
- Mark medicines as taken.

### 📅 Daily Medicine Dashboard

- View today's scheduled medicines.
- Track daily medicine status.
- Access medicine details through a centralized dashboard.

### ⏰ Medicine Reminder Management

- Manage scheduled medicine timings.
- View upcoming doses.
- Organize medicine schedules.

### 👨‍👩‍👧‍👦 Family Care

- Add family members.
- Manage individual family member medicine records.
- Organize family medication schedules.
- View family medicine details.

### 🎨 User Interface

- Clean and user-friendly interface.
- CalmCare Sage Green Theme.
- Responsive layout for convenient access.
- Organized dashboard and navigation.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| MongoDB | NoSQL database for storing application data |
| Express.js | Backend web framework |
| React.js | Frontend user interface |
| Node.js | Backend JavaScript runtime |
| Mongoose | MongoDB object modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| HTML5 | Web structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application functionality |
| Vite | Frontend development and build tool |
| Git | Version control |
| GitHub | Source code repository |
| Render | Application deployment |

## 🏗️ System Architecture

DoseCare follows a three-layer MERN architecture.

**User → React Frontend → Express REST API → MongoDB Atlas**

### Architecture Components

- **Frontend:** Handles user interaction, authentication pages, dashboard, medicine management, and family care interface.
- **Backend:** Processes API requests, authentication, medicine operations, and application logic.
- **Database:** Stores user accounts, medicine details, and family care information.

## 📂 Project Structure

The project is organized into two main folders:

- **Client:** Contains frontend components, pages, styles, and application configuration.
- **Server:** Contains backend configuration, controllers, middleware, models, routes, and server configuration.

The project also includes a README file and Git configuration files for documentation and version control.

## ⚙️ Installation and Setup

Follow these steps to run DoseCare locally.

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account or MongoDB instance
- Git
- Visual Studio Code

### Setup Instructions

1. Clone the DoseCare repository from GitHub.
2. Navigate to the project directory.
3. Install the required frontend and backend dependencies.
4. Configure the environment variables in the server.
5. Connect the application to MongoDB.
6. Start the backend server.
7. Start the frontend development server.
8. Open the frontend application in a web browser.

### Environment Configuration

The backend requires the following environment variables:

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret key used for JWT authentication |

Environment variables must be configured locally and should not be uploaded to GitHub.

## 🔒 Security

DoseCare implements security practices such as:

- Password hashing using bcryptjs.
- JWT-based user authentication.
- Protected application routes.
- User-specific data access.
- Environment variables for sensitive configuration.
- `.env` files excluded from version control.

Sensitive credentials and database connection strings should never be committed to GitHub.

## 🚀 Deployment

DoseCare is designed to be deployed using Render and MongoDB Atlas.

| Component | Deployment Platform |
|---|---|
| Frontend | Render Static Site |
| Backend | Render Web Service |
| Database | MongoDB Atlas |
| Source Code | GitHub |

Deployment configuration requires appropriate environment variables and frontend-backend API connectivity.

## 🧪 Testing

The application can be validated through the following scenarios:

- User registration and login.
- Authentication validation.
- Adding medicine records.
- Editing and deleting medicines.
- Viewing today's medicine schedule.
- Marking medicines as taken.
- Managing family member records.
- Verifying database persistence.
- Testing frontend-backend API connectivity.

## 🎓 Project Objectives

- To develop a full-stack medicine reminder application using the MERN Stack.
- To provide an organized medicine schedule management system.
- To implement user authentication and secure data handling.
- To simplify daily medicine tracking.
- To provide family medication coordination functionality.
- To gain practical experience in full-stack web development.

## 🔮 Future Enhancements

Potential future enhancements include:

- Browser push notifications.
- Email reminders.
- Enhanced accessibility features.
- Additional medicine schedule customization.
- Improved family care coordination.

## ⚠️ Disclaimer

DoseCare is an academic learning and demonstration project.

It is not a medical product and does not provide medical advice, diagnosis, or treatment recommendations. Users should follow the instructions of qualified healthcare professionals regarding their medications.

## 👩‍💻 Project Owner

**Hemalatha**

Full Stack Developer | MERN Stack

GitHub Repository:

[Capstone-Project-DoseCare](https://github.com/hemakandhasamy18-hema/Capstone-Project-DoseCare)

---

**DoseCare**

*Every Dose Matters, Every Life Counts* 💚
