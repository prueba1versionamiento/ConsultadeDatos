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
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: "app-lov-productos",
    templateUrl: "lov.productos.html",
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovProductosComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output()
    eventoLov = new EventEmitter();

    displayLov = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, "TfacProducto", "LOVPRODUCTO", false, true);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";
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
            "t.nombre",
            this.mfiltros,
            this.mfiltrosesp,
            this.mfiltrosigual
        );
        consulta.addSubquery(
            "TfacCategoria",
            "nombre",
            "ncategoria",
            "i.pk=t.ccategoria"
        );
        consulta.addSubquery(
            "TfacImpuesto",
            "porcentaje",
            "porciva",
            "i.pk=t.cimpuestoiva"
        );
        consulta.addSubquery(
            "TfacImpuesto",
            "porcentaje",
            "porcice",
            "i.pk=t.cimpuestoice"
        );

        consulta.addSubquery(
            "TfacImpuesto",
            "nombre",
            "niva",
            "i.pk=t.cimpuestoiva"
        );
        consulta.addSubquery(
            "TfacImpuesto",
            "nombre",
            "nice",
            "i.pk=t.cimpuestoice"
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
}
