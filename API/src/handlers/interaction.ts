import { InteractionType } from "../services/db/enums";
import { driver } from "../services/db/neo4jClient";
import { User } from "../services/db/models/pg/models/user";
import { In } from "typeorm";
import { AppDataSource } from "../services/db/postgresClient";
import { Record } from "neo4j-driver";

export class InteractionService {
  private static async ensureUserNodeExists(userId: string) {
    const session = driver.session();
    try {
      await session.run(
        `
        MERGE (u:User {id: $userId})
        `,
        { userId }
      );
    } finally {
      await session.close();
    }
  }

  private static async ensureNodeExists(id: string, label: string): Promise<void> {
    const session = driver.session();
    try {
      await session.run(
        `MERGE (n:${label} {id: $id})`,
        { id }
      );
    } finally {
      await session.close();
    }
  }

  static async createInteraction(fromUserId: string, toEntityId: string, type: InteractionType, targetLabel: string): Promise<void> {
    if (!Object.values(InteractionType).includes(type)) {
      throw new Error(`Invalid Interaction Type: ${type}`);
    }

    const session = driver.session();
    try {
      await this.ensureUserNodeExists(fromUserId);
      await this.ensureNodeExists(toEntityId, targetLabel)

      await session.run(
        `
      MATCH (a:User {id: $fromUserId})
      MATCH (b:${targetLabel} {id: $toEntityId})
      MERGE (a)-[r:${type}]->(b)
      ON CREATE SET r.date = datetime(), r.weight = 1
      ON MATCH SET r.date = datetime(), r.weight = coalesce(r.weight, 1) + 1
      `,
        { fromUserId, toEntityId }
      );
    } finally {
      await session.close();
    }
  }

  static async getUserInteractions(userId: string): Promise<{ type: string; targetUserId: string; date: any; details: any }[]> {
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (a:User {id: $userId})-[r]->(b:User)
        RETURN type(r) AS interaction, b.id AS targetUserId, r.date AS date, properties(r) AS details
        ORDER BY r.date DESC
        `,
        { userId }
      );

      return result.records.map((record: Record) => ({
        type: record.get("interaction"),
        targetUserId: record.get("targetUserId"),
        date: record.get("date"),
        details: record.get("details")
      }));
    } finally {
      await session.close();
    }
  }

  static async getGlobalSuggestions(userId: string) {
    const session = driver.session();

    try {
      const query = `
      MATCH (me:User {id: $userId})-[r1]-(pivot:User)-[r2]-(suggested:User)
      WHERE me <> suggested
        AND NOT (me)-[]-(suggested)
        AND all(type IN [type(r1), type(r2)] 
          WHERE type IN ["MESSAGE_PRIVATE", "PARTICIPATE_EVENT", "CHAT_EVENT", "SERVICE_TRANSACTION", "TROC_TRANSACTION"]
        )
      RETURN suggested.id AS id, COUNT(*) AS score
      ORDER BY score DESC
      LIMIT 10
    `;

      const result = await session.run(query, { userId });

      const ids = result.records.map((record: Record) => record.get("id"));
      if (ids.length === 0) return [];

      const userRepository = AppDataSource.getRepository(User);
      const users = await userRepository.findBy({ id: In(ids) });

      return users.map(u => ({
        id: u.id,
        nom: u.nom,
        prenom: u.prenom,
        avatar: u.avatar
      }));
    } finally {
      await session.close();
    }
  }


  static async deleteInteraction(fromUserId: string, toUserId: string, type: InteractionType): Promise<void> {
    if (!Object.values(InteractionType).includes(type)) {
      throw new Error(`Invalid interaction type: ${type}`);
    }

    const session = driver.session();
    try {
      const query = `
        MATCH (a:User {id: $fromUserId})-[r:${type}]->(b:User {id: $toUserId})
        DELETE r
      `;
      await session.run(query, { fromUserId, toUserId });
    } finally {
      await session.close();
    }
  }

  static async getInteractionStats(fromUserId: string): Promise<{ type: string; count: number }[]> {
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (a:User {id: $fromUserId})-[r]->(b:User)
        RETURN type(r) AS interactionType, COUNT(r) AS count
        `,
        { fromUserId }
      );

      return result.records.map((record: Record) => ({
        type: record.get("interactionType"),
        count: record.get("count").toInt()
      }));
    } finally {
      await session.close();
    }
  }
}