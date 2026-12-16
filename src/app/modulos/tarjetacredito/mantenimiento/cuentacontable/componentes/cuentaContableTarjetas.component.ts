import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";

import { CuentaContableTarjetasActivasComponent } from "../submodulos/cuentacontableactivas/componentes/_cuentaContableTarjetasActivas.component";
import { CuentaContableTarjetasInactivasComponent } from "../submodulos/cuentacontableinactivas/componentes/_cuentaContableTarjetasInactivas.component";
import { SharedModule } from "../../../../../util/shared/shared.module";
import { ConfirmDialogModule } from "primeng/confirmdialog";

@Component({
    selector: "app-tarjeta-cuenta",
    templateUrl: "cuentaContableTarjetas.html",
    standalone: true,
    imports: [
        SharedModule,
        CuentaContableTarjetasActivasComponent,
        CuentaContableTarjetasInactivasComponent,
        ConfirmDialogModule,
    ],
})
export class CuentaContableTarjetasComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(CuentaContableTarjetasActivasComponent, { static: true })
    cuentaContableTarjetasActivasComponent: CuentaContableTarjetasActivasComponent;

    @ViewChild(CuentaContableTarjetasInactivasComponent, { static: true })
    cuentaContableTarjetasInactivasComponent: CuentaContableTarjetasInactivasComponent;

    public todos = false;
    habilitar: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TipoTransaccionRotativa",
            "CUENTACONTABLE",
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

    public crearDtoConsulta() {
        const ob1 =
            this.cuentaContableTarjetasActivasComponent.crearDtoConsultaBatch();
        const ob2 =
            this.cuentaContableTarjetasInactivasComponent.crearDtoConsultaBatch();
        this.rqConsulta.consulta = {
            CUENTACONTABLEACTIVAS: ob1,
            CUENTACONTABLEINACTIVAS: ob2,
        };
        this.rqConsulta.CODIGOCONSULTA = "CONSULTACFDBATCH";
    }

    public postQuery(resp: any) {
        this.lregistros = [];
        this.cuentaContableTarjetasActivasComponent.postQuery(resp);
        this.cuentaContableTarjetasInactivasComponent.postQuery(resp);
    }
    // // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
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
            // this.rqMantenimiento.ctransaccioncfdbatch = 6;
            // this.rqMantenimiento.cmodulocfdbatch = 6;
            this.rqMantenimiento.mantenimiento = listamantenimineto;
            this.rqMantenimiento.cmodulocfdbatch = 7;
            this.rqMantenimiento.ctransaccioncfdbatch = 1;
            super.grabar();
        } else {
            this.mostrarMensajeError("NO EXISTE MANTENIMIENTO A REALIZAR");
        }
    }

    public crearDtoMantenimiento() {
        const mantenimientoCuentasActivas =
            this.cuentaContableTarjetasActivasComponent.crearDtoMantenimiento();
        super.addMantenimientoPorAlias(this.alias, mantenimientoCuentasActivas);

        const mantenimientoCuentasInactivas =
            this.cuentaContableTarjetasInactivasComponent.crearDtoMantenimiento();
        super.addMantenimientoPorAlias(
            this.alias,
            mantenimientoCuentasInactivas
        );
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
