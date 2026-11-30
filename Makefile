.PHONY: help back back-install migrations migrate load check test back-check back-setup front install-front

# Usa o Python do ambiente virtual do projeto, quando existir.
PYTHON := $(if $(wildcard venv/bin/python),venv/bin/python,python3)

help:
	@echo "Comandos disponíveis:"
	@echo "  make back          Inicia o servidor Django"
	@echo "  make back-install Instala as dependências do requirements.txt"
	@echo "  make migrations   Gera migrações da aplicação core"
	@echo "  make migrate      Aplica as migrações no banco de dados"
	@echo "  make load         LIMPA e popula o banco usando load.py"
	@echo "  make check        Executa as verificações do Django"
	@echo "  make test         Executa os testes do Django"
	@echo "  make back-check   Executa check e test"
	@echo "  make back-setup   Instala dependências, migra e verifica (sem popular o banco)"
	@echo "  make front        Inicia o servidor de desenvolvimento do frontend"
	@echo "  make install-front Instala as dependências do frontend"

# Backend
back-install:
	@$(PYTHON) -m pip install -r requirements.txt

migrations:
	@$(PYTHON) manage.py makemigrations core

migrate:
	@$(PYTHON) manage.py migrate

# ATENÇÃO: load.py limpa o banco antes de inserir os dados iniciais.
# Execute somente quando realmente quiser recriar/popular os dados.
load:
	@$(PYTHON) load.py

check:
	@$(PYTHON) manage.py check

test:
	@$(PYTHON) manage.py test

back-check: check test

# Preparação segura: não executa load.py e não apaga dados.
back-setup: back-install migrations migrate back-check

back:
	@$(PYTHON) manage.py runserver

# Frontend
front:
	@cd frontend && npm run dev

install-front:
	@cd frontend && npm install
