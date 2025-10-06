import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function ImageClickUploader() {
  const [videoFile, setVideoFile] = useState(null);
  const [frameURL, setFrameURL] = useState(null);
  const [points, setPoints] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null)
  const [imgDims, setImgDims] = useState(null);
  const navigate = useNavigate();

  const FRAME_SIZE = 640;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVideoFile(file);
      setPoints([]);
    }
  };

  useEffect(() => {
    if (!videoFile) return;

    const video = document.createElement("video");
    video.src = URL.createObjectURL(videoFile);
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.playsInline = true;

    video.addEventListener("loadeddata", () => {
        video.currentTime = 0;
    });

    video.addEventListener("seeked", () => {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob) => {
        if (blob) setFrameURL(URL.createObjectURL(blob));
        }, "image/png");
    });

    video.load();
    }, [videoFile]);


  const handleFrameClick = (e) => {
    const img = e.target;
    const rect = img.getBoundingClientRect();

    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const scaledX = (clickX / rect.width) * imgDims.naturalWidth;
    const scaledY = (clickY / rect.height) * imgDims.naturalHeight;

    setPoints((prev) => [...(prev || []), { x: scaledX, y: scaledY }]);
    };



  const handleUpload = async () => {
    if (!videoFile || points.length !== 2) {
      alert("Please select a video and click 2 points.");
      return;
    }

    const formData = new FormData();
    formData.append("file", videoFile);
    formData.append("points", JSON.stringify(points));

    try {
      setUploading(true);
      console.log(console.log([...formData.entries()]))
      const res = await axios.post("/api/predict", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("✅ Count saved successfully, check inventory page for log")
      setResult(res.data)
    } catch (err) {
      alert("❌ Upload failed");
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleClear = () => {
    setVideoFile(null);
    setFrameURL(null);
    setPoints(null);
    setResult(null)
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-black text-white px-4">
      <div
        onClick={() => {
            setResult(null)
            navigate("/")}}
        className="absolute top-6 left-6 flex items-center space-x-2 text-gray-400 hover:text-white cursor-pointer transition-all"
      >
        <ArrowLeft size={20} />
        <span className="text-sm">Back to Home</span>
      </div>

      <div className="max-w-lg w-full bg-neutral-900 p-6 rounded-2xl shadow-lg mt-10">
        <h2 className="text-2xl font-semibold mb-4 text-center">
          🎥 Upload Video & Select Points
        </h2>

        {result ? <video
                controls
                autoPlay
                className="rounded-xl w-full h-full"
                src={`data:video/webm;base64,${result.data}`}
              /> : (!frameURL ? (
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-500 p-10 rounded-lg cursor-pointer hover:border-gray-300 transition-all">
            <span className="text-gray-400 mb-2">Click to select a video</span>
            <input
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        ) : (
          <div className="relative mt-4 flex flex-col items-center">
            <div className="relative inline-block">
              <img
                src={frameURL}
                alt="First Frame"
                width={FRAME_SIZE}
                height={FRAME_SIZE}
                onLoad={(e) => {
                    setImgDims({
                    naturalWidth: e.target.naturalWidth,
                    naturalHeight: e.target.naturalHeight,
                    displayedWidth: e.target.width,
                    displayedHeight: e.target.height
                    });
                }}
                onClick={handleFrameClick}
                className="rounded-lg shadow-md cursor-crosshair select-none"
                />
              {imgDims && points.map((p, idx) => (
                <div
                    key={idx}
                    className="absolute w-4 h-4 bg-blue-500 rounded-full border-2 border-white"
                    style={{
                    top: `${(p.y / imgDims.naturalHeight) * imgDims.displayedHeight - 8}px`,
                    left: `${(p.x / imgDims.naturalWidth) * imgDims.displayedWidth - 8}px`,
                    }}
                />
                ))}
            </div>

            {points.length > 0 && (
              <div className="mt-4 bg-gray-800 text-gray-200 px-4 py-2 rounded-lg text-sm w-full text-center">
                {points.map((p, i) => (
                  <div key={i}>
                    Point {i + 1}: (x: {p.x}, y: {p.y})
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={handleClear}
            disabled={!frameURL && !result}
            className={`px-8 py-2 rounded-xl font-semibold transition ${
              frameURL
                ? "bg-red-500 text-white hover:bg-red-600"
                : "bg-gray-500 text-gray-400 cursor-not-allowed"
            }`}
          >
            Clear
          </button>
          <button
            onClick={handleUpload}
            disabled={uploading || !frameURL}
            className={`px-8 py-2 rounded-xl font-semibold text-white transition ${
              uploading || !frameURL
                ? "bg-gray-500 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {uploading ? "Waiting..." : "Upload"}
          </button>
        </div>
      </div>
      <div
        onClick={() => {
            setResult(null)
            navigate("/inventory")}}
        className="absolute top-6 right-6 flex items-center space-x-2 text-gray-400 hover:text-white cursor-pointer transition-all"
      >
        <span className="text-sm">To Inventory</span>
        <ArrowRight size={20} />
      </div>
    </div>
  );
}
