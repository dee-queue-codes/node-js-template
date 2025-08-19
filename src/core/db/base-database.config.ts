import { DataSourceOptions } from 'typeorm';

export enum DatabaseType {
  MYSQL = 'mysql',
  POSTGRES = 'postgres',
  SQLITE = 'sqlite',
  AURORA = 'aurora-mysql'
}

export interface BaseDatabaseConfig {
  entities: string[];
  synchronize: boolean;
  logging: boolean;
}

export interface MySqlConfig extends BaseDatabaseConfig {
  type: DatabaseType.MYSQL;
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
}

export interface PostgresConfig extends BaseDatabaseConfig {
  type: DatabaseType.POSTGRES;
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
}

export interface SQLiteConfig extends BaseDatabaseConfig {
  type: DatabaseType.SQLITE;
  database: string;
}

export interface AuroraConfig extends BaseDatabaseConfig {
  type: DatabaseType.AURORA;
  region: string;
  secretArn: string;
  resourceArn: string;
  database: string;
}

export type DatabaseConfig = MySqlConfig | PostgresConfig | SQLiteConfig | AuroraConfig;
