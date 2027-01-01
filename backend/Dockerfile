# syntax=docker/dockerfile:1.7

# --- Stage 1: Python builder (wheels / venv) ---
FROM python:3.12-alpine AS py-builder

ENV PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /build

RUN apk add --no-cache build-base libffi-dev openssl-dev
# Add DB/image headers only if needed, e.g.: postgresql-dev zlib-dev jpeg-dev

COPY requirements.txt .
RUN python -m venv /opt/venv \
    && /opt/venv/bin/pip install --upgrade pip \
    && /opt/venv/bin/pip wheel --wheel-dir=/wheels -r requirements.txt gunicorn

# --- Stage 2: Runtime (Nginx + Supervisor + Venv) ---
FROM nginx:1.27-alpine

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/opt/venv/bin:$PATH" \
    DJANGO_SETTINGS_MODULE=core.settings

WORKDIR /usr/src/app

# Runtime libs only (no compilers); venv + supervisor
RUN apk add --no-cache python3 supervisor ca-certificates \
    && mkdir -p /var/log/supervisor /run/nginx

# Install prebuilt wheels into venv without leaving wheel cache behind
COPY --from=py-builder /wheels /wheels
RUN python3 -m venv /opt/venv --system-site-packages \
    && /opt/venv/bin/pip install --no-index --find-links=/wheels /wheels/* \
    && rm -rf /wheels

# Copy only requirements/config first, then app code
COPY --chown=nginx:nginx manage.py ./
COPY --chown=nginx:nginx requirements.txt ./
COPY --chown=nginx:nginx . .

# Collect static files (use a dummy/build-safe secret if settings require one)
RUN SECRET_KEY=build-placeholder python manage.py collectstatic --noinput

# Nginx & Supervisor config
COPY supervisord.conf /etc/supervisor/conf.d/supervisord.conf
RUN rm -f /etc/nginx/conf.d/default.conf /etc/nginx/http.d/default.conf 2>/dev/null || true

EXPOSE 80

CMD ["/usr/bin/supervisord", "-n", "-c", "/etc/supervisor/conf.d/supervisord.conf"]