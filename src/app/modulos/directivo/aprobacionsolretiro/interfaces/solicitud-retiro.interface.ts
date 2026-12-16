export interface SolicitudRetiroI {
    idreg: null;
    actualizar: boolean;
    mdatos: MdatosSolicitudRetiroI;
    esnuevo: boolean;
    pk: number;
    comentario: null;
    ctiporetiroccatalogo: number;
    ctiporetirocdetalle: string;
    cpersona: number;
    ccompania: number;
    cagencia: number;
    csucursal: number;
    cusuarioingreso: string;
    cestatussolicitud: string;
    fsolicitud: number;
    fnegacion: null;
    faprobacion: null;
    fanulacion: null;
    cmotivo: number;
}

export interface MdatosSolicitudRetiroI {
    identificacion?: string;
    npersona?: string;
}