import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn
} from 'typeorm';

import { User } from './user.model.js';
import * as bcrypt from 'bcryptjs';


@Entity('credentials')
export class Credentials {
  @PrimaryGeneratedColumn('increment')
  id!: number;

  @OneToOne(() => User, (user) => user.credentials, {
    onDelete: 'CASCADE',
    nullable: false
  })
  @JoinColumn({ name: 'user_id', referencedColumnName: 'user_id' })
  user!: User;

  @Column('varchar', { 
    length: 255, 
    unique: true,
    nullable: false,
    name: 'email'
  })
  email!: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: false,
    name: 'password'
  })
  password!: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: false,
    name: 'password_hash'
  })
  passwordHash!: string;

  @Column({ 
    type: 'varchar', 
    length: 255, 
    nullable: true,
    name: 'reset_token'
  })
  resetToken?: string;

  @Column({ 
    type: 'timestamp', 
    nullable: true,
    name: 'current_login_time'
  })
  currentLoginTime?: Date;

  @Column({ 
    type: 'timestamp', 
    nullable: true,
    name: 'last_login_time'
  })
  lastLoginTime?: Date;

  @Column({ 
    type: 'boolean', 
    default: false,
    name: 'is_disabled'
  })
  isDisabled: boolean = false;

  @Column({ 
    type: 'varchar', 
    length: 255, 
    nullable: true,
    name: 'verification_token'
  })
  verificationToken?: string;

  @Column({ 
    type: 'boolean', 
    default: true,
    name: 'is_verified'
  })
  isVerified: boolean = true;

  @Column({ 
    type: 'boolean', 
    default: false,
    name: 'is_subscribed'
  })
  isSubscribed: boolean = false;

  @Column({ 
    type: 'boolean', 
    default: false,
    name: 'is_locked'
  })
  isLocked: boolean = false;

  @Column({ 
    type: 'timestamp', 
    nullable: true,
    name: 'last_failed_login_attempt'
  })
  lastFailedLoginAttempt?: Date;

  @Column({ 
    type: 'int', 
    default: 0,
    name: 'failed_login_attempts'
  })
  failedLoginAttempts: number = 0;

  @Column({ 
    type: 'int', 
    default: 0,
    name: 'lockout_duration'
  })
  lockoutDuration: number = 0;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  async validatePassword(password: string): Promise<boolean> {
    // Compare against the hash column, not the legacy plaintext column
    return bcrypt.compare(password, this.passwordHash);
  }
  
  async setPassword(password: string): Promise<void> {
    this.password = ''; // keep legacy column inert
    this.passwordHash = await bcrypt.hash(password, 10);
  }
}
