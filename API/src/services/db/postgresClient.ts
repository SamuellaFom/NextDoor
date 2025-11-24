import { DataSource } from "typeorm";
import { configPg } from "../../config/configPg";

const isProduction = process.env.NODE_ENV === "production";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: configPg.dbHost,
  port: 5432,
  username: configPg.dbUser,
  password: configPg.dbPassword,
  database: configPg.dbName,
  logging: isProduction,
  synchronize: true,
  entities: [
    isProduction
      ? "dist/services/db/models/pg/models/*.js"
      : "src/services/db/models/pg/models/*.ts"
  ],
  migrations: [
    isProduction
      ? "dist/services/db/models/pg/migrations/*.js"
      : "src/services/db/models/pg/migrations/*.ts"
  ]
})

