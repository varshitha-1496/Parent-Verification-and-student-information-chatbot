# Parent Verification and Student Information Chatbot System

A digital system that lets parents access their child's academic information through a chatbot after secure verification (registration number, phone, optional OTP).

## Features

- **Verification**: Student registration number → Registered parent phone → Optional OTP
- **Chatbot**: Rule-based intent matching for:
  - Attendance (overall, subject-wise, low-attendance alerts)
  - Academic status (backlogs, repeated subjects, CGPA)
  - Marks and CGPA (current CGPA, semester-wise)
  - Subject-wise marks
  - Academic notifications (exams, assignments, calendar)
  - Fee status (pending, payment history, scholarship)
  - Faculty/advisor contacts
  - Performance insights (strong/weak subjects, suggestions)

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js, Express
- **Database**: MongoDB (Mongoose)
- **Auth**: Session after registration + phone verification; optional OTP

## Prerequisites

- Node.js (v18+)
- MongoDB running locally or a MongoDB URI

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env` and set:

   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/parent-verification
   ```

3. **Seed the database** (creates sample students, parents, attendance, marks, fees, notifications, contacts)

   ```bash
   npm run seed
   ```

4. **Start the server**

   ```bash
   npm start
   ```

5. Open **http://localhost:3000** in a browser.

## Test Login (after seed)

| Registration  | Parent phone   |
|---------------|-----------------|
| REG2024001    | 9876543210      |
| REG2024002    | 9876543211      |

- For **OTP**: click "Send OTP". If real SMS is not configured, the OTP is shown on the page (dev only). Otherwise the OTP is sent to the registered mobile number.

## Real SMS OTP (Twilio)

To send OTP to the parent's phone via SMS:

1. Create a [Twilio](https://www.twilio.com) account and get:
   - **Account SID** and **Auth Token** from [Console](https://console.twilio.com)
   - A **Phone Number** (Phone Numbers → Manage → Buy a number; trial accounts can use verified numbers to send)
2. In your `.env` add:
   ```env
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_PHONE_NUMBER=+1234567890
   ```
3. Restart the server. When the parent clicks "Send OTP", the 6-digit code is sent to their registered mobile number.

Indian numbers (10 digits) are automatically formatted as `+91XXXXXXXXXX`. For Twilio trial accounts, you can only send to verified numbers (verify at Twilio Console → Phone Number Management → Verified Caller IDs).

## College logo

Place your college logo in the `frontend` folder as **`college-logo.png`**. It appears in the header (recommended size: up to 120×48 px or similar aspect). For SVG, save as `college-logo.svg` and in `frontend/index.html` change `college-logo.png` to `college-logo.svg` in the `<img src="...">` tag.

## Project Structure

```
ParentVerification/
├── frontend/
│   ├── index.html    # Verification form + chat UI
│   ├── college-logo.png   # Your college logo (optional)
│   ├── styles.css
│   └── app.js        # Auth flow + chat API calls + response formatting
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── Student.js
│   │   ├── Parent.js
│   │   ├── Attendance.js
│   │   ├── Marks.js
│   │   ├── Fee.js
│   │   ├── Notification.js
│   │   ├── Contact.js
│   │   └── Otp.js
│   ├── chatbot/
│   │   └── intentHandler.js   # Intent detection + data fetch
│   ├── routes/
│   │   ├── auth.js            # verify-registration, verify-phone, request-otp, verify-otp, login
│   │   └── chat.js            # POST /message (requires session)
│   ├── server.js
│   └── seed.js
├── .env.example
├── package.json
└── README.md
```

## API Overview

- `POST /api/auth/verify-registration` – Body: `{ registrationNumber }`
- `POST /api/auth/verify-phone` – Body: `{ registrationNumber, phone }`
- `POST /api/auth/request-otp` – Body: `{ registrationNumber, phone }`
- `POST /api/auth/verify-otp` – Body: `{ registrationNumber, phone, otp }` → returns `sessionId`
- `POST /api/auth/login` – Body: `{ registrationNumber, phone }` → returns `sessionId` (no OTP)
- `POST /api/chat/message` – Headers: `X-Session-Id: <sessionId>`, Body: `{ message }` → returns chatbot response

## License

MIT
