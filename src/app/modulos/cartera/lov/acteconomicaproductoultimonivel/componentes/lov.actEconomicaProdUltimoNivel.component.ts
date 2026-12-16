import {
    Component,
    OnInit,
    AfterViewInit,
    ViewChild,
    EventEmitter,
    Output,
} from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: "app-lov-acteconomica-prod-ult-nivel",
    templateUrl: "lov.actEconomicaProdUltimoNivel.html",
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovActEconomicaProdUltimoNivelComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoLov = new EventEmitter();
    displayLov = false;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TcarActEconomicaProducto",
            "TCARACTECONOMICAPROD",
            false,
            false
        );
        this.componentehijo = this;
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        this.rqConsulta.grabarlog = "0";
    }

    ngAfterViewInit() { }

    cancelar() {
        this.displayLov = false;
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "t.pk.codigo",
            this.mfiltros,
            this.mfiltrosesp
        );
        consulta.addSubquery('TcarActEconomica', 'cnivelriesgosaras', 'nsara', 'i.pk = t.pk.codigo');
        consulta.addSubquery('TgenCatalogoDetalle', 'clegal', 'nclegal', 'i.pk.ccatalogo = 9420 and i.pk.cdetalle = (select a.cnivelriesgosaras from TcarActEconomica a where a.pk = t.pk.codigo)');
        consulta.cantidad = 100;

        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.activo = true;
        this.mfiltrosesp.nivel =
            ">=6 or t.pk.codigo = 'E000000' or t.pk.codigo = 'N000000' or t.pk.codigo = 'V000000' ";
    }

    validaFiltrosConsulta(): boolean {
        return this.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    seleccionaRegistro(evento: any) {
        this.eventoLov.emit({ registro: evento.data });
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }
}
