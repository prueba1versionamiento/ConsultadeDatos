import { Producto } from "./ingresa-solicitud.interface";

export type EstadoProcesoExtended = {
    cestadoproceso?: number;
    nestadoproceso?: string;
    estadoprocesocolor?: string;
}

export interface Proceso {
    actualizar: boolean;
    esnuevo: boolean;
    pk: { csolicitudproceso: number; secuencia: number; };
    observacion?: string;
    cusuarioing: string;
    fingreso: string;
    optlock: number;
    cpersona?: number;
    cpersonatmp: number;
    cmodulo: number;
    cproducto: number;
    ccompania: number;
    csucursal: number;
    ccanal: string;
    fultiseguimiento?: string;
    fproxseguimiento?: string;
    cfrecuencia?: number;
    cbasecalculo?: string;
    ctabla?: number;
    monto?: number;
    plazo?: number;
    //campo de credito
    numerocuotas?: number,
    montooriginal?: number,
    tasa?: number;
    cmoneda?: string;
    cproductosim?: number;
    ctipoproductosim?: number;
    interesanticipado?: boolean;
    cusuarioasesor?: string;
    ctipoproceso: number;
    cestadoproceso?: number;
    cresultado?: number;
    coperacion?: string;
    cpersonajuridicatmp?: number;
    firmaconcodeudor?: number;
    escalculosobresaldo?: number;
    montodpf?: number;
    tasadpf?: number;
    montogarantia?: number;
    aniofabricacion?: number;
    tipovehiculo?: number;
}

export interface ProcesoWorksheetData {
    'Identificacion': string;
    'Nombre': string;
    'Codigo proceso': number;
    'Secuencia': number;
    'Observacion': string;
    'Producto': string;
    'Canal': string;
    'Fecha proximo seguimiento': string;
    'Monto': number;
    'Plazo (dias)': number;
    'Tasa': number;
    'Estado proceso': string;
    'Codigo usuario asesor': string;
}

export interface ProcesoAgrupado extends Proceso {
    identificacion: string;
    apellidopaterno: string;
    primernombre: string;
    nombre: string;
    procesos: ProcesoHijo[];
}

export interface ProcesoHijo extends Proceso, EstadoProcesoExtended {
    cestadoprocesooriginal?: EstadoProcesoExtended & { observacion: string };
    proximosEstadosProcesos: EstadoProcesoExtended[];
    producto: Producto;
    full: boolean;
    cpersonareal: number;
}

export interface RegistroActividad {
    fseguimiento?: Date;
    cresultado?: number;
    cusuarioasesor?: string;
    observacion?: string;
    hseguimiento?: string;
    finalizadorapido?: boolean;
}

export interface SimulacionDPFData {
    cproducto: number;
    ctipoproducto: number;
    cfrecuencia: number;
    cmoneda: string;
    ctabla: number;
    monto: number;
    plazo: number;
    tasa: number;
}

export interface FiltrosIndicadores {
    fdesde: string;
    fhasta: string;
    cusuarioasesor?: string;
    csucursal?: number;
}

export interface TimelineData {
    key: number;
    status: string;
    date: string;
    icon: string;
    color: string;
    cusuario: string;
    nusuario: string;
    observacion?: string;
    nproducto: string;
    npersona: string;
    monto?: number;
    plazo?: number;
    fallido: boolean;
}

export interface SimulacionCreditoData {
    cproducto: number;
    ctipoproducto: number;
    cfrecuencia: number;
    cmoneda: string;
    ctabla: number;
    monto: number;
    plazo: number;
    tasa: number;
    numerocuotas: number;
    coperacion?: string;
    firmaconcodeudor?: number;
    escalculosobresaldo?: number;
    montodpf?: number;
    tasadpf?: number;
    montogarantia?: number;
    aniofabricacion?: number;
    tipovehiculo?: number;
}