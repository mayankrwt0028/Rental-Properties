#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/25e4d2260e768241a8251c4e921164478a566c7727807ddb60902a40ff4e4fb1/contract';
import endContract from '../../snapshots/25e4d2260e768241a8251c4e921164478a566c7727807ddb60902a40ff4e4fb1/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/490cb8c89a335a6b6265ea5650de832c3e1f3a1c41558dc8378b2832d65aeedd/contract';
import startContract from '../../snapshots/490cb8c89a335a6b6265ea5650de832c3e1f3a1c41558dc8378b2832d65aeedd/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropTable({ schema: 'public', table: 'payments' }),
      this.dropCheckConstraint({
        schema: 'public',
        table: 'properties',
        constraint: 'properties_status_check_0eecdd15',
      }),
      this.dropTable({ schema: 'public', table: 'rentals' }),
      this.dropTable({ schema: 'public', table: 'tenants' }),
      this.createTable({
        schema: 'public',
        table: 'tenant_inquiries',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('message', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('propertyId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('NEW'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('tenantId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'tenant_inquiries_status_check_1d68aca7',
            sql`"status" IN ('NEW', 'CONTACTED', 'CLOSED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'users',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('passwordHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('role', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('users_role_check_a08ebcba', sql`"role" IN ('PROPERTY_OWNER', 'TENANT')`),
        ],
      }),
      this.addColumn({
        schema: 'public',
        table: 'properties',
        column: col('cloudinaryPublicId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'properties',
        column: col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'properties',
        column: col('imageUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addRequiredColumnToEmptyTable({
        schema: 'public',
        table: 'properties',
        column: 'ownerId',
        type: 'uuid',
      }),
      this.removeStoredValue({
        schema: 'public',
        table: 'properties',
        column: 'status',
        value: 'OCCUPIED',
        codecRef: { codecId: 'pg/text@1' },
        enumValue: { namespaceId: 'public', enum: 'PropertyStatus', member: 'Occupied' },
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'properties',
        constraint: 'properties_status_check_149bee0b',
        expression: sql`"status" IN ('AVAILABLE', 'RENTED', 'INACTIVE')`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_email_key',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'properties',
        index: 'properties_ownerId_idx_e2d0c1ef',
        columns: ['ownerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'tenant_inquiries',
        index: 'tenant_inquiries_propertyId_idx_4bcae41c',
        columns: ['propertyId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'tenant_inquiries',
        index: 'tenant_inquiries_tenantId_idx_c93ed4f1',
        columns: ['tenantId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'tenant_inquiries',
        foreignKey: {
          name: 'tenant_inquiries_propertyId_fkey',
          columns: ['propertyId'],
          references: { schema: 'public', table: 'properties', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'tenant_inquiries',
        foreignKey: {
          name: 'tenant_inquiries_tenantId_fkey',
          columns: ['tenantId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'properties',
        foreignKey: {
          name: 'properties_ownerId_fkey',
          columns: ['ownerId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
