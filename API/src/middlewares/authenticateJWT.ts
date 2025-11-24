import { Response, Request, NextFunction } from "express";
import { AppDataSource } from "../services/db/postgresClient";
import { Token } from "../services/db/models/pg/models/token";
import { JwtPayload, verify } from "jsonwebtoken";
import dotenv from 'dotenv';
import { TypeRole } from "../services/db/enums";
import { Socket } from "socket.io";

dotenv.config();

interface JwtUserPayload extends JwtPayload {
  userId: string;
}

export async function authenticateJWT(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      res.status(401).json({ success: false, message: "Unauthorized: No token provided" });
      return
    }

    const tokenRepository = AppDataSource.getRepository(Token);

    const tokenFound = await tokenRepository.findOne({ where: { token } });

    if (tokenFound === null) {
      res.status(401).send({ success: false, message: "Access Forbidden" });
      return
    }

    const secret = process.env.SECRET;

    if (!secret) {
      console.error("JWT SECRET is not defined");
      res.status(500).json({ success: false, message: "Internal server error" });
      return
    }

    verify(token, secret, (err: any, user: any) => {
      if (err) {
        res.status(401).send({ success: false, message: "Access Forbidden" });
        return
      }

      res.locals.user = user

      next();
    });

  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export function authorize(roles: TypeRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!roles.includes(res.locals.user.role)) {
      res.status(403).json({ success: false, message: 'Access Forbidden' });
      return;
    }
    next();
  };
}

export function authenticateSocketJWT(socket: Socket, next: (err?: any) => void) {
  try {
    const cookieHeader = socket.handshake.headers.cookie;
    let token: string | undefined = undefined;
    if (cookieHeader) {
      const cookies = cookieHeader.split(';').map(cookie => cookie.trim());
      for (const cookie of cookies) {
        if (cookie.startsWith('accessToken=')) {
          token = cookie.substring('accessToken='.length);
          break;
        }
      }
    }

    if (!token || typeof token !== "string") {
      return next(new Error("Unauthorized: No token provided"));
    }

    const tokenRepository = AppDataSource.getRepository(Token);

    tokenRepository.findOne({ where: { token } })
      .then(tokenFound => {
        if (!tokenFound) {
          return next(new Error("Access Forbidden: Token not found"));
        }

        const secret = process.env.SECRET;
        if (!secret) {
          console.error("JWT SECRET is not defined");
          return next(new Error("Internal server error"));
        }

        verify(token, secret, (err, decoded) => {
          if (err) {
            return next(new Error("Access Forbidden: Invalid token"));
          }

          const user = decoded as JwtUserPayload;

          if (!user.userId) {
            return next(new Error("Access Forbidden: Invalid token payload"));
          }

          socket.data.user = user;

          next();
        });
      })
      .catch(error => {
        console.error(error instanceof Error ? error.message : error);
        next(new Error("Internal server error"));
      });

  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    next(new Error("Internal server error"));
  }
}