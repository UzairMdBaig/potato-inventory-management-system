# 🥔 Potato Inventory Management System

The Potato Inventory Management System is a full-stack web application for automated potato counting and inventory logging using a pretrained YOLOv11 model exported to ONNX.
It features a FastAPI backend for model inference and data management, and a React frontend for video upload, point selection, and result visualization.
Both services are containerized with Docker and orchestrated using Docker Compose, with Nginx managing frontend routing and proxying.

---

## ✨ Features

- 🎥 Upload potato-processing videos and select two counting points interactively.
- 🧠 Performs object detection and tracking with YOLOv11 (ONNX) and SORT algorithm.
- 🧮 Counts unique potatoes crossing the selected line.
- 📊 Automatically logs video name, timestamp, and count to an inventory page.
- 🧹 Fully containerized setup for easy deployment via Docker Compose.
- 🌐 CORS-enabled backend for seamless communication with the React frontend.

---

## 📂 Project Structure (Highlighting important files/ folders)

```plaintext
PotatoInventory/
├─ API/
│  ├─ main.py                 # FastAPI backend for inference & data logging
│  ├─ model/
│  │  └─ Potato_model_best_weights.onnx  # Pretrained ONNX YOLOv11 model
│  ├─ sort.py                 # SORT tracker (from abewley implementation)
│  └─ Dockerfile
│
├─ frontend/
│  ├─ src/
|  |  ├─ pages/
|  |  |  ├─ Home.jsx                # Home page
|  |  |  ├─ ImageClickUploader.jsx  # Video upload and point selection page
|  |  |  └─ Inventory.jsx          # Inventory list and total count display
│  │  ├─ App.jsx
|  |  └─ Index.jsx
│  ├─ nginx.conf                    # Nginx configuration (reverse proxy)
│  └─ Dockerfile
├─ docker-compose.yml
└─ README.md
```

---

## 🧠 Model Details

- **Architecture**: YOLOv11
- **Training Dataset**: Kaggle Potato Dataset
- **Framework Used for Training**: ultralytics
- **Export to ONNX**:

```python
torch.onnx.export(
    model,
    dummy_input,
    "Potato_model_best_weights.onnx",
    input_names=["images"],
    output_names=["output"],
    dynamic_axes={"images": {0: "batch_size"}, "output": {0: "batch_size"}},
    opset_version=11
)
```

- **Tracker Used**: SORT (Simple Online and Realtime Tracking) from [abewley/sort](https://github.com/abewley/sort)

---

## ▶️ Running the Project

**1. Clone the repository**

```bash
git clone https://github.com/your-username/Potato-Inventory-Management.git
cd Potato-Inventory-Management
```

**2. Build and start containers**

```bash
docker-compose up --build
```

**3. Access the frontend**

```bash
👉 http://localhost:75
```

---

## 🌐 API Endpoints

**POST /predict**
Uploads a video and two clicked points to perform inference and counting.

- **Input**:
- - file: video file (multipart/form-data)
- - points: JSON array of two coordinates (x, y)

- **Output**:

```json
{
  "data": "<base64-encoded WEBM video with overlays>",
  "counted_ids": [1, 2, 3, ...]
}
```

**GET /inventory**
Fetches all logged inventory entries.

- **Output Example**:

```json
{
  "data": [
    {
      "counted_ids": 15,
      "video_name": "sample_video.webm",
      "time": "2025-10-07 15:32:00"
    }
  ]
}
```

**DELETE /inventory/{index}**
Deletes a specific inventory entry based on its index.

---

## 🧠 Tech Stack

**Frontend:** React, Tailwind CSS, React Router, Axios, Lucide Icons  
**Backend:** FastAPI, ONNX Runtime, OpenCV, NumPy, SORT  
**Model:** YOLOv11 (ONNX, trained in PyTorch)  
**Proxy / Server:** Nginx  
**Containerization:** Docker, Docker Compose

---

## 📄 Pages Overview

- **Home.jsx** — Landing page with navigation to Uploader and Inventory.
- **ImageClickUploader.jsx** — Handles video upload, frame preview, point selection, and upload action.
- **Inventory.jsx** — Displays logged potato counts, timestamps, and delete functionality.
