const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Zako Inn 宾馆管理系统 API',
      version: '1.0.0',
      description: '用于宾馆后台管理、预订、入住、账单和支付等业务的 RESTful API 文档。',
      contact: {
        name: 'Lundoer',
        email: 'Lundoer@qq.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: '本地开发'
      },
      {
        url: 'http://inn.lundoer.cn',
        description: '线上服务'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'session-token'
        }
      }
    }
  },
  apis: ['./routes/*.js', './models/*.js']
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
