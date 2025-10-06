# Use official Python slim image
FROM python:3.12-slim

# Disable .pyc files and enable unbuffered logs
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Set working directory
WORKDIR /app

# Install system packages for OpenCV + WebM (FFmpeg + libvpx)
RUN apt-get update && apt-get install -y \
    ffmpeg \
    libsm6 \
    libxext6 \
    libvpx-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy dependencies first (for better caching)
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy all project files
COPY . .

# Expose FastAPI port
EXPOSE 8000

# Run app with Uvicorn (adjust filename: main.py / app.main)
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
