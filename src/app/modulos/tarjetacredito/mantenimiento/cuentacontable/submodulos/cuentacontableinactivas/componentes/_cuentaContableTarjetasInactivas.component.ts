import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";

import { ConfirmationService } from "primeng/api";
import { SharedModule } from "../../../../../../../util/shared/shared.module";
import { ConfirmDialogModule } from "primeng/confirmdialog";

@Component({
    selector: "app-tarjeta-cuenta-inactivas",
    templateUrl: "_cuentaContableTarjetasInactivas.html",
    standalone: true,
    imports: [
        SharedModule,
        ConfirmDialogModule,
    ],
})
export class CuentaContableTarjetasInactivasComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    public todos = false;
    lregistrorefact: any[] = [];

    constructor(
        router: Router,
        appService: AppService,
        private confirmationService: ConfirmationService
    ) {
        super(
            router,
            appService,
            "TipoTransaccionRotativa",
            "CUENTACONTABLEINACTIVAS",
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
    }

    consultar() {
        /**
         *
         */
    }

    public crearDtoConsultaBatch(): any {
        return {
            lista: true,
            query: "Select t from TipoTransaccionRotativa t where t.estado = 0",
        };
    }

    public crearDtoConsulta() {
        this.rqConsulta.consulta = {
            CUENTACONTABLEINACTIVAS: {
                lista: true,
                query: "Select t from TipoTransaccionRotativa t where t.estado = 0",
            },
        };
        this.rqConsulta.CODIGOCONSULTA = "CONSULTACFDBATCH";
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.lregistros = [];
        super.postQueryEntityBean(resp);
        if (resp.cod === "OK") {
            this.lregistros = resp.CUENTACONTABLEINACTIVAS;
            this.lregistrorefact = resp.CUENTACONTABLEINACTIVAS;
        }
    }
    // Fin CONSULTA *********************

    /**Método que reestablece el estado del registro*/
    confirm(reg, index) {
        /**Modal de confirmacion para restaurar el registro */
        this.confirmationService.confirm({
            message: "¿Está seguro que desea reestablecer este registro?",
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                // /**Método para asignar el resgistro que se va a restaurar y hacer el cambiar de estado */
                this.restaurar(reg);
                //Elimina el registro a restaurar de la lista de cuentas inactivas
                this.eliminarRegistro(index);
            },
        });
    }

    restaurar(reg) {
        this.registro = reg;
        this.registro.estado = true;
    }

    eliminarRegistro(index) {
        this.lregistrorefact = this.lregistros.filter(
            (r, indice) => indice != index
        );
    }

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
