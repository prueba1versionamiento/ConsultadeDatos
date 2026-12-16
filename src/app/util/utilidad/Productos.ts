export class Producto {
    cModulo: string;
    cProducto: string;
    cTipoProducto: string;
    nombre: string;
    constructor(cModulo, cProducto, cTipoProducto, nombre) {
        this.cModulo = cModulo;
        this.cProducto = cProducto;
        this.cTipoProducto = cTipoProducto;
        this.nombre = nombre;
    }
}

export abstract class Productos {
    static readonly AHORRO_VISTA: Producto = new Producto("5", "1", "1", "AHORROS VISTA");
    static readonly AHORRO_PLAN_CESANTIA: Producto = new Producto("5", "2", "1", "AHORRO PLAN CESANTIA");
    static readonly CERTIFICADOS_DE_APORTACION: Producto = new Producto("5", "3", "1", "CERTIFICADOS DE APORTACION");
    static readonly CUENTAS_CORRIENTES: Producto = new Producto("5", "4", "1", "CUENTAS CORRIENTES");
    static readonly CUENTAS_POR_PAGAR: Producto = new Producto("5", "5", "1", "CUENTAS POR PAGAR");
    static readonly CUENTAS_CORRESPONSALIA: Producto = new Producto("5", "6", "1", "CUENTAS CORRESPONSALIA");
    static readonly AHORROS_DAQUIMOVIL: Producto = new Producto("5", "1", "2", "AHORRO DAQUIMOVIL");
    static readonly AHORROS_CUENTASBASICAS: Producto = new Producto("5", "1", "3", "CUENTA BASICA");
    static readonly AHORRO_CORPORATIVO: Producto = new Producto("5", "1", "4", "AHORRO CORPORATIVO");
    static readonly AHORRO_REPRESENTACION: Producto = new Producto("5", "1", "5", "AHORRO REPRESENTACION");
    static readonly AHORRO_CLIENTE_BONO: Producto = new Producto("5", "1", "6", "AHORRO CLIENTE BONO");
    static readonly AHORRO_COOPERATIVO: Producto = new Producto("5", "1", "7", "AHORRO COOPERATIVO");
    static readonly AHORRO_ENCAJE: Producto = new Producto("5", "1", "8", "AHORRO ENCAJE");
    static readonly AHORRO_PROGRAMADO: Producto = new Producto("5", "2", "2", "AHORRO PROGRAMADO");
    static readonly AHORRO_PROGRAMADO_EMPLEADOS: Producto = new Producto("5", "2", "3", "AHORRO PROGRAMADO EMPLEADOS");
    static readonly CUENTAS_AHORROS: Producto = new Producto("5", "4", "2", "CUENTAS AHORROS");

    public static existecuentaBasica(ctipoProducto: string, cproducto: string): boolean {
        let existe: boolean = false;
        if (ctipoProducto != undefined && ctipoProducto != null && cproducto != undefined && cproducto != null) {
            if (this.AHORROS_CUENTASBASICAS.cTipoProducto == ctipoProducto && this.AHORROS_CUENTASBASICAS.cProducto == cproducto)
                existe = true;
        }
        return existe;
    }

    public static existecuentaRepresentacion(ctipoProducto: string, cproducto: string): boolean {
        let existe: boolean = false;
        if (ctipoProducto != undefined && ctipoProducto != null && cproducto != undefined && cproducto != null) {
            if (this.AHORRO_REPRESENTACION.cTipoProducto == ctipoProducto && this.AHORRO_REPRESENTACION.cProducto == cproducto)
                existe = true;
        }
        return existe;
    }


    public static existecuentaAhorroProgramado(ctipoProducto: string, cproducto: string): boolean {
        let existe: boolean = false;
        if (ctipoProducto != undefined && ctipoProducto != null && cproducto != undefined && cproducto != null) {
            if (this.AHORRO_PROGRAMADO.cTipoProducto == ctipoProducto && this.AHORRO_PROGRAMADO.cProducto == cproducto)
                existe = true;
        }
        return existe;
    }

    public static existecuentaVistaODaquiMovil(ctipoProducto: string, cproducto: string): boolean {
        let existe: boolean = false;
        if (ctipoProducto != undefined && ctipoProducto != null && cproducto != undefined && cproducto != null) {
            if ((this.AHORRO_VISTA.cTipoProducto == ctipoProducto && this.AHORRO_VISTA.cProducto == cproducto)
                || (this.AHORROS_DAQUIMOVIL.cTipoProducto == ctipoProducto && this.AHORROS_DAQUIMOVIL.cProducto == cproducto)
            )
                existe = true;
        }
        return existe;
    }

    public static existecuentaCorresponsalia(ctipoProducto: string, cproducto: string): boolean {
        let existe: boolean = false;
        if (ctipoProducto != undefined && ctipoProducto != null && cproducto != undefined && cproducto != null) {
            if (this.CUENTAS_CORRESPONSALIA.cTipoProducto == ctipoProducto && this.CUENTAS_CORRESPONSALIA.cProducto == cproducto)
                existe = true;
        }
        return existe;
    }

    public static existecuentaCooperativo(ctipoProducto: string, cproducto: string): boolean {
        let existe: boolean = false;
        if (ctipoProducto != undefined && ctipoProducto != null && cproducto != undefined && cproducto != null) {
            if (this.AHORRO_COOPERATIVO.cTipoProducto == ctipoProducto && this.AHORRO_COOPERATIVO.cProducto == cproducto)
                existe = true;
        }
        return existe;
    }

    public static existecuentaCorporativo(ctipoProducto: string, cproducto: string): boolean {
        let existe: boolean = false;
        if (ctipoProducto != undefined && ctipoProducto != null && cproducto != undefined && cproducto != null) {
            if (this.AHORRO_CORPORATIVO.cTipoProducto == ctipoProducto && this.AHORRO_CORPORATIVO.cProducto == cproducto)
                existe = true;
        }
        return existe;
    }

    public static existecuentaCliente(ctipoProducto: string, cproducto: string): boolean {
        let existe: boolean = false;
        if (ctipoProducto != undefined && ctipoProducto != null && cproducto != undefined && cproducto != null) {
            if (this.AHORRO_CLIENTE_BONO.cTipoProducto == ctipoProducto && this.AHORRO_CLIENTE_BONO.cProducto == cproducto)
                existe = true;
        }
        return existe;
    }
}
