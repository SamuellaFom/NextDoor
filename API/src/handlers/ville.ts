import { Request, Response } from 'express';
import { Ville } from '../services/db/models/pg/models/ville';
import { AppDataSource } from '../services/db/postgresClient';

export async function getVilles(req: Request, res: Response) {
  try {
    const villeRepository = AppDataSource.getRepository(Ville);

    const globalFilter = req.query.globalFilter as string | undefined;

    let villes;

    if (globalFilter) {
      const searchStart = `${globalFilter}%`;

      villes = await villeRepository
        .createQueryBuilder("ville")
        .where(
          "ville.nom ILIKE :searchStart",
          { searchStart }
        )
        .getMany();
    } else {
      villes = await villeRepository.find();
    }

    if (villes.length === 0) {
      res.status(404).json({ success: false, message: "No villes found" });
      return
    }

    res.status(200).json({ success: true, data: villes });
  } catch (error) {
    if (error instanceof Error) {
      console.error("Error fetching villes:", error.message);
      return
    }

    res.status(500).json({ success: false, message: "Internal server error" });
  }
}