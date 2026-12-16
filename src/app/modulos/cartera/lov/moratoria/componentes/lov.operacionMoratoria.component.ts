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
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: "app-lov-operacion-moratoria",
    templateUrl: "lov.operacionMoratoria.html",
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovOperacionMoratoriaComponent
    extends BaseComponent
    implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoOperCartera = new EventEmitter();
    displayLov = false;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TcarOperacionArregloPago",
            "LOVOPERACIONARREGLO",
            false,
            true
        );
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";
        this.mcampos.camposfecha.fingreso = null;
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
            "t.pk",
            this.mfiltros,
            this.mfiltrosesp
        );
        consulta.addSubquery(
            "TcarTipoArregloPago",
            "nombre",
            "ntipoarreglopago",
            "i.pk = t.pk.ctipoarreglopago"
        );
        consulta.setCantidad(15);
        this.addConsulta(consulta);
        return consulta;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        consulta.addFiltroCondicion(
            "pk_coperacion",
            this.mfiltros.pk_coperacion,
            "="
        );
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    private fijarFiltrosConsulta() { }

    seleccionaRegistro(evento: any) {
        this.eventoOperCartera.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }
}
