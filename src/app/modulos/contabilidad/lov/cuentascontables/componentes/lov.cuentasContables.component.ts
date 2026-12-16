import {
    Component,
    OnInit,
    Output,
    EventEmitter,
    ViewChild,
    ElementRef,
} from "@angular/core";
import { Router } from "@angular/router";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { SelectItem } from "primeng/api";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-lov-cuentas-contables",
    templateUrl: "lov.cuentasContables.html",
    standalone: true,
    imports: [SharedModule]
})
export class LovCuentasContablesComponent
    extends BaseComponent
    implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild("fcuenta", { static: false })
    fcuenta: ElementRef;

    @Output() eventoCuentaContable = new EventEmitter();
    displayLov = false;

    public lmodulo: SelectItem[] = [{ label: "...", value: null }];

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TconCatalogo",
            "LOVCUECONTABLE",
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
        this.crearDtoConsulta();
        const consulta: Consulta = this.getConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "t.pk.ccuenta",
            this.mfiltros,
            this.mfiltrosesp
        );
        consulta.setCantidad(15);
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

    private fijarFiltrosConsulta() {
        this.mfiltros.movimiento = 0;
    }

    seleccionaRegistro(evento: any) {
        this.eventoCuentaContable.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }

    public ejecutarCons(event) {
        this.consultar();
    }

    encerarFiltros() {
        this.mfiltros = {};
        this.lregistros = [];
    }
}
