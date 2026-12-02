#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/149c2ba89f423c164d2f76f6c3f2060decef968b8b365c57ce07db505b249b65/contract';
import endContract from '../../snapshots/149c2ba89f423c164d2f76f6c3f2060decef968b8b365c57ce07db505b249b65/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/25e4d2260e768241a8251c4e921164478a566c7727807ddb60902a40ff4e4fb1/contract';
import startContract from '../../snapshots/25e4d2260e768241a8251c4e921164478a566c7727807ddb60902a40ff4e4fb1/contract.json' with { type: 'json' };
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
      this.dropConstraint({
        schema: 'public',
        table: 'tenant_inquiries',
        constraint: 'tenant_inquiries_propertyId_fkey',
        kind: 'foreignKey',
      }),
      this.createTable({
        schema: 'public',
        table: 'bookings',
        columns: [
          col('amount', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('propertyId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('PENDING'),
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
            'bookings_status_check_647f5b5d',
            sql`"status" IN ('PENDING', 'CONFIRMED', 'CANCELLED')`,
          ),
        ],
      }),
      this.createIndex({
        schema: 'public',
        table: 'bookings',
        index: 'bookings_propertyId_idx_4bcae41c',
        columns: ['propertyId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'bookings',
        index: 'bookings_tenantId_idx_c93ed4f1',
        columns: ['tenantId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'bookings',
        foreignKey: {
          name: 'bookings_propertyId_fkey',
          columns: ['propertyId'],
          references: { schema: 'public', table: 'properties', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'bookings',
        foreignKey: {
          name: 'bookings_tenantId_fkey',
          columns: ['tenantId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'tenant_inquiries',
        foreignKey: {
          name: 'tenant_inquiries_propertyId_fkey',
          columns: ['propertyId'],
          references: { schema: 'public', table: 'properties', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
