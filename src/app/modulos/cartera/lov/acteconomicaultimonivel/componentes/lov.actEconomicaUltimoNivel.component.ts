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
import { TreeTableModule } from 'primeng/treetable';
import { SelectButtonModule } from 'primeng/selectbutton';

@Component({
    selector: "app-lov-acteconomica-ult-nivel",
    templateUrl: "lov.actEconomicaUltimoNivel.html",
    standalone: true,
    imports: [SharedModule, TreeTableModule, SelectButtonModule, AutofocusDirective],

})
export class LovActEconomicaUltimoNivelComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoLov = new EventEmitter();
    displayLov = false;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TcarActEconomica",
            "TCARACTECONOMICA",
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
            "t.nivel, t.pk, t.nombre",
            this.mfiltros,
            this.mfiltrosesp
        );
        consulta.cantidad = 100;

        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.activo = true;
        this.mfiltrosesp.nivel =
            ">=6 or t.pk = 'E000000' or t.pk = 'N000000' or t.pk = 'V000000' ";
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
