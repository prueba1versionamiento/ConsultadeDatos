import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { MovGadTransaccionComponent } from "./_movGadTransaccion.component";
import { OperacionGadCuotaComponent } from "./_operacionGadCuota.component";
import { OperacionConGadActivoComponent } from "./_operacionConGadActivo.component";
import { LovGastosDiferidosComponent } from "@cima/modulos/gastosdiferidos/lov/gastosdiferidos/componentes/lov.gastosdiferidos.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-consulta-gastos-activo",
    templateUrl: "consultaGastosActivos.html",
    standalone: true,
    imports: [SharedModule, LovGastosDiferidosComponent, MovGadTransaccionComponent, OperacionConGadActivoComponent, OperacionGadCuotaComponent]
})
export class ConsultaGastosActivosComponent extends BaseComponent implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(OperacionConGadActivoComponent, { static: true })
    operacion: OperacionConGadActivoComponent;

    @ViewChild(OperacionGadCuotaComponent, { static: true })
    opeCuota: OperacionGadCuotaComponent;

    @ViewChild(MovGadTransaccionComponent, { static: false })
    movTran: MovGadTransaccionComponent;

    @ViewChild(LovGastosDiferidosComponent, { static: false })
    private lovgad: LovGastosDiferidosComponent;


    constructor(router: Router, appService: AppService) {
        super(router, appService, "ABSTRACT", "CONSULTAGASTOSDIFERIDOS", false);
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

        const conOpeCuota = this.opeCuota.crearDtoConsulta();
        this.addConsultaPorAlias(this.opeCuota.alias, conOpeCuota);
    }

    private fijarFiltrosConsulta() {
        this.operacion.fijarFiltrosConsulta();
        this.opeCuota.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return (
            this.operacion.validaFiltrosRequeridos() &&
            this.opeCuota.validaFiltrosRequeridos()
        );
    }

    public postQuery(resp: any) {
        this.operacion.postQuery(resp);
        this.opeCuota.postQuery(resp);
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.pk;
        super.addMantenimientoPorAlias(
            this.operacion.alias,
            this.operacion.getMantenimiento(1)
        );

        super.grabar();
    }

    validaGrabar() {
        return (
            this.operacion.validaGrabar()
        );
    }

    public postCommit(resp: any) {
        this.operacion.postCommitEntityBean(
            resp,
            this.getDtoMantenimiento(this.operacion.alias)
        );

    }

    mostrarLovGad(): void {
        if (!this.lovgad.consulto) {
            this.lovgad.consultar();
        }
        this.lovgad.showDialog();
    }

    fijarLovActivoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.pk = reg.registro.cope;
            this.mcampos.nactivo = reg.registro.nombre;
            this.operacion.mfiltrosigual.pk = reg.registro.cope;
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
        const consultaProf = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", null, null, mfiltrosMetodo);
        consultaProf.cantidad = 20;
        this.addConsultaCatalogos("METODODEPREC", consultaProf, this.operacion.lmetodosdepreciacion, super.llenaListaCatalogo, "pk.cdetalle");

        const mfiltrosTipoFecha: any = { pk_ccatalogo: 9374, activo: true };
        const consultaEtnia = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", null, null, mfiltrosTipoFecha);
        consultaEtnia.cantidad = 20;
        this.addConsultaCatalogos("TIPOFECHADEPREC", consultaEtnia, this.operacion.ltipofechadepreciacion, super.llenaListaCatalogo, "pk.cdetalle");

        const consultaSucursal = super.crearConsulta("TgenSucursal", "Y", "t.nombre", {}, {});
        consultaSucursal.cantidad = 1000;
        this.addConsultaCatalogos("SUCURSAL", consultaSucursal, this.operacion.lsucursales, super.llenaListaCatalogo, "pk.csucursal");

        const consultaAgencia = super.crearConsulta("TgenAgencia", "Y", "t.nombre", {}, {});
        consultaAgencia.cantidad = 1000;
        this.addConsultaCatalogos("AGENCIA", consultaAgencia, this.operacion.lagenciastotal, super.llenaListaCatalogo);

        const consultaArea = super.crearConsulta("TgenArea", "Y", "t.nombre", {}, {});
        consultaArea.cantidad = 1000;
        this.addConsultaCatalogos("AREA", consultaArea, this.operacion.lareas, super.llenaListaCatalogo, "pk.carea");

        const consultaMoneda = super.crearConsulta("TgenMoneda", "Y", "t.nombre", {}, {});
        this.addConsultaCatalogos("MONEDAS", consultaMoneda, this.operacion.lmonedas, this.llenaListaCatalogo, "pk", this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }
}
