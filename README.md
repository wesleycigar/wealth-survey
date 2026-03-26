# 家庭财富安全诊断 - H5问卷部署指南

## 📁 项目结构

```
h5-wealth-survey/
├── index.html          # 前端页面
├── styles.css          # 样式文件
├── app.js              # 前端逻辑
└── assets/             # 图片资源

h5-wealth-survey-backend/
├── server.js           # 后端服务
├── package.json        # 依赖配置
└── database.db         # SQLite数据库
```

## 🚀 快速开始

### 1. 本地开发环境

```bash
# 进入后端目录
cd h5-wealth-survey-backend

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问 http://localhost:3000
```

### 2. 生产部署

#### 方案A：云服务器部署（推荐）

**环境要求：**
- Node.js 16+
- Nginx
- PM2（进程管理）

**部署步骤：**

```bash
# 1. 上传代码到服务器
scp -r h5-wealth-survey h5-wealth-survey-backend root@your-server:/var/www/

# 2. SSH到服务器
ssh root@your-server

# 3. 安装依赖
cd /var/www/h5-wealth-survey-backend
npm install --production

# 4. 安装PM2
npm install -g pm2

# 5. 启动服务
pm2 start server.js --name "wealth-survey"
pm2 save
pm2 startup

# 6. 配置Nginx
# 复制 nginx.conf 内容到 /etc/nginx/sites-available/wealth-survey
# 创建软链接并重启Nginx
```

**Nginx配置：**
```nginx
server {
    listen 80;
    server_name survey.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name survey.yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    root /var/www/h5-wealth-survey;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### 方案B：Vercel/Netlify部署（前端）

```bash
# 安装Vercel CLI
npm i -g vercel

# 部署前端
cd h5-wealth-survey
vercel --prod

# 注意：后端需要单独部署到支持Node.js的平台（如Railway, Render）
```

#### 方案C：Docker部署

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY h5-wealth-survey-backend/package*.json ./
RUN npm install --production

COPY h5-wealth-survey-backend/ ./
COPY h5-wealth-survey/ ./public/

EXPOSE 3000

CMD ["node", "server.js"]
```

```bash
# 构建并运行
docker build -t wealth-survey .
docker run -p 3000:3000 -v $(pwd)/data:/app/data wealth-survey
```

---

## 📊 分发功能

### 分享链接参数

| 参数 | 说明 | 示例 |
|------|------|------|
| from | 来源渠道 | `?from=wechat`, `?from=pengyouquan` |
| ref | 推荐人ID | `?ref=user123` |

### 微信分享配置

需要配置微信公众号JS-SDK：

```javascript
// 在服务器端生成签名
const wxConfig = {
    appId: 'your-app-id',
    timestamp: Math.floor(Date.now() / 1000),
    nonceStr: generateNonceStr(),
    signature: generateSignature(),
    jsApiList: ['updateAppMessageShareData', 'updateTimelineShareData']
};
```

### 分享文案模板

**微信好友分享：**
```
标题：我刚测了家庭财务健康度，结果是XX分
描述：3分钟免费获取专属诊断报告，看看你家有哪些财务隐患
图片：assets/share-icon.png
```

**朋友圈分享：**
```
标题：3分钟测出你家财务健康度！我已测完，得XX分
```

---

## 📈 数据追踪

### 埋点事件

| 事件 | 触发时机 |
|------|----------|
| survey_start | 点击"开始诊断" |
| page_view | 每页展示 |
| option_select | 选择选项 |
| survey_complete | 完成问卷 |
| report_view | 查看报告 |
| share_click | 点击分享 |
| wechat_add | 点击加微信 |

### 数据统计API

```bash
# 获取统计
GET /api/stats

返回：
{
    "total_surveys": 3286,
    "total_shares": 1250,
    "avg_score": 68
}
```

---

## 🔒 安全建议

1. **HTTPS**: 生产环境必须启用HTTPS
2. **CORS**: 限制允许的域名
3. **Rate Limiting**: 添加请求频率限制
4. **数据备份**: 定期备份SQLite数据库
5. **敏感信息**: 不要在代码中硬密钥

---

## 🐛 测试清单

### 功能测试
- [ ] 15道题目正常显示和选择
- [ ] 进度条正确更新
- [ ] 单选/多选功能正常
- [ ] 报告生成正确
- [ ] 雷达图显示正常
- [ ] 分享功能正常

### 兼容性测试
- [ ] iPhone Safari (iOS 15+)
- [ ] Android Chrome (Android 10+)
- [ ] 微信内置浏览器
- [ ] 不同屏幕尺寸 (375px-414px)

### 性能测试
- [ ] 首屏加载 < 2秒
- [ ] 问卷完成流程 < 3分钟
- [ ] 报告生成 < 5秒

---

## 📞 技术支持

有问题联系：木雷老师团队
