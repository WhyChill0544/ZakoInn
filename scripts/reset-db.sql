DROP DATABASE IF EXISTS zakoinn;
CREATE DATABASE zakoinn DEFAULT CHARACTER SET utf8mb4 DEFAULT COLLATE utf8mb4_0900_ai_ci;

source sql/schema.sql;
source sql/seed.sql;
source sql/triggers.sql;
source sql/procedures.sql;
