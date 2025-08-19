// src/core/db/migrations/20250810121500-AlignAuthEntities.ts
import {
    MigrationInterface,
    QueryRunner,
    Table,
    TableForeignKey,
    TableIndex,
  } from 'typeorm';
  
  export class AlignAuthEntities20250810121500 implements MigrationInterface {
    public async up(qr: QueryRunner): Promise<void> {
      // ===== USERS =====
      await qr.createTable(new Table({
        name: 'users',
        engine: 'InnoDB',
        columns: [
          { name: 'user_id', type: 'varchar', length: '255', isPrimary: true },
          { name: 'reset_token', type: 'varchar', length: '255', isNullable: true },
          { name: 'reset_token_expires', type: 'timestamp', isNullable: true },
          { name: 'email', type: 'varchar', length: '255', isNullable: false, isUnique: true },
          { name: 'first_name', type: 'varchar', length: '100', isNullable: true },
          { name: 'middle_name', type: 'varchar', length: '100', isNullable: true },
          { name: 'password', type: 'varchar', length: '255', isNullable: true },
          { name: 'last_name', type: 'varchar', length: '100', isNullable: true },
          { name: 'phone_number', type: 'varchar', length: '50', isNullable: true },
          { name: 'mobile_number', type: 'varchar', length: '50', isNullable: true },
          { name: 'profile_img', type: 'varchar', length: '255', isNullable: true },
          { name: 'house_number', type: 'varchar', length: '50', isNullable: true },
          { name: 'street_name', type: 'varchar', length: '50', isNullable: true },
          { name: 'neighborhood_name', type: 'varchar', length: '50', isNullable: true },
          { name: 'city', type: 'varchar', length: '50', isNullable: true },
          { name: 'gps_address', type: 'varchar', length: '50', isNullable: true },
          { name: 'postal_address', type: 'varchar', length: '50', isNullable: true },
          { name: 'country', type: 'varchar', length: '50', isNullable: true },
          { name: 'account_type', type: 'enum', enum: ['Individual','Company_Institution','Business'], default: `'Individual'` },
          { name: 'id_type', type: 'enum', enum: ['Ghana_Card','Passport','DriverLicense','NationalId'], default: `'Ghana_Card'` },
          { name: 'id_number', type: 'varchar', length: '50', isNullable: true },
          { name: 'id_document', type: 'varchar', length: '255', isNullable: true },
          { name: 'contact_person_first_name', type: 'varchar', length: '50', isNullable: true },
          { name: 'contact_person_last_name', type: 'varchar', length: '50', isNullable: true },
          { name: 'contact_person_phone_number', type: 'varchar', length: '50', isNullable: true },
          { name: 'jobs_created', type: 'int', default: 0 },
          { name: 'last_login', type: 'timestamp', isNullable: true },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' },
        ],
      }), true);
  
      // ===== CREDENTIALS =====
      await qr.createTable(new Table({
        name: 'credentials',
        engine: 'InnoDB',
        columns: [
          { name: 'id', type: 'int', isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
          { name: 'user_id', type: 'varchar', length: '255', isNullable: false },
          { name: 'email', type: 'varchar', length: '255', isNullable: false, isUnique: true },
          { name: 'password', type: 'varchar', length: '255', isNullable: false },
          { name: 'password_hash', type: 'varchar', length: '255', isNullable: false },
          { name: 'reset_token', type: 'varchar', length: '255', isNullable: true },
          { name: 'current_login_time', type: 'timestamp', isNullable: true },
          { name: 'last_login_time', type: 'timestamp', isNullable: true },
          { name: 'is_disabled', type: 'boolean', default: false },
          { name: 'verification_token', type: 'varchar', length: '255', isNullable: true },
          { name: 'is_verified', type: 'boolean', default: true },
          { name: 'is_subscribed', type: 'boolean', default: false },
          { name: 'is_locked', type: 'boolean', default: false },
          { name: 'last_failed_login_attempt', type: 'timestamp', isNullable: true },
          { name: 'failed_login_attempts', type: 'int', default: 0 },
          { name: 'lockout_duration', type: 'int', default: 0 },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' },
        ],
      }), true);
  
      await qr.createIndex('credentials', new TableIndex({
        name: 'UQ_credentials_user_id',
        columnNames: ['user_id'],
        isUnique: true,
      }));
  
      await qr.createForeignKey('credentials', new TableForeignKey({
        columnNames: ['user_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['user_id'],
        onDelete: 'CASCADE',
        onUpdate: 'NO ACTION',
      }));
  
      // ===== ROLES (PK = name) =====
      await qr.createTable(new Table({
        name: 'roles',
        engine: 'InnoDB',
        columns: [
          { name: 'name', type: 'varchar', length: '255', isPrimary: true },
          { name: 'description', type: 'text', isNullable: true },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' },
        ],
      }), true);
  
      // ===== PERMISSIONS (PK = id int, name unique) =====
      await qr.createTable(new Table({
        name: 'permissions',
        engine: 'InnoDB',
        columns: [
          { name: 'id', type: 'int', isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
          { name: 'name', type: 'varchar', length: '100', isNullable: false, isUnique: true },
          { name: 'description', type: 'varchar', length: '255', isNullable: true },
          { name: 'resource', type: 'varchar', length: '100', isNullable: true },
          { name: 'action', type: 'varchar', length: '50', isNullable: true },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' },
        ],
      }), true);
  
      // ===== user_roles (user_id + role_name) =====
      await qr.createTable(new Table({
        name: 'user_roles',
        engine: 'InnoDB',
        columns: [
          { name: 'user_id', type: 'varchar', length: '255', isNullable: false },
          { name: 'role_name', type: 'varchar', length: '255', isNullable: false },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
        ],
        uniques: [{ name: 'UQ_user_roles_user_role', columnNames: ['user_id', 'role_name'] }],
      }), true);
  
      await qr.createForeignKeys('user_roles', [
        new TableForeignKey({
          columnNames: ['user_id'],
          referencedTableName: 'users',
          referencedColumnNames: ['user_id'],
          onDelete: 'CASCADE',
        }),
        new TableForeignKey({
          columnNames: ['role_name'],
          referencedTableName: 'roles',
          referencedColumnNames: ['name'],
          onDelete: 'CASCADE',
        }),
      ]);
  
      // ===== role_permissions (role_name + permission_name) =====
      await qr.createTable(new Table({
        name: 'role_permissions',
        engine: 'InnoDB',
        columns: [
          { name: 'role_name', type: 'varchar', length: '255', isNullable: false },
          { name: 'permission_name', type: 'varchar', length: '100', isNullable: false },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
        ],
        uniques: [{ name: 'UQ_role_permissions_role_perm', columnNames: ['role_name', 'permission_name'] }],
      }), true);
  
      await qr.createForeignKeys('role_permissions', [
        new TableForeignKey({
          columnNames: ['role_name'],
          referencedTableName: 'roles',
          referencedColumnNames: ['name'],
          onDelete: 'CASCADE',
        }),
        new TableForeignKey({
          columnNames: ['permission_name'],
          referencedTableName: 'permissions',
          referencedColumnNames: ['name'], // unique in permissions
          onDelete: 'CASCADE',
        }),
      ]);
  
      // ===== activity_log =====
      await qr.createTable(new Table({
        name: 'activity_log',
        engine: 'InnoDB',
        columns: [
          { name: 'id', type: 'char', length: '36', isPrimary: true },
          { name: 'loggable_id', type: 'char', length: '36', isNullable: true },
          { name: 'loggable_type', type: 'varchar', length: '255', isNullable: true },
          { name: 'action', type: 'varchar', length: '255', isNullable: true },
          { name: 'message', type: 'varchar', length: '255', isNullable: true },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
        ],
      }), true);
  
      // ===== groups =====
      await qr.createTable(new Table({
        name: 'groups',
        engine: 'InnoDB',
        columns: [
          { name: 'group_id', type: 'char', length: '36', isPrimary: true },
          { name: 'name', type: 'varchar', length: '80', isNullable: false },
          { name: 'description', type: 'text', isNullable: true },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' },
        ],
      }), true);
  
      // ===== user_groups =====
      await qr.createTable(new Table({
        name: 'user_groups',
        engine: 'InnoDB',
        columns: [
          { name: 'user_group_id', type: 'char', length: '36', isPrimary: true },
          { name: 'group_id', type: 'char', length: '36', isNullable: false },
          { name: 'user_id', type: 'varchar', length: '255', isNullable: false },
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' },
        ],
      }), true);
  
      await qr.createForeignKeys('user_groups', [
        new TableForeignKey({
          columnNames: ['group_id'],
          referencedTableName: 'groups',
          referencedColumnNames: ['group_id'],
          onDelete: 'CASCADE',
        }),
        new TableForeignKey({
          columnNames: ['user_id'],
          referencedTableName: 'users',
          referencedColumnNames: ['user_id'],
          onDelete: 'CASCADE',
        }),
      ]);
  
      // ===== user_group_permission =====
      await qr.createTable(new Table({
        name: 'user_group_permission',
        engine: 'InnoDB',
        columns: [
          { name: 'user_group_permission_id', type: 'char', length: '36', isPrimary: true },
          { name: 'group_id', type: 'char', length: '36', isNullable: false },
          { name: 'permission_id', type: 'int', isNullable: false }, // -> permissions.id
          { name: 'created_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
          { name: 'updated_at', type: 'timestamp', default: 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' },
        ],
      }), true);
  
      await qr.createForeignKeys('user_group_permission', [
        new TableForeignKey({
          columnNames: ['group_id'],
          referencedTableName: 'groups',
          referencedColumnNames: ['group_id'],
          onDelete: 'CASCADE',
        }),
        new TableForeignKey({
          columnNames: ['permission_id'],
          referencedTableName: 'permissions',
          referencedColumnNames: ['id'],
          onDelete: 'CASCADE',
        }),
      ]);
  
      // Optional: if you *do* want utf8mb4/ci everywhere, you can run:
      // await qr.query("ALTER DATABASE CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
      // await qr.query("ALTER TABLE users CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
      // ...repeat for other tables as needed.
    }
  
    public async down(qr: QueryRunner): Promise<void> {
      await qr.dropTable('user_group_permission', true);
      await qr.dropTable('user_groups', true);
      await qr.dropTable('groups', true);
      await qr.dropTable('activity_log', true);
      await qr.dropTable('role_permissions', true);
      await qr.dropTable('user_roles', true);
      await qr.dropTable('permissions', true);
      await qr.dropTable('roles', true);
  
      const cred = await qr.getTable('credentials');
      if (cred) {
        for (const fk of cred.foreignKeys) {
          await qr.dropForeignKey('credentials', fk);
        }
        const uq = cred.indices.find(i => i.name === 'UQ_credentials_user_id');
        if (uq) await qr.dropIndex('credentials', 'UQ_credentials_user_id');
      }
      await qr.dropTable('credentials', true);
  
      await qr.dropTable('users', true);
    }
  }
  