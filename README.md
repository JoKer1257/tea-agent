# TEA-AGENT 项目源代码

从Docker镜像中找回的完整TEA-AGENT项目源代码。

## 项目信息
- **镜像ID**: tea-frontend-builder:latest (ff80012e4eae)
- **找回时间**: 2026-03-13
- **技术栈**: Vue 3 + Vite + Vant + Pinia + Vue Router

## 项目结构
```
TEA-AGENT-SOURCE/
├── src/                 # 源代码目录
│   ├── views/          # 页面组件 (21个页面)
│   ├── components/     # 公共组件
│   ├── services/       # API服务
│   ├── stores/         # Pinia状态管理
│   ├── router/         # 路由配置
│   └── assets/         # 静态资源
├── package.json        # 项目配置
├── vite.config.js      # Vite配置
├── tailwind.config.js  # TailwindCSS配置
├── docker-deploy.sh    # Docker部署脚本
└── nginx.conf          # Nginx配置
```

## 启动项目
```bash
cd TEA-AGENT-SOURCE
npm install
npm run dev
```

## 构建项目
```bash
npm run build
```

## Docker部署
```bash
./docker-deploy.sh
```

---
*代码从Docker镜像 sha256:ff80012e4eae 中成功提取*
