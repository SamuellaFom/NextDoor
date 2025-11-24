import { Role } from "../services/db/models/pg/models/role";
import { TypeRole } from "../services/db/enums";

export const roleFixture: Partial<Role>[] = [
  {
    id: 1,
    type: TypeRole.ADMIN,
  },
  {
    id: 2,
    type: TypeRole.UTILISATEUR,
  },

]