import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-lov-requisitos',
    templateUrl: 'lov.requisitos.html',
    standalone: true,
    imports: [SharedModule]
})
export class LovRequisitosComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output() eventoLov = new EventEmitter();

    displayLov = false;

    public isBpm = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TbpmRequisitos', 'LOVREQUISITOS', false, false);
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TdocTipoDocumento', 'nombre', 'ntipodocumento', 'i.pk.ctipodocumento=t.ctipodocumento and i.pk.cmodelo = t.cmodelo');
        consulta.cantidad = 5;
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
