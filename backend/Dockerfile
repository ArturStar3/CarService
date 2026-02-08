FROM python:3.13-slim

WORKDIR /app/backend
COPY backend/ /app/backend/

RUN python -m pip install --no-cache-dir --upgrade pip setuptools wheel
RUN python -m pip install --no-cache-dir -r requirements.txt

ENV PORT=8080
EXPOSE 8080

CMD python manage.py migrate && python manage.py runserver 0.0.0.0:8080
