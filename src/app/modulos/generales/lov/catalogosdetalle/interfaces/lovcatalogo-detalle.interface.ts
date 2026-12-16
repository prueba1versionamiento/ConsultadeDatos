export interface FijoLovCatDetalleI {
    registro: RegCatDetalleI;
}

export interface RegCatDetalleI {
    idreg: number;
    actualizar: boolean;
    mdatos: Mdatos;
    esnuevo: boolean;
    rclasep: null;
    rcampop: null;
    rcampoh: null;
    pk: PkCatDetalleI;
    optlock: number;
    nombre: string;
    clegal: null;
    activo: boolean;
}

export interface Mdatos {
    ncatalogopadre: string;
}

export interface PkCatDetalleI {
    ccatalogo: number;
    cdetalle: string;
}