import {
    Component,
    OnInit,
    Output,
    EventEmitter,
    ViewChild,
    AfterViewInit,
} from "@angular/core";
import { Router } from "@angular/router";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { SelectItem } from "primeng/api";
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: "app-lov-comprobantes",
    templateUrl: "lov.comprobantes.html",
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovComprobantesComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoCliente = new EventEmitter();
    displayLov = false;

    public lsuculov: SelectItem[] = [{ label: "...", value: null }];

    public fini;

    public ffin;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TconComprobante",
            "LOVCOMPROBANTE",
            false,
            true
        );
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.mfiltrosigual.automatico = false;
        this.mfiltrosigual.cuadrado = false;
        this.fini = this.fechaactual;
        this.ffin = this.fechaactual;
    }
    consultar() {
        if (
            this.estaVacio(this.fini) &&
            this.estaVacio(this.ffin) &&
            this.estaVacio(this.mfiltros.pk_ccomprobante)
        ) {
            super.mostrarMensajeError(
                "FECHA O NÚMERO DE COMPROBANTE REQUERIDO PARA EJECUTAR LA CONSULTA"
            );
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "t.csucursal, t.pk.fcontable",
            this.mfiltros,
            this.mfiltrosesp,
            this.mfiltrosigual
        );
        consulta.addSubquery(
            "TgenSucursal",
            "nombre",
            "nsucursal",
            "i.pk.ccompania=t.pk.ccompania and i.pk.csucursal=t.csucursal"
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
        if (!this.estaVacio(this.fini) && this.estaVacio(this.ffin)) {
            this.ffin = this.fini;
        }
        if (!this.estaVacio(this.ffin) && this.estaVacio(this.fini)) {
            this.fini = this.ffin;
        }
        if (!this.estaVacio(this.ffin) && !this.estaVacio(this.fini)) {
            this.mfiltrosesp.pk_fcontable =
                "between " +
                this.fechaToInteger(this.fini) +
                " and " +
                this.fechaToInteger(this.ffin);
        }
    }

    seleccionaRegistro(evento: any) {
        this.eventoCliente.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }

    cambiaFechaInicio() {
        setTimeout(() => {
            if (
                this.fini !== null &&
                this.ffin !== null &&
                this.fini.getTime() > this.ffin.getTime()
            ) {
                this.ffin = this.fini;
            }
        }, 100);
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta(
            "TgenSucursal",
            "Y",
            "t.nombre",
            {},
            {}
        );
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos(
            "SUCURSAL",
            consultaSucursal,
            this.lsuculov,
            this.llenarSucursales,
            "pk.csucursal",
            this.componentehijo,
            true
        );

        this.ejecutarConsultaCatalogos();
    }

    public llenarSucursales(
        pLista: any,
        pListaResp,
        campopk,
        agregaRegistroVacio = true,
        componente = null
    ): any {
        componente.llenaListaCatalogo(
            pLista,
            pListaResp,
            campopk,
            agregaRegistroVacio
        );
    }
}
