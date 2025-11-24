import neo4j from 'neo4j-driver';
import { configNeo } from "../../config/configNeo";

const driver = neo4j.driver(
  configNeo.dbUri,
  neo4j.auth.basic(configNeo.dbUser, configNeo.dbPassword)
);

const dbNeo4j = driver.session();

export { dbNeo4j, driver };
