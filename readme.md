# VibeCode Interview Platform

🚀 **Автоматизированная платформа для проведения технических собеседований с ИИ-интервьюером**

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Docker](https://img.shields.io/badge/Docker-2CA5E0?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org)

## 📋 О проекте

VibeCode Interview Platform - это инновационное решение для автоматизации технических собеседований, использующее искусственный интеллект для:

- 🤖 **Адаптивного интервьюирования** с динамической генерацией задач
- 💻 **Браузерной IDE** с поддержкой множества языков программирования
- 🔍 **Автоматического анализа кода** и обратной связи
- 🛡️ **Защиты от мошенничества** и детекции плагиата
- 📊 **Детальной аналитики** навыков кандидата

## 🏗️ Архитектура


```mermaid
graph TB  
subgraph Frontend  
    A[React App] --> B[Monaco Editor]  
    A --> C[Real-time Chat]  
end  

subgraph Backend  
    D[FastAPI] --> E[Interview Service]  
    D --> F[Code Execution]  
    D --> G[AI Integration]  
end  

subgraph AI Services  
    H[SciBox LLM]  
    H --> I[qwen3-coder-30b]  
    H --> J[qwen3-32b-awq]  
    H --> K[hge-m3]  
end  

subgraph Infrastructure  
    F --> L[Docker Sandbox]  
    D --> M[PostgreSQL]  
end  

A --> D  
G --> H
```
