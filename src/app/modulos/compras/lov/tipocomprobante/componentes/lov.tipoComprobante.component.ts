import { SelectItem } from "primeng/api";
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
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-lov-tipo-comprobante",
    templateUrl: "lov.tipoComprobante.html",
    standalone: true,
    imports: [SharedModule]
})
export class LovTipoComprobanteComponent
    extends BaseComponent
    implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoLov = new EventEmitter();

    /**
     * Tipo de comprobante:
     * C->Es por comprobante de venta
     */
    @Input()
    tipocomprobantefiltro = "";

    @Input()
    csustento = null;

    displayLov = false;

    constructor(
        router: Router,
        appService: AppService,
        public alertService: AlertService
    ) {
        super(
            router,
            appService,
            "TtrbTipoComprobante",
            "LOVTTRBTIPOCOMPROBANTE",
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
        // validar que el campo ctipo impuesto este lleno
        this.crearDtoConsulta();
        const consulta: Consulta = this.getConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "t.pk",
            this.mfiltros,
            this.mfiltrosesp,
            this.mfiltrosigual
        );
        consulta.setCantidad(20);
        this.addConsulta(consulta);
        return consulta;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.lmantenimiento = [];
        super.grabar();
    }

    public postCommit(resp: any) {
        this.enproceso = false;
        this.consultar();
    }

    public seleccionaRegistro(evento) {
        this.eventoLov.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
        delete this.mfiltros.ctipoimpuesto;
    }

    public ejecutarCons(event) {
        this.consultar();
    }
}
