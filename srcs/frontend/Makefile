APPNAME		=	frontend

COLOR_GREEN	=	\033[92m
COLOR_RESET	=	\033[0m

build:
	docker build -t $(APPNAME) .

prod:
	docker build -t $(APPNAME) --target production

run:
	docker run -p 3000:3000 $(APPNAME)

clean:
	$(eval DOCKER_CONTAINERS := $(shell docker container ls -aq))
	@if [ -n "$(DOCKER_CONTAINERS)" ]; then \
		for container in $(DOCKER_CONTAINERS); do \
			docker container rm $${container}; \
			printf "$(COLOR_GREEN)Docker container '%s' removed$(COLOR_RESET)\n" $${container}; \
		done \
	fi

fclean: clean
	$(eval DOCKER_IMAGES := $(shell docker image ls -aq))
	@if [ -n "$(DOCKER_IMAGES)" ]; then \
		for image in $(DOCKER_IMAGES); do \
			docker image rm $${image}; \
			printf "$(COLOR_GREEN)Docker image '%s' removed$(COLOR_RESET)\n" $${image}; \
		done \
	fi

ssl:
	openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -sha256 -days 3650 -nodes \
	-subj "/C=FR/ST=Paris/L=Paris/O=42/OU=42"

.PHONY: build prod run clean
