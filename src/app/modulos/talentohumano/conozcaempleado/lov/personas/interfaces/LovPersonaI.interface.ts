export interface PersonaSelectedI {
    ccompania: number;
    csocio: number;
    tipoidentificacion: string;
    identificacion: string;
    fnacimiento: Date;
    tp: string;
    cpersona: number;
    nombre: string;
    idreg: number;
}

export interface RegSelectedLovI {
    registro: PersonaSelectedI
}