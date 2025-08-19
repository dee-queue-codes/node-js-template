
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('activity_log')
export class ActivityLog {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  id!: string;

  @Column({
    type: 'uuid',
    nullable: true,
    name: 'loggable_id'
  })
  loggableId?: string;

  @Column({
    type: 'varchar',
    nullable: true,
    name: 'loggable_type'
  })
  loggableType?: string;

  @Column({
    type: 'varchar',
    nullable: true,
    name: 'action'
  })
  action?: string;

  @Column({
    type: 'varchar',
    nullable: true,
    name: 'message'
  })
  message?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
