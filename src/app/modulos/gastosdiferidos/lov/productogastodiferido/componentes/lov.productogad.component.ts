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
import { ListamultipleComponent } from '@cima/util/componentes/listamultiple/componentes/listamultiple.component';
import { SharedModule } from "@cima/util/shared/shared.module";
@Component({
    selector: "app-lov-productogad",
    templateUrl: "lov.productogad.html",
    standalone: true,
    imports: [SharedModule, ListamultipleComponent]
})
export class LovProductogadComponent extends BaseComponent implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoLov = new EventEmitter();

    displayLov = false;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TgenTipoProducto",
            "PRODUCTOACTFIJO",
            false,
            true
        );
        this.componentehijo = this;
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";
    }

    consultar() {
        this.rqConsulta.CODIGOCONSULTA = "LOVPRODUCTOGASTOSDIFERIDOS";
        if (this.estaVacio(this.mfiltros.nombre)) {
            this.mfiltros.nombre = null;
        }
        this.rqConsulta.nombre = this.mfiltros.nombre;

        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "",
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
        this.lregistros = resp.PRODUCTOACTFIJO;
        super.postQueryEntityBean(resp);
    }

    seleccionaRegistro(evento: any) {
        this.eventoLov.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }
}
