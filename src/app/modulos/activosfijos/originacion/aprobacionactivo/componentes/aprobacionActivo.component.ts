import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";

import { LovActivosComponent } from "@cima/modulos/activosfijos/lov/activos/componentes/lov.activos.component";
import { OperacionActivoComponent } from "../componentes/_operacionActivo.component";
import { OperacionCuotaComponent } from "../../ingresoactivo/componentes/_operacionCuota.component";
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: "app-aprobacion-activo",
    templateUrl: "aprobacionActivo.html",
    standalone: true,
    imports: [SharedModule, LovActivosComponent, OperacionCuotaComponent, OperacionActivoComponent],
})
export class AprobacionActivoComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(OperacionActivoComponent, { static: false })
    operacion: OperacionActivoComponent;

    @ViewChild(OperacionCuotaComponent, { static: false })
    opeCuota: OperacionCuotaComponent;

    @ViewChild(LovActivosComponent, { static: false })
    private lovActivos: LovActivosComponent;

    public etiquetaaprobar = "Aprobar Activo";

    constructor(router: Router, appService: AppService) {
        super(router, appService, "ABSTRACT", "INGRESOACTIVO", false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        if (this.tran === 12) {
            this.etiquetaaprobar = "Ejecutar Venta";
        }
        if (this.tran === 13) {
            this.etiquetaaprobar = "Ejecutar Baja";
        }
        if (this.tran === 14) {
            this.etiquetaaprobar = "Ejecutar Donación";
        }
        if (this.tran === 17) {
            this.etiquetaaprobar = "Eliminar Activo";
        }
    }

    ngAfterViewInit() {
        this.operacion.accionesEditar.mostrarEditar = false;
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
        this.operacion.opeInfAdicional.postQueryEntityBean(resp); // En aprobacion no se consulta los nuevos campos dinamicos
    }

    grabar(): void {
        if (this.estaVacio(this.mcampos.pk)) {
            this.mostrarMensajeError("ACTIVO FIJO REQUERIDO");
            return;
        }
        if (
            this.estaVacio(this.operacion.mcampos.observaciones) &&
            (this.tran === 12 || this.tran === 13 || this.tran === 14)
        ) {
            this.mostrarMensajeError("OBSERVACIÓN REQUERIDA");
            return;
        }
        if (
            this.estaVacio(this.operacion.mcampos.valorventa) &&
            this.tran === 12
        ) {
            this.mostrarMensajeError("VALOR DE VENTA DEL ACTIVO REQUERIDO");
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.pk;
        this.rqMantenimiento.observaciones =
            this.operacion.mcampos.observaciones;
        if (this.tran === 12) {
            this.rqMantenimiento.valorventa = this.operacion.mcampos.valorventa;
            this.rqMantenimiento.ivaincluido =
                this.operacion.mcampos.ivaincluido;
        }

        super.grabar({ multiplecommit: true });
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
        // this.operacion.postCommitEntityBean(resp, this.getDtoMantenimiento(this.operacion.alias));
        this.operacion.postCommit(resp);
    }

    mostrarLovActivos(): void {
        // 12 venta, 13 baja
        let estatus = "VIG";
        if (this.tran === 11) {
            // aprobacion
            estatus = "ING";
        }
        if (this.tran === 14) {
            // donacion
            estatus = "BAJ";
        }
        this.lovActivos.mfiltrosigual.cestatus = estatus;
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

        const mfiltrosMetodo: any = { pk_ccatalogo: 9373, activo: true };
        const consultaProf = super.crearConsulta(
            "TgenCatalogoDetalle",
            "Y",
            "t.nombre",
            null,
            null,
            mfiltrosMetodo
        );
        consultaProf.cantidad = 20;
        this.addConsultaCatalogos(
            "METODODEPREC",
            consultaProf,
            this.operacion.lmetodosdepreciacion,
            super.llenaListaCatalogo,
            "pk.cdetalle"
        );

        const mfiltrosTipoFecha: any = { pk_ccatalogo: 9374, activo: true };
        const consultaEtnia = super.crearConsulta(
            "TgenCatalogoDetalle",
            "Y",
            "t.nombre",
            null,
            null,
            mfiltrosTipoFecha
        );
        consultaEtnia.cantidad = 20;
        this.addConsultaCatalogos(
            "TIPOFECHADEPREC",
            consultaEtnia,
            this.operacion.ltipofechadepreciacion,
            super.llenaListaCatalogo,
            "pk.cdetalle"
        );

        // const consultaFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
        // consultaFrec.cantidad = 100;
        // this.addConsultaCatalogos('FRECUENCIA', consultaFrec, this.operacion.lfrecuencia, super.llenaListaCatalogo, 'pk');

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
            { "activo": 1 }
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

        const consultaCargo = super.crearConsulta('TgenCargo', 'Y', 't.pk', null, { "t.activo =": 1 });
        consultaCargo.cantidad = 1000;
        this.addConsultaCatalogos('LISTACARGOS', consultaCargo, this.operacion.lcargos, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }
}
