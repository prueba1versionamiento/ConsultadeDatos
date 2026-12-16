import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-periodo-evaluacion',
    templateUrl: 'lov.periodoEvaluacion.html',
    standalone: true,
    imports: [SharedModule]
})
export class LovPeriodoEvaluacionComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output() eventoCliente = new EventEmitter();

    displayLov = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TthuPeriodoEvaluacion', 'LOVPERIODOEVALUACION', false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
    }

    consultar() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenFrecuencia', 'nombre', 'nfrecuencia', 't.cfrecuecia=i.pk');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ntipoevaluacion', 't.ctipoevaluacionccatalogo=i.pk.ccatalogo and t.ctipoevaluacioncdetalle=i.pk.cdetalle');
        consulta.cantidad = 80;
        this.addConsulta(consulta);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    public seleccionaRegistro(evento) {
        this.eventoCliente.emit({ registro: evento.data });

        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }
}
