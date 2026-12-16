import { Component, OnInit, Output, EventEmitter, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { AlertService } from "@cima/libreria/servicios/cima-lib-alert.service";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { SharedModule } from "@cima/util/shared/shared.module";
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';

@Component({
    selector: "app-lov-comprobante-detalle-compra",
    templateUrl: "lov.comprobanteDetalleCompra.html",
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovComprobanteDetalleCompraComponent extends BaseComponent implements OnInit {

    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoLov = new EventEmitter();

    displayLov = false;

    constructor(router: Router, appService: AppService, public alertService: AlertService) {
        super(router, appService, "TadqFacturaDetalle", "FACTURADETALLEIVA", false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";
    }

    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'LOVFACTURADETALLEIVA';
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, "Y", "t.pk", this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenProducto', 'nombre', 'ncategoria', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto');
        consulta.addSubquery('TinvOperacion', 'nombre', 'nombre', 'i.pk = t.coperacion');
        consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.cmodulo');
        consulta.addSubquery('TadqFactura', 'descripcion', 'ndescripcionliquidacion', 'i.pk.ccompania = t.pk.ccompania and i.pk.cfacturacompra = t.cfacturareembolso');
        consulta.cantidad = 15;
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

    grabar(): void {
        this.lmantenimiento = [];
        super.grabar();
    }

    public postCommit(resp: any) {
        this.enproceso = false;
        this.consultar();
    }

    public seleccionaRegistro(evento) {
        this.eventoLov.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }

}
