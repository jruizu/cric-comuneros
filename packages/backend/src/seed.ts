import 'reflect-metadata';
import bcrypt from 'bcryptjs';
import { AppDataSource } from './config/database';
import { User, Role } from './entities/User';
import { Territory } from './entities/Territory';
import { Comunero, DocumentType, Sex } from './entities/Comunero';

async function seed() {
  await AppDataSource.initialize();

  const userRepo = AppDataSource.getRepository(User);
  const territoryRepo = AppDataSource.getRepository(Territory);
  const comuneroRepo = AppDataSource.getRepository(Comunero);

  const adminExists = await userRepo.findOne({ where: { email: 'admin@cric.org' } });
  if (!adminExists) {
    const admin = userRepo.create({
      email: 'admin@cric.org',
      password: await bcrypt.hash('Admin123!', 10),
      fullName: 'Administrador CRIC',
      role: Role.ADMIN,
    });
    await userRepo.save(admin);
    console.log('Admin created: admin@cric.org / Admin123!');
  }

  const operatorExists = await userRepo.findOne({ where: { email: 'operador@cric.org' } });
  if (!operatorExists) {
    const operator = userRepo.create({
      email: 'operador@cric.org',
      password: await bcrypt.hash('Operador123!', 10),
      fullName: 'Operador CRIC',
      role: Role.OPERATOR,
    });
    await userRepo.save(operator);
    console.log('Operator created: operador@cric.org / Operador123!');
  }

  const territories = [
    { name: 'RESGUARDO INDIGENA DE JAMBALO', description: 'Municipio de Jambalo, pueblo Nasa, zona norte del Cauca' },
    { name: 'RESGUARDO INDIGENA DE FRONTINO', description: 'Pueblo Yanacona, zona macizo colombiano' },
    { name: 'RESGUARDO INDIGENA DE TORIBIO', description: 'Municipio de Toribio, pueblo Nasa, zona norte del Cauca' },
    { name: 'RESGUARDO POLINDARA', description: 'Municipio de Totoro, pueblo Polindara' },
    { name: 'LA NUEVA ESPERANZA', description: 'Pueblo Yanacona, zona sur del Cauca' },
    { name: 'RESGUARDO INDIGENA DE TACUEYO', description: 'Municipio de Toribio, pueblo Nasa, zona norte del Cauca' },
    { name: 'RESGUARDO INDIGENA DE CALDONO', description: 'Municipio de Caldono, pueblo Nasa' },
    { name: 'RESGUARDO INDIGENA DE PITAYO', description: 'Municipio de Silvia, pueblo Nasa' },
    { name: 'RESGUARDO INDIGENA DE GUAMBIA', description: 'Municipio de Silvia, pueblo Misak' },
    { name: 'RESGUARDO INDIGENA DE COCONUCO', description: 'Municipio de Purace, pueblo Coconuco' },
  ];

  const savedTerritories: Territory[] = [];
  for (const t of territories) {
    const exists = await territoryRepo.findOne({ where: { name: t.name } });
    if (!exists) {
      const territory = territoryRepo.create(t);
      savedTerritories.push(await territoryRepo.save(territory));
      console.log(`Territory created: ${t.name}`);
    } else {
      savedTerritories.push(exists);
    }
  }

  const comuneros = [
    { documentType: DocumentType.CEDULA_CIUDADANIA, documentNumber: '1063174402', firstName: 'JOSE', secondName: 'ROBERTO', firstLastName: 'RUIZ', secondLastName: 'URANGO', birthDate: '1995-03-15', sex: Sex.MASCULINO, phone: '3138921958', isActive: true, territoryId: savedTerritories[0]?.id },
    { documentType: DocumentType.CEDULA_CIUDADANIA, documentNumber: '34587687', firstName: 'FABIAN', firstLastName: 'GOMEZ', birthDate: '2001-06-09', sex: Sex.MASCULINO, isActive: true, territoryId: savedTerritories[0]?.id },
    { documentType: DocumentType.CEDULA_CIUDADANIA, documentNumber: '24354567', firstName: 'CARLOS', firstLastName: 'JARAMILLO', birthDate: '1990-06-02', sex: Sex.MASCULINO, isActive: true, territoryId: savedTerritories[1]?.id },
    { documentType: DocumentType.CEDULA_CIUDADANIA, documentNumber: '9465651', firstName: 'HENRY', firstLastName: 'HERNANDEZ', secondLastName: 'ACUNA', birthDate: '1983-03-02', sex: Sex.MASCULINO, isActive: true, territoryId: savedTerritories[1]?.id },
    { documentType: DocumentType.CEDULA_CIUDADANIA, documentNumber: '45654646', firstName: 'ALEJANDRA', firstLastName: 'PEREZ', secondLastName: 'CASTRO', birthDate: '1990-07-10', sex: Sex.FEMENINO, isActive: true, territoryId: savedTerritories[1]?.id },
    { documentType: DocumentType.TARJETA_IDENTIDAD, documentNumber: '1062780514', firstName: 'MARIA', secondName: 'ELENA', firstLastName: 'ULCUE', secondLastName: 'CAMPO', birthDate: '2010-08-20', sex: Sex.FEMENINO, phone: '3001234567', isActive: true, territoryId: savedTerritories[2]?.id },
    { documentType: DocumentType.CEDULA_CIUDADANIA, documentNumber: '87654321', firstName: 'ANA', firstLastName: 'RIVERA', secondLastName: 'QUINA', birthDate: '1985-12-01', sex: Sex.FEMENINO, isActive: false, territoryId: savedTerritories[2]?.id },
    { documentType: DocumentType.CEDULA_CIUDADANIA, documentNumber: '4787277', firstName: 'OMAR', secondName: 'ANDRES', firstLastName: 'QUILINDO', secondLastName: 'QUILINDO', birthDate: '1978-04-22', sex: Sex.MASCULINO, isActive: true, territoryId: savedTerritories[3]?.id },
    { documentType: DocumentType.CEDULA_CIUDADANIA, documentNumber: '25247802', firstName: 'CARMELINA', firstLastName: 'TOMBE', secondLastName: 'RIVERA', birthDate: '1965-09-14', sex: Sex.FEMENINO, isActive: true, territoryId: savedTerritories[4]?.id },
    { documentType: DocumentType.CEDULA_CIUDADANIA, documentNumber: '34765890', firstName: 'JOAQUIN', secondName: 'TERCERO', firstLastName: 'MORZALLE', secondLastName: 'ENIX', birthDate: '1972-11-08', sex: Sex.MASCULINO, isActive: true, territoryId: savedTerritories[5]?.id },
    { documentType: DocumentType.CEDULA_CIUDADANIA, documentNumber: '345765', firstName: 'EGNA', secondName: 'MAGALI', firstLastName: 'RIVERA', secondLastName: 'QUINA', birthDate: '1988-05-17', sex: Sex.FEMENINO, isActive: true, territoryId: savedTerritories[0]?.id },
    { documentType: DocumentType.REGISTRO_CIVIL, documentNumber: '23533546346', firstName: 'JORGE', firstLastName: 'HERNANDEZ', secondLastName: 'PEREZ', birthDate: '2018-06-05', sex: Sex.MASCULINO, isActive: true, territoryId: savedTerritories[1]?.id },
    { documentType: DocumentType.CEDULA_CIUDADANIA, documentNumber: '1067654321', firstName: 'YONI', firstLastName: 'ARIAS', secondLastName: 'PENA', birthDate: '1999-02-28', sex: Sex.MASCULINO, isActive: true, territoryId: savedTerritories[6]?.id },
    { documentType: DocumentType.CEDULA_CIUDADANIA, documentNumber: '2114235', firstName: 'MARIA', firstLastName: 'CHIRIMIA', birthDate: '1970-07-03', sex: Sex.FEMENINO, isActive: true, territoryId: savedTerritories[7]?.id },
    { documentType: DocumentType.CEDULA_CIUDADANIA, documentNumber: '85564568', firstName: 'DANIEL', firstLastName: 'ARIAS', birthDate: '1992-01-15', sex: Sex.MASCULINO, isActive: false, territoryId: savedTerritories[8]?.id },
  ];

  for (const c of comuneros) {
    if (!c.territoryId) continue;
    const exists = await comuneroRepo.findOne({ where: { documentNumber: c.documentNumber } });
    if (!exists) {
      const comunero = comuneroRepo.create(c);
      await comuneroRepo.save(comunero);
      console.log(`Comunero created: ${c.firstName} ${c.firstLastName}`);
    }
  }

  console.log('Seed completed');
  await AppDataSource.destroy();
  process.exit(0);
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
