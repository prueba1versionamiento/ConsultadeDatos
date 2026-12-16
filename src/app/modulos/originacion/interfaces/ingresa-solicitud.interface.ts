export enum TipoSimulacion {
    CRE = 1,
    PLA = 2
}
export interface Producto {
    pk: { cmodulo: number; cproducto: number; },
    nombre: string;
    label: string;
    icono: string;
}

export interface Persona {
    temporal: boolean;
    ccompania: number;
    cpersona: number;
    cpersonatmp: number;
    csocio: number;
    fnacimiento: string;
    identificacion: string;
    nombre: string;
    apellidopaterno: string;
    apellidomaterno: string;
    primernombre: string;
    segundonombre: string;
    celular: string;
    tipoidentificacion: string;
    email: string;
    tp: string;
    tipodepersona: string;
}
/**
 * fijarLovPersonaSelec
 */
export interface RegistroSeleccionado<T> {
    registro: T
}

export enum TipoEventoTablaAmortizacion {
    Encerar,
    Consultar
}

export interface DatosTabla {
    simulacion: TipoSimulacion,
    evento: TipoEventoTablaAmortizacion,
    registro: any
} 