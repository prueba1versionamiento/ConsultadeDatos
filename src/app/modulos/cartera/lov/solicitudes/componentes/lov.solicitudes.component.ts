import {
    Component,
    OnInit,
    Output,
    EventEmitter,
    ViewChild,
} from "@angular/core";
import { Router } from "@angular/router";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-lov-solicitudes",
    templateUrl: "lov.solicitudes.html",
    standalone: true,
    imports: [SharedModule]
})
export class LovSolicitudesComponent extends BaseComponent implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoCliente = new EventEmitter();
    displayLov = false;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TcarSolicitud",
            "LOVSOLICITUDCARTERA",
            false,
            false
        );
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";
    }

    consultar() {
        this.rqConsulta.mdatos.CODIGOCONSULTA = "LOVSOLICITUDCARTERA";
        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "",
            this.mfiltros,
            this.mfiltrosesp
        );
        this.addConsulta(consulta);
        super.consultar();
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.cmodulo = 7;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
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
