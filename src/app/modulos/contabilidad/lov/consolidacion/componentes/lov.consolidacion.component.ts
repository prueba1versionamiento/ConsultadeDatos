import { Component, OnInit, Output, EventEmitter, ViewChild, ElementRef } from "@angular/core";
import { Router } from "@angular/router";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: "app-lov-consolidacion",
    templateUrl: "lov.consolidacion.html",
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovConsolidacionComponent extends BaseComponent implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild("fcuenta", { static: false }) fcuenta: ElementRef;

    @Output() eventoCuentaContable = new EventEmitter();
    displayLov = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, "TconConsolidacion", "LOVCONSOLIDACION", false, true);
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
        const consulta = super.crearConsulta(this.entityBean, "Y", "t.pk", this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.csucursalconsolidacion');
        consulta.addSubquery('TconCatalogo', 'nombre', 'ncuentaorigen', 'i.pk.ccuenta = t.ccuentaorigen');
        consulta.addSubquery('TconCatalogo', 'nombre', 'ncuentacons', 'i.pk.ccuenta = t.ccuentaconsolidacion');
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
