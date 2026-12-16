import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { LovCatalogosDetalleComponent } from "@cima/modulos/generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { CatalogoNivel } from "../../../interfaces/catalogo-nivel.interface";
import { EstadosFinancierosI } from "../../../interfaces/estado-financiero.interface";
import { SharedModule } from "@cima/util/shared/shared.module";
import { DividerModule } from "primeng/divider";

@Component({
    selector: 'cuenta-catalogo-nivel',
    templateUrl: 'cuentanivel.html',
    styles: [``],
    standalone: true,
    imports: [SharedModule, LovCatalogosDetalleComponent, DividerModule]
})
export class CuentaNivelComponent implements OnInit, AfterViewInit {

    @ViewChild(LovCatalogosDetalleComponent, { static: false })
    lovCatalogosActivos: LovCatalogosDetalleComponent;

    @Input()
    basePadre: BaseComponent

    // @Input()
    // lregistros!: any;

    @Input()
    codigo_cuenta!: string;

    @Input()
    lcatNivel!: CatalogoNivel[];//todos

    lcatNivelEstadoResultadoHijo: CatalogoNivel[] = []; // solo hijos

    @Output()
    eventoEnviarTotalesEstadoResultadoHijo = new EventEmitter<any>();

    // totalEstadoResultado = {
    //     '9433': 0, // el calculo de ventas totales
    //     '9432': 0, // costo de ventas/ produccion
    //     '9431': 0, //el calculo de margen bruto
    //     '9430': 0,  // gasto de operacion
    //     '9429': 0, //utitilidad operativa
    //     '9428': 0, //utilidad antes de impuesto y empleados
    //     '9427': 0 //resultado de periodo
    // }

    constructor() {
        // this.basePadre.mcampos.totalEstadoResultado = ;
    }


    ngOnInit(): void {
        // console.log(`cuenta de registro estado resultado`);

        // console.log(this.basePadre.lregistros);

        // console.log(`Codigo Cuenta : ${this.codigo_cuenta}`);

        // console.log('Mostrar los mcampos padre');
        // console.log(this.basePadre.mcampos)
    }

    obtenerTotalesEstadoResultado(datoHijo: any) {
        this.basePadre.mcampos.totalEstadoResultado = datoHijo;
    }

    ngAfterViewInit(): void {
        this.lcatNivelEstadoResultadoHijo = this.lcatNivel.filter(v => v.ccatalogopadre !== '9425');
    }

    public refactListaBalanceActivos(codigoCatalogoFind: string): EstadosFinancierosI[] {
        let listaActivos: EstadosFinancierosI[] = [];
        // const registroMapper: EstadosFinancierosI[] = this.lregistros as EstadosFinancierosI[];
        const registroMapper: EstadosFinancierosI[] = this.basePadre.lregistros as EstadosFinancierosI[];
        let find = registroMapper.filter((estadoFinanciero) => estadoFinanciero.financieroccatalogo === Number(codigoCatalogoFind));
        listaActivos = listaActivos.concat(find);

        return listaActivos;
    }

    mostrarLovCatNivelHijo(codigo: string) {
        return this.lcatNivelEstadoResultadoHijo.filter(v => v.ccatalogopadre === codigo);
    }

    validarEstadoResultadoSinMensaje() {
        this.calcularTotalEstadoResultado();
        this.eventoEnviarTotalesEstadoResultadoHijo.emit(this.basePadre.mcampos.totalEstadoResultado);
    }

    calcularTotalEstadoResultado() {
        for (const estadoResultado of this.lcatNivel) {
            switch (estadoResultado.pk) {
                case '9432':
                    // costo de ventas/ produccion
                    this.basePadre.mcampos.totalEstadoResultado[9432] = this.calcularTotalParcialPorCodigo(estadoResultado.pk)
                    break;
                case '9433':
                    // el calculo de ventas totales
                    this.basePadre.mcampos.totalEstadoResultado[9433] = this.calcularTotalParcialPorCodigo(estadoResultado.pk);
                    break;
                case '9431':
                    // el calculo de margen bruto
                    this.basePadre.mcampos.totalEstadoResultado[9431] = this.basePadre.mcampos.totalEstadoResultado[9433] - this.basePadre.mcampos.totalEstadoResultado[9432];
                    break;
                case '9430':
                    // gasto de operacion
                    this.basePadre.mcampos.totalEstadoResultado[9430] = this.calcularTotalParcialPorCodigo(estadoResultado.pk);
                    break;
                case '9429':
                    //utitilidad operativa
                    this.basePadre.mcampos.totalEstadoResultado[9429] = this.basePadre.mcampos.totalEstadoResultado[9431] - this.basePadre.mcampos.totalEstadoResultado[9430];
                    break;
                case '9428':
                    //utilidad antes de impuesto y empleados
                    this.basePadre.mcampos.totalEstadoResultado[9428] = this.basePadre.mcampos.totalEstadoResultado[9429] - this.calcularTotalParcialPorCodigo(estadoResultado.pk);
                    break;
                case '9427':
                    //resultado de periodo
                    this.basePadre.mcampos.totalEstadoResultado[9427] = this.basePadre.mcampos.totalEstadoResultado[9428] - this.calcularTotalParcialPorCodigo(estadoResultado.pk);
                    break;
            }

        }
    }

    calcularTotalParcialPorCodigo(codigo: string) {
        let suma: number = 0;
        const listaTotalesPorCuenta = this.refactListaBalanceActivos(codigo);
        listaTotalesPorCuenta.forEach((cuenta) => {
            suma += cuenta.monto;
        })
        return suma;
    }

    public mostrarLovCatalogoDetalle(ccatalogo: string) {
        // super.limpiarMensajes();
        this.lovCatalogosActivos.mdesabilitaFiltros['pk_ccatalogo'] = true;
        this.lovCatalogosActivos.mfiltros.pk_ccatalogo = new Number(ccatalogo);
        this.lovCatalogosActivos.consultar();
        this.lovCatalogosActivos.showDialog();
    }


    /***
   * LOV CATALOG DETALLE
   */

    /**Retorno de lov de catalogos del balance */
    public fijarLovCatalogosBalance(reg: any): void {
        //   {
        //     "registro": {
        //         "idreg": 44672531,
        //         "actualizar": false,
        //         "mdatos": {
        //             "ncatalogopadre": "INVENTARIO"
        //         },
        //         "esnuevo": false,
        //         "rclasep": null,
        //         "rcampop": null,
        //         "rcampoh": null,
        //         "pk": {
        //             "ccatalogo": 9418,
        //             "cdetalle": "1"
        //         },
        //         "optlock": 0,
        //         "nombre": "MERCADERIA",
        //         "clegal": null,
        //         "activo": true
        //     }
        // }

        if (reg.registro == undefined) {
            //   super.mostrarMensajeError(`debe elegir un estado financiero`.toUpperCase());
            this.basePadre.mostrarMensajeError(`debe elegir un estado financiero`.toUpperCase());
            return;
        }
        if (this.validarDuplicados(reg)) {
            setTimeout(() => {
                this.basePadre.mostrarMensajeError(`${reg.registro.nombre} YA ESTA INGRESADO PREVIAMENTE ACTUALICE EL MONTO`);
            }, 200);
            return;
        }

        // this.crearNuevo();
        this.basePadre.crearNuevo();
        // this.registro.financieroccatalogo = reg.registro.pk.ccatalogo;
        // this.registro.financierocdetalle = reg.registro.pk.cdetalle;
        // this.registro.monto = 0;
        // this.registro.observacion = null;
        // this.registro.descripcion = '';
        // this.registro.mdatos.cuenta = reg.registro.nombre;

        // this.actualizar();
        this.basePadre.registro.financieroccatalogo = reg.registro.pk.ccatalogo;
        this.basePadre.registro.financierocdetalle = reg.registro.pk.cdetalle;
        this.basePadre.registro.monto = 0;
        this.basePadre.registro.observacion = null;
        this.basePadre.registro.descripcion = '';
        this.basePadre.registro.mdatos.cuenta = reg.registro.nombre;

        this.basePadre.actualizar();
    }

    public validarDuplicados(reg: any): boolean {
        // super.limpiarMensajes();
        const pkRegistro = reg.registro.pk;
        let existe: boolean = false;

        // const registroMapper: EstadosFinancierosI[] = this.lregistros as EstadosFinancierosI[];
        const registroMapper: EstadosFinancierosI[] = this.basePadre.lregistros as EstadosFinancierosI[];
        const catalogoEncontrado = registroMapper.findIndex(
            (valor) => valor.financierocdetalle === pkRegistro.cdetalle && valor.financieroccatalogo === pkRegistro.ccatalogo
        );
        if (catalogoEncontrado !== -1) {
            existe = true
        }
        return existe;
    }
}