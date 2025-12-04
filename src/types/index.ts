// src/types/index.ts

export type UserRole = 'admin' | 'docente' | 'estudiante' | null;

export type User = {
  id: string;
  nombre: string;
  email: string;
  role: UserRole;
};

/* --------------------------- AUTH --------------------------- */
export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
};

/* --------------------------- ADMIN -------------------------- */
export type AdminStackParamList = {
  InicioAdmin: undefined;
  CrearUsuario: undefined;
  PerfilAdmin: undefined;
};

/* -------------------------- DOCENTE ------------------------- */
export type DocenteStackParamList = {
  InicioDocente: undefined;
  TareasDocente: undefined;
  CasosDocente: undefined;
  PerfilDocente: undefined;
  CalificarTarea: { id: string } | undefined;
};

/* ------------------------- ESTUDIANTE ----------------------- */
export type EstudianteStackParamList = {
  Home: undefined;
  Tramites: undefined;
  Simulador: undefined;
  Calendario: undefined;
  Perfil: undefined;
  EditProfile: undefined;
  Manual: undefined;
};
