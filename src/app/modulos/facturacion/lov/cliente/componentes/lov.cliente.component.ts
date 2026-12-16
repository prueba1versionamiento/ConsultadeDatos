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
    selector: "app-lov-cliente",
    templateUrl: "lov.cliente.html",
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovClienteComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output()
    eventoLov = new EventEmitter();

    displayLov = false;

    public ltipoidentificacion: SelectItem[] = [{ label: "...", value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, "TfacCliente", "LOVCLIENTE", false, true);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";

        this.consultarCatalogos();
    }

    ngAfterViewInit() { }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "t.razonsocial",
            this.mfiltros,
            this.mfiltrosesp,
            this.mfiltrosigual
        );
        consulta.addSubquery(
            "TgenCatalogoDetalle",
            "nombre",
            "ntipoidentificacion",
            "i.pk.ccatalogo = t.tipoidentificaccatalogo and i.pk.cdetalle = t.pk.tipoidentificacdetalle"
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

    private fijarFiltrosConsulta() { }

    seleccionaRegistro(evento: any) {
        this.eventoLov.emit({ registro: evento.data });
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltroOrIng: any = { pk_ccatalogo: 9372 };
        const mfiltroEsp: any = { pk_cdetalle: "not in('PL')" };
        const consultaOrgIng = super.crearConsulta(
            "TgenCatalogoDetalle",
            "Y",
            "t.clegal",
            null,
            mfiltroEsp,
            mfiltroOrIng
        );
        consultaOrgIng.cantidad = 100;
        this.addConsultaCatalogos(
            "TIPOIDENT",
            consultaOrgIng,
            this.ltipoidentificacion,
            super.llenaListaCatalogo,
            "pk.cdetalle",
            null,
            false
        );

        this.ejecutarConsultaCatalogos();
    }
}
