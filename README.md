\# MediCare AI – AI-Powered Healthcare Management System



\## Overview



MediCare AI is a web-based healthcare management application designed to help patients manage their healthcare information in one place.



The application provides features for managing appointments, medical reports, medical history, medication reminders, notifications and patient profiles. It also integrates Google's Gemini AI to provide an AI-powered health information assistant.



\## Features



\- \*\*Patient Registration and Login\*\* – Secure patient authentication.

\- \*\*Dashboard\*\* – Overview of appointments, medical reports, medical history and medication reminders.

\- \*\*Appointment Management\*\* – Book, view, update and cancel appointments.

\- \*\*Medical Reports\*\* – Upload PDF reports, extract text and generate AI-powered summaries.

\- \*\*Medical History\*\* – Maintain personal medical history records.

\- \*\*Medication Reminders\*\* – Create, update and manage medication schedules.

\- \*\*Scheduled Medication Alerts\*\* – Generate in-app notifications at scheduled medication times.

\- \*\*AI Health Assistant\*\* – Ask health-related questions using Gemini AI.

\- \*\*Patient Profile\*\* – View and update personal information.

\- \*\*Notifications\*\* – Receive and manage application notifications.



\## Technology Stack



\### Frontend

\- React.js

\- Vite

\- JavaScript

\- HTML5

\- CSS3



\### Backend

\- Python

\- FastAPI

\- SQLAlchemy

\- Pydantic

\- JWT Authentication



\### Database

\- MySQL



\### AI Integration

\- Google Gemini AI



\### Other Tools

\- Git and GitHub

\- APScheduler

\- Swagger UI



\## System Architecture



The application follows a client-server architecture.



1\. The React frontend provides the user interface.

2\. The frontend communicates with the FastAPI backend through REST APIs.

3\. The backend processes requests and interacts with the MySQL database.

4\. Gemini AI is used for AI-powered health assistance and medical report summarization.

5\. APScheduler checks medication schedules and generates in-app alerts.



\## Project Structure



```text

MediCare-AI/

│

├── backend/

│   └── app/

│       ├── routes/

│       ├── services/

│       ├── database.py

│       ├── main.py

│       ├── medication\_scheduler.py

│       ├── models.py

│       ├── schemas.py

│       └── security.py

│

├── frontend/

│   ├── public/

│   └── src/

│       ├── pages/

│       ├── services/

│       ├── App.jsx

│       ├── App.css

│       └── index.css

│

├── .gitignore

└── README.md

```



\## Installation and Setup



\### Prerequisites



\- Python

\- Node.js and npm

\- MySQL Server

\- Git



\### 1. Clone the Repository



```bash

git clone https://github.com/DEVISRI-0411/MediCare-AI.git

cd MediCare-AI

```



\### 2. Backend Setup



Create and activate a Python virtual environment, then install the backend dependencies.



Configure the required environment variables in a local `.env` file, including the MySQL connection details and Gemini API key.



Start the backend:



```bash

cd backend

python -m uvicorn app.main:app --reload

```



Backend URL: http://127.0.0.1:8000



API documentation: http://127.0.0.1:8000/docs



\### 3. Frontend Setup



Open another terminal:



```bash

cd frontend

npm install

npm run dev

```



Frontend URL: http://localhost:5173/



\## Security



\- Password-based authentication.

\- JWT-based API authentication.

\- Patient-specific data access.

\- Environment variables for sensitive configuration.

\- `.env` files and local uploaded files are excluded from Git tracking.



\## Testing



The application has been tested for:



\- Patient registration and login validation.

\- Appointment CRUD operations.

\- Medical report upload and processing.

\- Medical history CRUD operations.

\- Medication reminder management.

\- Scheduled medication alerts and duplicate prevention.

\- Notification management.

\- Patient data isolation between accounts.

\- Dashboard data accuracy.

\- Frontend navigation.

\- Responsive layouts on desktop, tablet and mobile previews.



\## Future Enhancements



\- Email and SMS medication alerts.

\- Mobile push notifications.

\- Doctor and hospital integration.

\- Enhanced healthcare analytics.

\- Additional AI-powered healthcare features.



\## Disclaimer



MediCare AI is an educational software project. Its AI-generated responses and medical summaries are intended for informational purposes only and are not a substitute for professional medical diagnosis or treatment.



\## Author



\*\*K Devisri\*\*



GitHub: \[DEVISRI-0411](https://github.com/DEVISRI-0411)



Project Repository: \[MediCare-AI](https://github.com/DEVISRI-0411/MediCare-AI)

