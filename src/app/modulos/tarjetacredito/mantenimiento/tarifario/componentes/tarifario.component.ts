import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { LovCatalogoDetalleComponent } from "@cima/modulos/tarjetacredito/lov/lovcatalogodetalle/componentes/lov.catalogodetalle.component";
import { ItcrCatalogoDetalle } from "@cima/modulos/tarjetacredito/interfaces/tcrcatalogodetalle.interface";

@Component({
    selector: "app-tarifario",
    templateUrl: "tarifario.html",
    standalone: false
})
export class TarifarioComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(LovCatalogoDetalleComponent, { static: true })
    lovCatalogoDetalle: LovCatalogoDetalleComponent;

    habilitar: boolean = false;

    //Hibilita monto es menor y es mayor de los inputSwitches
    habilitabandMonto = false;

    estadoMontoMayor = false;
    estadoMontoMenor = false;

    //Habilita mensaje validacion inputs montoinicio y montofin
    habilitaBandMontoInicio = true;

    //Habilita mensaje validacion inputs diainicio y diafin
    habilitaBandDiaInicio = true;

    habilitabandDia = false;

    estadoDiaMayor = false;
    estadoDiaMenor = false;
    desactivarTotal = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, "TtcTarifario", "TTCTARIFARIO", false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultar();
    }

    ngAfterViewInit() { }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk = null;
        this.habilitar = false;

        this.habilitabandMonto = false;
        this.habilitabandDia = false;

        this.estadoMontoMayor = false;
        this.estadoMontoMenor = false;

        this.estadoDiaMayor = false;
        this.estadoDiaMenor = false;

        //Iniciar valores de carga e iva para calcular total
        this.registro.cargo = 0;
        this.registro.iva = 0;
        this.registro.total = 0;

    }

    actualizar() {
        super.actualizar();

    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);

        this.estadoMontoMayor = this.registro.ismayormontoinicio;
        this.estadoMontoMenor = this.registro.ismenormontoinicio;

        this.estadoDiaMayor = this.registro.ismayordiainicio;
        this.estadoDiaMenor = this.registro.ismenordiainicio;
        if (this.estadoMontoMayor || this.estadoMontoMenor) {
            this.habilitabandMonto = true;
        } else {
            this.habilitabandMonto = false;
        }

        if (this.estadoDiaMayor || this.estadoDiaMenor) {
            this.habilitabandDia = true;
        } else {
            this.habilitabandDia = false;
        }

        this.habilitar = true;
    }

    onKeypressEventMonto() {
        this.habilitaBandMontoInicio = true;
        if (this.registro.montofin == null) {
            return;
        }

        setTimeout(() => {
            if (this.registro.montofin !== "") {
                if (this.registro.montoinicio >= this.registro.montofin) {
                    this.habilitaBandMontoInicio = false;
                }
            }
        }, 2000);
    }

    //Valida que el diafin siempre sea mayor a diainicio
    onKeypressEventDia() {
        this.habilitaBandDiaInicio = true;

        if (this.registro.diafin == null) {
            return;
        }

        setTimeout(() => {
            if (this.registro.diafin !== "") {
                if (this.registro.diainicio >= this.registro.diafin) {
                    this.habilitaBandDiaInicio = false;
                }
            }
        }, 2000);
    }

    onKeypressEventTotal() {
        this.registro.total = this.registro.cargo + this.registro.iva;
    }

    selectCatalogoDetallePadre(data: ItcrCatalogoDetalle) {
        this.registro.ccatalogodetalleservicio = data.pk.ccatalogodetalle;
        this.registro.ccatalogoservicio = data.pk.ccatalogo;
        this.registro.nombre = data.nombre;
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    //cambia estado
    cambiaEstadoMontoMayor(event: any): void {

        this.estadoMontoMenor = event.checked;
        if (this.estadoMontoMenor) {
            this.estadoMontoMayor = false;
            this.habilitabandMonto = true;
        }
        else {
            this.habilitabandMonto = false;
        }

        if (this.habilitabandMonto) {
            this.registro.montofin = null;
        }

    }

    cambiaEstadoMontoMenor(event: any): void {
        this.estadoMontoMayor = event.checked;

        if (this.estadoMontoMayor) {
            this.estadoMontoMenor = false;
            this.habilitabandMonto = true;
        }
        else {
            this.habilitabandMonto = false;
        }

        if (this.habilitabandMonto) {
            this.registro.montofin = null;
        }
    }

    //cambia estado
    cambiaEstadoDiaMayor(event: any): void {

        this.estadoDiaMenor = event.checked;

        if (this.estadoDiaMenor) {
            this.estadoDiaMayor = false;
            this.habilitabandDia = true;
        }
        else {
            this.habilitabandDia = false;
        }

        if (this.habilitabandDia) {
            this.registro.diafin = null;
        }
    }

    cambiaEstadoDiaMenor(event: any): void {

        this.estadoDiaMayor = event.checked;

        if (this.estadoDiaMayor) {
            this.estadoDiaMenor = false;
            this.habilitabandDia = true;
        }
        else {
            this.habilitabandDia = false;
        }

        if (this.habilitabandDia) {
            this.registro.diafin = null;
        }
    }

    public crearDtoConsulta() {
        this.rqConsulta.consulta = {
            TTCTARIFARIO: {
                lista: true,
                query: "Select t.CTARIFARIO  as pk, t.CCATALOGODETALLESERVICIO as ccatalogodetalleservicio, t.ESTADO as estado, t.ISMENORMONTOINICIO as ismenormontoinicio, t.ISMAYORMONTOINICIO as ismayormontoinicio, t.ISMENORDIAINICIO as ismenordiainicio, t.ISMAYORDIAINICIO as ismayordiainicio, t.FCREACION as fcreacion, t.CCATALOGOSERVICIO as ccatalogoservicio, t.MONTOINICIO as montoinicio, t.MONTOFIN as montofin, t.DIAINICIO as diainicio, t.DIAFIN as diafin, t.CARGO as cargo, t.IVA as iva, t.TOTAL as total, t.OBSERVACION as observacion, t.USUARIOCREACION as usuariocreacion, cd.NOMBRE as nombre from TTCTARIFARIO t, TCRCATALOGODETALLE cd where t.ESTADO = 1 and t.CCATALOGODETALLESERVICIO = cd.CCATALOGODETALLE and t.CCATALOGOSERVICIO = cd.CCATALOGO",
                nativa: true,
            },
        };
        this.rqConsulta.CODIGOCONSULTA = "CONSULTACFDBATCH";
    }

    public fijarFiltrosConsulta() { }

    showDialogLovCatalogoDetalle() {
        this.lovCatalogoDetalle.showDialog();
        let filtro = {
            clave: "ccatalogo",
            condicion: "=",
            valor: "'SER-FIN-TARI-DIFE'",
        };
        this.lovCatalogoDetalle.agregarFiltro(filtro);
        this.lovCatalogoDetalle.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.lregistros = [];
        super.postQueryEntityBean(resp);
        if (resp.cod === "OK") {
            this.lregistros = resp.TTCTARIFARIO;
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

        if (this.estadoMontoMenor == false) {
            this.estadoMontoMenor = null
        }

        if (this.estadoMontoMayor == false) {
            this.estadoMontoMayor = null
        }

        if (this.estadoDiaMenor == false) {
            this.estadoDiaMenor = null
        }

        if (this.estadoDiaMayor == false) {
            this.estadoDiaMayor = null
        }

        this.registro.ismenormontoinicio = this.estadoMontoMenor;
        this.registro.ismayormontoinicio = this.estadoMontoMayor;

        this.registro.ismenordiainicio = this.estadoDiaMenor;
        this.registro.ismayordiainicio = this.estadoDiaMayor;

        this.lmantenimiento = [];
        this.crearDtoMantenimiento();
        let listamantenimineto = [];
        if (this.lmantenimiento.length > 0) {
            this.lmantenimiento.forEach((dtoMantenimiento) => {
                let objMantenimiento = {};
                objMantenimiento["bean"] = dtoMantenimiento.mantenimiento.bean;
                objMantenimiento["linsertar"] =
                    dtoMantenimiento.mantenimiento.ins;
                objMantenimiento["lmodificar"] =
                    dtoMantenimiento.mantenimiento.upd;
                objMantenimiento["leliminar"] =
                    dtoMantenimiento.mantenimiento.del;
                if (
                    dtoMantenimiento.mantenimiento.ins.length > 0 ||
                    dtoMantenimiento.mantenimiento.upd.length > 0 ||
                    dtoMantenimiento.mantenimiento.del.length > 0
                )
                    listamantenimineto.push(objMantenimiento);
            });

            this.lmantenimiento = [];
        }
        if (listamantenimineto.length > 0) {
            this.rqMantenimiento.mantenimiento = listamantenimineto;
            this.rqMantenimiento.cmodulocfdbatch = 4;
            this.rqMantenimiento.ctransaccioncfdbatch = 16;
            super.grabar();

        } else {
            this.mostrarMensajeError("NO EXISTE MANTENIMIENTO A REALIZAR");
        }
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === "OK") {
            this.consultar();
        }
    }

    seleccionarTodos() { }
}
