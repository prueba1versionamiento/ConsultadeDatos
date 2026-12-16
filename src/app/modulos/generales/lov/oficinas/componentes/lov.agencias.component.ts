import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-agencias',
    templateUrl: 'lov.agencias.html',
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovAgenciasComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output() eventoLov = new EventEmitter();

    displayLov = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenAgencia', 'LOVAGE', false, false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        if (!this.estaVacio(this.mcampos.nombresucursal)) {
            this.mfiltrosesp.pk_csucursal = `in(select i.pk.csucursal from TgenSucursal i where i.nombre like '${this.mcampos.nombresucursal}%')`;
        } else {
            delete this.mfiltrosesp.pk_csucursal;
        }

        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania=t.pk.ccompania and i.pk.csucursal=t.pk.csucursal');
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

    seleccionaRegistro(evento: any) {
        this.eventoLov.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }

}
