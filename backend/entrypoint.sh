#!/bin/bash
echo "Starting migrations..."
python manage.py makemigrations prompts
python manage.py migrate

echo "Starting server..."
exec python manage.py runserver 0.0.0.0:8000
