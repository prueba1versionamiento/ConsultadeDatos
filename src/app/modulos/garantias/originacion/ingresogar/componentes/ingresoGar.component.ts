import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { LovPersonasComponent } from "../../../../personas/lov/personas/componentes/lov.personas.component";

import { DatosGeneralesComponent } from "../tabs/datosgenerales/componentes/_datosGenerales.component";
import { OperacionGarComponent } from "../tabs/datosgenerales/componentes/_operacionGar.component";
import { CamposGarComponent } from "../tabs/datosgenerales/componentes/_camposGar.component";
import { LovOperacionGarComponent } from "../../../lov/operacion/componentes/lov.operacionGar.component";
import { OperacionVehiculoComponent } from "../tabs/datosgenerales/componentes/_operacionVehiculo.component";
import { ConfirmationService } from "primeng/api";
import { environment } from "src/environments/environment";

import { SharedModule } from '../../../../../util/shared/shared.module';

@Component({
    selector: "app-solicitud-ingreso",
    templateUrl: "ingresoGar.html",
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovOperacionGarComponent, OperacionVehiculoComponent, CamposGarComponent, OperacionGarComponent, DatosGeneralesComponent],
})
export class IngresoGarComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovOperacionGarComponent, { static: false })
    private lovOperacion: LovOperacionGarComponent;

    @ViewChild(DatosGeneralesComponent, { static: true })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(OperacionGarComponent, { static: true })
    garComponent: OperacionGarComponent;

    @ViewChild(CamposGarComponent, { static: true })
    camposComponent: CamposGarComponent;

    @ViewChild(OperacionVehiculoComponent, { static: true })
    opeGarVehiculoComponent: OperacionVehiculoComponent;

    private coperacion = 0;

    private ltipogarantias: any[] = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, "ABSTRACT", "CREASOLICITUDINGRESO", false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() { }

    selectRegistro(registro: any) {
        // No existe para el padre
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        // No existe para el padre
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.

        const conSol = this.garComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.garComponent.alias, conSol);

        const conDatos = this.camposComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.camposComponent.alias, conDatos);

        const conOpeVehiculo = this.opeGarVehiculoComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.opeGarVehiculoComponent.alias, conOpeVehiculo);
    }

    private fijarFiltrosConsulta() {
        this.garComponent.mfiltros.pk = this.coperacion;
        this.garComponent.mfiltros.cpersona = this.mcampos.cpersona;
        this.garComponent.fijarFiltrosConsulta();

        this.camposComponent.mfiltros.pk_coperacion = this.coperacion;
        this.camposComponent.fijarFiltrosConsulta();

        this.opeGarVehiculoComponent.mfiltros.pk = this.coperacion;
        this.opeGarVehiculoComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return (
            this.garComponent.validaFiltrosRequeridos() &&
            this.camposComponent.validaFiltrosRequeridos() &&
            this.opeGarVehiculoComponent.validaFiltrosRequeridos()
        );
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.garComponent.postQuery(resp);
        this.camposComponent.postQuery(resp);
        this.opeGarVehiculoComponent.postQuery(resp);

        if (this.coperacion !== 0) {
            this.editable = false;
            this.opeGarVehiculoComponent.validacionVehiculo(this.garComponent.registro, this.garComponent.ltiposbien);
        }
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

        if (this.grabo) {
            this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
            return;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        if (this.tran === "120" && this.mcampos.coperacion === undefined) {
            super.mostrarMensajeError("INGRESE EL NUMERO DE OPERACION");
            return;
        }
        if (!this.estaVacio(this.mcampos.coperacion)) {
            this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        }

        if (this.datosGeneralesComponent.validarAutoliquidablesPlazoFijo()) { // valida si es garantia autoliquidable y plazo fijo
            if (this.estaVacio(this.garComponent.registro.numtitulovalor)) {
                return super.mostrarMensajeError("INGRESE No TITULO DE VALOR");
            }
            if (this.estaVacio(this.garComponent.registro.montooriginal)) {
                return super.mostrarMensajeError("INGRESE MONTO ORIGINAL");
            }
            if (this.estaVacio(this.garComponent.registro.mdatos.fvencimiento)) {
                return super.mostrarMensajeError("INGRESE FECHA DE VENCIMIENTO");
            }
        }

        if (!this.estaVacio(this.datosGeneralesComponent.mcampos.terceracpersona)) {
            this.garComponent.registro.ctercerapersona = this.datosGeneralesComponent.mcampos.terceracpersona;
        }
        super.addMantenimientoPorAlias(this.garComponent.alias, this.garComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.camposComponent.alias, this.camposComponent.getMantenimiento(2));
        if (!this.estaVacio(this.opeGarVehiculoComponent.registro.ctipogarantia)) {
            super.addMantenimientoPorAlias(this.opeGarVehiculoComponent.alias, this.opeGarVehiculoComponent.getMantenimiento(3));
        }

        if (this.tran == 1 && this.verificarValidarGarVigenteDuplicada(this.garComponent.registro.ctipogarantia)) {
            this.ConsultarGarantiaVigente(this.garComponent.registro.ctipogarantia);
        } else {
            super.grabar();
        }
    }


    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return (
            this.garComponent.validaGrabar() &&
            this.camposComponent.validaGrabar() &&
            this.opeGarVehiculoComponent.validaGrabar()
        );
    }

    public postCommit(resp: any) {
        this.garComponent.postCommit(resp, this.getDtoMantenimiento(this.garComponent.alias));
        this.camposComponent.postCommit(resp, this.getDtoMantenimiento(this.camposComponent.alias));
        this.opeGarVehiculoComponent.postCommit(resp, this.getDtoMantenimiento(this.opeGarVehiculoComponent.alias));

        if (resp.cod === "OK") {
            this.mcampos.coperacion = this.garComponent.registro.pk;
            this.coperacion = this.garComponent.registro.pk;
        }
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.mcampos.nombre = reg.registro.nombre;

            this.garComponent.registro.cpersona = reg.registro.cpersona;
            this.garComponent.mfiltros.cpersona = reg.registro.cpersona;

            this.datosGeneralesComponent.cPersonaTitular = reg.registro.cpersona;

            this.coperacion = 0;
            this.mcampos.coperacion = null;

            this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;

            if (this.tran == 5) {
                this.mostrarLovOperacion();
            }
        }
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacion(): void {
        if (this.mcampos.cpersona === undefined) {
            this.mostrarMensajeInfo("SELECCIONE UN CLIENTE");
            return;
        }
        this.lovOperacion.mfiltrosesp.cestatus = "in ('ING')";
        this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
        this.lovOperacion.consultar();
        this.lovOperacion.showDialog();
    }

    /**Retorno de lov de operacion de cartera. */
    fijarLovOperacionSelec(reg: any): void {
        this.mcampos.coperacion = reg.registro.pk;
        this.coperacion = reg.registro.pk;
        this.datosGeneralesComponent.mcampos.terceracpersona = reg.registro.mdatos.ctercerapersona;
        this.datosGeneralesComponent.mcampos.nombre = reg.registro.mdatos.ntercerapersona;
        this.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosProd: any = { pk_cmodulo: 9 };
        const consultaProd = super.crearConsulta("TgenProducto", "Y", "t.nombre", mfiltrosProd, {});
        consultaProd.cantidad = 100;
        this.addConsultaCatalogos("PRODUCTO", consultaProd, this.garComponent.lproducto, this.llenaListaProd, "pk.cproducto", this.componentehijo, false);

        const mfiltrosTipoProd: any = { pk_cmodulo: 9 };
        const consultaTipoProd = super.crearConsulta("TgenTipoProducto", "Y", "t.nombre", mfiltrosTipoProd, {});
        consultaTipoProd.cantidad = 100;
        this.addConsultaCatalogos("TIPOPRODUCTO", consultaTipoProd, this.garComponent.lproducto, this.llenarTipoProducto, "", this.componentehijo, false);

        const consultaTipogar = super.crearConsulta("TgarTipoGarantia", "Y", "t.nombre", null, null);
        consultaTipogar.cantidad = 50;
        this.addConsultaCatalogos("TIPOGAR", consultaTipogar, this.garComponent.ltipogarantia, null, "pk", this.componentehijo, false);

        const consultaTipoBean = super.crearConsulta("TgarTipoBien", "Y", "t.nombre", null, null);
        consultaTipoBean.cantidad = 50;
        this.addConsultaCatalogos("TIPOBIEN", consultaTipoBean, null, this.llenaListaTipoBien, "ctipobien", this.componentehijo, false);

        const consultaClasif = super.crearConsulta("TgarClasificacion", "Y", "t.nombre", null, null);
        consultaClasif.cantidad = 50;
        this.addConsultaCatalogos("CLASIF", consultaClasif, this.garComponent.lclasificacion, super.llenaListaCatalogo, "pk");

        const consultaTipoVehiculo = super.crearConsulta("TgarTipoVehiculos", "Y", "t.nombre", null, null);
        consultaTipoVehiculo.cantidad = 50;
        this.addConsultaCatalogos("TIPOVEHICULOS", consultaTipoVehiculo, this.opeGarVehiculoComponent.ltipovehiculo, super.llenaListaCatalogo, "pk");

        const consultaVehiculosMarca = super.crearConsulta("TgarVehiculosMarca", "Y", "t.nombre", null, null);
        consultaVehiculosMarca.cantidad = 100;
        this.addConsultaCatalogos("VEHICULOSMARCA", consultaVehiculosMarca, this.opeGarVehiculoComponent.lvehiculosmarcas, super.llenaListaCatalogo, "pk");

        const consultaVehiculoUso = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", { pk_ccatalogo: 600 }, null);
        consultaVehiculoUso.cantidad = 50;
        this.addConsultaCatalogos("USOVEHICULO", consultaVehiculoUso, this.opeGarVehiculoComponent.lusovehiculo, super.llenaListaCatalogo, "pk.cdetalle");

        this.ejecutarConsultaCatalogos();
    }

    public llenaListaProd(pLista: any, pListaResp, campopk = "pk", agregaRegistroVacio = true, componentehijo = null): any {
        super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);
        componentehijo.garComponent.registro.cproducto = pLista[0].value;
    }

    public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        componentehijo.garComponent.ltipoproductototal = pListaResp;
        componentehijo.garComponent.cambiarTipoProducto();
    }

    public llenaListaTipoBien(pLista: any, pListaResp, campopk = "pk", agregaRegistroVacio = true, componentehijo = null): any {
        componentehijo.garComponent.ltiposbien = pListaResp;
        componentehijo.garComponent.cambiaTipoGarantia();
    }

    postQueryCatalogos(resp) {
        this.garComponent.ltipogarantia = [{ label: "...", value: null }];
        if (resp.TIPOGAR) {
            this.ltipogarantias = resp.TIPOGAR;
            for (const tipogar of resp.TIPOGAR) {
                this.garComponent.ltipogarantia.push({
                    label: "(" + tipogar.pk + ") " + tipogar.nombre,
                    value: tipogar.pk,
                });
            }
        }
        if (resp.TIPOVEHICULOS) {
            this.opeGarVehiculoComponent.ltipovehiculototal = resp.TIPOVEHICULOS;
        }
    }

    verificarValidarGarVigenteDuplicada(ctipogarantia): boolean {
        let obj = this.ltipogarantias.find(src => src.pk == ctipogarantia);
        return obj ? obj.validargarvigenteduplicada : false;
    }



    public autorizar() {
        this.appService.confirmationService.confirm({
            message: `Socio <strong> ${this.mcampos.identificacion}</strong>  <strong>${this.mcampos.nombre}</strong> requiere autorización para el registro de la segunda garantía. <br><br> ¿Desea enviar a la revisión?`,
            header: 'Confirmación',
            accept: () => {
                super.grabar();
            }
        });
    }


    ConsultarGarantiaVigente(ctipogarantia) {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = "CONSULTAGARANTIASVIGENTES";
        rqConsulta.cpersona = this.mcampos.cpersona;
        rqConsulta.ctipogarantia = ctipogarantia;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, }).subscribe(
            {
                next: (resp) => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.

                    if (resp.cod !== 'OK') {
                        return;
                    }

                    if (!this.estaVacio(resp.GARVIGENTES) && resp.GARVIGENTES.length > 0) {
                        this.autorizar();
                    } else {
                        super.grabar();
                    }
                },
                error: (error) => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                },
            }
        );
    }
}
