import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
  OneToOne,
  JoinColumn,
  BeforeInsert,
  BeforeUpdate
} from 'typeorm';

import { Role } from './role.model.js';
import { Permission } from './permission.model.js';
import { Credentials } from './credentials.model.js';
import * as bcrypt from 'bcryptjs';

export enum AccountType {
  Individual = 'Individual',
  Company_Institution = 'Company_Institution',
  Business = 'Business'
}

export enum IdType {
  Ghana_Card = 'Ghana_Card',
  Passport = 'Passport',
  DriverLicense = 'DriverLicense',
  NationalId = 'NationalId'
}

@Entity('users')
export class User {
  @Column({ type: 'varchar', nullable: true, name: 'reset_token' })
  resetToken?: string;

  @Column({ type: 'timestamp', nullable: true, name: 'reset_token_expires' })
  resetTokenExpires?: Date;
  @PrimaryColumn({ type: 'varchar' })
  user_id!: string;

  @Column({ 
    type: 'varchar', 
    length: 255, 
    unique: true,
    nullable: false
  })
  email!: string;

  @Column({ 
    type: 'varchar', 
    length: 100, 
    nullable: true,
    name: 'first_name'
  })
  firstName?: string;

  @Column({ 
    type: 'varchar', 
    length: 100, 
    nullable: true,
    name: 'middle_name'
  })
  middleName?: string;

  @Column({ 
    type: 'varchar', 
    length: 255, 
    nullable: true,
    name: 'password'
  })
  password?: string;

  @Column({ 
    type: 'varchar', 
    length: 100, 
    nullable: true,
    name: 'last_name'
  })
  lastName?: string;

  @Column({ 
    type: 'varchar', 
    length: 50, 
    nullable: true,
    name: 'phone_number'
  })
  phoneNumber?: string;

  @Column({ 
    type: 'varchar', 
    length: 50, 
    nullable: true,
    name: 'mobile_number'
  })
  mobileNumber?: string;

  @Column({ 
    type: 'varchar', 
    length: 255, 
    nullable: true,
    name: 'profile_img'
  })
  profileImg?: string;

  @Column({ 
    type: 'varchar', 
    length: 50, 
    nullable: true,
    name: 'house_number'
  })
  houseNumber?: string;

  @Column({ 
    type: 'varchar', 
    length: 50, 
    nullable: true,
    name: 'street_name'
  })
  streetName?: string;

  @Column({ 
    type: 'varchar', 
    length: 50, 
    nullable: true,
    name: 'neighborhood_name'
  })
  neighborhoodName?: string;

  @Column({ 
    type: 'varchar', 
    length: 50, 
    nullable: true,
    name: 'city'
  })
  city?: string;

  @Column({ 
    type: 'varchar', 
    length: 50, 
    nullable: true,
    name: 'gps_address'
  })
  gpsAddress?: string;

  @Column({ 
    type: 'varchar', 
    length: 50, 
    nullable: true,
    name: 'postal_address'
  })
  postalAddress?: string;

  @Column({ 
    type: 'varchar', 
    length: 50, 
    nullable: true,
    name: 'country'
  })
  country?: string;

  @Column({ 
    type: 'enum', 
    enum: AccountType,
    name: 'account_type'
  })
  accountType: AccountType = AccountType.Individual;

  @Column({ 
    type: 'enum', 
    enum: IdType,
    name: 'id_type'
  })
  idType: IdType = IdType.Ghana_Card;

  @Column({ 
    type: 'varchar', 
    length: 50, 
    nullable: true,
    name: 'id_number'
  })
  idNumber?: string;

  @Column({ 
    type: 'varchar', 
    length: 255, 
    nullable: true,
    name: 'id_document'
  })
  idDocument?: string;

  @Column({ 
    type: 'varchar', 
    length: 50, 
    nullable: true,
    name: 'contact_person_first_name'
  })
  contactPersonFirstName?: string;

  @Column({ 
    type: 'varchar', 
    length: 50, 
    nullable: true,
    name: 'contact_person_last_name'
  })
  contactPersonLastName?: string;

  @Column({ 
    type: 'varchar', 
    length: 50, 
    nullable: true,
    name: 'contact_person_phone_number'
  })
  contactPersonPhoneNumber?: string;

  @Column({ 
    type: 'integer', 
    default: 0,
    name: 'jobs_created'
  })
  jobsCreated: number = 0;

  @ManyToMany(() => Role, role => role.users, {
    eager: true,
    cascade: true,
    onDelete: 'CASCADE'
  })
  @JoinTable({
    name: 'user_roles',
    joinColumn: { name: 'user_id', referencedColumnName: 'user_id' },
    inverseJoinColumn: { name: 'role_name', referencedColumnName: 'name' }
  })
  roles?: Role[];

  @OneToOne(() => Credentials, (credentials) => credentials.user, {
    cascade: true,
    onDelete: 'CASCADE',
    eager: true,
    nullable: true
  })
  credentials?: Credentials;

  // Helper method to hash password
  static async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 10);
  }

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @Column({ 
    type: 'timestamp', 
    nullable: true,
    name: 'last_login'
  })
  lastLogin?: Date;

  // Derived full name
  get fullName(): string {
    return [this.firstName, this.lastName].filter(Boolean).join(' ').trim();
  }

  // Check if user has a specific role
  hasRole(roleName: string): boolean {
    return this.roles?.some(role => role.name === roleName) || false;
  }

  // Check if user has a specific permission
  async hasPermission(permissionName: string): Promise<boolean> {
    if (!this.roles) return false;
    
    for (const role of this.roles) {
      if (role.permissions?.some(p => p.name === permissionName)) {
        return true;
      }
    }
    return false;
  }
}
