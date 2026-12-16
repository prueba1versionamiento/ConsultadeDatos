export interface RegCargoI {
    registro: RegSelectedCargoI;
}

export interface RegSelectedCargoI {
    idreg: number;
    actualizar: boolean;
    mdatos: any;
    esnuevo: boolean;
    pk: PkCargoI;
    optlock: number;
    nombre: string;
}

export interface PkCargoI {
    ccargo: number;
    ccompania: number;
    carea: number;
}