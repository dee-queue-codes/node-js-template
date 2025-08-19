
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('groups')
export class Group {
  @PrimaryGeneratedColumn('uuid', { name: 'group_id' })
  groupId!: string;

  @Column({
    type: 'varchar',
    length: 80,
    nullable: false,
    name: 'name'
  })
  name!: string;

  @Column({
    type: 'text',
    nullable: true,
    name: 'description'
  })
  description?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
