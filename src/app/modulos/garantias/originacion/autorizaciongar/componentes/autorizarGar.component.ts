import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { LovPersonasComponent } from "../../../../personas/lov/personas/componentes/lov.personas.component";
import { DatosGeneralesComponent } from "../../ingresogar/tabs/datosgenerales/componentes/_datosGenerales.component";
import { OperacionGarComponent } from "../../ingresogar/tabs/datosgenerales/componentes/_operacionGar.component";
import { CamposGarComponent } from "../../ingresogar/tabs/datosgenerales/componentes/_camposGar.component";

import { LovOperacionGarComponent } from "../../../lov/operacion/componentes/lov.operacionGar.component";
import { OperacionVehiculoComponent } from "../../ingresogar/tabs/datosgenerales/componentes/_operacionVehiculo.component";
import { ConfirmationService } from "primeng/api";
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: "app-autorizar-gar",
    templateUrl: "autorizarGar.html",
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovOperacionGarComponent, OperacionVehiculoComponent, CamposGarComponent, OperacionGarComponent, DatosGeneralesComponent],
})
export class AutorizarGarComponent extends BaseComponent implements OnInit, AfterViewInit {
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

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, "ABSTRACT", "CREASOLICITUDINGRESO", true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();

    }

    ngAfterViewInit() {
        this.datosGeneralesComponent.formeditable = false;
    }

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
        if (!this.grabo) {
            if (!this.estaVacio(this.mcampos.coperacion)) {
                this.rqMantenimiento.coperacion = this.mcampos.coperacion;
            }
            this.rqMantenimiento.mdatos.comentarioaprobacion = this.mcampos.comentarioaprob;
            this.rqMantenimiento.mdatos.aprobado = this.mcampos.garantiaaprobada;

            if (!this.mcampos.garantiaaprobada) {
                this.autorizar();
            } else {
                super.grabar();
            }
        } else {
            this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
        }
    }

    habilitarEdicion() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return false;
        }
        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeError('OPERACION REQUERIDA');
            return false;
        }
        return super.habilitarEdicion();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO [DATOS DE APROBACIÓN]');
    }

    public postCommit(resp: any) {
        this.garComponent.postCommit(resp, this.getDtoMantenimiento(this.garComponent.alias));
        this.camposComponent.postCommit(resp, this.getDtoMantenimiento(this.camposComponent.alias));
        this.opeGarVehiculoComponent.postCommit(resp, this.getDtoMantenimiento(this.opeGarVehiculoComponent.alias));

        if (resp.cod === "OK") {
            this.mcampos.coperacion = this.garComponent.registro.pk;
            this.coperacion = this.garComponent.registro.pk;
            this.mcampos.comentarioaprob = null;
            this.mcampos.garantiaaprobada = false;
        }
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        this.mcampos.comentarioaprob = null;
        this.mcampos.garantiaaprobada = false;

        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.nombre = reg.registro.nombre;

            this.garComponent.registro.cpersona = reg.registro.cpersona;
            this.garComponent.mfiltros.cpersona = reg.registro.cpersona;
            this.coperacion = 0;
            this.mcampos.coperacion = null;

            this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
            this.mostrarLovOperacion();
        }
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacion(): void {
        if (this.mcampos.cpersona === undefined) {
            this.mostrarMensajeInfo("SELECCIONE UN CLIENTE");
            return;
        }

        if (this.tran === 17) {
            this.lovOperacion.mfiltrosesp.cestatus = "in ('REV')";
            this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
            this.lovOperacion.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.lovOperacion.mfiltrosigual.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        } else {
            this.lovOperacion.mfiltrosesp.cestatus = "in ('PEN')";
            this.lovOperacion.mfiltros.cpersona = this.mcampos.cpersona;
        }

        this.lovOperacion.consultar();
        this.lovOperacion.showDialog();
    }

    /**Retorno de lov de operacion de cartera. */
    fijarLovOperacionSelec(reg: any): void {
        this.mcampos.comentarioaprob = null;
        this.mcampos.garantiaaprobada = false;
        this.mcampos.coperacion = reg.registro.pk;
        this.coperacion = reg.registro.pk;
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

    public autorizar() {
        this.confirmationService.confirm({
            message: `¿Está seguro de que desea anular la operación?`,
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                super.grabar();
            }
        });
    }
}
