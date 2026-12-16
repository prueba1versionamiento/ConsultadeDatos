export interface TotalEstadosFinancieroI {
    activo: TotalI;
    pasivo: TotalI;
    patrimonio: TotalI;
}

export interface TotalI {
    total: number;
    lista: ListaEstadoFinancieroI[];
}

export interface ListaEstadoFinancieroI {
    id: number;
    key: string;
    value: number;
}

export interface EstadosFinancierosI {
    idreg: number;
    actualizar: boolean;
    mdatos: MdatosEstadoFinancieroI;
    esnuevo: boolean;
    pk: PkEstadoFinancieroI;
    optlock: number;
    cusuarioing: string;
    cusuariomod: string;
    fingreso: any;
    fmodificacion: any;
    financieroccatalogo: number;
    financierocdetalle: string;
    tipofinancieroccatalogo: number;
    tipofinancierocdetalle: string;
    monto: number;
    observacion: string;
    descripcion: string;
}

export interface MdatosEstadoFinancieroI {
    cuenta: string;
}

export interface PkEstadoFinancieroI {
    cpersona: number;
    ccompania: number;
    secuencia: number;
    periodo: number;
    mesccatalogo: number;
    mescdetalle: string;
}

export interface TotalFinancieraI {
    total_pasivo: number;
    total_activo: number;
    total_patrimonio: number;
    anio: number;
}