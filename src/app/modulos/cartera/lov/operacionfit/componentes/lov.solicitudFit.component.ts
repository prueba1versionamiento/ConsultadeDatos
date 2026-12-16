import {
    Component,
    OnInit,
    Output,
    EventEmitter,
    ViewChild,
} from "@angular/core";
import { Router } from "@angular/router";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { SelectItem } from "primeng/api";
import { SharedModule } from "@cima/util/shared/shared.module";
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
@Component({
    selector: "app-lov-solicitud-fit",
    templateUrl: "lov.solicitudFit.html",
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovSolicitudFitComponent extends BaseComponent implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoSolicitud = new EventEmitter();
    displayLov = false;

    public lmodulo: SelectItem[] = [{ label: "...", value: null }];

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "LOVSOLICITUDFIT",
            "LOVSOLICITUDFIT",
            false,
            true
        );
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";
    }

    consultar() {
        this.rqConsulta.CODIGOCONSULTA = "LOVSOLICITUDFIT";
        this.rqConsulta.cpersona = this.mcampos.cpersona;
        super.consultar();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    private fijarFiltrosConsulta() { }

    seleccionaRegistro(evento: any) {
        this.eventoSolicitud.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }
}
