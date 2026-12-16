import { Component, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { LovOperVistaComponent } from "@cima/modulos/vista/lov/oper/componentes/lov.operVista.component";
import { ImprimirComponent } from "@cima/util/componentes/imprimircaja/componentes/imprimir.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SelectItem } from "primeng/api";
import { environment } from "src/environments/environment";
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovOperacionTarjetaComponent } from '../../../lov/operacion/componentes/lov.operacionTarjeta.component';
@Component({
    selector: "app-operacion",
    templateUrl: "operacion.html",
    standalone: true,
    imports: [SharedModule, LovOperacionTarjetaComponent, LovOperVistaComponent],
})
export class OperacionComponent extends BaseComponent implements OnInit {

    public monto;

    mostrarGrabar = true;

    public ltipoproductototal: any = []; // Contien todos los tipos de productos de todos los modulos para evitar varias consultas a la base.
    public lproducto: SelectItem[] = [{ label: '...', value: null }];

    public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
    public ltcrtipoproducto: SelectItem[] = [{ label: '...', value: null }];
    public lformapago: SelectItem[] = [{ label: '...', value: null }];
    public ltipopago: SelectItem[] = [{ label: '...', value: null }];
    public lestadocuenta: SelectItem[] = [{ label: '...', value: null }];
    public lentregatarjeta: SelectItem[] = [{ label: '...', value: null }];
    public productosaux: any[] = [];
    public cpersona = 0;
    public operacionAnterior: any;


    @ViewChild(LovOperVistaComponent, { static: false })
    public lovOperacionVista: LovOperVistaComponent;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    esPosicionConsolidada: boolean = false;
    datos: any = {};

    public lcalificacion: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, "TtcrOperacion", "TARJETA", true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
        this.consultarCatalogos();
    }



    actualizar() {

    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }
    public crearDtoConsulta() {
        this.mfiltros = {};
        this.mfiltros.pk = this.mcampos.coperacion;
        this.mfiltrosesp = {};
        const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, {});
        this.addConsulta(consulta);

        return consulta;

    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod === 'OK') {
            if (typeof (resp.TARJETA) != "undefined") {
                if (resp.TARJETA != null) {
                    if (resp.TARJETA.cestatus == "ESO") {
                        this.registro = resp.TARJETA;

                        this.operacionAnterior = this.clone(resp.TARJETA);
                        super.postQueryEntityBean(resp);
                    }
                    else {
                        this.mostrarMensajeError("LA TARJETA NO ESTA EN ESTADO ENTREGADO AL SOCIO")
                    }
                }
            }
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.rqMantenimiento.esnuevo = false;
        this.rqMantenimiento.actualizar = true;
        if (this.operacionAnterior.tipopago != this.registro.tipopago) {
            this.registro.ftipopago = this.appService.dtoServicios.mradicacion.fcontable;
            this.registro.cusuariotipopago = this.appService.dtoServicios.mradicacion.cusuario;
        }
        if (this.operacionAnterior.formadepago != this.registro.formadepago || this.operacionAnterior.coperaciondebito != this.registro.coperaciondebito) {
            this.registro.fformapago = this.appService.dtoServicios.mradicacion.fcontable;
            this.registro.cusuarioformapago = this.appService.dtoServicios.mradicacion.cusuario;
            if (this.operacionAnterior.formadepago != 'D') {
                this.operacionAnterior.coperaciondebito = null;
            }
        }
        //this.registro.actualizar = true;
        super.selectRegistro(this.registro);
        super.actualizar();
        let datamantenimiento = super.getMantenimiento(1);
        //if (JSON.stringify(this.registro) != JSON.stringify(this.operacionAnterior)) {
        this.registro.actualizar = true
        this.registro.esnuevo = false
        // datamantenimiento.upd.push(this.registro)
        super.addMantenimientoPorAlias(this.alias, datamantenimiento);
        super.grabar({ baseurl: environment.ZIMA_CORE_API });
        //  }
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

    }

    fijarLovOperacionSelec(reg: any): void {
        this.limpiarMensajes();
        this.cpersona = reg.registro.cpersona;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.consultar();
    }

    /**
     * La consulta se ejecuta en lov de operaciones de tarjeta de credito.
     */
    public manejarDatosLovOperacionPlazo(resp: any) { //manejarDatosLovOperacionPlazo Deberia ser reemplazado o creado un nombre en la libreria de Cima
        if (resp.cod !== 'OK') {
            return;
        }
        this.limpiarMensajes();
        this.cpersona = resp.OPERACION[0].cpersona;
        this.mcampos.coperacion = resp.TTCROPERACION[0].coperacion;



        this.consultar();
    }


    consultarCatalogos(): any {
        this.limpiarMensajes();
        this.lconsulta = [];
        this.llenarConsultaCatalogos();

        this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.manejaRespuestaCatalogos(resp);
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    llenarConsultaCatalogos(): void {

        const consultaformapago = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9411, activo: true });
        consultaformapago.cantidad = 20;
        this.addConsultaPorAlias('FORMAPAGO', consultaformapago);

        const consultatipopago = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9412, activo: true });
        consultatipopago.cantidad = 20;
        this.addConsultaPorAlias('TIPOPAGO', consultatipopago);

        const mfiltrosProd: any = { pk_cmodulo: 37, activo: true };
        const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, null);
        consultaProd.cantidad = 50;
        this.addConsultaPorAlias('PRODUCTO', consultaProd);

        const mfiltrosTipoProd: any = { pk_cmodulo: 37, activo: true };
        const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.pk.ctipoproducto', mfiltrosTipoProd, {});
        consultaTipoProd.cantidad = 100;
        this.addConsultaPorAlias('TIPOPRODUCTO', consultaTipoProd);

        const consultaBaseCal = super.crearConsulta('TtcrProducto', 'Y', 't.pk.cproducto', {}, {});
        consultaBaseCal.cantidad = 50;
        this.addConsultaPorAlias('TTCRPRODUCTO', consultaBaseCal);

        const consultaestcuenta = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9413, pk_cdetalle: 'C', activo: true });
        consultaestcuenta.cantidad = 20;
        this.addConsultaPorAlias('ESTADOCUENTA', consultaestcuenta);

        const consultaenttarjeta = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9414, activo: true });
        consultaenttarjeta.cantidad = 20;
        this.addConsultaPorAlias('ENTREGATARJETA', consultaenttarjeta);

        if (this.tran == 100) {
            const consultaCalif = super.crearConsulta('TgenCalificacion', 'Y', 't.pk', {}, {});
            consultaCalif.cantidad = 30;
            this.addConsultaPorAlias('CALIFICACION', consultaCalif);
        }
        // this.addConsultaCatalogos('CALIFICACION', consultaCalif, this.lcalificacion, super.llenaListaCatalogo, 'pk', null, true);

    }

    private manejaRespuestaCatalogos(resp: any) {
        const msgs = [];
        if (resp.cod === 'OK') {
            this.llenaListaCatalogo(this.lproducto, resp.PRODUCTO, 'pk.cproducto');
            this.llenaListaCatalogo(this.ltipoproducto, resp.TIPOPRODUCTO, 'pk.ctipoproducto');
            this.llenaListaCatalogo(this.lformapago, resp.FORMAPAGO, 'pk.cdetalle');
            this.llenaListaCatalogo(this.ltipopago, resp.TIPOPAGO, 'pk.cdetalle');
            this.llenaListaCatalogo(this.lestadocuenta, resp.ESTADOCUENTA, 'pk.cdetalle');
            this.llenaListaCatalogo(this.lentregatarjeta, resp.ENTREGATARJETA, 'pk.cdetalle');

            if ('TTCRPRODUCTO' in resp) {
                this.productosaux = resp.TTCRPRODUCTO;
            }

            if (this.tran == 100) {
                resp.CALIFICACION.forEach(calificacion => {
                    calificacion.pk = calificacion.pk.replace("-", "");
                });
                this.llenaListaCatalogo(this.lcalificacion, resp.CALIFICACION, 'pk');
            }
        }
        this.lconsulta = [];
    }

    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.lconsulta = [];
        this.lovOperacionVista.mfiltros = {};
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.mfiltros.cpersona = this.cpersona;
        this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
        this.lovOperacionVista.consultar();
        this.lovOperacionVista.showDialog();
    }

    fijarLovOperacionVistaSelec(reg: any): void {
        this.registro.coperaciondebito = reg.registro.coperacion;
        this.mcampos.nombre = reg.registro.nombre;
        this.mcampos.cmodena = reg.registro.cmoneda;
    }
}


