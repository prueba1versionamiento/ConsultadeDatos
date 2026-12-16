import { Component, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-cierre-diacontable",
    templateUrl: "cierreDiaContable.html",
    standalone: true,
    imports: [SharedModule]
})
export class CierreDiaContableComponent
    extends BaseComponent
    implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    public etiqueta: string = "";

    public label: string = "";

    constructor(router: Router, appService: AppService) {
        super(router, appService, "TconCierreDia", "CIERREDIA", true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        if (this.tran == 24) {
            this.etiqueta = "Fecha último cierre";
            this.label = "EJECUTAR FECHA DE CIERRE CONTABLE";
        }
        if (this.tran == 25) {
            this.etiqueta = "Fecha de apertura";
            this.label = "EJECUTAR FECHA DE APERTURA CONTABLE";
        }
    }

    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        super.actualizar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(
            this.entityBean,
            "N",
            "t.pk",
            this.mfiltros,
            this.mfiltrosesp
        );
        consulta.cantidad = 1;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() { }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod != "OK") {
            return;
        }

        if (!this.estaVacio(resp.CIERREDIA)) {
            this.registro.mdatos.fcierre = this.integerToDate(
                this.registro.fcierre
            );
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        if (this.estaVacio(this.registro.mdatos.fcierre)) {
            return this.mostrarMensajeError("INGRESE LA FECHA CONTABLE");
        }
        this.registro.fcierre = this.fechaToInteger(
            this.registro.mdatos.fcierre
        );
        this.registro.cusuario =
            this.appService.dtoServicios.mradicacion.cusuario;
        this.selectRegistro(this.registro);
        this.actualizar();
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    validaGrabar(): boolean {
        return true;
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod == "OK") {
            this.consultar();
        }
    }
}
