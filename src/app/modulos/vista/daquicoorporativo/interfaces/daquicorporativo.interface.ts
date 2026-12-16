export interface CobroI {
    IDCOBRO: number;
    IDENTIFICACION: string;
    DESCRIPCION: string;
    MONTOTOTAL: number;
    MONTOREAL: number;
    NOMBREEMPRESA: string;
    IDEMPRESA: number;
    CONCEPTO: string;
    FECHAPAGO: Date | string;
    IDENTIFICACIONEMPRESA: string;
    IDCONCEPTO: string;
    CODIGO: string;
    NUMEROCUENTA: string;
    COBROPARCIAL: string;
    COMENTARIO: string;
    PAGAR?: boolean;
}