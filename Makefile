NAME = transcendence

all:
	@ docker compose -f ./srcs/docker-compose.yml up -d --build

start:
	@ docker compose -f ./srcs/docker-compose.yml start

build:
	@ docker compose -f ./srcs/docker-compose.yml build

logs:
	@ docker compose -f ./srcs/docker-compose.yml logs

backend:
	@echo "Restarting backend_container..."
	@docker compose -f ./srcs/docker-compose.yml stop backend || true
	@docker compose -f ./srcs/docker-compose.yml rm -f backend || true
	@docker compose -f ./srcs/docker-compose.yml build backend
	@docker compose -f ./srcs/docker-compose.yml up -d backend

frontend:
	@echo "Restarting frontend_container..."
	@docker compose -f ./srcs/docker-compose.yml stop frontend || true
	@docker compose -f ./srcs/docker-compose.yml rm -f frontend || true
	@docker compose -f ./srcs/docker-compose.yml build frontend
	@docker compose -f ./srcs/docker-compose.yml up -d frontend

down:
	@ docker compose -f ./srcs/docker-compose.yml down

clean: down
	@ printf "Clean @{NAME}...\n"

	@ docker compose -f ./srcs/docker-compose.yml down --volumes # --rmi all

	# $(eval DOCKER_CONTAINERS := $(shell docker container ls -aq))
	# @if [ -n "$(DOCKER_CONTAINERS)" ]; then \
	# 	for container in $(DOCKER_CONTAINERS); do \
	# 		docker stop $${container}; \
	# 		docker container rm $${container}; \
	# 		printf "$(GREEN)Docker container '%s' removed$(NC)\n" $${container}; \
	# 	done \
	# fi
	# $(eval DOCKER_IMAGES := $(shell docker image ls -aq))
	# @if [ -n "$(DOCKER_IMAGES)" ]; then \
	# 	for image in $(DOCKER_IMAGES); do \
	# 	docker image rm $${image}; \
	# 	printf "$(GREEN)Docker image '%s' removed$(NC)\n" $${image}; \
	# 	done \
	# fi

fclean: clean
	@ docker system prune -a -f
	@ docker volume prune -a -f

re: fclean all
