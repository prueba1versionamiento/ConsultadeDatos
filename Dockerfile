FROM nginx:latest

LABEL maintainer="estebanborja@coopdaquilema.com"

COPY --chown=nginx:root ./zimang/dist/daquilema/browser /opt/zima/nginx/zima
COPY ./recursos/root.key /etc/ssl/certs
COPY ./recursos/zimacore.crt /etc/ssl/certs
COPY ./recursos/nginx.conf /etc/nginx/nginx.conf
COPY ./recursos/mime.types /etc/nginx/mime.types

EXPOSE 80
