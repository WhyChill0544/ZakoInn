# Zako Inn Frontend

这是小型宾馆管理系统的 React19 + TypeScript 前端。

## 运行

```sh
npm install
npm run dev
```

默认访问地址：

```text
http://localhost:5173
```

## 说明

- `src/api.ts` 负责统一调用后端接口，并定义接口数据类型。
- `src/App.tsx` 负责登录、首页布局和数据展示。
- 开发时前端请求 `/api`，由 Vite 代理转发到 `http://localhost:3000`。
