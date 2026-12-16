export interface CatalogoNivel {
    idreg: null;
    actualizar: boolean;
    mdatos: Mdatos;
    esnuevo: boolean;
    pk: string;
    ccatalogopadre: string;
    optlock: number;
    nombre: string;
    factor: null;
    vidautil: null;
    orden: number;
    lhijo?: any;
}

export interface Mdatos {
    codigo: null | string;
    cpadre: null | string;
    orden: number | null;
    nombre: null | string;
    tienehijo?: number
}