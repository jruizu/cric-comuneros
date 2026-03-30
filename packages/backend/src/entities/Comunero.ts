import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Territory } from './Territory';

export enum DocumentType {
  CEDULA_CIUDADANIA = 'CEDULA CIUDADANIA',
  TARJETA_IDENTIDAD = 'TARJETA IDENTIDAD',
  REGISTRO_CIVIL = 'REGISTRO CIVIL',
  CEDULA_EXTRANJERIA = 'CEDULA EXTRANJERIA',
  PASAPORTE = 'PASAPORTE',
}

export enum Sex {
  MASCULINO = 'MASCULINO',
  FEMENINO = 'FEMENINO',
}

@Entity('comuneros')
export class Comunero {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'enum', enum: DocumentType })
  documentType!: DocumentType;

  @Column({ type: 'varchar', unique: true })
  documentNumber!: string;

  @Column({ type: 'varchar' })
  firstName!: string;

  @Column({ type: 'varchar', default: '' })
  secondName!: string;

  @Column({ type: 'varchar' })
  firstLastName!: string;

  @Column({ type: 'varchar', default: '' })
  secondLastName!: string;

  @Column({ type: 'date' })
  birthDate!: Date;

  @Column({ type: 'enum', enum: Sex })
  sex!: Sex;

  @Column({ type: 'varchar', default: '' })
  phone!: string;

  @Column({ type: 'varchar', default: '' })
  email!: string;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'uuid' })
  territoryId!: string;

  @ManyToOne(() => Territory, (territory) => territory.comuneros)
  @JoinColumn({ name: 'territoryId' })
  territory!: Territory;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt!: Date;

  get fullName(): string {
    return [this.firstName, this.secondName, this.firstLastName, this.secondLastName]
      .filter(Boolean)
      .join(' ');
  }

  get age(): number {
    const today = new Date();
    const birth = new Date(this.birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }
}
