import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";

import { LovActivosComponent } from "@cima/modulos/activosfijos/lov/activos/componentes/lov.activos.component";
import { OperacionActivoComponent } from "./_operacionActivo.component";
import { OperacionCuotaComponent } from "./_operacionCuota.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: "app-ingreso-activo",
    templateUrl: "ingresoActivo.html",
    standalone: true,
    imports: [SharedModule, OperacionCuotaComponent, OperacionActivoComponent],
})
export class IngresoActivoComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(OperacionActivoComponent, { static: false })
    operacion: OperacionActivoComponent;

    @ViewChild(OperacionCuotaComponent, { static: false })
    opeCuota: OperacionCuotaComponent;

    @ViewChild(LovActivosComponent, { static: false })
    private lovActivos: LovActivosComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, "ABSTRACT", "INGRESOACTIVO", false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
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

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const conOpeActivo = this.operacion.crearDtoConsulta();
        this.addConsultaPorAlias(this.operacion.alias, conOpeActivo);

        const conInfAdicional =
            this.operacion.opeInfAdicional.crearDtoConsulta();
        this.addConsultaPorAlias(
            this.operacion.opeInfAdicional.alias,
            conInfAdicional
        );

        const conOpeCuota = this.opeCuota.crearDtoConsulta();
        this.addConsultaPorAlias(this.opeCuota.alias, conOpeCuota);
    }

    private fijarFiltrosConsulta() {
        this.operacion.fijarFiltrosConsulta();
        this.operacion.opeInfAdicional.fijarFiltrosConsulta();
        this.opeCuota.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return (
            this.operacion.validaFiltrosRequeridos() &&
            this.opeCuota.validaFiltrosRequeridos() &&
            this.operacion.opeInfAdicional.validaFiltrosRequeridos()
        );
    }

    public postQuery(resp: any) {
        this.operacion.postQuery(resp);
        this.opeCuota.postQuery(resp);
        this.operacion.opeInfAdicional.postQuery(resp);
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.operacion.registro.pk;
        super.addMantenimientoPorAlias(
            this.operacion.alias,
            this.operacion.getMantenimiento(1)
        );
        super.addMantenimientoPorAlias(
            this.operacion.opeInfAdicional.alias,
            this.operacion.opeInfAdicional.getMantenimiento(
                2,
                false,
                "TacfOperacion",
                "pk",
                "pk.coperacion"
            )
        );

        super.grabar();
    }

    validaGrabar() {
        return (
            this.operacion.validaGrabar() &&
            this.operacion.opeInfAdicional.validaGrabar()
        );
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    public postCommit(resp: any) {
        this.operacion.postCommitEntityBean(
            resp,
            this.getDtoMantenimiento(this.operacion.alias)
        );
        this.operacion.opeInfAdicional.postCommitEntityBean(
            resp,
            this.getDtoMantenimiento(this.operacion.opeInfAdicional.alias)
        );

        if (resp.cod === "OK") {
            this.opeCuota.mfiltrosigual.pk_coperacion =
                this.operacion.registro.pk;
            this.opeCuota.consultar();
        }
    }

    mostrarLovActivos(): void {
        this.lovActivos.mfiltrosigual.cestatus = "ING";
        if (!this.lovActivos.consulto) {
            this.lovActivos.consultar();
        }
        this.lovActivos.showDialog();
    }

    fijarLovActivoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.pk = reg.registro.cope;
            this.mcampos.nactivo = reg.registro.nombre;

            this.operacion.mfiltrosigual.pk = reg.registro.cope;
            this.opeCuota.mfiltrosigual.pk_coperacion = reg.registro.cope;
            this.operacion.opeInfAdicional.mfiltrosigual.pk_coperacion =
                reg.registro.cope;

            this.consultar();
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaProf = super.crearConsulta(
            "TgenCatalogoDetalle",
            "Y",
            "t.nombre",
            null,
            null,
            { pk_ccatalogo: 9373, activo: true }
        );
        consultaProf.cantidad = 20;
        this.addConsultaCatalogos(
            "METODODEPREC",
            consultaProf,
            this.operacion.lmetodosdepreciacion,
            super.llenaListaCatalogo,
            "pk.cdetalle"
        );

        const consultaEtnia = super.crearConsulta(
            "TgenCatalogoDetalle",
            "Y",
            "t.nombre",
            null,
            null,
            { pk_ccatalogo: 9374, activo: true }
        );
        consultaEtnia.cantidad = 20;
        this.addConsultaCatalogos(
            "TIPOFECHADEPREC",
            consultaEtnia,
            this.operacion.ltipofechadepreciacion,
            super.llenaListaCatalogo,
            "pk.cdetalle"
        );

        const consultaSucursal = super.crearConsulta(
            "TgenSucursal",
            "Y",
            "t.nombre",
            {},
            {}
        );
        consultaSucursal.cantidad = 1000;
        this.addConsultaCatalogos(
            "SUCURSAL",
            consultaSucursal,
            this.operacion.lsucursales,
            super.llenaListaCatalogo,
            "pk.csucursal"
        );

        const consultaAgencia = super.crearConsulta(
            "TgenAgencia",
            "Y",
            "t.nombre",
            {},
            {}
        );
        consultaAgencia.cantidad = 1000;
        this.addConsultaCatalogos(
            "AGENCIA",
            consultaAgencia,
            this.operacion.lagenciastotal,
            super.llenaListaCatalogo
        );

        const consultaArea = super.crearConsulta(
            "TgenArea",
            "Y",
            "t.nombre",
            {},
            {},
            { activo: 1 }
        );
        consultaArea.cantidad = 1000;
        this.addConsultaCatalogos(
            "AREA",
            consultaArea,
            this.operacion.lareas,
            super.llenaListaCatalogo,
            "pk.carea"
        );

        const consultaMoneda = super.crearConsulta(
            "TgenMoneda",
            "Y",
            "t.nombre",
            {},
            {}
        );
        this.addConsultaCatalogos(
            "MONEDAS",
            consultaMoneda,
            this.operacion.lmonedas,
            this.llenaListaCatalogo,
            "pk",
            this.componentehijo
        );


        const consultaVentanilla = super.crearConsulta("TgenVentanillaExtension", "Y", "t.nombre", {}, {});
        consultaVentanilla.cantidad = 1000;
        this.addConsultaCatalogos("VENTANILLA", consultaVentanilla, this.operacion.lventanillatotal, super.llenaListaCatalogo);

        this.ejecutarConsultaCatalogos();
    }
}
