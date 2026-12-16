export interface CatalogoDetalle {
    idreg: null;
    actualizar: boolean;
    mdatos: any;
    esnuevo: boolean;
    rclasep: null;
    rcampop: null;
    rcampoh: null;
    pk: CatDetallePk;
    optlock: number;
    nombre: string;
    clegal: null;
    activo: boolean;
}

export interface CatDetallePk {
    ccatalogo: number;
    cdetalle: string;
}