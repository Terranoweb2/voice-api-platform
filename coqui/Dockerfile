FROM python:3.10-slim

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    make \
    libsndfile1 \
    espeak-ng \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Install Python dependencies
RUN pip install --no-cache-dir \
    TTS==0.22.0 \
    flask==3.0.0 \
    gunicorn==21.2.0

# Copy server script
COPY coqui_server.py /app/server.py

# Create cache directory for models
RUN mkdir -p /root/.local/share/tts

# Expose port
EXPOSE 5002

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD python -c "import requests; requests.get('http://localhost:5002/health')"

# Run server
CMD ["python", "-u", "/app/server.py"]
