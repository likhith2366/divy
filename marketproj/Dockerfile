# Backend Dockerfile
FROM python:3.11-slim

WORKDIR /app

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Install dependencies
COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

# Copy project files
COPY . .

# Expose port
EXPOSE 8000

# Start server (you can keep migrations here or move to entrypoint)
CMD ["sh", "-c", "python manage.py migrate && python manage.py create_admin &&  gunicorn marketproj.wsgi:application --bind 0.0.0.0:8000"]
