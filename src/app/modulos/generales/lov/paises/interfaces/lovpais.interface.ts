export interface FijoLovPaisI {
    registro: RegLovPaisI;
}

export interface RegLovPaisI {
    idreg: number;
    actualizar: boolean;
    mdatos: any;
    esnuevo: boolean;
    pk: string;
    cnacionalidad: string;
    codigosri: number;
    esparaisofiscal: boolean;
    nombre: string;
    optlock: number;
    codigoarea: null;
}