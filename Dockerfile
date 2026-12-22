FROM caddy:2.11.7-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY public/ /srv/
EXPOSE 8080
HEALTHCHECK CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
