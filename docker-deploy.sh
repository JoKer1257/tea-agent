#!/bin/bash

# 山水茶坊前端 Docker 部署脚本
# 使用方法: ./docker-deploy.sh [build|start|stop|restart|logs]

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 项目信息
PROJECT_NAME="tea-platform"
FRONTEND_NAME="tea-frontend"
BACKEND_NAME="tea-backend"

# 函数定义
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查Docker是否安装
check_docker() {
    if ! command -v docker &> /dev/null; then
        log_error "Docker 未安装，请先安装 Docker"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose 未安装，请先安装 Docker Compose"
        exit 1
    fi
}

# 构建镜像
build_images() {
    log_info "开始构建 Docker 镜像..."
    
    # 构建前端镜像
    log_info "构建前端镜像..."
    docker build -t ${FRONTEND_NAME}:latest .
    
    log_info "镜像构建完成!"
}

# 启动服务
start_services() {
    log_info "启动服务..."
    
    # 启动前端服务
    if docker-compose ps | grep -q ${FRONTEND_NAME}; then
        log_warn "前端服务已存在，正在重启..."
        docker-compose restart frontend
    else
        docker-compose up -d frontend
    fi
    
    # 等待服务启动
    sleep 5
    
    # 检查服务状态
    if docker-compose ps | grep ${FRONTEND_NAME} | grep -q "Up"; then
        log_info "前端服务启动成功!"
        log_info "访问地址: http://localhost"
    else
        log_error "前端服务启动失败!"
        docker-compose logs frontend
        exit 1
    fi
}

# 停止服务
stop_services() {
    log_info "停止服务..."
    docker-compose down
    log_info "服务已停止!"
}

# 重启服务
restart_services() {
    log_info "重启服务..."
    stop_services
    start_services
}

# 查看日志
show_logs() {
    log_info "查看服务日志..."
    docker-compose logs -f frontend
}

# 健康检查
health_check() {
    log_info "执行健康检查..."
    
    # 检查前端服务
    if curl -f http://localhost/health &> /dev/null; then
        log_info "前端服务健康状态: 正常"
    else
        log_error "前端服务健康状态: 异常"
        return 1
    fi
    
    # 检查容器状态
    log_info "容器状态:"
    docker-compose ps
}

# 清理资源
cleanup() {
    log_info "清理无用资源..."
    docker system prune -f
    docker volume prune -f
    log_info "清理完成!"
}

# 主函数
main() {
    check_docker
    
    case "${1:-build}" in
        build)
            build_images
            ;;
        start)
            start_services
            ;;
        stop)
            stop_services
            ;;
        restart)
            restart_services
            ;;
        logs)
            show_logs
            ;;
        health)
            health_check
            ;;
        cleanup)
            cleanup
            ;;
        deploy)
            build_images
            start_services
            health_check
            ;;
        *)
            echo "使用方法: $0 [build|start|stop|restart|logs|health|cleanup|deploy]"
            echo ""
            echo "命令说明:"
            echo "  build    - 构建 Docker 镜像"
            echo "  start    - 启动服务"
            echo "  stop     - 停止服务"
            echo "  restart  - 重启服务"
            echo "  logs     - 查看日志"
            echo "  health   - 健康检查"
            echo "  cleanup  - 清理资源"
            echo "  deploy   - 完整部署 (构建+启动+检查)"
            exit 1
            ;;
    esac
}

# 执行主函数
main "$@"
