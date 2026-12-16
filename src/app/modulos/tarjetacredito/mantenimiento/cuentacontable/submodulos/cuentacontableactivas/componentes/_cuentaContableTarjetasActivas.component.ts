import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-tarjeta-cuenta-activas",
    templateUrl: "_cuentaContableTarjetasActivas.html",
    standalone: true,
    imports: [
        SharedModule,
        ConfirmDialogModule,
    ],
})
export class CuentaContableTarjetasActivasComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    public todos = false;
    habilitar: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TipoTransaccionRotativa",
            "CUENTACONTABLEACTIVAS",
            false,
            true
        );
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultar();
    }

    ngAfterViewInit() { }

    crearNuevo() {
        super.crearNuevo();
        this.registro.eajuste = false;
        this.registro.ecobran = false;
        this.registro.esegdes = false;
        this.habilitar = false;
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
        this.habilitar = true;
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsultaBatch(): any {
        return {
            lista: true,
            query: "Select t from TipoTransaccionRotativa t where t.estado = 1",
        };
    }

    public crearDtoConsulta() {
        this.rqConsulta.consulta = {
            CUENTACONTABLEACTIVAS: {
                lista: true,
                query: "Select t from TipoTransaccionRotativa t where t.estado = 1",
            },
        };
        this.rqConsulta.CODIGOCONSULTA = "CONSULTACFDBATCH";
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.generoarchivoenvio = 1;
        this.mfiltrosesp.enviasucursal = "is null or enviasucursal = 0";
        this.mfiltros.fcargaarchivotarjeta = this.fechaToInteger(
            this.mcampos.fcargaarchivotarjeta
        );
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.lregistros = [];
        super.postQueryEntityBean(resp);
        if (resp.cod === "OK") {
            this.lregistros = resp.CUENTACONTABLEACTIVAS;
        }
    }
    // // Fin CONSULTA *********************

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        return mantenimiento;
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === "OK") {
            this.consultar();
        }
    }

    seleccionarTodos() {
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                this.lregistros[i].recibeplastico = this.todos;
            }
        }
    }
}
