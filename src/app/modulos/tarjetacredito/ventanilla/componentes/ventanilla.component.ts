import { Component, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { ImprimirComponent } from "@cima/util/componentes/imprimircaja/componentes/imprimir.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovOperacionTarjetaComponent } from '../../lov/operacion/componentes/lov.operacionTarjeta.component';
@Component({
    selector: "app-ventanilla",
    templateUrl: "ventanilla.html",
    standalone: true,
    imports: [SharedModule, LovOperacionTarjetaComponent, ImprimirComponent],
})
export class VentanillaComponent extends BaseComponent implements OnInit {

    public monto;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, "ABSTRACT", "TARJETA", false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    actualizar() { }

    // Inicia CONSULTA *********************
    consultar() { }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) { }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.monto)) {
            this.mostrarMensajeError("MONTO A DE LA TRANSACCIÓN REQUERIDO");
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.documento)) {
            this.mostrarMensajeError("NÚMERO DE CUENTA ES UN CAMPO REQUERIDO");
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.comentario)) {
            this.mostrarMensajeError("EL COMENTARIO ES UN CAMPO REQUERIDO");
            return;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.monto = this.monto;
        super.grabar({ multiplecommit: false });
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.imprimir.ejecutar(resp, true, false);
    }

    fijarLovOperacionSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.csolicitud = reg.registro.csolicitud;
        this.rqMantenimiento.documento = reg.registro.numerocuenta;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        this.rqMantenimiento.cpersona = reg.registro.cpersona;
    }

    /**
     * La consulta se ejecuta en lov de operaciones de tarjeta de credito.
     */
    public manejarDatosLovOperacionPlazo(resp: any) { //manejarDatosLovOperacionPlazo Deberia ser reemplazado o creado un nombre en la libreria de Cima
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.mcampos.csolicitud = resp.OPERACION[0].csolicitud;
        this.rqMantenimiento.documento = resp.OPERACION[0].numerocuenta;
    }
}
