import swaggerJSDoc from 'swagger-jsdoc';
import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";
const PORT = process.env.PORT || 3000;
const API_PREFIX = process.env.API_PREFIX || '';
const DOMAIN = process.env.DOMAIN|| '';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    version: 'v1.0.0',
    title: 'Nos chers voisins API',
  },
  servers: [
    {
      url: `${DOMAIN}/${API_PREFIX}`,
      description: isProduction ? 'Production' : 'Développement local',
    },
  ],
};

const options = {
  swaggerDefinition,
  apis: isProduction
    ? ['./dist/handlers/*.js', './dist/main.js']
    : ['./src/handlers/*.ts', './src/main.ts'],
};


export const swaggerSpec = swaggerJSDoc(options);
