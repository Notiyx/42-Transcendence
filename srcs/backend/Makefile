APPNAME = backend
HOST_PORT = 4342

# style
BOLD = \033[1m
RED = \033[1;31m
GREEN = \033[1;32m
LIGHT_BLUE = \033[1;34m
NC = \033[0m

all: build

build:
	docker build -t ${APPNAME} .
	@ docker run -d -p ${HOST_PORT}:8000 ${APPNAME}
	@ printf "Listening on: ${GREEN}http://localhost:4342/\n${NC}"

clean:
	$(eval DOCKER_CONTAINERS := $(shell docker container ls -aq))
	@if [ -n "$(DOCKER_CONTAINERS)" ]; then \
		for container in $(DOCKER_CONTAINERS); do \
			docker stop $${container}; \
			docker container rm $${container}; \
			printf "$(GREEN)Docker container '%s' removed$(NC)\n" $${container}; \
		done \
	fi

fclean: clean
	$(eval DOCKER_IMAGES := $(shell docker image ls -aq))
	@if [ -n "$(DOCKER_IMAGES)" ]; then \
		for image in $(DOCKER_IMAGES); do \
			docker image rm $${image}; \
			printf "$(GREEN)Docker image '%s' removed$(NC)\n" $${image}; \
		done \
	fi
	@ docker system prune -f

re: fclean all

.PHONY: all build run clean fclean re
