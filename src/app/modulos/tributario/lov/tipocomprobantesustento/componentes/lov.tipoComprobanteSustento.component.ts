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
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { AlertService } from "@cima/libreria/servicios/cima-lib-alert.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from "@angular/forms";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-lov-tipo-comprobante-sustento",
    templateUrl: "lov.tipoComprobanteSustento.html",
    standalone: true,
    imports: [SharedModule]
})
export class LovTipoComprobanteSustentoComponent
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
    esliquidacioncompra = false;

    @Input()
    eselectronico = null;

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
            "TtrbTipoComprobanteSustento",
            "LOVTTRBTIPOCOMPROBSUSTENTO",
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
        if (this.estaVacio(this.csustento)) {
            this.lregistros = [];
            this.mostrarMensajeError("SUSTENTO TRIBUTARIO REQUERIDO");
            return;
        }
        this.mfiltros.pk_csustento = this.csustento;
        // validar que el campo ctipo impuesto este lleno
        this.crearDtoConsulta();
        const consulta: Consulta = this.getConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        delete this.mfiltrosesp.pk_ctipocomprobante;

        let tienefiltroctipo = false;
        let filtroctipocomprobante =
            "in (select  tp.pk  from TtrbTipoComprobante tp where ";
        if (!this.estaVacio(this.esliquidacioncompra)) {
            filtroctipocomprobante += ` tp.esliquidacioncompra = ${this.esliquidacioncompra} `;
            tienefiltroctipo = true;
        }

        if (!this.estaVacio(this.eselectronico)) {
            if (tienefiltroctipo) {
                filtroctipocomprobante += " and ";
            }
            filtroctipocomprobante += ` tp.eselectronico = ${this.eselectronico} `;
            tienefiltroctipo = true;
        }

        if (!this.estaVacio(this.mcampos.ntipoomprobante)) {
            if (tienefiltroctipo) {
                filtroctipocomprobante += " and ";
            }
            filtroctipocomprobante += ` tp.nombre like '${this.mcampos.ntipoomprobante}%' `;
            tienefiltroctipo = true;
        }

        if (this.tipocomprobantefiltro === "C") {
            if (tienefiltroctipo) {
                filtroctipocomprobante += " and ";
            }
            filtroctipocomprobante += " tp.escomprobventa = true ";
            tienefiltroctipo = true;
        }

        if (tienefiltroctipo) {
            this.mfiltrosesp.pk_ctipocomprobante = filtroctipocomprobante + ")";
        }

        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "pk.csustento",
            this.mfiltros,
            this.mfiltrosesp,
            this.mfiltrosigual
        );
        consulta.setCantidad(15);
        consulta.addSubquery(
            "TtrbTipoComprobante",
            "nombre",
            "ntipocomprobante",
            "i.pk = t.pk.ctipocomprobante"
        );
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
