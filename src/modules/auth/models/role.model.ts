import { Entity, Column, PrimaryColumn, ManyToMany, JoinTable, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Permission } from './permission.model.js';
import { User } from './user.model.js';

@Entity('roles')
export class Role {
  @PrimaryColumn('varchar', { length: 255 })
  name!: string;

  @Column('text', { nullable: true })
  description?: string;

  @ManyToMany(() => Permission)
  @JoinTable({
    name: 'role_permissions',
    joinColumn: { name: 'role_name', referencedColumnName: 'name' },
    inverseJoinColumn: { name: 'permission_name', referencedColumnName: 'name' },
  })
  permissions?: Permission[];

  @ManyToMany(() => User, user => user.roles)
  users!: User[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;


}