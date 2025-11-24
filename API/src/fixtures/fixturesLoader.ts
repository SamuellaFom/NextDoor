import { AppDataSource } from "../services/db/postgresClient";
import { Role } from "../services/db/models/pg/models/role";
import { Ville } from "../services/db/models/pg/models/ville";
import { roleFixture } from "./role-fixture";
import { CategoryEvent } from "../services/db/models/pg/models/categoryEvent";
import { categoryEventFixtures } from "./category-fixture";
import { CategoryService } from "../services/db/models/pg/models/categoryService";
import { categoryServicesFixtures } from "./category-fixture";
import * as path from "path";
import * as XLSX from "xlsx";
import { Quartier } from "../services/db/models/pg/models/quatier";

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u00A0|\u200B/g, " ")
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9' -]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export async function loadFixtures() {
  const roleRepo = AppDataSource.getRepository(Role);
  const villeRepo = AppDataSource.getRepository(Ville);
  const categoryEventRepo = AppDataSource.getRepository(CategoryEvent);
  const categoryServiceRepo = AppDataSource.getRepository(CategoryService);
  const quartierRepo = AppDataSource.getRepository(Quartier);

  for (const roleData of roleFixture) {
    const role = roleRepo.create(roleData);
    await roleRepo.save(role);
  }

  for (const eventData of categoryEventFixtures) {
    const event = categoryEventRepo.create(eventData);
    await categoryEventRepo.save(event);
  }

  for (const serviceData of categoryServicesFixtures) {
    const service = categoryServiceRepo.create(serviceData);
    await categoryServiceRepo.save(service);
  }

  const villesExistantes = await villeRepo.find();
  const quartiersExistants = await quartierRepo.find({ relations: ["ville"] });

  const villesCache = new Map<string, Ville>();
  const quartiersCache = new Map<number, Set<string>>();

  villesExistantes.forEach(v => {
    villesCache.set(normalize(v.nom), v);
  });

  quartiersExistants.forEach(q => {
    const villeId = q.ville.id;
    const normNom = normalize(q.nom);
    if (!quartiersCache.has(villeId)) quartiersCache.set(villeId, new Set());
    quartiersCache.get(villeId)!.add(normNom);
  });

  const filePath = path.join(__dirname, "quartiers.xlsx");
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const data = XLSX.utils.sheet_to_json<{ ville: string; quartier: string }>(
    workbook.Sheets[sheetName],
    { defval: "" }
  );

  for (const row of data) {
    const rawVille = row.ville;
    const rawQuartiers = row.quartier;

    if (!rawVille || !rawQuartiers) continue;

    const villeName = normalize(rawVille);
    let ville = villesCache.get(villeName);

    if (!ville) {
      ville = villeRepo.create({ nom: villeName });
      await villeRepo.save(ville);
      villesCache.set(villeName, ville);
      quartiersCache.set(ville.id, new Set());
    }

    const quartiersList = rawQuartiers
      .split(";")
      .map(q => normalize(q))
      .filter(q => q.length > 0);

    const quartiersSet = quartiersCache.get(ville.id)!;

    for (const quartierName of quartiersList) {
      if (!quartiersSet.has(quartierName)) {
        const quartier = quartierRepo.create({ nom: quartierName, ville });
        await quartierRepo.save(quartier);
        quartiersSet.add(quartierName);
      } else {
        console.log(`Quartier déjà existant : ${quartierName} (${villeName})`);
      }
    }
  }

}