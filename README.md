# 🧠 SmritiVault – Smart AI Memory Assistant
**IIT Patna | Group 87 |**

> Never forget where you kept your keys, wallet, passport, or any item again.

---

## 📁 Project Structure

```
smritivault/
├── backend/               ← FastAPI + MongoDB
│   ├── app/
│   │   ├── __init__.py
│   │   ├── database.py    ← MongoDB connection
│   │   ├── models.py      ← Pydantic data models
│   │   └── routes.py      ← All API endpoints
│   ├── main.py            ← FastAPI app entry point
│   ├── .env               ← MongoDB URI (keep secret)
│   └── requirements.txt   ← Python dependencies
│
└── frontend/              ← React.js UI
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── AddItem.jsx
    │   │   ├── SearchItem.jsx
    │   │   ├── ItemCard.jsx
    │   │   └── CameraCapture.jsx
    │   ├── pages/
    │   │   ├── Dashboard.jsx
    │   │   ├── DetectItem.jsx
    │   │   └── History.jsx
    │   ├── services/
    │   │   └── api.js        ← Axios API calls
    │   ├── store/
    │   │   └── AppContext.jsx ← Global state (React Context)
    │   ├── App.jsx
    │   ├── index.js
    │   ├── index.css
    │   └── utils.js
    ├── .env               ← Backend URL for React
    └── package.json
```

---

## 🚀 How to Run the Project

### Prerequisites
- **Python 3.11+**
- **Node.js 18+**
- **npm**
- Internet connection (for MongoDB Atlas)

---

### Step 1 — Start the Backend (FastAPI)

```bash
# Go to backend folder
cd smritivault/backend

# Create a virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --port 8000
```

✅ Backend will run at: **http://127.0.0.1:8000**

Test it: open http://127.0.0.1:8000 in your browser — you should see:
```json
{"message": "SmritiVault API is running 🚀", "status": "online"}
```

---

### Step 2 — Start the Frontend (React)

Open a **new terminal window**:

```bash
# Go to frontend folder
cd smritivault/frontend

# Install Node packages (first time only)
npm install

# Start React app
npm start
```

✅ Frontend will open at: **http://localhost:3000**

---

## 🔌 API Endpoints (REST API Reference)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| POST | `/log_item` | Save a new item + location |
| GET | `/search_item/{name}` | Search item by name |
| PUT | `/update_item/{name}` | Update item location |
| DELETE | `/delete_item/{name}` | Delete an item |
| GET | `/all_items` | Get all saved items |
| GET | `/item_history/{name}` | Get history for one item |
| GET | `/stats` | Get total/manual/AI counts |
| POST | `/upload_image` | Upload image (Phase 2) |
| POST | `/detect` | AI object detection (Phase 3) |

Interactive API docs: **http://127.0.0.1:8000/docs**

---

## 📱 Features

### ✅ Phase 1 — Manual Memory System (Complete)
- Log items with name, location, and optional note
- Search any item — get back location + timestamp
- Edit item location inline
- Delete items
- Full history table with filter and sort
- Stats: total, manual, AI counts
- Live API status indicator

### ✅ Phase 2 — Image Upload (Complete)
- Capture image from webcam or upload from gallery
- Image sent to backend as base64
- Ready for Phase 3 YOLO integration

### 🚧 Phase 3 — AI Detection (Stub Ready)
- Camera captures scene
- Backend `/detect` endpoint returns detected objects
- Currently returns mock data (wallet, keys, phone)
- To enable real YOLO:
  ```bash
  pip install ultralytics
  ```
  Then uncomment the YOLO code in `backend/app/routes.py` under the `/detect` endpoint.

---

## 🌐 Database

- **MongoDB Atlas** (cloud, free tier)
- Database: `smritivault_db`
- Collection: `logged_items`
- URI is stored in `backend/.env`

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, React Router v6, Axios |
| Backend | Python, FastAPI, Uvicorn |
| Database | MongoDB Atlas (PyMongo) |
| Styling | Custom CSS (no Tailwind required) |
| AI (Phase 3) | YOLOv8 (Ultralytics), OpenCV |
| State | React Context + useReducer |
| Notifications | react-hot-toast |

---

## 📊 Example Usage

1. Open http://localhost:3000
2. In the **Log New Item** form, enter:
   - Item: `Passport`
   - Location: `Drawer 2, Study Room`
   - Note: `Behind the blue folder`
3. Click **Log Item** → saved to MongoDB
4. Next time, go to **Search Item**, type `Passport`
5. System returns: *"Drawer 2, Study Room — saved 2 hours ago"*

---
 

## 📄 License
Academic project — IIT Patna, Hybrid UG Program in Computer Science & Data Analytics.
