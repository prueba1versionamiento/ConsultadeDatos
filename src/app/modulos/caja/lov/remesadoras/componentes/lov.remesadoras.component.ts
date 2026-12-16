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
    selector: "app-lov-remesadoras",
    templateUrl: "lov.remesadoras.html",
    standalone: true,
    imports: [SharedModule, AutofocusDirective]

})
export class LovRemesadorasComponent extends BaseComponent implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoRemesadora = new EventEmitter();
    displayLov = false;
    public lremesadoras: any;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TcajGiroRemesadora",
            "LOVREMESADORA",
            false,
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
        this.crearDtoConsulta();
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
            "TperPersonaDetalle",
            "nombre",
            "nremesadora",
            "i.pk.cpersona=t.pk"
        );

        consulta.setCantidad(50);
        this.addConsulta(consulta);
        return consulta;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (this.tran === 29) {
            this.lremesadoras = resp.LOVREMESADORA;
            this.lregistros = [];
            this.lremesadoras.forEach((item: { pk: string; envios: any; }) => {
                if (item.pk !== '7986336' && item.envios) {
                    this.lregistros.push(item);
                }
            });
        }
    }

    seleccionaRegistro(evento: any) {
        this.eventoRemesadora.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }
}
