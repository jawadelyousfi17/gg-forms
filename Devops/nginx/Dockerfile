FROM nginx:1.27-alpine
ARG DOMAIN_NAME
RUN apk add --no-cache openssl \
    && mkdir -p /etc/nginx/ssl \
    && openssl req -x509 -nodes -newkey rsa:2048 -days 365 \
    -keyout /etc/nginx/ssl/selfsigned.key \
    -out    /etc/nginx/ssl/selfsigned.crt \
    -subj   "/C=MA/L=KH/O=1337/OU=E3/CN=${DOMAIN_NAME}"
COPY ./conf/default.conf  /etc/nginx/conf.d/default.conf
