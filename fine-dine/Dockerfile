FROM python:3.10-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update && \
    apt-get install -y --no-install-recommends git && \
    rm -rf /var/lib/apt/lists/*

ARG CACHE_BUST=1

RUN git clone -b main --single-branch https://github.com/S-ganapathy/Django-Restaurant.git .

RUN mkdir -p /app/database && \
    pip install --no-cache-dir -r requirement.txt gunicorn

EXPOSE 8000

CMD ["sh", "-c", "mkdir -p /app/database && python manage.py makemigrations restaurant && python manage.py migrate && gunicorn --bind 0.0.0.0:8000 --workers 3 restaurant_project.wsgi:application"]
