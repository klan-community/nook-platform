FROM php:8.3-cli
WORKDIR /var/www/html
COPY . /var/www/html
EXPOSE 10000
CMD ["php", "-S", "0.0.0.0:10000", "-t", "/var/www/html", "/var/www/html/router.php"]
