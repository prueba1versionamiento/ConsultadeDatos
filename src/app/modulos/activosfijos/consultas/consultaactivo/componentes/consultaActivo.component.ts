import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";

import { LovActivosComponent } from "@cima/modulos/activosfijos/lov/activos/componentes/lov.activos.component";
import { MovTransaccionComponent } from "./_movTransaccion.component";
import { OperacionActivoComponent } from "./_operacionActivo.component";
import { OperacionCuotaComponent } from "./_operacionCuota.component";
import { OperacionParteComponent } from "./_operacionParte.component";
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: "app-consulta-activo",
    templateUrl: "consultaActivo.html",
    standalone: true,
    imports: [SharedModule, LovActivosComponent, OperacionParteComponent,
        OperacionCuotaComponent, OperacionActivoComponent, MovTransaccionComponent],

})
export class ConsultaActivoComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(OperacionActivoComponent, { static: true })
    operacion: OperacionActivoComponent;

    @ViewChild(OperacionCuotaComponent, { static: true })
    opeCuota: OperacionCuotaComponent;

    @ViewChild(OperacionParteComponent, { static: true })
    opeParte: OperacionParteComponent;

    @ViewChild(MovTransaccionComponent, { static: false })
    movTran: MovTransaccionComponent;

    @ViewChild(LovActivosComponent, { static: false })
    private lovActivos: LovActivosComponent;

    private tieneInfAdicional: boolean;

    public etiquetaaccion = "Grabar (F10)";

    constructor(router: Router, appService: AppService) {
        super(router, appService, "ABSTRACT", "CONSULTAACTIVO", false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        if (this.tran === 25) {
            this.etiquetaaccion = "Devolver Activo";
        }
    }

    ngAfterViewInit() {
        if (this.tran === 30) {
            // this.operacion.accionesEditar.mostrarEditar = false;
        }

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

        const conPartes = this.opeParte.crearDtoConsulta();
        this.addConsultaPorAlias(this.opeParte.alias, conPartes);
    }

    private fijarFiltrosConsulta() {
        this.operacion.fijarFiltrosConsulta();
        this.operacion.opeInfAdicional.fijarFiltrosConsulta();
        this.opeParte.fijarFiltrosConsulta();
        this.opeCuota.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return (
            this.operacion.validaFiltrosRequeridos() &&
            this.operacion.opeInfAdicional.validaFiltrosRequeridos() &&
            this.opeParte.validaFiltrosRequeridos() &&
            this.opeCuota.validaFiltrosRequeridos()
        );
    }

    public postQuery(resp: any) {
        this.operacion.postQuery(resp);
        this.operacion.opeInfAdicional.postQueryEntityBean(resp);
        this.opeParte.postQuery(resp);
        this.opeCuota.postQuery(resp);

        if (this.tran === 35) {
            this.tieneInfAdicional =
                this.operacion.opeInfAdicional.lregistros.length > 0
                    ? true
                    : false;
            this.operacion.opeInfAdicional.postQuery(resp);
            if (this.tieneInfAdicional) {
                for (
                    let index = 0;
                    index < this.operacion.opeInfAdicional.lregistros.length;
                    index++
                ) {
                    this.operacion.opeInfAdicional.lregistros[
                        index
                    ].actualizar = true;
                }
            }
        }
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.pk;
        super.addMantenimientoPorAlias(
            this.operacion.alias,
            this.operacion.getMantenimiento(1)
        );
        var man = this.operacion.opeInfAdicional.getMantenimiento(2);
        if (this.tieneInfAdicional) {
            man.ins = [];
        } else {
            man.upd = [];
        }
        super.addMantenimientoPorAlias(
            this.operacion.opeInfAdicional.alias,
            man
        );
        super.grabar();
    }

    validaGrabar() {
        return (
            this.operacion.validaGrabar() &&
            this.operacion.opeInfAdicional.validaGrabar()
        );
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
            this.operacion.opeInfAdicional.mfiltrosigual.pk_coperacion =
                this.operacion.registro.pk;
        }
    }

    mostrarLovActivos(): void {
        if (this.tran == 25) {
            this.lovActivos.mfiltrosigual.cestatus = 'VIG';
            this.lovActivos.mfiltrosesp.casignacion = 'is not null';
        }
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
            this.operacion.opeInfAdicional.mfiltrosigual.pk_coperacion =
                reg.registro.cope;
            this.opeParte.mfiltrosigual.coperacionpadre = reg.registro.cope;
            this.opeCuota.mfiltrosigual.pk_coperacion = reg.registro.cope;

            if (this.movTran) {
                this.movTran.mfiltrosigual.pk_coperacion = reg.registro.cope;
                this.movTran.mfiltrosigual.pk_coperacion = reg.registro.cope;
            }

            this.consultar();

            if (this.movTran) {
                this.movTran.consultar();
            }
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
