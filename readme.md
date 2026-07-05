# Zako Inn 小型宾馆管理系统

本项目包含后端接口、数据库脚本和前端页面工程。

## 1. 拉取项目

```sh
git clone https://github.com/XLundoer/ZakoInn.git
cd ZakoInn
```

## 2. 安装依赖

安装后端依赖，同时会自动安装前端依赖：

```sh
npm install
```

如果只想先安装后端依赖，不安装前端依赖，可以用：

```sh
npm install --ignore-scripts
```

前端依赖可以之后单独安装：

```sh
cd frontend
npm install
```

## 3. 创建 .env 文件

在项目根目录创建 `.env` 文件，也就是和 `app.js`、`package.json` 同一级的位置。

可以参考 `.env.example`，内容示例：

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=你的MySQL密码
DB_NAME=zakoinn
SESSION_TTL_MS=28800000
```

如果本机 MySQL 密码是 `123456`，可以写：

```env
DB_PASSWORD=123456
```

## 4. 初始化数据库

初始化会删除并重新创建 `zakoinn` 数据库，然后依次导入：

```text
sql/schema.sql
sql/seed.sql
sql/triggers.sql
sql/procedures.sql
```

Windows初始化脚本：

```sh
npm run reset-db
```

macOS初始化脚本：

```sh
npm run reset-db:mac
```

也可以进入 MySQL 后手动执行：

```sql
DROP DATABASE IF EXISTS zakoinn;
CREATE DATABASE zakoinn DEFAULT CHARACTER SET utf8mb4 DEFAULT COLLATE utf8mb4_0900_ai_ci;

source sql/schema.sql;
source sql/seed.sql;
source sql/triggers.sql;
source sql/procedures.sql;
```

## 5. 启动后端

```sh
npm start
```

后端默认地址：

```text
http://localhost:3000
```

Swagger 接口文档：

```text
http://localhost:3000/api-docs
```
测试接口文档需要登录获得token后才可以使用

## 6. 启动前端

另开一个终端：

```sh
npm run dev
```

前端默认地址通常是：

```text
http://localhost:5173
```

## 7. 项目目录说明

```text
bin/www              后端启动文件
app.js               后端主入口，配置路由、中间件和 Swagger
routes/              API 路由，定义接口地址
controllers/         控制器，接收请求并返回响应
services/            业务逻辑层
models/              数据访问层，主要调用 MySQL 存储过程
middleware/          登录校验、输入处理等中间件
sql/                 数据库建表、测试数据、触发器、存储过程脚本
scripts/             数据库初始化脚本
frontend/            React 前端项目
```

## 8. 常用测试流程

1. 执行 `npm run reset-db` 初始化数据库。
2. 执行 `npm start` 启动后端。
3. 浏览器里面打开 `http://localhost:3000/api-docs`。
4. 先调用登录接口获取 token(登录密钥)。
5. 点击 Swagger 右上角 Authorize，输入你获得的token。
6. 测试 `GET /rooms`、`GET /orders`、`GET /dashboard` 等接口。

