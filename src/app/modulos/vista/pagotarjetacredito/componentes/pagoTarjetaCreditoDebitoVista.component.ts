import { AfterViewInit, Component, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { ImprimirComponent } from "@cima/util/componentes/imprimircaja/componentes/imprimir.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { LovOperVistaComponent } from "../../lov/oper/componentes/lov.operVista.component";
import { SharedModule } from "@cima/util/shared/shared.module";
import { LovOperacionTarjetaComponent } from "@cima/modulos/tarjetacredito/lov/operacion/componentes/lov.operacionTarjeta.component";

@Component({
    selector: "app-pago-atrjeta-cre-debitovista",
    templateUrl: "pagoTarjetaCreditoDebitoVista.html",
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, ImprimirComponent, LovOperacionTarjetaComponent]
})
export class PagoTarjetaCreditoDebitoVistaComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    @ViewChild(LovOperVistaComponent, { static: true })
    private lovOperacionVista: LovOperVistaComponent;

    public monto;

    constructor(router: Router, appService: AppService) {
        super(router, appService, "ABSTRACT", "TARJETA", false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
        this.lovOperacionVista.buscarporcuenta = false;
        this.lovOperacionVista.buscarporlov = false;
    }

    actualizar() { }

    // Inicia CONSULTA *********************
    consultar() { }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) { }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.monto))
            return this.mostrarMensajeError(
                "MONTO A DE LA TRANSACCIÓN REQUERIDO"
            );

        if (this.estaVacio(this.rqMantenimiento.comentario))
            return this.mostrarMensajeError(
                "EL COMENTARIO ES UN CAMPO REQUERIDO"
            );

        if (this.estaVacio(this.rqMantenimiento.vista)) {
            return this.mostrarMensajeError(
                "NÚMERO DE OPERACIÓN DE VISTA REQUERIDO"
            );
        } else {
            if (this.estaVacio(this.rqMantenimiento.vista.coperacion))
                return this.mostrarMensajeError(
                    "NÚMERO DE OPERACIÓN DE VISTA REQUERIDO"
                );
        }

        if (this.estaVacio(this.rqMantenimiento.tarjetaCredito)) {
            return this.mostrarMensajeError(
                "NÚMERO DE CUENTA DE TARJETA DE CRÉDITO ES UN CAMPO REQUERIDO"
            );
        } else {
            if (this.estaVacio(this.rqMantenimiento.tarjetaCredito.documento))
                return this.mostrarMensajeError(
                    "NÚMERO DE CUENTA DE TARJETA DE CRÉDITO ES UN CAMPO REQUERIDO"
                );
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.rqMantenimiento.vista.coperacion;
        this.rqMantenimiento.documento =
            this.rqMantenimiento.tarjetaCredito.documento;
        this.rqMantenimiento.monto = this.monto;
        super.grabar({ multiplecommit: false });
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.imprimir.ejecutar(resp, true, false);
    }

    fijarLovOperacionTarjetaCreditoSelec(reg: any): void {
        this.limpiarMensajes();
        this.rqMantenimiento.tarjetaCredito = {
            documento: reg.registro.numerocuenta,
            coperacion: reg.registro.coperacion,
            cpersona: reg.registro.cpersona,
        };
        this.lovOperacionVista.mfiltros.cpersona = reg.registro.cpersona;
        this.lovOperacionVista.consultar();
        this.lovOperacionVista.showDialog();
    }

    /**
     * La consulta se ejecuta en lov de operaciones de tarjeta de credito.
     */
    public manejarDatosLovOperacionPlazo(resp: any) {
        //manejarDatosLovOperacionPlazo Deberia ser reemplazado o creado un nombre en la libreria de Cima
        if (resp.cod !== "OK") {
            return;
        }
        this.rqMantenimiento.tarjetaCredito = {
            documento: resp.OPERACION[0].numerocuenta,
            coperacion: resp.TTCROPERACION[0].coperacion,
            cpersona: resp.OPERACION[0].cpersona,
        };
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = "ACT";
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.limpiarMensajes();
        // this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        // this.mcampos.cmoneda = reg.registro.cmoneda;
        // this.mcampos.coperacionvista = reg.registro.coperacion;
        this.rqMantenimiento.vista = {
            cmoneda: reg.registro.cmoneda,
            coperacion: reg.registro.coperacion,
        };
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== "OK") {
            return;
        }
        // this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        // this.mcampos.cpersona = resp.OPERACION.cpersona;
        // this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.vista = {
            cmoneda: resp.OPERACION.cmoneda,
            coperacion: resp.OPERACION.coperacionvista,
        };
    }
}
