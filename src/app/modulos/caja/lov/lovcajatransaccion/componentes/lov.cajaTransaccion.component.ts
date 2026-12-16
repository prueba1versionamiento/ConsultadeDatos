import { Component, OnInit, AfterViewInit, Output, EventEmitter, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { MensajesRechazadosComponent } from "@cima/modulos/caja/util/mensajes/mensajesRechazados.component";
import { SharedModule } from '@cima/util/shared/shared.module';
import { MensajesRechazadosModule } from '../../../util/mensajes/mensajesRechazados.module';
@Component({
    selector: "app-lov-caja-transaccion",
    templateUrl: "lov.cajaTransaccion.html",
    standalone: true,
    imports: [SharedModule, MensajesRechazadosModule],
})
export class LovCajaTransaccionComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoCliente = new EventEmitter();
    displayLov = false;

    @ViewChild(MensajesRechazadosComponent, { static: false })
    private mensajesRechazados: MensajesRechazadosComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, "TcajTransferencia", "LOVCAJATRANSFERENCIA", false, false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";
    }

    ngAfterViewInit() { }

    consultar() {
        this.rqConsulta.mdatos.CODIGOCONSULTA = "LOVCAJATRANSFERENCIA";
        const consulta = super.crearConsulta(this.entityBean, "Y", "", this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        this.addConsulta(consulta);
        super.consultar();
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.mensajesRechazados.procesarMensajes(resp);
    }

    seleccionaRegistro(evento: any) {
        this.eventoCliente.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }
}
