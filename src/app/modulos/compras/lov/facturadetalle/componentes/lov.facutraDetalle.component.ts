import {
    Component,
    OnInit,
    Output,
    EventEmitter,
    ViewChild,
    Input,
} from "@angular/core";
import { Router } from "@angular/router";
import { AlertService } from "@cima/libreria/servicios/cima-lib-alert.service";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-lov-factura-detalle",
    templateUrl: "lov.facutraDetalle.html",
    standalone: true,
    imports: [SharedModule]
})
export class LovFacutraDetalleComponent
    extends BaseComponent
    implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoLov = new EventEmitter();

    @Input()
    lfacturadetalle = [];

    displayLov = false;

    constructor(
        router: Router,
        appService: AppService,
        public alertService: AlertService
    ) {
        super(router, appService, "ABSTRACT", "LOVFACTURADETALLE", false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
    }

    consultar() {
        if (this.estaVacio(this.lfacturadetalle)) {
            this.lregistros = [];
            this.mostrarMensajeError("LISTA FACTURA DETALLE REQUERIDO");
            return;
        }
        this.lregistros = this.lfacturadetalle;
    }

    public seleccionaRegistro(evento) {
        this.eventoLov.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }

    public ejecutarCons(event) {
        this.consultar();
    }
}
