import express from "express";
import cookieParser from 'cookie-parser';
import cors from "cors";
import morgan from 'morgan';
import { createServer } from "http";
import { Server } from "socket.io";
import { AppDataSource } from "./services/db/postgresClient";
import { routerAuth } from "./routes/auth-route";
import { routerUser } from "./routes/user-route";
import { routerEvent } from "./routes/event-route";
import { routerMessage } from "./routes/message-route";
import { routerGroup } from "./routes/groupChat-route";
import { routerModeration } from "./routes/moderation-route";
import { routerQuatier } from "./routes/quartier-route";
import { routerCategory } from "./routes/category-route";
import { routerAdmin } from "./routes/admin-route";
import { routerVille } from "./routes/ville-route";
import { routerTroc } from "./routes/troc-route";
import { routerService } from "./routes/service-route";
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './swagger';
import { authenticateSocketJWT } from "./middlewares/authenticateJWT";
import { setUserOffline, setUserOnline } from "./handlers/user";
import { routerJournal } from "./routes/journal-route";
import { connectDatabase } from "./services/db/mongoClient";
import {routerSuggestion} from "./routes/suggestion-route";

export const onlineUsers = new Map<string, string>();

export let io: Server;

const app = async () => {
  const app = express();
  const port = process.env.PORT || 3000;

  const httpServer = createServer(app);
  io = new Server(httpServer, {
    path: "/socket.io",
    cors: {
      origin: process.env.CORSURL,
      credentials: true,
    },
  });

  io.use(authenticateSocketJWT);

  io.on("connection", (socket) => {
    const userId = socket.data.user?.userId;

    if (!userId) {
      console.warn("Connexion refusée : utilisateur non identifié.");
      socket.disconnect();
      return;
    }

    socket.join(userId);
    void setUserOnline(userId);

    socket.on("join-group-rooms", (groupIds: string[]) => {
      if (!Array.isArray(groupIds)) return;

      groupIds.forEach((groupId) => {
        socket.join(groupId);
      });
    });

    socket.on("send-private-message", (data) => {
      const targetUserId = data.recuPar?.id;
      if (!targetUserId) return;

      io.to(targetUserId).emit("receive-private-message", data);
    });

    socket.on("send-group-message", (data) => {
      const groupId = data.groupChat?.id;
      if (!groupId) return;

      io.to(groupId).emit("receive-group-message", data);
    });

    socket.on("disconnect", () => {
      void setUserOffline(userId);
    });
  });


  try {
    await AppDataSource.initialize();
    await connectDatabase();

    app.use(express.json());
    app.use(cookieParser());
    app.use(morgan("dev"));
    app.use(
      cors({
        origin: process.env.CORSURL,
        credentials: true,
      })
    );

    const prefix = `/${process.env.API_PREFIX}`;

    app.use(`${prefix}/auth`, routerAuth);
    app.use(`${prefix}/users`, routerUser);
    app.use(`${prefix}/events`, routerEvent);
    app.use(`${prefix}/messages`, routerMessage);
    app.use(`${prefix}/groupchats`, routerGroup);
    app.use(`${prefix}/moderations`, routerModeration);
    app.use(`${prefix}/quartiers`, routerQuatier);
    app.use(`${prefix}/categories`, routerCategory);
    app.use(`${prefix}/villes`, routerVille);
    app.use(`${prefix}/admin`, routerAdmin);
    app.use(`${prefix}/services`, routerService);
    app.use(`${prefix}/trocs`, routerTroc);
    app.use(`${prefix}/journal`, routerJournal);
    app.use(`${prefix}/suggestions`, routerSuggestion);
    app.use(`${prefix}/docs`, swaggerUi.serve, swaggerUi.setup(swaggerSpec));

    httpServer.listen(port, () => {
      console.log(`Serveur lancé : http://localhost:${port}${prefix}/`);
    });

  } catch (error) {
    console.error("Échec de la connexion à la base de données :", error);
    process.exit(1);
  }
};

app();