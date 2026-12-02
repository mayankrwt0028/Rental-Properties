import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { Pool } from 'pg';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
  contract,
  url: process.env['DATABASE_URL']!,
});

export const pool = new Pool({
  connectionString: process.env['DATABASE_URL']!,
});