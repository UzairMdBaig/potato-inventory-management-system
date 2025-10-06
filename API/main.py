from fastapi import FastAPI,UploadFile, File, Depends, Form
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
import onnxruntime as ort
from sort import Sort
import numpy as np
import base64
import json
import math

import cv2

app = FastAPI()

app.state.data = []

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_data_model(file:UploadFile=File(...), points:str = Form(...)):
    video =  file.file.read()
    video_name = file.filename
    time = datetime.now().replace(microsecond=0)
    points_list = json.loads(points or "[]")
    if len(points_list) != 2:
        raise ValueError(f"Expected exactly 2 points, got {len(points_list)}")

    point1, point2 = points_list
    line = [int(point1["x"]), int(point1["y"]), int(point2["x"]),int(point2["y"])]
    model = ort.InferenceSession("model/Potato_model_best_weights.onnx")
    input_name = model.get_inputs()[0].name
    tracker = Sort(max_age=10)
    countedIDs = set()
    return model, input_name, video, line, tracker, countedIDs, time,video_name

def preprocess_video_frame(frame):
    image = cv2.resize(frame, (640,640))
    raw_image = image.copy()
    image = np.transpose(image, (2,0,1))
    image = image.astype(np.float32) / 255
    image = np.expand_dims(image, axis=0)
    return image, raw_image

def is_near_line(cx, cy, line, threshold=20):
    x1, y1, x2, y2 = line
    # Compute perpendicular distance from (cx, cy) to the infinite line
    numerator = abs((y2 - y1) * cx - (x2 - x1) * cy + x2 * y1 - y2 * x1)
    denominator = math.sqrt((y2 - y1)**2 + (x2 - x1)**2)
    distance = numerator / denominator if denominator != 0 else float('inf')

    # Check if the projection of the point lies within the line segment
    dot = (cx - x1) * (x2 - x1) + (cy - y1) * (y2 - y1)
    if dot < 0:
        return False
    squared_length = (x2 - x1)**2 + (y2 - y1)**2
    if dot > squared_length:
        return False

    # Return True if within threshold distance from the line
    return distance < threshold


@app.get("/inventory")
def inventory():
    return {"data":app.state.data}

@app.delete("/inventory/{index}")
def delete_item(index: int):
    if 0 <= index < len(app.state.data):
        deleted_item = app.state.data.pop(index)
        return {"message": "Item deleted", "deleted": deleted_item}
    return {"error": "Invalid index"}

@app.post("/predict")
async def predict(data_model: tuple = Depends(get_data_model)):
    model, input_name, video, line, tracker, countedIDs,time, video_name = data_model
    print(f"received line: {line}")
    temp_input_video_path = "/app/temp_input_video_path.webm"
    with open(temp_input_video_path, "wb") as f:
            f.write(video)

    cap = cv2.VideoCapture(temp_input_video_path)
    fourcc = cv2.VideoWriter_fourcc(*"VP80")
    fps = cap.get(cv2.CAP_PROP_FPS)
    width  = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    scaleX = (width/640)
    scaleY = (height/640)
    new_line = [
    int(line[0] / scaleX),
    int(line[1] / scaleY),
    int(line[2] / scaleX),
    int(line[3] / scaleY)
    ]
    temp_output_video_path = "/app/temp_output_video_path.webm"

    out = cv2.VideoWriter(temp_output_video_path, fourcc, fps, (width, height))

    while cap.isOpened():
        detections = np.empty((0, 5))
        ref, frame = cap.read()
        if not ref:
            break
        frame, raw_image = preprocess_video_frame(frame)
        results = model.run(None, {input_name:frame})[0][0]
        for result in results:
            if result[4] > 0.2:
                x1, y1, x2, y2, conf, _ = result
                x1, y1, x2, y2 = int(x1), int(y1), int(x2), int(y2)
                detections = np.vstack((detections, np.array([x1, y1, x2, y2, conf])))
                cv2.rectangle(raw_image, (x1, y1), (x2, y2), (0,255,0), 2)
                cv2.putText(raw_image, f"box: {int(conf*100)}%",
                            (x1 + 10, max(y1 + 30, 0)),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 128, 0), 2)
            

        output = tracker.update(detections)
        for detection in output:
            x1, y1, x2, y2, track_id = detection
            x1, y1, x2, y2, track_id = int(x1), int(y1), int(x2), int(y2), int(track_id)
            cx, cy = int((x1 + x2) / 2), int((y1 + y2) / 2)
            if is_near_line(cx, cy, new_line, threshold=20):
                print(f"tracked: {countedIDs}")
                countedIDs.add(track_id)

        cv2.putText(raw_image, f"Counted IDs: {len(countedIDs)}", (10, 40), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
        raw_image = cv2.resize(raw_image, (width, height))
        cv2.line(raw_image, (line[0], line[1]), (line[2], line[3]), (0, 255, 0), 2)
        out.write(raw_image)

    cap.release()
    out.release()

    app.state.data.append({
        "counted_ids":len(countedIDs),
        "video_name":video_name,
        "time":time
    })

    with open(temp_output_video_path, "rb") as f:
        video_data = f.read()

    return {"data": base64.b64encode(video_data).decode("utf-8"), "counted_ids":countedIDs}
            
        
        


    
    